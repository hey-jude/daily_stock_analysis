import { describe, expect, it } from 'vitest';
import { localizeScreeningStrategy } from './chatStrategies';

const dualLow = {
  id: 'dual_low',
  name: '双低选股',
  description: '偏稳健的低估值筛选策略，叠加当日活跃度与形态确认，避免长期只命中静态低估值票',
};

const koreanDualLow = {
  name: '더블 로우',
  description: '저평가 종목에 당일 활성도와 패턴 확인을 더해 정적인 저평가주만 반복 선별되지 않도록 하는 안정형 전략입니다.',
};

describe('localizeScreeningStrategy', () => {
  it('translates bundled screening strategy copy for Korean UI', () => {
    expect(localizeScreeningStrategy(dualLow, 'ko')).toEqual({
      id: 'dual_low',
      ...koreanDualLow,
    });
  });

  it('keeps Chinese and English UI copy unchanged', () => {
    expect(localizeScreeningStrategy(dualLow, 'zh')).toBe(dualLow);
    expect(localizeScreeningStrategy(dualLow, 'en')).toBe(dualLow);
  });

  it('keeps a user-overridden name while still translating the bundled description', () => {
    expect(localizeScreeningStrategy({ ...dualLow, name: '自定义双低' }, 'ko')).toEqual({
      id: 'dual_low',
      name: '自定义双低',
      description: koreanDualLow.description,
    });
  });

  it('keeps unknown strategies unchanged', () => {
    const custom = { id: 'custom', name: '自定义', description: '说明' };
    expect(localizeScreeningStrategy(custom, 'ko')).toBe(custom);
  });

  it('translates the US screening strategy for Korean UI', () => {
    expect(localizeScreeningStrategy({
      id: 'us_quality_value',
      name: '美股价值质量',
      description: '面向美股大盘的估值与质量候选，强调合理估值、流动性与稳定性',
    }, 'ko')).toEqual({
      id: 'us_quality_value',
      name: '미국 가치 품질',
      description: '미국 대형주를 대상으로 합리적 밸류에이션, 유동성, 안정성을 함께 보는 가치·품질 후보 전략입니다.',
    });
  });

  it('translates the US momentum screening strategy for Korean UI', () => {
    expect(localizeScreeningStrategy({
      id: 'us_momentum_quality',
      name: '美股趋势质量',
      description: '面向美股大盘的趋势与质量候选，关注温和动量、成交活跃度和稳定性',
    }, 'ko')).toEqual({
      id: 'us_momentum_quality',
      name: '미국 추세 품질',
      description: '미국 대형주 중 완만한 모멘텀과 거래 활성도, 안정성을 함께 살피는 추세 전략입니다.',
    });
  });

  it('translates the Korean value-quality screening strategy for Korean UI', () => {
    expect(localizeScreeningStrategy({
      id: 'kr_quality_value',
      name: '韩国大盘价值质量',
      description: '基于内置韩国大盘样本，筛选估值、流动性与稳定性候选；不代表覆盖全部韩国上市股票',
    }, 'ko')).toMatchObject({
      id: 'kr_quality_value',
      name: '한국 가치 품질',
      description: '내장된 한국 대형주 표본에서 가치·유동성·안정성을 살핍니다. 한국 전체 상장 종목을 포괄하지는 않습니다.',
    });
  });
});
