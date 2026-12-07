import { UI_TEXT, type UiLanguagePreference, type UiTextKey } from '../i18n/uiText';

type MarketRegionTextKey =
  | 'home.marketRegionCn'
  | 'home.marketRegionHk'
  | 'home.marketRegionUs'
  | 'home.marketRegionJp'
  | 'home.marketRegionKr'
  | 'home.marketRegionTw'
  | 'home.marketRegionAu';

type MarketReviewStageTextKey = Extract<UiTextKey, `marketReview.stage.${string}`>;

const MARKET_PREFIX_KEY_MAP: Record<string, MarketRegionTextKey> = {
  'a股': 'home.marketRegionCn',
  'a 股': 'home.marketRegionCn',
  cn: 'home.marketRegionCn',
  'a-share': 'home.marketRegionCn',
  'a-shares': 'home.marketRegionCn',
  '港股': 'home.marketRegionHk',
  hk: 'home.marketRegionHk',
  'hong kong': 'home.marketRegionHk',
  '美股': 'home.marketRegionUs',
  us: 'home.marketRegionUs',
  '日股': 'home.marketRegionJp',
  jp: 'home.marketRegionJp',
  japan: 'home.marketRegionJp',
  '韩股': 'home.marketRegionKr',
  kr: 'home.marketRegionKr',
  korea: 'home.marketRegionKr',
  '台股': 'home.marketRegionTw',
  tw: 'home.marketRegionTw',
  taiwan: 'home.marketRegionTw',
  '澳股': 'home.marketRegionAu',
  au: 'home.marketRegionAu',
  asx: 'home.marketRegionAu',
  australia: 'home.marketRegionAu',
};

const STAGE_MESSAGE_KEY_MAP: Record<string, MarketReviewStageTextKey> = {
  '大盘复盘任务已提交': 'marketReview.stage.submitted',
  'market review task submitted': 'marketReview.stage.submitted',
  '任务执行中': 'marketReview.stage.running',
  'task running': 'marketReview.stage.running',
  '正在准备大盘复盘数据': 'marketReview.stage.prepare',
  'preparing market review data': 'marketReview.stage.prepare',
  '正在获取主要指数行情': 'marketReview.stage.indices',
  'fetching major market indices': 'marketReview.stage.indices',
  '正在获取市场涨跌与成交额统计': 'marketReview.stage.marketStats',
  'fetching market breadth and turnover stats': 'marketReview.stage.marketStats',
  '正在获取行业板块与概念题材榜': 'marketReview.stage.sectorRankings',
  'fetching sector and theme rankings': 'marketReview.stage.sectorRankings',
  '正在检索市场资讯与热点新闻': 'marketReview.stage.news',
  'searching market news and catalysts': 'marketReview.stage.news',
  '正在调用大模型生成复盘报告（等待模型响应）': 'marketReview.stage.llmGenerate',
  '正在调用大模型生成复盘报告(等待模型响应)': 'marketReview.stage.llmGenerate',
  '正在生成复盘文字，请等待模型返回': 'marketReview.stage.llmGenerate',
  'generating market review via llm (waiting for model response)': 'marketReview.stage.llmGenerate',
  '正在整理结构化复盘报告': 'marketReview.stage.finalize',
  'finalizing structured market review report': 'marketReview.stage.finalize',
  '正在保存大盘复盘报告与历史记录': 'marketReview.stage.save',
  'saving market review report and history': 'marketReview.stage.save',
  '正在发送大盘复盘推送通知': 'marketReview.stage.notify',
  'sending market review notification': 'marketReview.stage.notify',
  '任务执行完成': 'marketReview.stage.completed',
  'task completed': 'marketReview.stage.completed',
};

const STAGE_KO: Record<string, string> = {
  'marketReview.stage.submitted': '시장 리뷰 작업이 제출되었습니다',
  'marketReview.stage.running': '작업 실행 중',
  'marketReview.stage.prepare': '시장 리뷰 데이터 준비 중...',
  'marketReview.stage.indices': '주요 지표 시세 조회 중...',
  'marketReview.stage.marketStats': '시장 등락 및 거래량 통계 조회 중...',
  'marketReview.stage.sectorRankings': '업종·테마 랭킹 조회 중...',
  'marketReview.stage.news': '시장 뉴스와 촉매 검색 중...',
  'marketReview.stage.llmGenerate': 'LLM으로 시장 리뷰 생성 중 (모델 응답 대기 중)...',
  'marketReview.stage.finalize': '구조화된 시장 리뷰 보고서 정리 중...',
  'marketReview.stage.save': '시장 리뷰 보고서와 히스토리 저장 중...',
  'marketReview.stage.notify': '시장 리뷰 알림 발송 중...',
  'marketReview.stage.completed': '작업 완료',
};

function normalizeLookupToken(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/(?:\.{3}|…)+$/, '')
    .trim()
    .toLowerCase();
}

/**
 * Localize known backend market-review stage messages into the active Web/Desktop
 * UI language while leaving unknown/custom messages untouched.
 */
export function localizeMarketReviewStageMessage(
  message: string | null | undefined,
  uiLanguage: UiLanguagePreference,
): string {
  if (typeof message !== 'string') {
    return '';
  }

  const trimmed = message.trim();
  if (!trimmed) {
    return '';
  }

  const dictionary = UI_TEXT[uiLanguage === 'ko' ? 'en' : uiLanguage];
  const stageText = (key: string): string => (
    uiLanguage === 'ko' ? (STAGE_KO[key] ?? dictionary[key as MarketReviewStageTextKey]) : dictionary[key as MarketReviewStageTextKey]
  );
  const prefixMatch = trimmed.match(/^\[([^\]]+)\]\s*(.+)$/);
  if (prefixMatch) {
    const rawPrefix = prefixMatch[1];
    const rawBody = prefixMatch[2].trim();
    const prefixKey = MARKET_PREFIX_KEY_MAP[normalizeLookupToken(rawPrefix)];
    const stageKey = STAGE_MESSAGE_KEY_MAP[normalizeLookupToken(rawBody)];

    if (prefixKey || stageKey) {
      const localizedPrefix = prefixKey ? dictionary[prefixKey] : rawPrefix.trim();
      const localizedBody = stageKey ? stageText(stageKey) : rawBody;
      return `[${localizedPrefix}] ${localizedBody}`;
    }
    return trimmed;
  }

  const stageKey = STAGE_MESSAGE_KEY_MAP[normalizeLookupToken(trimmed)];
  if (stageKey) {
    return stageText(stageKey);
  }

  return trimmed;
}
