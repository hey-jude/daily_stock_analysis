# -*- coding: utf-8 -*-
"""
TossinvestFetcher - 한국 주식 실시간 시세 보조 소스

tossctl(tossinvest-cli) CLI의 JSON 출력을 읽어 한국 종목 실시간 시세를 보강한다.
일봉 데이터는 제공하지 않으며, CLI가 설치되어 있지 않으면 라우팅에서 제외된다.

공식 Open API 백엔드만 사용한다. 토스증권 Open API credentials는 tossctl에
별도로 설정해야 하며, WTS 비공식 API로는 자동 전환하지 않는다.
"""

import json
import logging
import os
import shutil
import subprocess
from typing import Any, Dict, Optional

import pandas as pd

from .base import BaseFetcher, DataFetchError, _is_kr_market
from .realtime_types import (
    RealtimeSource,
    UnifiedRealtimeQuote,
    safe_float,
    safe_int,
)

logger = logging.getLogger(__name__)


class TossinvestFetcher(BaseFetcher):
    """토스증권 시세 조회(tossctl) 기반 한국 주식 실시간 시세 소스."""

    name = "TossinvestFetcher"
    priority = 0

    def __init__(self, cli_path: Optional[str] = None, timeout: float = 5.0):
        candidate = cli_path or shutil.which("tossctl")
        self._cli_path = candidate if candidate and os.path.exists(candidate) else None
        self.timeout = timeout

    def is_available_for_request(self, capability: str = "") -> bool:
        """일봉 경로에는 참여하지 않고, tossctl 실행 파일이 있을 때만 사용한다."""
        if capability == "daily_data":
            return False
        return bool(self._cli_path)

    def _fetch_raw_data(self, stock_code: str, start_date: str, end_date: str) -> pd.DataFrame:
        raise DataFetchError("TossinvestFetcher 는 일봉 데이터를 제공하지 않습니다")

    def _normalize_data(self, df: pd.DataFrame, stock_code: str) -> pd.DataFrame:
        raise DataFetchError("TossinvestFetcher 는 일봉 데이터를 제공하지 않습니다")

    def get_realtime_quote(self, stock_code: str) -> Optional[UnifiedRealtimeQuote]:
        is_kr = _is_kr_market(stock_code)
        is_us = self._is_us_symbol(stock_code)
        if not self._cli_path or not (is_kr or is_us):
            return None

        symbol = stock_code.strip().split(".")[0].upper()
        if is_kr and not (symbol.isdigit() and len(symbol) == 6):
            return None

        payload = self._run_cli(symbol)
        if not payload:
            return None
        return self._to_quote(stock_code, payload)

    @staticmethod
    def _is_us_symbol(stock_code: str) -> bool:
        code = stock_code.strip().upper()
        from .us_index_mapping import is_us_stock_code

        return is_us_stock_code(code) and not code.startswith("OPT_")

    def _run_cli(self, symbol: str) -> Optional[Dict[str, Any]]:
        cmd = [
            self._cli_path, "quote", "get", symbol,
            "--backend", "openapi", "--output", "json",
        ]
        try:
            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=self.timeout,
                check=False,
            )
        except (OSError, subprocess.SubprocessError) as exc:
            logger.debug(f"[Tossinvest] {symbol} tossctl execution failed: {exc}")
            return None

        if result.returncode != 0:
            logger.debug(
                f"[Tossinvest] {symbol} tossctl exit code {result.returncode}: "
                f"{(result.stderr or '').strip()[:200]}"
            )
            return None

        try:
            data = json.loads(result.stdout)
        except (TypeError, ValueError) as exc:
            logger.debug(f"[Tossinvest] {symbol} JSON parse failed: {exc}")
            return None
        return data if isinstance(data, dict) and data.get("last") is not None else None

    @staticmethod
    def _to_quote(stock_code: str, data: Dict[str, Any]) -> Optional[UnifiedRealtimeQuote]:
        price = safe_float(data.get("last"))
        if price is None or price <= 0:
            return None

        change_rate = safe_float(data.get("change_rate"))
        quote = UnifiedRealtimeQuote(
            code=stock_code,
            name=str(data.get("name") or ""),
            source=RealtimeSource.TOSSINVEST,
            market="kr" if _is_kr_market(stock_code) else "us",
            currency=str(data.get("currency") or ("KRW" if _is_kr_market(stock_code) else "USD")),
            price=price,
            change_pct=change_rate * 100 if change_rate is not None else None,
            change_amount=safe_float(data.get("change")),
            volume=safe_int(data.get("volume")),
            amount=safe_float(data.get("trading_value")),
            open_price=safe_float(data.get("open")),
            high=safe_float(data.get("high")),
            low=safe_float(data.get("low")),
            pre_close=safe_float(data.get("reference_price")),
            total_mv=safe_float(data.get("market_cap")),
            high_52w=safe_float(data.get("high_52w")),
            low_52w=safe_float(data.get("low_52w")),
        )
        # tossctl의 fetched_at은 거래소 체결 시각이 아니라 CLI 조회 시각이므로
        # provider_timestamp로 쓰지 않는다(신선도 판정을 위조하지 않기 위해).
        return quote
