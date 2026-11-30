# -*- coding: utf-8 -*-
"""
===================================
A股自选股智能分析系统 - 新闻情报存储单元测试
===================================

职责：
1. 验证新闻情报的保存与去重逻辑
2. 验证无 URL 情况下的兜底去重键
"""

import os
import sqlite3
import tempfile
import unittest

from datetime import datetime
from unittest.mock import patch

from sqlalchemy.exc import OperationalError

from src.config import Config
from src.storage import DatabaseManager, NewsIntel
from src.search_service import SearchResponse, SearchResult
from src.services import news_translation


class NewsIntelStorageTestCase(unittest.TestCase):
    """新闻情报存储测试"""

    def setUp(self) -> None:
        """为每个用例初始化独立数据库"""
        self._temp_dir = tempfile.TemporaryDirectory()
        self._db_path = os.path.join(self._temp_dir.name, "test_news_intel.db")
        os.environ["DATABASE_PATH"] = self._db_path

        # 重置配置与数据库单例，确保使用临时库
        Config._instance = None
        DatabaseManager.reset_instance()
        self.db = DatabaseManager.get_instance()

    def tearDown(self) -> None:
        """清理资源"""
        DatabaseManager.reset_instance()
        self._temp_dir.cleanup()

    def _build_response(self, results) -> SearchResponse:
        """构造 SearchResponse 快捷函数"""
        return SearchResponse(
            query="贵州茅台 最新消息",
            results=results,
            provider="Bocha",
            success=True,
        )

    def test_save_news_intel_with_url_dedup(self) -> None:
        """相同 URL 去重，仅保留一条记录"""
        result = SearchResult(
            title="茅台发布新产品",
            snippet="公司发布新品...",
            url="https://news.example.com/a",
            source="example.com",
            published_date="2025-01-02"
        )
        response = self._build_response([result])

        query_context = {
            "query_id": "task_001",
            "query_source": "bot",
            "requester_platform": "feishu",
            "requester_user_id": "u_123",
            "requester_user_name": "测试用户",
            "requester_chat_id": "c_456",
            "requester_message_id": "m_789",
            "requester_query": "/analyze 600519",
        }

        saved_first = self.db.save_news_intel(
            code="600519",
            name="贵州茅台",
            dimension="latest_news",
            query=response.query,
            response=response,
            query_context=query_context
        )
        saved_second = self.db.save_news_intel(
            code="600519",
            name="贵州茅台",
            dimension="latest_news",
            query=response.query,
            response=response,
            query_context=query_context
        )

        self.assertEqual(saved_first, 1)
        self.assertEqual(saved_second, 0)

        with self.db.get_session() as session:
            total = session.query(NewsIntel).count()
            row = session.query(NewsIntel).first()
        self.assertEqual(total, 1)
        if row is None:
            self.fail("未找到保存的新闻记录")
        self.assertEqual(row.query_id, "task_001")
        self.assertEqual(row.requester_user_name, "测试用户")

    def test_korean_translation_persists_and_updates_without_being_cleared(self) -> None:
        result = SearchResult(
            title="Company earnings",
            snippet="Revenue increased",
            url="https://news.example.com/translated",
            source="example.com",
            title_ko="회사 실적",
            snippet_ko="매출 증가",
        )
        response = self._build_response([result])
        self.db.save_news_intel("600519", "贵州茅台", "latest_news", response.query, response)

        with self.db.get_session() as session:
            row = session.query(NewsIntel).filter_by(url=result.url).one()
            self.assertEqual(row.title_ko, "회사 실적")
            self.assertEqual(row.snippet_ko, "매출 증가")

        result.title_ko = None
        result.snippet_ko = None
        self.db.save_news_intel("600519", "贵州茅台", "latest_news", response.query, response)
        with self.db.get_session() as session:
            row = session.query(NewsIntel).filter_by(url=result.url).one()
            self.assertEqual(row.title_ko, "회사 실적")

        result.title_ko = "새 번역"
        result.snippet_ko = "새 요약"
        self.db.save_news_intel("600519", "贵州茅台", "latest_news", response.query, response)
        with self.db.get_session() as session:
            row = session.query(NewsIntel).filter_by(url=result.url).one()
            self.assertEqual(row.title_ko, "새 번역")
            self.assertEqual(row.snippet_ko, "새 요약")

    def test_translation_saves_original_and_korean_fields_to_sqlite(self) -> None:
        response = self._build_response([SearchResult(
            title="Original headline",
            snippet="Original summary",
            url="https://news.example.com/original-and-translation",
            source="example.com",
        )])
        with patch("src.config.get_config", return_value=type("Config", (), {"report_language": "ko"})()), patch.object(
            news_translation, "_translate_with_bing", return_value=["한국어 제목", "한국어 요약"]
        ), patch.object(news_translation, "_run_google_batch"):
            translated = news_translation.attach_korean_translations({"latest_news": response})["latest_news"]

        self.db.save_news_intel("600519", "贵州茅台", "latest_news", translated.query, translated)
        with self.db.get_session() as session:
            row = session.query(NewsIntel).filter_by(url="https://news.example.com/original-and-translation").one()
            self.assertEqual(row.title, "Original headline")
            self.assertEqual(row.snippet, "Original summary")
            self.assertEqual(row.title_ko, "한국어 제목")
            self.assertEqual(row.snippet_ko, "한국어 요약")

    def test_unavailable_translators_still_save_original_news_to_sqlite(self) -> None:
        response = self._build_response([SearchResult(
            title="Original headline despite outages",
            snippet="Original summary remains analyzable",
            url="https://news.example.com/translation-outage",
            source="example.com",
        )])
        with patch("src.config.get_config", return_value=type("Config", (), {"report_language": "ko"})()), patch.object(
            news_translation, "_translate_with_bing", side_effect=RuntimeError("Bing unavailable")
        ), patch.object(
            news_translation, "_run_google_batch", side_effect=ImportError("googletrans unavailable")
        ):
            translated = news_translation.attach_korean_translations({"latest_news": response})["latest_news"]

        saved = self.db.save_news_intel("600519", "贵州茅台", "latest_news", translated.query, translated)
        self.assertEqual(saved, 1)
        with self.db.get_session() as session:
            row = session.query(NewsIntel).filter_by(url="https://news.example.com/translation-outage").one()
            self.assertEqual(row.title, "Original headline despite outages")
            self.assertEqual(row.snippet, "Original summary remains analyzable")
            self.assertIsNone(row.title_ko)
            self.assertIsNone(row.snippet_ko)

    def test_save_news_intel_without_url_fallback_key(self) -> None:
        """无 URL 时使用兜底键去重"""
        result = SearchResult(
            title="茅台业绩预告",
            snippet="业绩大幅增长...",
            url="",
            source="example.com",
            published_date="2025-01-03"
        )
        response = self._build_response([result])

        saved_first = self.db.save_news_intel(
            code="600519",
            name="贵州茅台",
            dimension="earnings",
            query=response.query,
            response=response
        )
        saved_second = self.db.save_news_intel(
            code="600519",
            name="贵州茅台",
            dimension="earnings",
            query=response.query,
            response=response
        )

        self.assertEqual(saved_first, 1)
        self.assertEqual(saved_second, 0)

        with self.db.get_session() as session:
            row = session.query(NewsIntel).first()
            if row is None:
                self.fail("未找到保存的新闻记录")
            self.assertTrue(row.url.startswith("no-url:"))

    def test_get_recent_news(self) -> None:
        """可按时间范围查询最新新闻"""
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        result = SearchResult(
            title="茅台股价震荡",
            snippet="盘中波动较大...",
            url="https://news.example.com/b",
            source="example.com",
            published_date=now
        )
        response = self._build_response([result])

        self.db.save_news_intel(
            code="600519",
            name="贵州茅台",
            dimension="market_analysis",
            query=response.query,
            response=response
        )

        recent_news = self.db.get_recent_news(code="600519", days=7, limit=10)
        self.assertEqual(len(recent_news), 1)
        self.assertEqual(recent_news[0].title, "茅台股价震荡")

    def test_save_news_intel_retries_on_sqlite_locked_execute(self) -> None:
        result = SearchResult(
            title="茅台锁竞争重试",
            snippet="模拟 SQLite locked...",
            url="https://news.example.com/retry",
            source="example.com",
            published_date="2025-01-05",
        )
        response = self._build_response([result])

        first_session = self.db.get_session()
        second_session = self.db.get_session()
        stmt_exc = OperationalError(
            "COMMIT",
            None,
            sqlite3.OperationalError("database is locked"),
        )

        with patch.object(self.db, "get_session", side_effect=[first_session, second_session]):
            with patch.object(first_session, "execute", side_effect=stmt_exc):
                with patch("src.storage.time.sleep") as mock_sleep:
                    saved_count = self.db.save_news_intel(
                        code="600519",
                        name="贵州茅台",
                        dimension="latest_news",
                        query=response.query,
                        response=response,
                    )

        self.assertEqual(saved_count, 1)
        self.assertEqual(mock_sleep.call_count, 1)
        self.assertAlmostEqual(mock_sleep.call_args.args[0], self.db._sqlite_write_retry_base_delay, places=6)

        with self.db.get_session() as session:
            total = session.query(NewsIntel).count()
        self.assertEqual(total, 1)


if __name__ == "__main__":
    unittest.main()
