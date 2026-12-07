import type { SkillInfo } from '../api/agent';
import type { UiLanguagePreference } from '../i18n/uiText';

const koreanStrategies: Record<string, Pick<SkillInfo, 'name' | 'description'> & { sourceName: string }> = {
  bull_trend: { sourceName: '默认多头趋势', name: '상승 추세', description: '이동평균 정배열과 추세 지속, 조정 후 반등 가능성을 살핍니다.' },
  ma_golden_cross: { sourceName: '均线金叉', name: '이동평균선 상향 교차', description: '단기 이동평균선이 장기 이동평균선을 상향 돌파하는지와 거래량을 확인해 추세 전환 또는 지속 신호를 살핍니다.' },
  volume_breakout: { sourceName: '放量突破', name: '거래량을 동반한 돌파', description: '거래량이 늘면서 주가가 저항선을 돌파하는지 확인합니다.' },
  hot_theme: { sourceName: '热点题材', name: '주목받는 테마', description: '정책과 산업 이슈를 추적해 테마의 강도와 종목별 상대 강도를 평가합니다.' },
  event_driven: { sourceName: '事件驱动', name: '이벤트 기반 전략', description: '실적, 정책, 인수합병, 수주 등 주요 이벤트의 영향과 위험을 평가합니다.' },
  growth_quality: { sourceName: '成长质量', name: '성장의 질', description: '실적 성장, ROE, 현금흐름, 산업 전망을 바탕으로 성장의 지속 가능성을 평가합니다.' },
  expectation_repricing: { sourceName: '预期重估', name: '기대치 재평가', description: '실적, 정책, 밸류에이션에 대한 기대가 달라질 때 주가가 재평가될 가능성을 살핍니다.' },
  shrink_pullback: { sourceName: '缩量回踩', name: '거래량 감소 눌림목', description: '거래량이 줄어드는 조정에서 이동평균선이 지지선 역할을 하는지 확인합니다.' },
  bottom_volume: { sourceName: '底部放量', name: '저점 거래량 증가', description: '장기 하락 후 저점에서 거래량이 늘어나는 추세 전환 신호를 찾습니다.' },
  dragon_head: { sourceName: '龙头策略', name: '주도주 전략', description: '업종 순환과 시장 촉매를 바탕으로 주도 종목을 찾습니다.' },
  one_yang_three_yin: { sourceName: '一阳夹三阴', name: '일양삼음', description: '양봉 하나와 음봉 세 개로 이뤄진 조정 패턴에서 추세 지속 신호를 찾습니다.' },
  box_oscillation: { sourceName: '箱体震荡', name: '박스권 전략', description: '횡보장에서 박스권 하단의 매수와 상단의 비중 축소 기회를 살핍니다.' },
  chan_theory: { sourceName: '缠论', name: '가격 구조 분석', description: '가격 움직임을 구간과 중심 가격대로 나눠 추세, 매매 시점, 추세 약화 신호를 분석합니다.' },
  wave_theory: { sourceName: '波浪理论', name: '엘리엇 파동 이론', description: '추진파와 조정파를 구분해 현재 파동과 잠재 목표가를 살핍니다.' },
  emotion_cycle: { sourceName: '情绪周期', name: '시장 심리 사이클', description: '시장 심리, 회전율, 가격·거래량 구조로 공포와 과열 구간을 찾습니다.' },
  bollinger_squeeze: { sourceName: '布林带收口突破', name: '볼린저 밴드 수축 돌파', description: '볼린저 밴드 폭이 극단적으로 수축한 뒤 거래량을 동반한 방향성 돌파를 포착하고, ATR 변동성 확대와 ADX로 추세 시작을 확인합니다.' },
  rsi_mean_reversion: { sourceName: 'RSI/KDJ 均值回归', name: 'RSI/KDJ 평균 회귀', description: '횡보장에서 ADX로 강한 추세를 걸러내고 RSI 과매도, KDJ 저점 상향 교차, 볼린저 밴드 하단 이탈을 활용해 평균 회귀 기회를 포착합니다.' },
  turtle_donchian: { sourceName: '海龟唐奇安趋势', name: '터틀 돈치안 추세', description: '고전 터틀 매매 규칙으로 20일 돈치안 고점 돌파에 진입하고, 10일 저점 또는 2배 ATR 손절과 변동성 기반 포지션 조절을 적용합니다.' },
  momentum_quality: { sourceName: '动量低波复合因子', name: '모멘텀 저변동 복합 팩터', description: '20/60일 가격 모멘텀에 연율 변동성과 최대 낙폭 제약을 결합하고 VWAP/OBV 자금 흐름으로 확인하는 중기 퀀트 멀티 팩터 전략입니다.' },
  vcp_breakout: { sourceName: 'VCP 波动收敛突破', name: 'VCP 변동성 수축 돌파', description: '미너비니 변동성 수축 패턴을 기반으로 정배열 종목 가운데 변동폭과 거래량이 단계적으로 줄며 고점 부근에서 돌파를 준비하는 강세 종목을 선별합니다.' },
};

// Screening strategies (src/services/screening/strategies/*.yaml) have their own
// display names and descriptions, so they are not reused from the agent skills above.
// sourceName/sourceDescription mirror the bundled YAML so a user override keeps its text.
type KoreanScreeningStrategy = {
  sourceName: string;
  sourceDescription: string;
  name: string;
  description: string;
};

const koreanScreeningStrategies: Record<string, KoreanScreeningStrategy> = {
  balanced_alpha: {
    sourceName: '均衡多因子',
    sourceDescription: '综合估值、资金、动量、稳定性的通用候选发现策略',
    name: '균형 멀티팩터',
    description: '밸류에이션, 수급, 모멘텀, 안정성을 종합해 후보를 발굴하는 범용 전략입니다.',
  },
  blue_chip_income: {
    sourceName: '蓝筹收益质量',
    sourceDescription: '面向高流动性大盘蓝筹的收益质量候选，强调合理估值、稳定成交和防守型持有体验',
    name: '대형 우량주 수익 품질',
    description: '유동성이 높은 대형 우량주를 대상으로 합리적 밸류에이션, 안정적 거래, 방어적 보유를 중시합니다.',
  },
  capital_heat: {
    sourceName: '资金热度',
    sourceDescription: '资金活跃、量价同步但未极端过热的短线候选',
    name: '자금 열기',
    description: '자금 유입이 활발하고 가격과 거래량이 동반되지만 과열되지 않은 단기 후보입니다.',
  },
  dual_low: {
    sourceName: '双低选股',
    sourceDescription: '偏稳健的低估值筛选策略，叠加当日活跃度与形态确认，避免长期只命中静态低估值票',
    name: '더블 로우',
    description: '저평가 종목에 당일 활성도와 패턴 확인을 더해 정적인 저평가주만 반복 선별되지 않도록 하는 안정형 전략입니다.',
  },
  low_volatility_quality: {
    sourceName: '低波质量',
    sourceDescription: '偏防守的质量型候选，优先选择波动较低、回撤浅、估值不过热且数据质量可靠的股票',
    name: '저변동성 품질',
    description: '변동성과 낙폭이 작고 밸류에이션이 과열되지 않으며 데이터 품질이 안정적인 방어형 후보를 우선합니다.',
  },
  momentum_quality: {
    sourceName: '趋势质量',
    sourceDescription: '兼顾趋势确认和基本面质量的中线候选发现',
    name: '추세 품질',
    description: '추세 확인과 기본적 품질을 함께 보는 중기 후보 발굴 전략입니다.',
  },
  oversold_reversal: {
    sourceName: '超跌反转',
    sourceDescription: '跌幅可控、流动性仍在、具备修复观察价值的反转候选',
    name: '과매도 반등',
    description: '낙폭이 통제 가능하고 유동성이 남아 있으며 회복을 관찰할 가치가 있는 반전 후보입니다.',
  },
  quality_value: {
    sourceName: '稳健价值',
    sourceDescription: '估值合理、流动性充足、波动不过热，并要求有温和活跃度确认的稳健候选',
    name: '안정 가치',
    description: '밸류에이션이 합리적이고 유동성이 충분하며 과열되지 않은 가운데 완만한 활성도 확인을 요구합니다.',
  },
  shrink_pullback: {
    sourceName: '缩量回踩',
    sourceDescription: '上升趋势中缩量回踩均线支撑，趋势延续的入场机会',
    name: '거래량 감소 눌림목',
    description: '상승 추세에서 거래량이 줄며 이동평균선 지지로 눌림목을 만드는 진입 기회입니다.',
  },
  volume_breakout: {
    sourceName: '放量突破',
    sourceDescription: '成交量放大突破关键阻力位，趋势启动信号',
    name: '거래량 돌파',
    description: '거래량이 늘며 핵심 저항선을 돌파하는 추세 시작 신호입니다.',
  },
  us_quality_value: {
    sourceName: '美股价值质量',
    sourceDescription: '面向美股大盘的估值与质量候选，强调合理估值、流动性与稳定性',
    name: '미국 가치 품질',
    description: '미국 대형주를 대상으로 합리적 밸류에이션, 유동성, 안정성을 함께 보는 가치·품질 후보 전략입니다.',
  },
  us_momentum_quality: {
    sourceName: '美股趋势质量',
    sourceDescription: '面向美股大盘的趋势与质量候选，关注温和动量、成交活跃度和稳定性',
    name: '미국 추세 품질',
    description: '미국 대형주 중 완만한 모멘텀과 거래 활성도, 안정성을 함께 살피는 추세 전략입니다.',
  },
  kr_quality_value: {
    sourceName: '韩国大盘价值质量',
    sourceDescription: '基于内置韩国大盘样本，筛选估值、流动性与稳定性候选；不代表覆盖全部韩国上市股票',
    name: '한국 가치 품질',
    description: '내장된 한국 대형주 표본에서 가치·유동성·안정성을 살핍니다. 한국 전체 상장 종목을 포괄하지는 않습니다.',
  },
};

const isChineseCopy = (value: string): boolean =>
  /\p{Script=Han}/u.test(value) && !/\p{Script=Hangul}/u.test(value);

const koreanNamesBySource = new Map(
  Object.values(koreanStrategies).map((copy) => [copy.sourceName, copy.name]),
);
koreanNamesBySource.set('缠论结构', koreanStrategies.chan_theory.name);
koreanNamesBySource.set('龙头战法', koreanStrategies.dragon_head.name);
koreanNamesBySource.set('一阳三阴', koreanStrategies.one_yang_three_yin.name);

export function localizeChatStrategyName(name: string, language: UiLanguagePreference): string {
  if (language !== 'ko') return name;
  if (Object.hasOwn(koreanStrategies, name)) return koreanStrategies[name].name;
  return koreanNamesBySource.get(name) ?? name;
}

export function localizeChatStrategy(skill: SkillInfo, language: UiLanguagePreference): SkillInfo {
  if (language !== 'ko' || !Object.hasOwn(koreanStrategies, skill.id)) return skill;
  const copy = koreanStrategies[skill.id];
  const name = localizeChatStrategyName(skill.name, language);
  if (isChineseCopy(skill.name) && name !== copy.name) return skill;
  return {
    ...skill,
    name,
    description: isChineseCopy(skill.description) ? copy.description : skill.description,
  };
}

type LocalizableStrategy = { id: string; name: string; description: string };

export function localizeScreeningStrategy<T extends LocalizableStrategy>(
  strategy: T,
  language: UiLanguagePreference,
): T {
  if (language !== 'ko') return strategy;
  const copy = koreanScreeningStrategies[strategy.id];
  if (!copy) return strategy;
  // Translate each field only while it still matches the bundled YAML copy, so
  // user overrides survive and an overridden name does not block the description.
  return {
    ...strategy,
    name: strategy.name === copy.sourceName ? copy.name : strategy.name,
    description: strategy.description === copy.sourceDescription ? copy.description : strategy.description,
  };
}
