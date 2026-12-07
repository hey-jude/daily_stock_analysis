# -*- coding: utf-8 -*-
"""Offline tests for the US sector hotspot provider."""

from types import SimpleNamespace

import pandas as pd
import pytest

from src.services.screening.hotspot import discover_hotspots
from src.services.screening.hotspot_us import DsaUsSectorHotspotProvider


def _history(pct: float) -> pd.DataFrame:
    return pd.DataFrame(
        {"Close": [100.0, 100.0 * (1 + pct / 100)], "Volume": [1.0, 2.0]},
        index=[0, 1],
    )


def _download(pct_by_ticker: dict[str, float]):
    def fake_download(tickers, **_kwargs):
        if isinstance(tickers, str):
            tickers = [tickers]
        return pd.concat({ticker: _history(pct_by_ticker.get(ticker, 0.5)) for ticker in tickers}, axis=1)

    return fake_download


def test_us_sector_provider_ranks_sectors_and_lists_holdings(monkeypatch):
    import yfinance

    monkeypatch.setattr(yfinance, "download", _download({"XLE": 3.0, "XLK": 1.0}))
    monkeypatch.setattr(
        yfinance,
        "Ticker",
        lambda _symbol: SimpleNamespace(
            funds_data=SimpleNamespace(
                top_holdings=pd.DataFrame({"Name": ["Apple Inc."]}, index=["AAPL"]),
            )
        ),
    )

    provider = DsaUsSectorHotspotProvider()
    boards = provider.stock_board_industry_name_em()

    assert list(boards.columns) == ["topic", "rank", "change_pct"]
    assert len(boards) == 11
    assert boards.iloc[0]["topic"] == "Energy"
    assert boards.iloc[0]["rank"] == 1

    stocks = provider.stock_board_industry_cons_em("Technology")
    assert list(stocks["code"]) == ["AAPL"]
    assert stocks.iloc[0]["name"] == "Apple Inc."
    assert stocks.iloc[0]["change_pct"] == pytest.approx(0.5)


class _FakeUsProvider:
    """Duck-typed provider that skips yfinance entirely."""

    _hotspot_us_tickers = True

    def stock_board_concept_name_em(self):
        return pd.DataFrame()

    def stock_board_industry_name_em(self):
        return pd.DataFrame([{"topic": "Technology", "rank": 1, "change_pct": 2.0}])

    def stock_board_industry_cons_em(self, symbol=""):
        assert symbol == "Technology"
        return pd.DataFrame([
            {"code": "BRK-B", "name": "Berkshire Hathaway", "change_pct": 1.0, "amount": 1.0e9},
            {"code": "AAPL", "name": "Apple", "change_pct": 0.5, "amount": 2.0e9},
        ])


def test_discover_hotspots_keeps_us_tickers():
    results = discover_hotspots(provider=_FakeUsProvider(), top=1)

    assert len(results) == 1
    assert results[0].topic == "Technology"
    codes = [stock.code for stock in results[0].leader_stocks]
    assert "BRK-B" in codes
    assert "AAPL" in codes
