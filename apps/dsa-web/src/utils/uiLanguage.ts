import type { UiLanguagePreference } from '../i18n/uiText';

export const UI_LANGUAGE_STORAGE_KEY = 'dsa.uiLanguage';

export function normalizeUiLanguage(value?: string | null): UiLanguagePreference | null {
  if (value === 'zh' || value === 'en' || value === 'ko') {
    return value;
  }
  return null;
}

function getStoredUiLanguage(storage?: Storage | null): UiLanguagePreference | null {
  if (!storage) {
    return null;
  }

  try {
    return normalizeUiLanguage(storage.getItem(UI_LANGUAGE_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function getUiLanguageStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function persistUiLanguage(storage: Storage | null, language: UiLanguagePreference): void {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(UI_LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore storage failures; in-memory language still updates.
  }
}

function getBrowserUiLanguage(navigatorLike?: Pick<Navigator, 'language' | 'languages'> | null): UiLanguagePreference {
  const languageCandidates = [
    ...(Array.isArray(navigatorLike?.languages) ? navigatorLike?.languages ?? [] : []),
    navigatorLike?.language,
  ].filter((language): language is string => Boolean(language));

  if (languageCandidates.length === 0) {
    return 'zh';
  }

  for (const candidate of languageCandidates) {
    const normalized = candidate.toLowerCase();
    if (normalized.startsWith('zh')) {
      return 'zh';
    }
    if (normalized.startsWith('ko')) {
      return 'ko';
    }
    if (normalized.startsWith('en')) {
      return 'en';
    }
  }

  return 'en';
}

export function resolveInitialUiLanguage({
  storage,
  navigatorLike,
}: {
  storage?: Storage | null;
  navigatorLike?: Pick<Navigator, 'language' | 'languages'> | null;
} = {}): UiLanguagePreference {
  const stored = getStoredUiLanguage(storage);
  if (stored) {
    return stored;
  }

  return getBrowserUiLanguage(navigatorLike);
}

export function getRuntimeInitialLanguage(): UiLanguagePreference {
  if (typeof window === 'undefined') {
    return 'zh';
  }

  return resolveInitialUiLanguage({
    storage: getUiLanguageStorage(),
    navigatorLike: window.navigator,
  });
}

const taskCopyKo = new Map([
  ['大盘复盘', '시장 리뷰'],
  ['大盘复盘详情', '시장 리뷰 상세'],
  ['任务执行中', '작업 실행 중'],
  ['任务已加入队列', '작업이 대기열에 추가되었습니다'],
  ['正在分析中...', '분석 중...'],
  ['分析完成', '분석 완료'],
  ['任务执行完成', '작업 완료'],
  ['大盘复盘任务已提交', '시장 리뷰 작업을 제출했습니다'],
  ['大盘复盘任务已提交，完成后会保存报告并按配置推送通知', '시장 리뷰 작업을 제출했습니다. 완료되면 보고서를 저장하고 설정에 따라 알림을 보냅니다.'],
]);

const progressCopyKo = new Map([
  ['正在准备分析任务', '분석 작업 준비 중'],
  ['行情数据准备完成', '시세 데이터 준비 완료'],
  ['正在获取行情与筹码数据', '시세와 매물대 분포 데이터 조회 중'],
  ['正在聚合基本面与趋势数据', '펀더멘털과 추세 데이터 취합 중'],
  ['正在切换 Agent 分析链路', 'Agent 분석으로 전환 중'],
  ['正在整理分析上下文', '분석에 필요한 정보 정리 중'],
  ['正在请求 LLM 生成报告', 'LLM에 보고서 생성 요청 중'],
  ['LLM 返回完成，正在解析 JSON', 'LLM 응답 수신 완료. JSON 해석 중'],
  ['正在校验并整理分析结果', '분석 결과 검증 및 정리 중'],
  ['正在保存分析报告', '분석 보고서 저장 중'],
  ['正在检索新闻与舆情', '뉴스와 시장 여론 검색 중'],
  ['LLM 已接收请求，等待响应', 'LLM 요청 접수 완료. 응답 대기 중'],
  ['LLM 正在生成分析结果', 'LLM이 분석 결과를 생성하는 중'],
]);

const apiErrorCopyKo = new Map([
  ['连接上游服务超时', '업스트림 서비스 연결 시간 초과'],
  ['服务端访问外部依赖时超时，请稍后重试，或检查当前网络与代理设置。', '서버가 외부 의존 서비스에 접속하는 중 시간이 초과되었습니다. 잠시 후 다시 시도하거나 현재 네트워크와 프록시 설정을 확인하세요.'],
]);

export function localizeApiErrorCopy(value: string, preference: UiLanguagePreference): string {
  if (preference !== 'ko') return value;
  return apiErrorCopyKo.get(value.trim()) ?? value;
}

export function localizeTaskCopy(value: string, preference: UiLanguagePreference): string {
  if (preference !== 'ko') return value;
  const text = value.trim();
  const taskCopy = taskCopyKo.get(text);
  if (taskCopy) return taskCopy;

  const failure = /^(分析失败|任务失败|分析任务已加入队列)[:：]\s*(.+)$/s.exec(text);
  if (failure) {
    const label = failure[1] === '分析失败' ? '분석 실패'
      : failure[1] === '任务失败' ? '작업 실패' : '분석 작업을 대기열에 추가했습니다';
    return `${label}: ${failure[2]}`;
  }

  const separator = text.lastIndexOf('：');
  const prefix = separator < 0 ? '' : `${text.slice(0, separator)}: `;
  const progress = text.slice(separator + 1).trim();
  const progressCopy = progressCopyKo.get(progress);
  if (progressCopy) return prefix + progressCopy;

  const streamed = /^LLM 正在生成分析结果（已接收 (\d+) 字符）$/.exec(progress);
  if (streamed) return `${prefix}LLM이 분석 결과를 생성하는 중 (${streamed[1]}자 수신)`;

  const delay = /^LLM 请求前等待 (\d+(?:\.\d+)?) 秒$/.exec(progress);
  if (delay) return `${prefix}LLM 요청 전 ${delay[1]}초 대기 중`;

  const retry = /^报告字段不完整，正在补全重试（(\d+\/\d+)）$/.exec(progress);
  if (retry) return `${prefix}보고서 항목이 누락되어 보완을 재시도하는 중 (${retry[1]})`;
  return value;
}
