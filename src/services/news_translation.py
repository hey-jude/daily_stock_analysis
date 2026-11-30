"""Best-effort Korean translation for persisted news intelligence."""

import asyncio
import concurrent.futures
import logging
import re
import threading
import time
from dataclasses import replace
from typing import Any, Dict, Mapping

import requests

from src.search_service import SearchResponse

logger = logging.getLogger(__name__)
_BING_TRANSLATE_URL = "https://www.bing.com/ttranslatev3"
_TRANSLATION_TIMEOUT = 2
_BATCH_BUDGET = 8
_MAX_TRANSLATIONS = 40
_GOOGLE_EXECUTOR = concurrent.futures.ThreadPoolExecutor(max_workers=1, thread_name_prefix="news-google-translate")
_GOOGLE_SLOT = threading.Lock()
_GOOGLE_CONCURRENCY = 8


def _translate_with_bing(texts, deadline):
    session = requests.Session()
    headers = {"User-Agent": "Mozilla/5.0", "Referer": "https://www.bing.com/translator"}
    try:
        page = session.get("https://www.bing.com/translator", headers=headers,
                           timeout=min(_TRANSLATION_TIMEOUT, max(0.1, deadline - time.monotonic())))
        page.raise_for_status()
        match = re.search(r'IG:"([^"]+)"', page.text)
        if not match:
            raise ValueError("Bing translator page did not provide an IG session value")
        abuse = re.search(r"params_AbusePreventionHelper\s*=\s*\[(\d+)\s*,\s*\"([^\"]+)\"", page.text)
        if not abuse:
            raise ValueError("Bing translator page did not provide an abuse-prevention key")
        headers["Origin"] = "https://www.bing.com"
        url = f"{_BING_TRANSLATE_URL}?isVertical=1&IG={match.group(1)}&IID=translator"
        results = []
        for text in texts:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise TimeoutError("Bing translation batch deadline exceeded")
            response = session.post(url, data={
                "fromLang": "auto-detect", "to": "ko", "text": text,
                "token": abuse.group(2), "key": abuse.group(1),
            },
                                   headers=headers, timeout=min(_TRANSLATION_TIMEOUT, remaining))
            response.raise_for_status()
            payload = response.json()
            value = payload[0]["translations"][0]["text"]
            if not isinstance(value, str) or not value.strip():
                raise ValueError("Bing returned an empty translation")
            results.append(value.strip())
        return results
    finally:
        session.close()


async def _google_translation_async(texts):
    from googletrans import Translator

    # googletrans sends one HTTP request per text, so translating a list
    # sequentially cannot fit a single-request timeout. Run them concurrently.
    translator = Translator(timeout=_TRANSLATION_TIMEOUT)
    gate = asyncio.Semaphore(_GOOGLE_CONCURRENCY)

    async def translate_one(text):
        async with gate:
            result = await translator.translate(text, dest="ko")
            value = (getattr(result, "text", "") or "").strip()
            if not value:
                raise ValueError("googletrans returned an empty translation")
            return value

    rounds = max(1, -(-len(texts) // _GOOGLE_CONCURRENCY))
    timeout = _TRANSLATION_TIMEOUT * rounds * 2
    try:
        results = await asyncio.wait_for(
            asyncio.gather(*(translate_one(text) for text in texts), return_exceptions=True),
            timeout=timeout,
        )
    finally:
        await translator.client.aclose()
    # Keep the fields that did translate; a throttled field must not drop the batch.
    return [value if isinstance(value, str) else "" for value in results]


def _run_google_batch(texts, deadline):
    if not _GOOGLE_SLOT.acquire(blocking=False):
        raise RuntimeError("Google translation is already running")
    coroutine = _google_translation_async(texts)
    try:
        future = _GOOGLE_EXECUTOR.submit(asyncio.run, coroutine)
    except BaseException:
        coroutine.close()
        _GOOGLE_SLOT.release()
        raise
    future.add_done_callback(lambda _: _GOOGLE_SLOT.release())
    return future.result(timeout=max(0.01, deadline - time.monotonic()))


def attach_korean_translations(responses: Mapping[str, Any]) -> Dict[str, Any]:
    """Attach Korean field translations without changing original news fields."""
    try:
        from src.config import get_config
        from src.report_language import normalize_report_language

        if normalize_report_language(get_config().report_language) != "ko":
            return responses
    except Exception as exc:
        logger.warning("Korean news translation configuration failed; keeping original responses: %s", exc)
        return responses

    items = {}
    for response in responses.values():
        for item in getattr(response, "results", ()) or ():
            title = getattr(item, "title", "") or ""
            snippet = getattr(item, "snippet", "") or ""
            text = f"{title} {snippet}"
            if not title or (re.search(r"[\uac00-\ud7af]", text) and not re.search(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]", text)):
                continue
            key = getattr(item, "url", None) or title
            items.setdefault(key, item)
            if len(items) == _MAX_TRANSLATIONS // 2:
                break
        if len(items) == _MAX_TRANSLATIONS // 2:
            break
    if not items:
        return responses

    fields = []
    field_indexes = {}
    for key, item in items.items():
        for text in (item.title, (item.snippet or "")[:400]):
            field_indexes.setdefault(key, []).append(len(fields) if text else None)
            if text and len(fields) < _MAX_TRANSLATIONS:
                fields.append(text)

    values = [""] * len(fields)
    deadline = time.monotonic() + _BATCH_BUDGET
    try:
        values = _translate_with_bing(fields, deadline)
    except Exception as exc:
        logger.debug("Bing translation batch failed; switching to Google: %s", exc)
        try:
            values = _run_google_batch(fields, deadline)
        except Exception as google_exc:
            logger.debug("Google translation batch failed; keeping originals: %s", google_exc)

    translated_by_key = {}
    for key, indexes in field_indexes.items():
        translated_by_key[key] = [values[i] if i is not None and i < len(values) else "" for i in indexes]

    copied = {}
    for dimension, response in responses.items():
        if not isinstance(response, SearchResponse):
            return responses
        results = []
        for item in response.results:
            title_ko, snippet_ko = translated_by_key.get(
                getattr(item, "url", None) or item.title, ("", "")
            )
            results.append(replace(
                item,
                title_ko=title_ko or getattr(item, "title_ko", None),
                snippet_ko=snippet_ko or getattr(item, "snippet_ko", None),
            ))
        copied[dimension] = replace(response, results=results)
    return copied
