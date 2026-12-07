# -*- coding: utf-8 -*-
"""US sector hotspot provider backed by Yahoo Finance sector ETFs.

A-share hotspot providers rank EastMoney concept/industry boards. US listings
have no equivalent board feed, so this provider treats the 11 SPDR sector ETFs
as topics and each ETF's top holdings as constituent stocks. It is only used
when the Web UI runs in English or Korean, where A-share topic names and
tickers are not useful.
"""

from __future__ import annotations

import logging
import threading

import pandas as pd

logger = logging.getLogger(__name__)

US_SECTOR_ETFS: dict[str, str] = {
    "Technology": "XLK",
    "Financials": "XLF",
    "Health Care": "XLV",
    "Consumer Discretionary": "XLY",
    "Consumer Staples": "XLP",
    "Energy": "XLE",
    "Industrials": "XLI",
    "Materials": "XLB",
    "Real Estate": "XLRE",
    "Utilities": "XLU",
    "Communication Services": "XLC",
}

_TOP_HOLDINGS = 5


class DsaUsSectorHotspotProvider:
    """Expose US sectors as hotspot boards for the shared hotspot pipeline."""

    # The hotspot module wraps provider calls in its own timeout unless this is
    # set; yfinance downloads already bound themselves, so call them directly.
    _screening_source_calls_bounded = True
    # Constituent codes are US tickers, not six-digit A-share codes.
    _hotspot_us_tickers = True

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._boards: pd.DataFrame | None = None
        self._holdings: dict[str, pd.DataFrame] = {}

    def stock_board_concept_name_em(self) -> pd.DataFrame:
        return pd.DataFrame()

    def stock_board_industry_name_em(self) -> pd.DataFrame:
        return self._load_boards()

    def stock_board_industry_cons_em(self, symbol: str = "") -> pd.DataFrame:
        return self._load_constituents(str(symbol or "").strip())

    def _load_boards(self) -> pd.DataFrame:
        with self._lock:
            if self._boards is not None:
                return self._boards.copy()
        import yfinance as yf

        etfs = list(US_SECTOR_ETFS.values())
        frame = yf.download(
            etfs,
            period="7d",
            group_by="ticker",
            auto_adjust=True,
            progress=False,
            threads=True,
        )
        rows: list[dict[str, object]] = []
        for topic, etf in US_SECTOR_ETFS.items():
            change = _change_pct(_ticker_history(frame, etf))
            if change is None:
                continue
            rows.append({"topic": topic, "change_pct": round(change, 2)})
        if not rows:
            # Surface an empty Yahoo Finance response as a source error instead
            # of caching an empty board list.
            raise RuntimeError("no US sector quote data from Yahoo Finance")
        rows.sort(key=lambda row: float(row["change_pct"]), reverse=True)
        for index, row in enumerate(rows, start=1):
            row["rank"] = index
        boards = pd.DataFrame(rows, columns=["topic", "rank", "change_pct"])
        with self._lock:
            self._boards = boards
        return boards.copy()

    def _load_constituents(self, topic: str) -> pd.DataFrame:
        etf = US_SECTOR_ETFS.get(topic)
        if not etf:
            return pd.DataFrame()
        holdings = self._load_holdings(etf)
        if holdings.empty:
            return pd.DataFrame()
        quotes = _load_quotes(list(holdings["code"]))
        rows: list[dict[str, object]] = []
        for _, holding in holdings.iterrows():
            code = str(holding["code"])
            quote = quotes.get(code, {})
            rows.append({
                "code": code,
                "name": holding["name"] or code,
                "change_pct": quote.get("change_pct"),
                "amount": quote.get("amount"),
            })
        return pd.DataFrame(rows, columns=["code", "name", "change_pct", "amount"])

    def _load_holdings(self, etf: str) -> pd.DataFrame:
        with self._lock:
            cached = self._holdings.get(etf)
        if cached is not None:
            return cached.copy()
        import yfinance as yf

        top = yf.Ticker(etf).funds_data.top_holdings
        if top is None or top.empty:
            frame = pd.DataFrame(columns=["code", "name"])
        else:
            head = top.head(_TOP_HOLDINGS)
            frame = pd.DataFrame({
                "code": [str(symbol).strip() for symbol in head.index],
                "name": [str(name).strip() for name in head.get("Name", head.index)],
            })
        with self._lock:
            self._holdings[etf] = frame
        return frame.copy()


def _ticker_history(frame: pd.DataFrame | None, ticker: str) -> pd.DataFrame | None:
    if frame is None or frame.empty:
        return None
    if isinstance(frame.columns, pd.MultiIndex):
        if ticker not in frame.columns.get_level_values(0):
            return None
        history = frame[ticker]
    else:
        history = frame
    if "Close" not in history:
        return None
    return history.dropna(subset=["Close"])


def _change_pct(history: pd.DataFrame | None) -> float | None:
    if history is None or len(history) < 2:
        return None
    latest = float(history["Close"].iloc[-1])
    previous = float(history["Close"].iloc[-2])
    if previous <= 0:
        return None
    return (latest - previous) / previous * 100


def _load_quotes(symbols: list[str]) -> dict[str, dict[str, float]]:
    if not symbols:
        return {}
    import yfinance as yf

    frame = yf.download(
        symbols,
        period="5d",
        group_by="ticker",
        auto_adjust=True,
        progress=False,
        threads=True,
    )
    quotes: dict[str, dict[str, float]] = {}
    for symbol in symbols:
        history = _ticker_history(frame, symbol)
        change = _change_pct(history)
        if change is None:
            continue
        latest = history.iloc[-1]
        close = float(latest["Close"])
        volume = float(latest.get("Volume") or 0.0)
        quotes[symbol] = {
            "change_pct": round(change, 2),
            "amount": round(close * volume, 0),
        }
    return quotes
