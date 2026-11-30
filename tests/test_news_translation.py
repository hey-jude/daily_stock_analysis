import asyncio
from types import SimpleNamespace
from unittest.mock import Mock, patch

from src.search_service import SearchResponse, SearchResult
from src.services import news_translation


def _response(title="Original title", snippet="Original snippet", url="https://example.com/1"):
    return SearchResponse("news", [SearchResult(title, snippet, url, "source")], "test")


def _korean_config():
    return patch("src.config.get_config", return_value=Mock(report_language="ko"))


def test_non_korean_language_returns_original_mapping_without_translation():
    responses = {"news": _response()}
    with patch("src.config.get_config", return_value=Mock(report_language="zh")), patch.object(
        news_translation, "_translate_with_bing"
    ) as translate:
        assert news_translation.attach_korean_translations(responses) is responses
        translate.assert_not_called()


def test_bing_success_translates_title_and_snippet_and_preserves_original():
    responses = {"news": _response()}
    with _korean_config(), patch.object(
        news_translation, "_translate_with_bing", return_value=["번역 제목", "번역 요약"]
    ) as bing, patch.object(news_translation, "_run_google_batch") as google:
        translated = news_translation.attach_korean_translations(responses)
    result = translated["news"].results[0]
    assert (result.title, result.snippet) == ("Original title", "Original snippet")
    assert (result.title_ko, result.snippet_ko) == ("번역 제목", "번역 요약")
    assert bing.call_args.args[0] == ["Original title", "Original snippet"]
    google.assert_not_called()


def test_bing_failure_falls_back_to_google_per_field():
    responses = {"news": _response()}
    with _korean_config(), patch.object(
        news_translation, "_translate_with_bing", side_effect=RuntimeError("Bing down")
    ), patch.object(
        news_translation, "_run_google_batch", return_value=["구글 제목", "구글 요약"]
    ) as google:
        translated = news_translation.attach_korean_translations(responses)
    result = translated["news"].results[0]
    assert result.title_ko == "구글 제목"
    assert result.snippet_ko == "구글 요약"
    assert google.call_count == 1


def test_both_providers_fail_keeps_news_result_and_original_fields():
    responses = {"news": _response()}
    with _korean_config(), patch.object(
        news_translation, "_translate_with_bing", side_effect=RuntimeError("Bing down")
    ), patch.object(news_translation, "_run_google_batch", side_effect=RuntimeError("Google down")):
        translated = news_translation.attach_korean_translations(responses)
    result = translated["news"].results[0]
    assert (result.title, result.snippet, result.url) == (
        "Original title", "Original snippet", "https://example.com/1"
    )
    assert result.title_ko is None and result.snippet_ko is None


def test_duplicate_url_is_translated_once_and_stays_consistent():
    first = _response("Headline", "Summary", "https://example.com/same")
    second = _response("Headline copy", "Summary copy", "https://example.com/same")
    with _korean_config(), patch.object(
        news_translation, "_translate_with_bing", return_value=["제목", "요약"]
    ) as bing:
        translated = news_translation.attach_korean_translations({"first": first, "second": second})
    assert translated["first"].results[0].title_ko == "제목"
    assert translated["second"].results[0].title_ko == "제목"
    assert translated["second"].results[0].title == "Headline copy"
    assert len(bing.call_args.args[0]) == 2


def test_bing_uses_public_page_session_ig_and_finite_timeouts():
    page, translated = Mock(), Mock()
    page.text = 'IG:"session-value"; var params_AbusePreventionHelper = [12345,"public-token",3600000];'
    translated.json.return_value = [{"translations": [{"text": "번역"}]}]
    session = Mock()
    session.get.return_value = page
    session.post.return_value = translated
    with patch.object(news_translation.requests, "Session", return_value=session):
        assert news_translation._translate_with_bing(["Text"], news_translation.time.monotonic() + 5) == ["번역"]
    assert session.get.call_args.kwargs["timeout"] <= news_translation._TRANSLATION_TIMEOUT
    assert "IG=session-value" in session.post.call_args.args[0]
    assert session.post.call_args.kwargs["data"]["key"] == "12345"
    assert session.post.call_args.kwargs["data"]["token"] == "public-token"
    assert session.post.call_args.kwargs["timeout"] <= news_translation._TRANSLATION_TIMEOUT


def test_googletrans_is_safe_inside_running_event_loop_and_uses_single_batch():
    class FakeTranslator:
        def __init__(self, timeout):
            assert timeout == news_translation._TRANSLATION_TIMEOUT
            self.client = SimpleNamespace(aclose=lambda: asyncio.sleep(0))

        async def translate(self, text, dest):
            return SimpleNamespace(text=f"KO {text}")

    with patch.dict("sys.modules", {"googletrans": SimpleNamespace(Translator=FakeTranslator)}):
        async def invoke():
            return await news_translation._google_translation_async(["Text"])

        assert asyncio.run(invoke()) == ["KO Text"]


def test_google_batch_keeps_translated_fields_when_some_requests_fail():
    class FakeTranslator:
        def __init__(self, timeout):
            self.client = SimpleNamespace(aclose=lambda: asyncio.sleep(0))

        async def translate(self, text, dest):
            if "bad" in text:
                raise RuntimeError("429 Too Many Requests")
            return SimpleNamespace(text=f"KO {text}")

    with patch.dict("sys.modules", {"googletrans": SimpleNamespace(Translator=FakeTranslator)}):
        async def invoke():
            return await news_translation._google_translation_async(["good", "bad", "fine"])

        assert asyncio.run(invoke()) == ["KO good", "", "KO fine"]


def test_google_async_batch_timeout_cancels_coroutine_and_closes_client():
    closed = []

    class FakeTranslator:
        def __init__(self, timeout):
            self.client = SimpleNamespace(aclose=lambda: _mark_closed())

        async def translate(self, text, dest):
            await asyncio.sleep(1)

    async def _mark_closed():
        closed.append(True)

    with patch.dict("sys.modules", {"googletrans": SimpleNamespace(Translator=FakeTranslator)}), patch.object(
        news_translation, "_TRANSLATION_TIMEOUT", 0.01
    ):
        try:
            asyncio.run(news_translation._google_translation_async(["Text"]))
        except asyncio.TimeoutError:
            pass
        else:
            raise AssertionError("Google translation should time out")
    assert closed == [True]


def test_google_executor_submission_failure_releases_slot():
    with patch.object(news_translation, "_GOOGLE_EXECUTOR") as executor:
        executor.submit.side_effect = RuntimeError("executor stopped")
        try:
            news_translation._run_google_batch(["Text"], news_translation.time.monotonic() + 1)
        except RuntimeError as exc:
            assert str(exc) == "executor stopped"
        else:
            raise AssertionError("executor submission must fail")
    assert news_translation._GOOGLE_SLOT.acquire(blocking=False)
    news_translation._GOOGLE_SLOT.release()


def test_googletrans_missing_and_both_providers_down_keep_original():
    responses = {"news": _response()}
    with _korean_config(), patch.object(
        news_translation, "_translate_with_bing", side_effect=RuntimeError("Bing unavailable")
    ), patch.object(
        news_translation, "_run_google_batch", side_effect=ImportError("No module named googletrans")
    ):
        translated = news_translation.attach_korean_translations(responses)
    result = translated["news"].results[0]
    assert result.title == "Original title" and result.snippet == "Original snippet"
    assert result.title_ko is None and result.snippet_ko is None
