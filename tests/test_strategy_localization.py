from pathlib import Path

import src.agent.skills.base as skill_base
from src.agent.protocols import AgentContext
from src.agent.skills.base import Skill, SkillManager, load_skill_from_yaml
from src.agent.skills.skill_agent import SkillAgent


STRATEGIES = Path(__file__).resolve().parents[1] / "strategies"


def test_builtin_strategy_instructions_are_bilingual_and_render_in_manager():
    manager = SkillManager()
    assert manager.load_builtin_skills() == 20
    manager.activate(["dragon_head"])
    skill = manager.get("dragon_head")

    for language in ("zh", "en"):
        assert skill.instructions in manager.get_skill_instructions(language)
    assert skill.instructions_ko in manager.get_skill_instructions("ko")
    assert skill.instructions != skill.instructions_ko


def test_skill_agent_selects_localized_builtin_instructions():
    manager = SkillManager()
    manager.load_builtin_skills()
    skill = manager.get("dragon_head")
    agent = SkillAgent.__new__(SkillAgent)
    agent.skill_id = "dragon_head"
    agent._skill = skill
    agent._format_json_output_language_instruction = lambda *args, **kwargs: ""

    for language in ("zh", "en"):
        assert skill.instructions in agent.system_prompt(AgentContext(meta={"report_language": language}))
    assert skill.instructions_ko in agent.system_prompt(AgentContext(meta={"report_language": "ko"}))


def test_builtin_without_korean_instructions_falls_back_to_original():
    skill = Skill("demo", "示例", "description", "原始中文", source="builtin")
    manager = SkillManager()
    manager.register(skill)
    manager.activate(["demo"])
    assert "原始中文" in manager.get_skill_instructions("ko")

    agent = SkillAgent.__new__(SkillAgent)
    agent.skill_id = "demo"
    agent._skill = skill
    agent._format_json_output_language_instruction = lambda *args, **kwargs: ""
    assert "原始中文" in agent.system_prompt(AgentContext(meta={"report_language": "ko"}))


def test_custom_yaml_ignores_optional_korean_instructions(tmp_path):
    path = tmp_path / "custom.yaml"
    path.write_text(
        "name: custom\ndisplay_name: Custom\ndescription: demo\n"
        "instructions: Original\ninstructions_ko: Korean\n",
        encoding="utf-8",
    )
    skill = load_skill_from_yaml(path)
    assert skill.instructions_ko == ""
    manager = SkillManager()
    manager.register(skill)
    manager.activate(["custom"])
    assert "Original" in manager.get_skill_instructions("ko")


def test_builtin_loader_keeps_markdown_bundles_and_limits_korean_yaml_metadata(tmp_path, monkeypatch):
    strategies = tmp_path / "strategies"
    bundle = strategies / "markdown_skill"
    bundle.mkdir(parents=True)
    (strategies / "bilingual.yaml").write_text(
        "name: bilingual\ndisplay_name: Bilingual\ndescription: demo\n"
        "instructions: Chinese\ninstructions_ko: Korean\n",
        encoding="utf-8",
    )
    (bundle / "SKILL.md").write_text(
        "---\nname: markdown_skill\ndisplay_name: Markdown\n"
        "description: bundle\ninstructions_ko: Must be ignored\n---\nMarkdown body\n",
        encoding="utf-8",
    )
    monkeypatch.setattr(skill_base, "_BUILTIN_SKILLS_DIR", strategies)

    manager = SkillManager()
    assert manager.load_builtin_skills() == 2
    assert manager.get("markdown_skill").instructions == "Markdown body"
    assert manager.get("markdown_skill").instructions_ko == ""
    assert manager.get("bilingual").instructions_ko == "Korean"


def test_all_builtin_strategies_have_korean_instructions():
    manager = SkillManager()
    assert manager.load_builtin_skills() == 20
    assert all(skill.instructions_ko.strip() for skill in manager.list_skills())
