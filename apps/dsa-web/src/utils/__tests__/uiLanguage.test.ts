import { describe, expect, it } from 'vitest';
import { localizeApiErrorCopy } from '../uiLanguage';

describe('localizeApiErrorCopy', () => {
  it('translates known upstream timeout copy for Korean UI', () => {
    expect(localizeApiErrorCopy('连接上游服务超时', 'ko')).toBe('업스트림 서비스 연결 시간 초과');
    expect(
      localizeApiErrorCopy('服务端访问外部依赖时超时，请稍后重试，或检查当前网络与代理设置。', 'ko'),
    ).toContain('시간이 초과되었습니다');
  });

  it('keeps the original copy for other languages and unknown messages', () => {
    expect(localizeApiErrorCopy('连接上游服务超时', 'zh')).toBe('连接上游服务超时');
    expect(localizeApiErrorCopy('未知错误', 'ko')).toBe('未知错误');
  });
});
