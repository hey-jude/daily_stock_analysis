# -*- coding: utf-8 -*-
"""Documentation contract checks for the inferred LLM model default."""

from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
GUIDE_PATHS = (
    PROJECT_ROOT / "docs" / "LLM_CONFIG_GUIDE.md",
    PROJECT_ROOT / "docs" / "LLM_CONFIG_GUIDE_EN.md",
)


def test_bilingual_llm_guides_match_inferred_deepseek_default() -> None:
    for path in GUIDE_PATHS:
        guide = path.read_text(encoding="utf-8")
        assert "deepseek/deepseek-flash" in guide

        inferred_default = (
            guide.split("仅配置 DeepSeek Key", 1)[1].split("；", 1)[0]
            if path.name == "LLM_CONFIG_GUIDE.md"
            else guide.split("A DeepSeek key alone", 1)[1].split(";", 1)[0]
        )
        assert "deepseek/deepseek-flash" in inferred_default
        assert "deepseek/deepseek-v4-flash" not in inferred_default

        example_default = (
            guide.split("*仅填这一行时", 1)[1].split("*", 1)[0]
            if path.name == "LLM_CONFIG_GUIDE.md"
            else guide.split("*With only this line", 1)[1].split("*", 1)[0]
        )
        assert "deepseek/deepseek-flash" in example_default
        assert "deepseek/deepseek-v4-flash" not in example_default
