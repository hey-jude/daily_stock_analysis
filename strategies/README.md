# 거래 전략 디렉터리 / Trading Strategies

이 디렉터리에는 **자연어 거래 전략 파일**(YAML 형식)이 있습니다. 시스템은 시작할 때 이 디렉터리의 모든 `.yaml` 파일을 자동으로 불러옵니다.

사용자 화면과 문서에서는 이 기능을 “전략”이라고 부르지만, 코드·설정·API 필드에서는 `skill`이라는 이름을 사용합니다. 재사용 가능한 전략 기능 묶음으로 이해하면 됩니다.

## 사용자 정의 전략 작성하기 (Strategy Skill)

`.yaml` 파일을 만들고 한국어를 비롯한 원하는 언어로 거래 전략을 설명하면 됩니다. **코드를 작성할 필요는 없습니다.**

### 최소 템플릿

```yaml
name: my_strategy          # 고유 식별자 (영문, 밑줄로 연결)
display_name: 내 전략      # 표시 이름
description: 전략의 용도를 간략히 설명

instructions: |
  전략 설명...
  판단 기준, 진입 조건, 청산 조건 등을 자연어로 작성합니다.
  도구 이름(예: get_daily_history, analyze_trend)을 참조해 AI가 사용할 데이터를 지정할 수 있습니다.
```

> **기본 읽기 전용 도구 allowlist**: 전략이 `required_tools`를 생략하거나 빈 목록으로 설정하면 `SkillAgent`는 전체 도구를 노출하지 않고 아래 8개 읽기 전용 주식 분석 도구로 축소합니다: `get_daily_history`, `analyze_trend`, `get_realtime_quote`, `calculate_quant_factors`, `get_chip_distribution`, `get_stock_info`, `get_sector_rankings`, `search_stock_news`. 전략 본문이 이 범위 밖의 도구(예: 시장 지수, 종합 인텔리전스, 재무 지표)가 필요하면 `required_tools`에 명시하세요. 예:
>
> ```yaml
> required_tools:
>   - get_daily_history
>   - analyze_trend
>   - get_market_indices
>   - search_comprehensive_intel
> ```

### 전체 템플릿

```yaml
name: my_strategy
display_name: 내 전략
description: 전략에 적합한 시장 상황을 간략히 설명

# 策略分类：trend（趋势）、pattern（形态）、reversal（反转）、framework（框架）、quant（量化因子）
# 전략 분류: trend(추세), pattern(패턴), reversal(반전), framework(프레임워크)
category: trend

# 관련 핵심 거래 원칙 번호(1~7), 선택 사항
core_rules: [1, 2]

# 策略需要使用的工具列表，可选
# 可用工具：get_daily_history, analyze_trend, calculate_quant_factors, get_realtime_quote,
#           get_chip_distribution, get_sector_rankings, search_stock_news, get_stock_info
# 전략에 필요한 도구 목록, 선택 사항
# 사용 가능한 도구: get_daily_history, analyze_trend, get_realtime_quote,
#                 get_chip_distribution, get_sector_rankings, search_stock_news, get_stock_info
required_tools:
  - get_daily_history
  - analyze_trend

# 선택적 별칭 (/ask 등의 자연어 스킬 선택에 사용)
aliases: [내 매매법, 내 모델]

# 기본 동작을 제어하는 메타데이터 (선택 사항)
# default_active: 기본 활성 스킬에 포함할지 여부
# default_router: 라우터 대체 스킬에 포함할지 여부
# default_priority: 기본 표시·정렬 우선순위, 숫자가 작을수록 앞에 표시
# market_regimes: 이 스킬에 우선적으로 적합한 시장 상태 태그
default_active: true
default_router: false
default_priority: 100
market_regimes: [trending_up]

# 전략 상세 설명 (자연어, Markdown 형식 지원)
instructions: |
  **내 전략 이름**

  판단 기준:

  1. **조건 1**:
     - `analyze_trend`로 이동평균선 배열을 확인합니다.
     - 기대하는 추세 특성을 설명합니다...

  2. **조건 2**:
     - 거래량 요건을 설명합니다...

  점수 조정:
  - 조건 충족 시 권장하는 sentiment_score 조정값
  - `buy_reason`에 전략 이름을 명시합니다.
```

### 핵심 거래 원칙 참고

| 번호 | 원칙 |
|------|------|
| 1 | 엄격한 진입: 이격률이 5% 미만일 때만 진입을 고려 |
| 2 | 추세 매매: MA5 > MA10 > MA20 정배열 |
| 3 | 효율 우선: 거래량으로 추세의 유효성 확인 |
| 4 | 매수 시점: 이동평균선 지지 구간으로 되돌림을 우선 |
| 5 | 위험 점검: 악재 뉴스가 있으면 매수 판단 보류 |
| 6 | 거래량과 가격: 거래량으로 가격 움직임 검증 |
| 7 | 강한 추세 종목의 기준 완화: 주도주는 기준을 일부 완화 가능 |

## 사용자 정의 전략 디렉터리

기본 제공 전략이 있는 이 디렉터리 외에 환경 변수로 추가 사용자 정의 전략 디렉터리를 지정할 수 있습니다.

```env
AGENT_SKILL_DIR=./my_skills
```

시스템은 기본 제공 전략과 사용자 정의 전략을 함께 불러옵니다. 이름이 충돌하면 사용자 정의 전략이 기본 전략을 덮어씁니다.

환경 변수 이름은 내부 통합 설정에 따라 `AGENT_SKILL_DIR`을 그대로 사용하며, 제품에서는 “사용자 정의 전략 디렉터리”를 의미합니다.
