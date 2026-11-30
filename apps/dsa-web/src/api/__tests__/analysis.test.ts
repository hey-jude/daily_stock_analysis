import { beforeEach, describe, expect, it, vi } from 'vitest';
import { analysisApi } from '../analysis';
import { getParsedApiError } from '../error';

const post = vi.hoisted(() => vi.fn());

vi.mock('../index', () => ({
  default: {
    get: vi.fn(),
    post,
  },
}));

describe('analysisApi.triggerMarketReview', () => {
  beforeEach(() => {
    post.mockReset();
    post.mockResolvedValue({
      status: 202,
      data: {
        status: 'accepted',
        message: 'accepted',
        send_notification: true,
        region: 'cn,us',
        task_id: 'market-task-1',
      },
    });
  });

  it('serializes selected markets to a comma-separated request string', async () => {
    const result = await analysisApi.triggerMarketReview({
      sendNotification: false,
      regions: ['cn', 'us'],
    });

    expect(post).toHaveBeenCalledWith(
      '/api/v1/analysis/market-review',
      {
        send_notification: false,
        report_language: undefined,
        region: 'cn,us',
      },
      expect.any(Object),
    );
    expect(result.region).toBe('cn,us');
  });

  it('shows the duplicate market review error in Korean', () => {
    const parsed = getParsedApiError({
      response: {
        status: 409,
        data: {
          detail: {
            error: 'duplicate_market_review',
            message: '大盘复盘正在执行中，请稍后再试',
          },
        },
      },
    });

    expect(parsed.message).toBe('시장 리뷰가 이미 실행 중입니다. 잠시 후 다시 시도해 주세요.');
  });

  it('omits region when the caller inherits the server default', async () => {
    await analysisApi.triggerMarketReview({ sendNotification: true });

    expect(post).toHaveBeenCalledWith(
      '/api/v1/analysis/market-review',
      {
        send_notification: true,
        report_language: undefined,
      },
      expect.any(Object),
    );
  });
});
