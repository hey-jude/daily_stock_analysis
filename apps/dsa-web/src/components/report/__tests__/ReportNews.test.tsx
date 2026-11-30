import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { UiLanguageProvider } from '../../../contexts/UiLanguageContext';
import { historyApi } from '../../../api/history';
import { ReportNews } from '../ReportNews';

vi.mock('../../../api/history', () => ({
  historyApi: {
    getNews: vi.fn(),
  },
}));

describe('ReportNews', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders news items and refreshes with preserved subpanel styling', async () => {
    vi.mocked(historyApi.getNews).mockResolvedValue({
      total: 1,
      items: [
        {
          title: '茅台发布最新经营数据',
          snippet: '公司披露季度经营情况，市场关注度提升。',
          url: 'https://example.com/news',
          publishedDate: '2026-11-25T12:30:00Z',
        },
      ],
    });

    const { container } = render(<ReportNews recordId={1} />);

    expect(await screen.findByText('茅台发布最新经营数据')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '跳转' })).toHaveAttribute('href', 'https://example.com/news');
    expect(screen.getByText(/^发布时间:/)).toBeInTheDocument();
    expect(screen.getByText('相关资讯/后续检索')).toBeVisible();
    expect(screen.getByText('来源：报告页补充资讯；是否用于分析以输入数据块为准。')).toBeVisible();
    expect(container.querySelector('.home-panel-card')).toBeTruthy();
    expect(container.querySelector('.home-subpanel')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '刷新' }));

    await waitFor(() => {
      expect(historyApi.getNews).toHaveBeenCalledTimes(2);
    });
  });

  it('renders all news in Korean reports and prefers translations when available', async () => {
    const items = [
      { title: '三星电子公布季度业绩', snippet: '公司披露最新数据。', titleKo: '삼성전자 분기 실적 발표', snippetKo: '최신 데이터를 공개했다.', url: '' },
      { title: '台灣半導體產業展望', snippet: '', titleKo: null, snippetKo: null, url: '' },
      { title: '삼성전자, 韓 반도체 투자 확대', snippet: '', url: '' },
      { title: 'Apple reports earnings', snippet: '', url: '' },
      { title: '東京市場の株価動向', snippet: '', url: '' },
    ];
    vi.mocked(historyApi.getNews).mockResolvedValue({ total: items.length, items });
    render(<ReportNews recordId={1} language="ko" />);

    expect(await screen.findByText('[번역] 삼성전자 분기 실적 발표')).toBeInTheDocument();
    expect(screen.getByText('최신 데이터를 공개했다.')).toBeInTheDocument();
    expect(screen.getByText(items[1].title)).toBeInTheDocument();
    expect(screen.getByText(items[2].title)).toBeInTheDocument();
    expect(screen.getByText(items[3].title)).toBeInTheDocument();
    expect(screen.getByText(items[4].title)).toBeInTheDocument();
    expect(screen.queryByText(`[번역] ${items[1].title}`)).not.toBeInTheDocument();
    expect(screen.queryByText(`[번역] ${items[2].title}`)).not.toBeInTheDocument();
  });

  it('renders Korean news without translations instead of showing the empty state', async () => {
    vi.mocked(historyApi.getNews).mockResolvedValue({
      total: 1,
      items: [{ title: 'Market update', snippet: '市场交易活跃。', url: '' }],
    });
    render(<ReportNews recordId={1} language="ko" />);

    expect(await screen.findByText('Market update')).toBeInTheDocument();
    expect(screen.queryByText('[번역] Market update')).not.toBeInTheDocument();
    expect(screen.queryByText('관련 뉴스 없음')).not.toBeInTheDocument();
  });

  it('shows a published date when available and omits it for legacy news', async () => {
    vi.mocked(historyApi.getNews).mockResolvedValue({
      total: 2,
      items: [
        { title: 'Dated', snippet: '', url: '', publishedDate: '2026-11-25T12:30:00Z' },
        { title: 'Legacy', snippet: '', url: '' },
      ],
    });
    render(<ReportNews recordId={1} language="ko" />);

    expect(await screen.findByText(/^게시일: 2026\/11\/25$/)).toBeInTheDocument();
    expect(screen.getAllByText(/^게시일:/)).toHaveLength(1);
  });

  it('renders the empty state when no news exists', async () => {
    vi.mocked(historyApi.getNews).mockResolvedValue({
      total: 0,
      items: [],
    });

    render(<ReportNews recordId={1} />);

    expect(await screen.findByText('暂无相关资讯')).toBeInTheDocument();
    expect(screen.getByText('可稍后刷新以获取最新资讯。')).toBeInTheDocument();
  });

  it('localizes the empty state description for english reports', async () => {
    vi.mocked(historyApi.getNews).mockResolvedValue({
      total: 0,
      items: [],
    });

    render(<ReportNews recordId={1} language="en" />);

    expect(await screen.findByText('No related news')).toBeInTheDocument();
    expect(screen.getByText('Refresh later to check for the latest updates.')).toBeInTheDocument();
    expect(screen.getByText('Related news / follow-up retrieval')).toBeVisible();
  });

  it('shows local service connection errors in Korean UI', async () => {
    const key = 'dsa.uiLanguage';
    const previous = localStorage.getItem(key);
    localStorage.setItem(key, 'ko');
    vi.mocked(historyApi.getNews).mockRejectedValueOnce(new Error('Failed to fetch'));
    render(<UiLanguageProvider><ReportNews recordId={1} language="ko" /></UiLanguageProvider>);
    if (previous === null) localStorage.removeItem(key);
    else localStorage.setItem(key, previous);

    expect(await screen.findByText('로컬 서비스에 연결할 수 없습니다')).toBeInTheDocument();
    expect(screen.getByText(/수신 주소와 포트가 올바르고/)).toBeInTheDocument();
    expect(screen.queryByText('无法连接到本地服务')).not.toBeInTheDocument();
  });

  it('renders the error state and supports retry', async () => {
    vi.mocked(historyApi.getNews)
      .mockRejectedValueOnce(new Error('network failed'))
      .mockResolvedValueOnce({
        total: 1,
        items: [
          {
            title: '重试成功',
            snippet: '第二次请求成功返回。',
            url: 'https://example.com/retry',
          },
        ],
      });

    render(<ReportNews recordId={1} />);

    expect(await screen.findByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '重试' }));

    expect(await screen.findByText('重试成功')).toBeInTheDocument();
  });

  it('ignores stale resolved news responses after switching recordId', async () => {
    let resolveFirst!: (value: { total: number; items: Array<{ title: string; snippet: string; url: string }> }) => void;
    let resolveSecond!: (value: { total: number; items: Array<{ title: string; snippet: string; url: string }> }) => void;

    vi.mocked(historyApi.getNews)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecond = resolve;
          }),
      );

    const { rerender } = render(<ReportNews recordId={1} />);
    rerender(<ReportNews recordId={2} />);

    resolveSecond({
      total: 1,
      items: [{ title: '当前报告新闻B', snippet: 'B内容', url: 'https://example.com/b' }],
    });
    expect(await screen.findByText('当前报告新闻B')).toBeInTheDocument();

    resolveFirst({
      total: 1,
      items: [{ title: '过期报告新闻A', snippet: 'A内容', url: 'https://example.com/a' }],
    });

    await waitFor(() => {
      expect(screen.getByText('当前报告新闻B')).toBeInTheDocument();
      expect(screen.queryByText('过期报告新闻A')).not.toBeInTheDocument();
    });
  });

  it('ignores stale rejected news requests after switching recordId', async () => {
    let rejectFirst!: (reason?: unknown) => void;

    vi.mocked(historyApi.getNews)
      .mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            rejectFirst = reject;
          }),
      )
      .mockResolvedValueOnce({
        total: 1,
        items: [{ title: '正常新闻B', snippet: 'B内容', url: 'https://example.com/b' }],
      });

    const { rerender } = render(<ReportNews recordId={1} />);
    rerender(<ReportNews recordId={2} />);

    expect(await screen.findByText('正常新闻B')).toBeInTheDocument();

    rejectFirst(new Error('stale request failed'));

    await waitFor(() => {
      expect(screen.getByText('正常新闻B')).toBeInTheDocument();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });
});
