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
