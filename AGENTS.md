# AGENTS.md

이 문서는 저장소의 AI 협업 규칙을 정의하는 유일한 기준이며, 재작업을 줄이고 변경 사항이 프로젝트 계약과 일치하도록 하는 것이 목적입니다. 이 문서와 실행 가능한 코드/스크립트/워크플로가 일치하지 않으면 실제 실행 내용을 기준으로 삼고, 관련 변경 시 문서도 함께 바로잡습니다.

## 0. 제품 발전 원칙 (덜어내고 핵심 가치에 집중)

- **더하기보다 덜어내기를 우선합니다**: 제품의 주요 흐름은 이미 완성되어 있습니다. 이후 개선은 **수렴, 간소화, 핵심 경험 심화**에 집중하고, 주변 기능·병렬 진입점·중복 템플릿·사용 빈도가 낮은 호환성 옵션을 쌓지 않습니다.
- **필요하고 가치 높은 변경에 집중합니다**: 새 기능은 분명한 사용자 가치를 제공해야 합니다. 기존 기능의 재사용이나 간소화로 해결할 수 있다면 기본적으로 새 옵션, 진입점 또는 별도 템플릿을 추가하지 않습니다.
- **핵심 기능을 단순하고 신뢰성 있게 만듭니다**: 분석 품질, 데이터 및 스케줄링 안정성, 상호작용의 간결성, 문제 해결 효율을 우선 개선합니다. 구성 항목, CLI 매개변수, 페이지 진입점 또는 문서 파일을 추가할 때마다 정말 필요한지, 기존 것을 새것으로 대체해 삭제할 수 있는지 검토합니다.
- **판단의 경계 (과도한 적용 방지)**: 요구사항 계획, Issue 평가 및 PR 검토(`analyze-issue` / `analyze-pr`)에는 ‘필요성 및 덜어내기 평가’를 포함해야 합니다. 단, 이는 **제품 선택에 관한 권고(유지관리자가 결정)**이며, **AI 자동 검토의 필수 병합 차단 조건은 아닙니다**(필수 차단 조건은 §7 참조). 일반적인 Bug 수정, 안정성 개선, 문서 정정 및 명확하고 결합도가 낮은 실용적 개선을 기계적으로 막아서는 안 됩니다.

## 1. 필수 규칙

- 디렉터리 경계를 준수합니다: 백엔드 `src/`, `data_provider/`, `api/`, `bot/`; Web `apps/dsa-web/`; 데스크톱 `apps/dsa-desktop/`; 배포 및 파이프라인 `scripts/`, `.github/workflows/`, `docker/`.
- 명시적인 확인 없이 `git commit`, `git tag`, `git push`를 실행하지 않습니다. commit message는 영어로 작성하며 `Co-Authored-By`를 추가하지 않습니다.
- 비밀 키, 계정, 경로, 모델명, 포트 또는 환경 차이 로직을 하드코딩하지 않습니다. 기존 모듈, 구성 진입점, 스크립트 및 테스트를 우선 재사용하고 병렬 구현을 추가하지 않습니다.
- 기본적으로 안정성을 우선하며 현재 작업과 무관한 리팩터링은 자제합니다. 저장소 작업 트리 안에 `git worktree`를 만들지 않습니다(임시 worktree는 저장소 외부에 둡니다).
- 구성 항목/환경 변수를 추가하거나 변경할 때는 `.env.example` 및 관련 문서를 함께 갱신하고 로컬, Docker, GitHub Actions, API, Web, Desktop에 미치는 영향을 평가합니다.
- 사용자에게 보이는 기능, CLI/API 동작, 배포 방식, 알림 방식 또는 보고서 구조를 변경하면 관련 `docs/*.md`도 함께 갱신합니다(`docs/CHANGELOG.md`는 릴리스 과정에서 취합·보관하므로 일반 PR에서 직접 수정할 필요가 없습니다).
  - `README.md`에는 프로젝트 개요, 핵심 기능 요약, 빠른 시작, 주요 진입점, 후원/협력 등 첫 화면 수준의 정보만 둡니다. 세부 내용은 `docs/*.md`에 작성합니다.
  - 한영 문서 중 하나를 수정할 때 다른 언어 문서도 동기화할지 검토합니다. 동기화하지 않았다면 전달 내용에 이유를 적습니다.
- 보고서 형식, 보고서 렌더링 또는 Web UI를 변경하면 PR 설명에 영향을 받는 보고서/페이지의 스크린샷을 첨부합니다(전후 차이가 있으면 비교 스크린샷을 우선 첨부). 스크린샷을 제공할 수 없다면 이유와 재현 가능한 대체 증거를 적습니다. 일회성 검수용 스크린샷은 저장소에 포함하지 않습니다.
- 실행 로그(`logger.*` / `logging.*`)는 간결한 영어로 통일합니다(`scripts/check_english_logs.py`에서 검사). 사용자에게 표시되는 분석 보고서, 푸시 알림, 봇 응답 및 Web UI는 `REPORT_LANGUAGE` 등 다국어 설정을 계속 지원합니다. 주석과 docstring은 파일의 문맥에 맞게 명확하고 정확하게 작성합니다.

### 1.1 PR 제목 규칙 (차단 조건이 아닌 권고)

- `<유형>: <변경 내용>` 형식을 권장합니다(`fix`/`feat`/`refactor`/`docs`/`chore`/`test`/`ci`). `[codex]`, `codex`, `autocode`, `copilot` 등 도구 접두어는 붙이지 않습니다. 이는 협업을 위한 권고이며 병합 차단 조건은 아닙니다.

### 1.2 기여 품질 기준 및 Review 피드백 수렴

- 기여 품질은 명확한 문제 해결, 영향 범위 최소화, 계약 일관성 유지, 실제 위험 경로 검증을 기준으로 합니다. 패치를 누적하거나 broad fallback/조용한 성능 저하를 추가하거나 실제 위험 계층을 mock 처리하는 테스트는 허용하지 않습니다.
- **사람 검토 기준 (정상 기여자를 번거롭게 하지 않는 경량 방식)**: AI 보조 개발은 환영합니다. 단, 모든 PR은 사람이 diff를 한 줄씩 읽고 핵심 동작을 검증해야 합니다(`docs/CONTRIBUTING.md`, `docs/CONTRIBUTING_EN.md`, `.github/PULL_REQUEST_TEMPLATE.md` 참조). 사람 검토가 없는 순수 AI 자동 PR, 무인 대량 Issue 스캔 PR, 제3자 상업 홍보 PR, 실제 샘플이 없는 외부 형식 대용량 PR은 바로 닫을 수 있습니다. 정상 기여자를 괴롭히는 기계식 본문 형식 차단 검사는 추가하지 않습니다.
- review 피드백을 받은 뒤 댓글이 달린 줄만 부분적으로 수정해서는 안 됩니다. 문제와 근본 원인을 하나씩 정리하고, 동일한 업무 의미와 관련된 모든 진입점(runtime, API/Web, CLI, docs, workflow, tests)을 확인한 뒤 전체 계약을 수정하고 회귀 테스트를 보완합니다. PR 설명도 실제 diff와 일치시킵니다. CI 통과가 의미상의 수렴을 대신하지 않습니다.

## 2. AI 협업 자산 관리

- 규칙의 기준 파일: 저장소 루트의 `AGENTS.md`.
- Claude 호환 진입점: 루트의 `CLAUDE.md`(`AGENTS.md`를 가리키는 심볼릭 링크) 및 `.claude/skills`(`.agents/skills/`와 동기화된 호환 사본 포함. 심볼릭 링크를 지원하는 플랫폼에서는 `../.agents/skills`를 가리키는 링크를 사용할 수도 있습니다). Windows에서 `core.symlinks=false`를 사용하는 경우 심볼릭 링크 생성에 의존하지 않고 `.claude/skills/` 사본을 직접 읽습니다.
- 저장소 협업 skill의 기준 경로: `.agents/skills/`(`analyze-pr`, `analyze-issue`, `fix-issue` 포함. YAML frontmatter를 포함하고 `AGENTS.md`를 참조해야 합니다).
- Copilot 진입점: `.github/copilot-instructions.md` 및 `.github/instructions/*.instructions.md`. 이 문서와 충돌하면 `AGENTS.md`를 우선합니다.
- 로컬 검토/분석 결과물: **기본적으로 대화에 직접 출력하고 파일로 저장하지 않습니다**. 사용자가 명시적으로 보관을 요청한 경우에만 `.reviews/`에 저장합니다(`.gitignore`에 등록되어 있습니다).
- 루트의 `SKILL.md` 및 `docs/openclaw-skill-integration.md`는 제품의 외부 연동 설명이며 저장소 협업 규칙의 기준 파일이 아닙니다.
- AI 협업 자산을 변경한 뒤에는 반드시 다음을 실행합니다: `python scripts/check_ai_assets.py`.

## 3. 저장소 개요 및 자주 쓰는 명령

- 프로젝트: 중국 A주, 홍콩주, 미국주, 일본주, 한국주, 대만주를 다루는 주식 지능형 분석 시스템(데이터 수집 -> 기술/뉴스 분석 -> LLM 분석 -> 보고서 -> 알림).
- 진입점: `main.py`(분석/CLI), `server.py`(FastAPI), `apps/dsa-web/`(Web), `apps/dsa-desktop/`(Electron).

```bash
# 실행
python main.py [--debug | --dry-run | --stocks 600519,hk00700,AAPL | --market-review | --schedule | --serve | --serve-only | --doctor]
uvicorn server:app --reload --host 0.0.0.0 --port 8000

# 검증 (Windows에서 ci_gate.sh를 실행하려면 Git Bash / WSL 필요)
./scripts/ci_gate.sh
python -m pytest -m "not network"
python -m py_compile <changed_python_files>
cd apps/dsa-web && npm ci && npm run lint && npm run build
cd apps/dsa-desktop && npm install && npm run build
python scripts/check_ai_assets.py
```

## 4. 기본 작업 흐름

1. 작업 유형과 변경 경계(백엔드 / API / Web / Desktop / Workflow / Docs / AI 거버넌스)를 판단하고, 위험도가 높은 영역(구성 의미, API/Schema, 데이터 소스 fallback, 보고서 구조, 인증, 스케줄링, 릴리스, 데스크톱 시작 흐름)을 식별합니다.
2. 기존 구현, 구성, 테스트, 워크플로 및 문서를 먼저 읽고 최소한으로 변경합니다. 문서와 실제 코드가 충돌하면 실행 가능한 코드를 기준으로 합니다.
3. §5 검증 매트릭스에 따라 확인하고 §8 전달 형식으로 결과를 출력합니다.

## 5. 검증 매트릭스

| CI 작업 이름 | 출처 | 설명 | 차단 여부 |
| --- | --- | --- | --- |
| `🔎 Change Detection` | `.github/workflows/ci.yml` | 경로 변경 감지 | 예 |
| `ai-governance` | `.github/workflows/ci.yml` | `python scripts/check_ai_assets.py` | 예 |
| `backend-tests (1/3)`..`(3/3)` | `.github/workflows/ci.yml` | 구문, flake8, 결정성 검사 및 3개 분할 오프라인 pytest | 실행 시 예 |
| `docs-contract-tests` | `.github/workflows/ci.yml` | PR이 문서/fixture 계약 자산만 변경할 때 docs/fixtures를 참조하는 테스트 파일 실행(백엔드 3분할 전체 테스트를 대체) | 실행 시 예 |
| `backend-gate` | `.github/workflows/ci.yml` | 사전 검사, 백엔드 분할 테스트 및 문서 계약 테스트 결과 취합 | 예 |
| `docker-build` | `.github/workflows/ci.yml` | Docker 빌드 및 주요 모듈 import smoke test | 실행 시 예 |
| `web-gate` | `.github/workflows/ci.yml` | `npm run lint` + `npm test` (Vitest) + `npm run build` + Playwright smoke test(브라우저 캐시 포함) | 실행 시 예 |
| `desktop-tests` | `.github/workflows/ci.yml` | `apps/dsa-desktop` 단위 테스트(`npm test`) | 실행 시 예 |
| `site-gate` | `.github/workflows/ci.yml` | `apps/dsa-site` 문서 사이트 빌드 및 계약 테스트 | 실행 시 예 |
| `desktop-futu-package-windows` / `desktop-futu-package-macos` | `.github/workflows/ci.yml` | 데스크톱 Futu 패키징 검증 | 실행 시 예 |
| `ci-gate` | `.github/workflows/ci.yml` | PR / `merge_group` / `main` 전체 파이프라인 게이트 결과 통합 | 예 |
| `release` | `.github/workflows/release.yml` | 통합 원자적 릴리스 오케스트레이션(사전 Gate -> 네이티브 amd64/arm64 Docker manifest 병합 및 출처 추적 -> Windows/macOS 패키징 -> Release) | tag/수동 |
| `network-smoke` | `.github/workflows/network-smoke.yml` | `pytest -m network` + `scripts/test.sh quick` | 아니요 |
| `pr-review` | `.github/workflows/pr-review.yml` | 수동 실행하는 읽기 전용 정적 검사 + AI 검토 | 아니요 |

변경 범위에 따라 로컬 검사를 수행합니다.
- Python 백엔드: `./scripts/ci_gate.sh`를 우선 실행합니다. 최소 검증은 `python -m py_compile` + 관련 결정성 테스트입니다.
- Web / Desktop: Web은 `npm run lint && npm run build`를 실행합니다. Desktop은 먼저 Web을 빌드한 뒤 Electron을 빌드합니다. 플랫폼 제약으로 검증하지 못한 항목은 명시합니다.
- API / Schema / 인증: 백엔드 검증과 영향받는 클라이언트 빌드를 수행하고 필드/세션 호환성 영향을 명시합니다.
- AI 거버넌스 및 문서: 거버넌스 자산을 변경하면 `python scripts/check_ai_assets.py`를 실행합니다. 문서만 변경한 경우 명령어와 파일명이 저장소와 일치하는지 확인합니다.
- 네트워크 또는 서드파티 의존성: 오프라인/결정성 검사를 먼저 실행하고 timeout, retry, fallback 및 성능 저하 경로를 확인합니다. 온라인 검증을 하지 않았다면 이유를 명시합니다.

## 6. 안정성 보호 원칙

- 구성: 새 구성은 “설정하지 않아도 실행 가능하고, 설정하면 기능이 향상되는” 방식으로 설계하며 상호 배타적인 옵션을 누적하지 않습니다.
- 데이터 소스 및 알림: 단일 데이터 소스나 알림 채널의 실패가 전체 분석 흐름을 중단시키지 않아야 합니다(명시적으로 fail-fast를 요구한 경우 제외).
- 클라이언트 호환성: API / Schema / 인증 / 보고서 payload를 변경할 때 필드를 추가하거나 기존 필드를 유지하거나 호환 계층을 제공하는 것을 우선하며 Web과 Desktop 영향도 평가합니다.
- `EXTRACT_PROMPT`: `src/services/image_stock_extractor.py`의 `EXTRACT_PROMPT`를 변경하면 PR 설명에 최신 전체 prompt를 첨부해야 합니다.
- 릴리스: 자동 tag는 기본적으로 opt-in입니다(commit title에 `#patch` / `#minor` / `#major`가 포함된 경우에만 실행). 수동 tag는 annotated tag를 사용해야 합니다.

## 7. Issue / PR / Skill 작업 흐름

- 저장소 내장 skill: `.agents/skills/analyze-pr/SKILL.md`, `.agents/skills/analyze-issue/SKILL.md`, `.agents/skills/fix-issue/SKILL.md`. `.claude/skills/`에는 Claude Code 호환용 동기화 사본을 유지합니다.
- PR 생성/갱신, PR 검토 또는 Issue 분석 전에 기준선을 갱신해야 합니다. `git status --short`를 확인하고 `git fetch --all --prune`을 실행합니다. 작업 트리가 깨끗하고 현재 브랜치가 fast-forward 가능한 경우에만 `git pull --ff-only`를 실행합니다. 그렇지 않으면 브랜치를 강제로 전환하거나 stash, reset, 로컬 상태 덮어쓰기를 하지 않습니다. 이미 fetch된 원격 refs/PR head를 사용해 분석하고 로컬 HEAD와 원격 기준선을 기록합니다.
- 위의 안전한 fast-forward 동기화를 제외하고는 확인 없이 `git pull`, `git push`, `git tag`, `gh pr create/merge/close`를 실행하지 않습니다.
- PR 검토는 `.agents/skills/analyze-pr/SKILL.md`를 따릅니다(파일 범위 장부 + 14개 영향 영역 목록 + 인과 관계 + 설명과 diff 대조).
- **병합 차단 조건**(다음 경우에만 해당하며, §0의 제품 덜어내기/필요성 평가는 유지관리자의 선택을 위한 권고로서 단독 차단 조건이 아닙니다):
  - 정확성 또는 보안 문제
  - 차단 대상 CI 실패
  - PR 설명과 실제 diff 사이의 중대한 불일치
  - 지속 데이터/구성 자동 변경/외부 상태 쓰기/릴리스 정책 등 되돌릴 수 없는 변경이 있으나 복구 경로를 설명하지 않은 경우
  - 수렴되지 않은 계약 불일치, 패치 누적 또는 검증 증거 왜곡이 반복되는 경우

## 8. 기본 전달 형식

전달 결과는 사실과 영향에 집중하고 막연한 표현은 피합니다.
- `변경 내용`(신규 파일과 수정된 기존 런타임 파일을 구분하고 `path:line` 표기)
- `동작 변화`(변경 전과 변경 후, 영향을 받는 사용자)
- `영향 범위`(구성/환경 변수, API/CLI, UI/Web/Desktop, 보고서/알림, CI/Docker 관련 여부)
- `검증 결과 및 미검증 항목`
- `되돌릴 수 없는 변경`(지속 데이터/구성 마이그레이션/외부 상태 쓰기가 있는 경우에만 복구 경로를 설명하고, 없으면 “없음”으로 기재)
