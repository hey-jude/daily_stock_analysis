# -*- coding: utf-8 -*-
"""Regression tests for pipeline data-fetch error handling."""

from datetime import date, datetime, timezone
import unittest
from unittest.mock import MagicMock, patch

from src.core.pipeline import StockAnalysisPipeline, _stock_log_name


class PipelineFetchErrorTestCase(unittest.TestCase):
    """`fetch_and_save_stock_data` should preserve the original exception."""

    @patch.object(StockAnalysisPipeline, "_resolve_resume_target_date", return_value=date(2026, 11, 25))
    def test_resume_log_localizes_tesla_name(self, _mock_target):
        pipeline = StockAnalysisPipeline.__new__(StockAnalysisPipeline)
        pipeline.fetcher_manager = MagicMock()
        pipeline.fetcher_manager.get_stock_name.return_value = "特斯拉"
        pipeline.db = MagicMock()
        pipeline.db.has_today_data.return_value = True

        with self.assertLogs("src.core.pipeline", level="INFO") as logs:
            self.assertEqual(pipeline.fetch_and_save_stock_data("TSLA"), (True, None))

        self.assertTrue(any("Tesla, Inc.(TSLA) 2026-11-25" in line for line in logs.output))
        pipeline.fetcher_manager.get_daily_data.assert_not_called()

    def test_stock_log_name_uses_trusted_aliases_without_changing_source_name(self):
        source_name = "特斯拉"
        with patch("src.core.pipeline.get_korean_stock_search_names", return_value=(source_name,)), patch(
            "src.core.pipeline.foreign_stock_english_aliases",
            return_value=("Tesla, Inc.", "Tesla"),
        ):
            self.assertEqual(_stock_log_name("TSLA", source_name), "Tesla, Inc.")
        self.assertEqual(source_name, "特斯拉")

    def test_stock_log_name_falls_back_to_code_without_trusted_translation(self):
        with patch("src.core.pipeline.get_korean_stock_search_names", return_value=("贵州茅台",)), patch(
            "src.core.pipeline.foreign_stock_english_aliases", return_value=(),
        ):
            self.assertEqual(_stock_log_name("600519", "贵州茅台"), "600519")

    def test_stock_log_name_prefers_indexed_korean_name(self):
        with patch(
            "src.core.pipeline.get_korean_stock_search_names",
            return_value=("삼성전자", "Samsung Electronics"),
        ):
            self.assertEqual(_stock_log_name("005930.KS", "三星电子"), "삼성전자")

    def test_stock_log_name_retains_non_han_names(self):
        with patch("src.core.pipeline.get_korean_stock_search_names") as korean_names, patch(
            "src.core.pipeline.foreign_stock_english_aliases"
        ) as english_aliases:
            self.assertEqual(_stock_log_name("AAPL", "Apple"), "Apple")
        korean_names.assert_not_called()
        english_aliases.assert_not_called()

    def test_fetch_and_save_handles_stock_name_lookup_failure(self):
        pipeline = StockAnalysisPipeline.__new__(StockAnalysisPipeline)
        pipeline.fetcher_manager = MagicMock()
        pipeline.db = MagicMock()
        pipeline.fetcher_manager.get_stock_name.side_effect = RuntimeError("name lookup failed")

        success, error = StockAnalysisPipeline.fetch_and_save_stock_data(pipeline, "600519")

        self.assertFalse(success)
        self.assertIn("name lookup failed", error or "")

    @patch.object(
        StockAnalysisPipeline,
        "_resolve_resume_target_date",
        return_value=date(2026, 3, 27),
    )
    def test_fetch_and_save_uses_effective_trading_date_for_resume_check(self, _mock_target):
        pipeline = StockAnalysisPipeline.__new__(StockAnalysisPipeline)
        pipeline.fetcher_manager = MagicMock()
        pipeline.db = MagicMock()
        pipeline.fetcher_manager.get_stock_name.return_value = "贵州茅台"
        pipeline.db.has_today_data.return_value = True
        current_time = datetime(2026, 3, 28, 1, 0, tzinfo=timezone.utc)

        success, error = StockAnalysisPipeline.fetch_and_save_stock_data(
            pipeline,
            "600519",
            current_time=current_time,
        )

        self.assertTrue(success)
        self.assertIsNone(error)
        _mock_target.assert_called_once_with(
            "600519", current_time=current_time, analysis_target=None
        )
        pipeline.db.has_today_data.assert_called_once_with("600519", date(2026, 3, 27))
        pipeline.fetcher_manager.get_daily_data.assert_not_called()

    def test_resolve_resume_target_date_normalizes_supported_a_share_formats(self):
        with patch("src.core.pipeline.get_market_for_stock", return_value="cn") as mock_market, patch(
            "src.core.pipeline.get_effective_trading_date",
            return_value=date(2026, 3, 27),
        ) as mock_target:
            for code in ("SH600519", "000001.SZ", "BJ920748"):
                result = StockAnalysisPipeline._resolve_resume_target_date(code)
                self.assertEqual(result, date(2026, 3, 27))

        self.assertEqual(
            [args.args[0] for args in mock_market.call_args_list],
            ["600519", "000001", "920748"],
        )
        self.assertEqual(mock_target.call_count, 3)


if __name__ == "__main__":
    unittest.main()
