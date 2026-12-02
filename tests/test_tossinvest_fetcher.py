# -*- coding: utf-8 -*-
"""Tests for the Korean realtime quote source backed by the tossctl CLI."""

import json
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from data_provider.base import DataFetcherManager
from data_provider.realtime_types import RealtimeSource, UnifiedRealtimeQuote
from data_provider.tossinvest_fetcher import TossinvestFetcher

SAMSUNG_PAYLOAD = {
    "symbol": "005930",
    "name": "삼성전자",
    "market_code": "KSP",
    "currency": "KRW",
    "reference_price": 189400,
    "last": 169800,
    "change": -19600,
    "change_rate": -0.10348468848996832,
    "volume": 31568128,
    "open": 181600,
    "high": 182300,
    "low": 169100,
    "high_52w": 380000,
    "low_52w": 99300,
    "market_cap": 992698107638400,
    "trading_value": 5480660761700,
    "fetched_at": "2026-11-25T08:24:12.401225Z",
}


def _cli_result(payload, returncode=0, stderr=""):
    return SimpleNamespace(
        returncode=returncode,
        stdout=json.dumps(payload),
        stderr=stderr,
    )


class TestTossinvestQuoteMapping(unittest.TestCase):
    def test_maps_tossctl_json_to_unified_quote(self):
        fetcher = TossinvestFetcher(cli_path="/usr/local/bin/tossctl")
        with patch(
            "data_provider.tossinvest_fetcher.subprocess.run",
            return_value=_cli_result(SAMSUNG_PAYLOAD),
        ) as run:
            quote = fetcher.get_realtime_quote("005930.KS")

        self.assertIsNotNone(quote)
        self.assertEqual(
            run.call_args[0][0],
            [
                "/usr/local/bin/tossctl", "quote", "get", "005930",
                "--backend", "openapi", "--output", "json",
            ],
        )
        self.assertEqual(quote.source, RealtimeSource.TOSSINVEST)
        self.assertEqual(quote.market, "kr")
        self.assertEqual(quote.currency, "KRW")
        self.assertEqual(quote.name, "삼성전자")
        self.assertEqual(quote.price, 169800)
        self.assertAlmostEqual(quote.change_pct, -10.348468848996832)
        self.assertEqual(quote.change_amount, -19600)
        self.assertEqual(quote.pre_close, 189400)
        self.assertEqual(quote.volume, 31568128)
        self.assertEqual(quote.amount, 5480660761700)
        self.assertEqual(quote.open_price, 181600)
        self.assertEqual(quote.high, 182300)
        self.assertEqual(quote.low, 169100)
        self.assertEqual(quote.total_mv, 992698107638400)
        self.assertEqual(quote.high_52w, 380000)
        self.assertEqual(quote.low_52w, 99300)
        # CLI 조회 시각은 체결 시각이 아니므로 신선도 판정에 쓰지 않는다.
        self.assertIsNone(quote.provider_timestamp)

    def test_defaults_missing_korean_currency_to_krw(self):
        quote = TossinvestFetcher._to_quote("005930.KS", {"last": 100})
        self.assertEqual(quote.currency, "KRW")

    def test_ignores_non_korean_symbols(self):
        fetcher = TossinvestFetcher(cli_path="/usr/local/bin/tossctl")
        with patch("data_provider.tossinvest_fetcher.subprocess.run") as run:
            self.assertIsNone(fetcher.get_realtime_quote("600519"))
            self.assertIsNone(fetcher.get_realtime_quote("SPX"))
        run.assert_not_called()

    def test_maps_us_quote_currency_and_market(self):
        fetcher = TossinvestFetcher(cli_path="/usr/local/bin/tossctl")
        with patch(
            "data_provider.tossinvest_fetcher.subprocess.run",
            return_value=_cli_result({"symbol": "AAPL", "currency": "USD", "last": 351.2}),
        ):
            quote = fetcher.get_realtime_quote("AAPL")
        self.assertIsNotNone(quote)
        self.assertEqual(quote.market, "us")
        self.assertEqual(quote.currency, "USD")
        self.assertEqual(quote.price, 351.2)

    def test_defaults_missing_us_currency_to_usd(self):
        quote = TossinvestFetcher._to_quote("AAPL", {"last": 351.2})
        self.assertEqual(quote.currency, "USD")

    def test_ignores_us_index_and_option_symbols(self):
        fetcher = TossinvestFetcher(cli_path="/usr/local/bin/tossctl")
        with patch("data_provider.tossinvest_fetcher.subprocess.run") as run:
            self.assertIsNone(fetcher.get_realtime_quote("SPX"))
            self.assertIsNone(fetcher.get_realtime_quote("OPT_AAPL260805C00230000_20260722"))
        run.assert_not_called()

    def test_returns_none_when_cli_fails(self):
        fetcher = TossinvestFetcher(cli_path="/usr/local/bin/tossctl")
        with patch(
            "data_provider.tossinvest_fetcher.subprocess.run",
            return_value=_cli_result({"error": "boom"}, returncode=1, stderr="boom"),
        ):
            self.assertIsNone(fetcher.get_realtime_quote("005930.KS"))

    def test_returns_none_on_unparsable_output(self):
        fetcher = TossinvestFetcher(cli_path="/usr/local/bin/tossctl")
        bad = SimpleNamespace(returncode=0, stdout="not json", stderr="")
        with patch("data_provider.tossinvest_fetcher.subprocess.run", return_value=bad):
            self.assertIsNone(fetcher.get_realtime_quote("005930.KS"))

    def test_stays_out_of_daily_data_routes(self):
        fetcher = TossinvestFetcher(cli_path="/usr/local/bin/tossctl")
        self.assertFalse(fetcher.is_available_for_request("daily_data"))
        self.assertTrue(fetcher.is_available_for_request("realtime_quote"))

    def test_unavailable_without_cli_binary(self):
        with patch("data_provider.tossinvest_fetcher.shutil.which", return_value=None):
            fetcher = TossinvestFetcher()
        self.assertFalse(fetcher.is_available_for_request("realtime_quote"))

    def test_missing_configured_path_is_not_available(self):
        fetcher = TossinvestFetcher(cli_path="/nonexistent/tossctl")
        self.assertFalse(fetcher.is_available_for_request("realtime_quote"))


class _DummyFetcher:
    def __init__(self, name, result=None):
        self.name = name
        self.priority = 0
        self.result = result
        self.calls = 0

    def get_realtime_quote(self, *args, **kwargs):
        self.calls += 1
        return self.result


class TestKoreanRealtimeRouting(unittest.TestCase):
    @patch("src.config.get_config")
    def test_live_toss_price_replaces_yfinance_price(self, mock_get_config):
        mock_get_config.return_value = SimpleNamespace(
            enable_realtime_quote=True,
            realtime_cache_ttl=600,
        )
        live = UnifiedRealtimeQuote(
            code="005930.KS", source=RealtimeSource.TOSSINVEST, market="kr",
            currency="KRW", price=170000,
        )
        base = UnifiedRealtimeQuote(
            code="005930.KS", source=RealtimeSource.FALLBACK, market="kr",
            currency="KRW", price=169000, pre_close=189400,
            change_pct=-10.77, change_amount=-20400, volume=22_741_812,
            open_price=178500, high=179900, low=169000,
        )
        toss = _DummyFetcher("TossinvestFetcher", result=live)
        yfinance = _DummyFetcher("YfinanceFetcher", result=base)

        manager = DataFetcherManager(fetchers=[toss, yfinance])
        quote = manager.get_realtime_quote("005930.KS")

        self.assertIs(quote, base)
        self.assertEqual(quote.price, 170000)
        self.assertEqual(quote.source, RealtimeSource.TOSSINVEST)
        # 전일 종가는 yfinance 값을 유지하고 등락률은 최신 가격 기준으로 다시 계산한다.
        self.assertEqual(quote.pre_close, 189400)
        self.assertEqual(quote.change_amount, 170000 - 189400)
        self.assertAlmostEqual(quote.change_pct, (170000 - 189400) / 189400 * 100)
        self.assertEqual(quote.volume, 22_741_812)
        self.assertEqual(quote.high, 179900)
        self.assertEqual(toss.calls, 1)
        self.assertEqual(yfinance.calls, 1)

    @patch("src.config.get_config")
    def test_clears_stale_change_when_previous_close_is_missing_or_zero(self, mock_get_config):
        mock_get_config.return_value = SimpleNamespace(
            enable_realtime_quote=True,
            realtime_cache_ttl=600,
        )
        for pre_close in (None, 0):
            with self.subTest(pre_close=pre_close):
                live = UnifiedRealtimeQuote(
                    code="005930.KS", source=RealtimeSource.TOSSINVEST, market="kr",
                    currency="KRW", price=170000,
                )
                base = UnifiedRealtimeQuote(
                    code="005930.KS", source=RealtimeSource.FALLBACK, market="kr",
                    currency="KRW", price=169000, pre_close=pre_close,
                    change_pct=-10.77, change_amount=-20400,
                )
                manager = DataFetcherManager(fetchers=[
                    _DummyFetcher("TossinvestFetcher", live),
                    _DummyFetcher("YfinanceFetcher", base),
                ])
                quote = manager.get_realtime_quote("005930.KS")
                self.assertIsNone(quote.change_amount)
                self.assertIsNone(quote.change_pct)

    @patch("src.config.get_config")
    def test_uses_toss_price_when_yfinance_fails(self, mock_get_config):
        mock_get_config.return_value = SimpleNamespace(
            enable_realtime_quote=True,
            realtime_cache_ttl=600,
        )
        live = UnifiedRealtimeQuote(
            code="005930.KS", source=RealtimeSource.TOSSINVEST, market="kr",
            currency="KRW", price=170000,
        )
        toss = _DummyFetcher("TossinvestFetcher", result=live)
        yfinance = _DummyFetcher("YfinanceFetcher", result=None)

        manager = DataFetcherManager(fetchers=[toss, yfinance])
        quote = manager.get_realtime_quote("005930.KS")

        self.assertIs(quote, live)
        self.assertEqual(quote.price, 170000)

    @patch("src.config.get_config")
    def test_falls_back_to_yfinance_quote_when_toss_fails(self, mock_get_config):
        mock_get_config.return_value = SimpleNamespace(
            enable_realtime_quote=True,
            realtime_cache_ttl=600,
        )
        base = UnifiedRealtimeQuote(
            code="005930.KS", source=RealtimeSource.FALLBACK, market="kr",
            currency="KRW", price=169000, pre_close=189400,
        )
        toss = _DummyFetcher("TossinvestFetcher", result=None)
        yfinance = _DummyFetcher("YfinanceFetcher", result=base)

        manager = DataFetcherManager(fetchers=[toss, yfinance])
        quote = manager.get_realtime_quote("005930.KS")

        self.assertIs(quote, base)
        self.assertEqual(quote.price, 169000)
        self.assertEqual(quote.source, RealtimeSource.FALLBACK)


class TestUSRealtimeRouting(unittest.TestCase):
    @patch("src.config.get_config")
    def test_toss_is_primary_and_existing_route_supplies_remaining_fields(self, mock_get_config):
        mock_get_config.return_value = SimpleNamespace(
            enable_realtime_quote=True,
            realtime_cache_ttl=600,
        )
        live = UnifiedRealtimeQuote(
            code="AAPL", source=RealtimeSource.TOSSINVEST, market="us",
            currency="USD", price=351.2,
        )
        fallback = UnifiedRealtimeQuote(
            code="AAPL", source=RealtimeSource.FALLBACK, market="us",
            currency="USD", price=350.0, pre_close=348.0, volume=1000,
        )
        toss = _DummyFetcher("TossinvestFetcher", live)
        yf = _DummyFetcher("YfinanceFetcher", fallback)
        manager = DataFetcherManager(fetchers=[toss, yf])
        quote = manager.get_realtime_quote("AAPL")
        self.assertEqual((quote.source, quote.price, quote.pre_close, quote.volume),
                         (RealtimeSource.TOSSINVEST, 351.2, 348.0, 1000))
        self.assertEqual((toss.calls, yf.calls), (1, 1))

    @patch("src.config.get_config")
    def test_toss_failure_preserves_existing_longbridge_priority(self, mock_get_config):
        mock_get_config.return_value = SimpleNamespace(
            enable_realtime_quote=True,
            realtime_cache_ttl=600,
        )
        toss = _DummyFetcher("TossinvestFetcher", None)
        longbridge_quote = UnifiedRealtimeQuote(
            code="AAPL", source=RealtimeSource.FALLBACK, market="us",
            currency="USD", price=350.0,
        )
        longbridge = _DummyFetcher("LongbridgeFetcher", longbridge_quote)
        yf = _DummyFetcher("YfinanceFetcher", None)
        manager = DataFetcherManager(fetchers=[toss, longbridge, yf])
        manager._longbridge_preferred = lambda capability="realtime_quote": True
        quote = manager.get_realtime_quote("AAPL")
        self.assertIs(quote, longbridge_quote)
        self.assertEqual((toss.calls, longbridge.calls), (1, 1))


if __name__ == "__main__":
    unittest.main()
