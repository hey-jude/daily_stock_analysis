import { describe, expect, it } from 'vitest';
import { localizeApiErrorCopy } from '../uiLanguage';

describe('localizeApiErrorCopy', () => {
  it('translates known upstream timeout copy for Korean UI', () => {
    expect(localizeApiErrorCopy('连接上游服务超时', 'ko')).toBe('업스트림 서비스 연결 시간 초과');
    expect(
      localizeApiErrorCopy('服务端访问外部依赖时超时，请稍后重试，或检查当前网络与代理设置。', 'ko'),
    ).toContain('시간이 초과되었습니다');
  });

  it('translates generic request failure and duplicate market review copy for Korean UI', () => {
    expect(localizeApiErrorCopy('请求失败', 'ko')).toBe('요청 실패');
    expect(localizeApiErrorCopy('大盘复盘正在执行中，请稍后再试', 'ko')).toBe(
      '시장 리뷰가 이미 실행 중입니다. 잠시 후 다시 시도하세요.',
    );
  });

  it('translates backend error messages, prefixes and templates', () => {
    expect(localizeApiErrorCopy('服务器内部错误，请稍后重试', 'ko')).toBe(
      '서버 내부 오류입니다. 잠시 후 다시 시도하세요.',
    );
    expect(localizeApiErrorCopy('查询历史详情失败: timeout', 'ko')).toBe(
      '히스토리 상세 조회 실패: timeout',
    );
    expect(localizeApiErrorCopy('任务 task-1 不存在或已过期', 'ko')).toBe(
      '작업 task-1: 존재하지 않거나 만료되었습니다',
    );
    expect(localizeApiErrorCopy('股票 600519 正在分析中 (task_id: t1)', 'ko')).toBe(
      '종목 600519: 분석 중입니다 (task_id: t1)',
    );
    expect(localizeApiErrorCopy('请求未成功完成（HTTP 500）。', 'ko')).toBe(
      '요청이 완료되지 않았습니다 (HTTP 500).',
    );
  });

  it('translates config validation messages line by line', () => {
    expect(
      localizeApiErrorCopy('请修正以下配置后重试：\nchannel: 请填写此渠道的 API Key。', 'ko'),
    ).toBe('다음 설정을 수정한 후 다시 시도하세요:\nchannel: 이 채널의 API Key를 입력하세요.');
  });

  it('keeps the original copy for other languages and unknown messages', () => {
    expect(localizeApiErrorCopy('连接上游服务超时', 'zh')).toBe('连接上游服务超时');
    expect(localizeApiErrorCopy('未知错误', 'ko')).toBe('未知错误');
  });
});
