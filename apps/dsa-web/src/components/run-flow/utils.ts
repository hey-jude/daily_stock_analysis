import { localizeTaskCopy } from '../../utils/uiLanguage';
import type { UiLanguagePreference, UiTextKey } from '../../i18n/uiText';
import type {
  RunFlowEdgeKind,
  RunFlowEventSeverity,
  RunFlowNode,
  RunFlowNodeKind,
  RunFlowStatus,
} from '../../types/runFlow';

export type RunFlowT = (key: UiTextKey, params?: Record<string, string | number>) => string;

export const RUN_FLOW_STATUS_STYLE: Record<RunFlowStatus, {
  badge: 'default' | 'success' | 'warning' | 'danger' | 'info';
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  pulse?: boolean;
}> = {
  pending: { badge: 'default', tone: 'neutral' },
  running: { badge: 'info', tone: 'info', pulse: true },
  success: { badge: 'success', tone: 'success' },
  failed: { badge: 'danger', tone: 'danger' },
  degraded: { badge: 'warning', tone: 'warning' },
  fallback: { badge: 'warning', tone: 'warning' },
  timeout: { badge: 'danger', tone: 'danger' },
  cancel_requested: { badge: 'warning', tone: 'warning', pulse: true },
  cancelled: { badge: 'default', tone: 'neutral' },
  skipped: { badge: 'default', tone: 'neutral' },
  unknown: { badge: 'default', tone: 'neutral' },
};

export const RUN_FLOW_SEVERITY_STYLE: Record<RunFlowEventSeverity, {
  badge: 'default' | 'success' | 'warning' | 'danger' | 'info';
  tone: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}> = {
  info: { badge: 'info', tone: 'info' },
  success: { badge: 'success', tone: 'success' },
  warning: { badge: 'warning', tone: 'warning' },
  danger: { badge: 'danger', tone: 'danger' },
};

const STATUS_LABEL_KEYS: Record<RunFlowStatus, UiTextKey> = {
  pending: 'runFlow.status.pending',
  running: 'runFlow.status.running',
  success: 'runFlow.status.success',
  failed: 'runFlow.status.failed',
  degraded: 'runFlow.status.degraded',
  fallback: 'runFlow.status.fallback',
  timeout: 'runFlow.status.timeout',
  cancel_requested: 'runFlow.status.cancelRequested',
  cancelled: 'runFlow.status.cancelled',
  skipped: 'runFlow.status.skipped',
  unknown: 'runFlow.status.unknown',
};

const SEVERITY_LABEL_KEYS: Record<RunFlowEventSeverity, UiTextKey> = {
  info: 'runFlow.severity.info',
  success: 'runFlow.severity.success',
  warning: 'runFlow.severity.warning',
  danger: 'runFlow.severity.danger',
};

const EDGE_KIND_LABEL_KEYS: Record<RunFlowEdgeKind, UiTextKey> = {
  data: 'runFlow.edge.data',
  control: 'runFlow.edge.control',
  fallback: 'runFlow.edge.fallback',
  retry: 'runFlow.edge.retry',
};

const NODE_KIND_LABEL_KEYS: Record<RunFlowNodeKind, UiTextKey> = {
  entry: 'runFlow.nodeKind.entry',
  queue: 'runFlow.nodeKind.queue',
  data_source: 'runFlow.nodeKind.dataSource',
  analysis: 'runFlow.nodeKind.analysis',
  model: 'runFlow.nodeKind.model',
  artifact: 'runFlow.nodeKind.artifact',
  notification: 'runFlow.nodeKind.notification',
};

export const getRunFlowStatusLabel = (status: RunFlowStatus, t: RunFlowT): string =>
  t(STATUS_LABEL_KEYS[status] || 'runFlow.status.unknown');

export const getRunFlowSeverityLabel = (severity: RunFlowEventSeverity, t: RunFlowT): string =>
  t(SEVERITY_LABEL_KEYS[severity] || 'runFlow.severity.info');

export const getRunFlowEdgeKindLabel = (kind: RunFlowEdgeKind, t: RunFlowT): string =>
  t(EDGE_KIND_LABEL_KEYS[kind] || 'runFlow.edge.control');

export const getRunFlowNodeKindLabel = (kind: RunFlowNodeKind, t: RunFlowT): string =>
  t(NODE_KIND_LABEL_KEYS[kind] || 'runFlow.nodeKind.analysis');

export const formatDuration = (value: number | null | undefined, t: RunFlowT): string => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return t('runFlow.valueUnavailable');
  }
  if (value < 1000) {
    return t('runFlow.durationMs', { value });
  }
  if (value < 60000) {
    return t('runFlow.durationSeconds', { value: (value / 1000).toFixed(1) });
  }
  return t('runFlow.durationMinutes', { value: (value / 60000).toFixed(1) });
};

export const formatDateTime = (
  value: string | null | undefined,
  language: 'zh' | 'en',
  t: RunFlowT,
): string => {
  if (!value) {
    return t('runFlow.valueUnavailable');
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString(language === 'en' ? 'en-US' : 'zh-CN');
};

export const compactText = (value: string | null | undefined, maxLength = 64): string => {
  const text = (value || '').trim();
  if (!text || text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, Math.max(8, maxLength - 12))}...${text.slice(-8)}`;
};

export const getNodeDisplayOrder = (node: RunFlowNode, index: number): number => {
  const explicitOrder = node.metadata?.order;
  if (typeof explicitOrder === 'number' && Number.isFinite(explicitOrder)) {
    return explicitOrder;
  }
  return index;
};

export const formatMetadataValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  if (typeof value === 'string') {
    return compactText(value, 120);
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  try {
    return compactText(JSON.stringify(value), 120);
  } catch {
    return compactText(String(value), 120);
  }
};

const runFlowCopyKo = new Map([
  ['入口', '시작'],
  ['数据来源', '데이터 소스'],
  ['分析引擎', '분석 엔진'],
  ['产物', '결과물'],
  ['用户请求', '사용자 요청'],
  ['任务队列', '작업 대기열'],
  ['分析流程', '분석 흐름'],
  ['实时行情', '실시간 시세'],
  ['日线K线', '일봉 데이터'],
  ['日线数据', '일봉 데이터'],
  ['技术指标', '기술 지표'],
  ['新闻舆情', '뉴스 및 시장 여론'],
  ['新闻搜索', '뉴스 검색'],
  ['基本面', '펀더멘털'],
  ['所属板块', '소속 업종'],
  ['筹码结构', '매물대 분포'],
  ['新闻', '뉴스'],
  ['输入上下文', '분석 입력'],
  ['LLM 生成', 'LLM 생성'],
  ['保存报告', '보고서 저장'],
  ['推送通知', '푸시 알림'],
  ['任务请求已创建', '작업 요청을 생성했습니다'],
  ['历史分析记录', '이전 분석 기록'],
  ['任务已完成并进入历史记录', '작업을 완료하고 이력에 저장했습니다'],
  ['历史记录已生成', '이력을 생성했습니다'],
  ['历史记录已存在', '이력이 이미 있습니다'],
  ['任务已创建', '작업 생성'],
  ['任务创建', '작업 생성'],
  ['任务开始执行', '작업 시작'],
  ['任务完成', '작업 완료'],
  ['任务已完成', '작업 완료'],
  ['任务请求取消', '작업 취소 요청'],
  ['任务已取消', '작업 취소 완료'],
  ['任务取消', '작업 취소'],
  ['任务状态未知', '작업 상태를 확인할 수 없습니다'],
  ['运行流不存在', '실행 흐름을 찾을 수 없습니다'],
  ['查询运行流快照失败', '실행 흐름 조회 실패'],
  ['查询任务运行流失败', '작업 실행 흐름 조회 실패'],
  ['新闻搜索无结果', '뉴스 검색 결과가 없습니다'],
  ['新闻检索未记录原始证据，可能未尝试或未启用', '뉴스 검색 근거가 기록되지 않았습니다. 검색을 시도하지 않았거나 비활성 상태일 수 있습니다'],
  ['报告页相关资讯可能来自后续检索或历史持久化', '보고서의 관련 뉴스는 후속 검색이나 이전 기록에서 가져왔을 수 있습니다'],
  ['新闻检索返回', '뉴스 검색 결과'],
  ['条结果', '건'],
  ['运行事件', '실행 이벤트'],
  ['尚未记录输入上下文诊断', '분석 입력 진단 기록이 없습니다'],
  ['尚未记录 LLM 诊断', 'LLM 진단 기록이 없습니다'],
  ['尚未记录历史保存结果', '이력 저장 결과가 기록되지 않았습니다'],
  ['尚未记录通知结果', '알림 결과가 기록되지 않았습니다'],
  ['通知结果未记录', '알림 결과가 기록되지 않았습니다'],
  ['通知发送成功', '알림 전송 성공'],
  ['通知跳过', '알림 건너뜀'],
  ['通知失败', '알림 실패'],
  ['通知结果未知', '알림 결과를 확인할 수 없습니다'],
  ['LLM 未记录诊断信息', 'LLM 진단 기록이 없습니다'],
  ['报告历史已保存', '보고서를 이력에 저장했습니다'],
  ['报告历史保存失败', '보고서 이력 저장 실패'],
  ['历史保存', '이력 저장'],
  ['历史保存成功', '이력 저장 성공'],
  ['历史保存失败', '이력 저장 실패'],
  ['未记录 AnalysisContextPack overview', '분석 입력 요약이 기록되지 않았습니다'],
  ['输入上下文已组装，可用块', '분석 입력 구성 완료. 사용 가능한 항목'],
  ['输入上下文已组装', '분석 입력 구성 완료'],
  ['已进入本次分析输入', '이번 분석에 사용했습니다'],
  ['未进入本次分析输入', '이번 분석에 사용하지 않았습니다'],
  ['本次分析输入使用降级数据', '이번 분석에 대체 데이터를 사용했습니다'],
  ['本次分析输入仅部分可用', '이번 분석에 일부 입력만 사용할 수 있었습니다'],
  ['本次分析输入使用过期数据', '이번 분석에 유효 기간이 지난 데이터를 사용했습니다'],
  ['本次分析输入使用估算数据', '이번 분석에 추정 데이터를 사용했습니다'],
  ['输入块显示抓取失败', '입력 데이터 조회 실패'],
  ['输入块抓取失败', '입력 데이터 조회 실패'],
  ['输入块标记为不支持', '지원되지 않는 입력 항목입니다'],
  ['当前市场或链路不支持该输入块', '현재 시장 또는 처리 경로에서 지원하지 않는 입력입니다'],
  ['输入块状态为', '입력 항목 상태'],
  ['输入状态', '입력 상태'],
  ['期间发生模型切换', '처리 중 모델을 전환했습니다'],
  ['期间发生过失败或模型切换', '처리 중 오류가 발생했거나 모델을 전환했습니다'],
  ['前置数据源失败后已继续', '앞선 데이터 소스가 실패했지만 계속 진행했습니다'],
  ['所有数据源尝试失败', '모든 데이터 소스 조회 실패'],
  ['未记录诊断信息', '진단 기록 없음'],
  ['旧报告或诊断证据不足，无法判断本次运行状态', '이전 보고서이거나 진단 정보가 부족해 실행 상태를 확인할 수 없습니다'],
  ['部分通知渠道失败，其余渠道已发送', '일부 채널에서 알림 전송에 실패했습니다. 나머지 채널에는 전송했습니다'],
  ['通知未配置或本次跳过', '알림이 설정되지 않았거나 이번 실행에서 건너뛰었습니다'],
  ['LLM 成功，模型未记录', 'LLM 호출 성공. 모델은 기록되지 않았습니다'],
  ['，但新闻', '. 다만 뉴스: '],
  ['，但', '. 다만 '],
  ['；', '. '],
  ['未知错误', '알 수 없는 오류'],
  ['调用中', '호출 중'],
  ['重试后切换数据源', '재시도 후 데이터 소스 전환'],
  ['主数据源失败后降级成功', '기본 데이터 소스 실패 후 대체 조회 성공'],
  ['降级输入', '대체 입력'],
  ['新闻数据源降级', '뉴스 데이터 소스 전환'],
  ['提交', '제출'],
  ['调度', '실행 예약'],
  ['输入', '입력'],
  ['组装', '구성'],
  ['生成', '생성'],
  ['保存', '저장'],
  ['通知', '알림'],
  ['降级', '대체 처리'],
  ['重试', '재시도'],
  ['开始', '시작'],
  ['成功', '성공'],
  ['失败', '실패'],
  ['正常', '정상'],
  ['部分降级', '일부 대체 처리'],
  ['未知', '알 수 없음'],
]);

const runFlowCopyPattern = new RegExp(
  [...runFlowCopyKo.keys()].sort((a, b) => b.length - a.length).join('|')
    + '|，返回 (\\d+) 条|：|，',
  'g',
);

const runFlowContextLabelsKo = new Map([
  ['行情', '시세'],
  ['日线', '일봉'],
  ['技术', '기술 지표'],
  ['筹码', '매물대 분포'],
  ['可用', '사용 가능'],
  ['缺失', '누락'],
  ['不支持', '지원 안 함'],
  ['过期', '기간 만료'],
  ['估算', '추정'],
  ['部分可用', '일부 사용 가능'],
  ['抓取失败', '조회 실패'],
]);

const runFlowEdgeLabelEn = new Map([
  ['降级', 'Fallback'],
  ['重试', 'Retry'],
  ['生成', 'Generate'],
  ['保存', 'Save'],
  ['通知', 'Notify'],
]);

export function localizeRunFlowCopy(value: string, preference: UiLanguagePreference): string {
  if (preference === 'en') return runFlowEdgeLabelEn.get(value) ?? value;
  if (preference !== 'ko') return value;

  return runFlowContextLabelsKo.get(value) ?? localizeTaskCopy(value, preference).replace(runFlowCopyPattern, (match, records?: string) => {
    if (records) return `, ${records}건 반환`;
    if (match === '：') return ': ';
    if (match === '，') return ', ';
    return runFlowCopyKo.get(match) ?? match;
  }).replace(/([가-힣])(성공|실패|시작|입력 상태|진단 기록 없음)(?=$|[: ])/g, '$1 $2');
}
