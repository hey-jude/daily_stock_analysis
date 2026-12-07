import type { UiLanguage, UiLanguagePreference } from '../../i18n/uiText';
import type { LLMApiSurface, LLMCapabilityCheck, LLMCapabilityCheckResult, SystemConfigFieldSchema } from '../../types/systemConfig';

export interface LlmChannelEditorLocale {
  apiSurfaceOptions: Array<{ value: LLMApiSurface; label: string }>;
  invalidApiSurfaceOption: (value: string) => string;
  runtimeCapabilityOptions: Array<{ value: LLMCapabilityCheck; label: string; hint: string }>;
  capabilityStatusLabels: Record<LLMCapabilityCheckResult['status'], string>;
  runtimeOnlyHermesSecretMessage: string;
  helpDocs: NonNullable<SystemConfigFieldSchema['docs']>;
  modelCountConfigured: (count: number) => string;
  modelCountEmpty: string;
  statusConnected: string;
  statusConnectionFailed: string;
  statusTesting: string;
  missingKeyBadge: string;
  removeChannelTooltip: string;
  channelNameLabel: string;
  protocolLabel: string;
  protocolPlaceholder: string;
  apiSurfaceLabel: string;
  apiSurfacePlaceholder: string;
  baseUrlLabel: string;
  baseUrlOfficialPlaceholder: string;
  configReferenceTitle: string;
  officialSourcesPrefix: string;
  capabilityReferenceDisclaimer: string;
  apiKeyLabel: string;
  apiKeyOllamaPlaceholder: string;
  apiKeyMultiPlaceholder: string;
  fetchModelsLoading: string;
  fetchModelsButton: string;
  discoveryDefaultHint: string;
  discoveredModelsLabel: string;
  manualModelsLabelWithDiscovery: string;
  manualModelsLabelDefault: string;
  manualModelsHintWithDiscovery: string;
  manualModelsHintDefault: string;
  extraManualModelsPrefix: string;
  listSeparator: string;
  testConnectionLoading: string;
  testConnectionButton: string;
  firstModelTestNote: (model: string) => string;
  capabilitySectionTitle: string;
  capabilityHelpTitle: string;
  capabilitySectionDesc: string;
  capabilityCheckLoading: string;
  capabilityCheckButton: string;
  currentConfigOption: (model: string) => string;
  stageLabels: Record<string, string>;
  defaultStageLabel: string;
  errorLabels: Record<string, string>;
  defaultErrorLabel: string;
  troubleshootingHints: Record<string, string>;
  formatErrorDiscoveryHint: string;
  formatErrorChatHint: string;
  emptyResponseDiscoveryHint: string;
  reasonHints: Record<string, string>;
  testModelHintPrefix: (model: string) => string;
  testScopeInfo: string;
  testModelActionHint: string;
  failureSummaryWithError: (prefix: string, summary: string, rawError: string) => string;
  failureSummary: (prefix: string, summary: string) => string;
  defaultFailureSummary: string;
  capabilitySummary: (passed: number, failed: number, skipped: number) => string;
  validationEmptyChannelName: string;
  validationDuplicateChannelName: string;
  serverValidationIssuesTitle: string;
  validationMixedHermesRoute: string;
  validationNonCanonicalRouteAlias: string;
  validationInvalidPrimaryModel: string;
  validationInvalidAgentPrimaryModel: string;
  validationInvalidFallbackModel: string;
  validationInvalidVisionModel: string;
  saveSuccessAi: string;
  saveSuccessChannels: string;
  testLoadingText: string;
  testSuccessText: (resolvedModel?: string | null, latencyMs?: number | null) => string;
  testFailureFallback: string;
  discoveryLoadingText: string;
  discoverySuccessText: (count: number, latencyMs?: number | null) => string;
  discoveryFailureFallback: string;
  capabilityCheckingText: string;
  capabilityNoResultsText: string;
  capabilityFailureFallback: string;
  headerTitle: string;
  headerBadge: string;
  headerDesc: string;
  expandLabel: string;
  collapseLabel: string;
  quickAddTitle: string;
  quickAddDesc: string;
  channelCountBadge: (count: number) => string;
  addChannelButton: string;
  selectProviderPlaceholder: string;
  channelListTitle: string;
  enabledChannelsSummary: (enabled: number, total: number) => string;
  emptyChannelsTitle: string;
  emptyChannelsDesc: string;
  runtimeSectionTitle: string;
  runtimeSectionDesc: string;
  runtimeBadge: string;
  temperatureLabel: string;
  temperatureDesc: string;
  noAvailableModelsNotice: string;
  primaryModelLabel: string;
  primaryModelAutoOption: string;
  agentPrimaryModelLabel: string;
  agentPrimaryModelAutoOption: string;
  fallbackModelsLabel: string;
  fallbackModelsDesc: string;
  visionModelLabel: string;
  visionModelAutoOption: string;
  yamlActiveNotice: string;
  savingButton: string;
  saveAiConfigButton: string;
  saveChannelsButton: string;
  noUnsavedChanges: string;
  saveWarningsTitle: string;
}

const LLM_CHANNEL_EDITOR_BASE_TEXT: Record<UiLanguage, LlmChannelEditorLocale> = {
  zh: {
    apiSurfaceOptions: [
      { value: 'chat_completions', label: 'Chat Completions（默认）' },
      { value: 'responses', label: 'Responses API' },
    ],
    invalidApiSurfaceOption: (value) => `无效配置：${value}`,
    runtimeCapabilityOptions: [
      { value: 'json', label: 'JSON', hint: '检测 response_format JSON 输出是否可用。' },
      { value: 'tools', label: 'Tools', hint: '检测 function/tool calling 是否可用。' },
      { value: 'stream', label: 'Stream', hint: '检测流式输出是否能返回有效 chunk。' },
      { value: 'vision', label: 'Vision', hint: '检测当前模型是否接受 image_url 输入。' },
    ],
    capabilityStatusLabels: {
      passed: '通过',
      failed: '失败',
      skipped: '跳过',
    },
    runtimeOnlyHermesSecretMessage: '运行时注入的 Hermes Key 不会回传；如需在设置页测试，请重新输入 Key 或保存到 .env。',
    helpDocs: [
      {
        label: 'LLM 配置指南',
        href: 'https://github.com/ZhuLinsen/daily_stock_analysis/blob/main/docs/LLM_CONFIG_GUIDE.md',
      },
      {
        label: 'LLM 服务商配置速查',
        href: 'https://github.com/ZhuLinsen/daily_stock_analysis/blob/main/docs/llm-providers.md',
      },
    ],
    modelCountConfigured: (count) => `${count} 个模型已配置`,
    modelCountEmpty: '未配置模型',
    statusConnected: '连接正常',
    statusConnectionFailed: '连接失败',
    statusTesting: '测试中',
    missingKeyBadge: '未填 Key',
    removeChannelTooltip: '删除渠道',
    channelNameLabel: '渠道名称',
    protocolLabel: '协议',
    protocolPlaceholder: '选择协议',
    apiSurfaceLabel: 'API Surface',
    apiSurfacePlaceholder: '选择 API Surface',
    baseUrlLabel: 'Base URL',
    baseUrlOfficialPlaceholder: '官方接口可留空',
    configReferenceTitle: '配置参考',
    officialSourcesPrefix: '官方来源：',
    capabilityReferenceDisclaimer: '能力标签仅用于配置参考，不代表运行时能力已验证通过。',
    apiKeyLabel: 'API Key',
    apiKeyOllamaPlaceholder: '本地 Ollama 可留空',
    apiKeyMultiPlaceholder: '支持多个 Key 逗号分隔',
    fetchModelsLoading: '获取中...',
    fetchModelsButton: '获取模型',
    discoveryDefaultHint: '支持 `/models` 的 OpenAI Compatible 渠道可自动拉取模型。',
    discoveredModelsLabel: '可选模型（可多选）',
    manualModelsLabelWithDiscovery: '手动模型（逗号分隔）',
    manualModelsLabelDefault: '模型（逗号分隔）',
    manualModelsHintWithDiscovery: '如有自定义模型名未出现在列表中，可继续手动补充，保存格式仍为逗号分隔。',
    manualModelsHintDefault: '若渠道不支持自动发现或请求失败，可直接手动填写模型列表。',
    extraManualModelsPrefix: '额外手动模型：',
    listSeparator: '，',
    testConnectionLoading: '测试中...',
    testConnectionButton: '测试连接',
    firstModelTestNote: (model) => `基础连接测试默认使用模型列表首项：${model}`,
    capabilitySectionTitle: '运行时能力检测（可选）',
    capabilityHelpTitle: '运行时能力检测',
    capabilitySectionDesc: '仅在手动触发时发起真实 LLM 请求；多选可能需要 20-40 秒。',
    capabilityCheckLoading: '检测中...',
    capabilityCheckButton: '检测能力',
    currentConfigOption: (model) => `${model}（当前配置）`,
    stageLabels: {
      model_discovery: '模型发现',
      chat_completion: '聊天调用',
      responses: 'Responses 调用',
      response_parse: '响应解析',
      capability_json: 'JSON 能力',
      capability_tools: 'Tools 能力',
      capability_stream: 'Stream 能力',
      capability_vision: 'Vision 能力',
    },
    defaultStageLabel: '连接测试',
    errorLabels: {
      auth: '鉴权失败',
      timeout: '请求超时',
      quota: '额度或限流',
      model_not_found: '模型不可用',
      request_blocked: '请求被拦截',
      empty_response: '空响应',
      format_error: '格式异常',
      network_error: '网络异常',
      invalid_config: '配置无效',
      unsupported_protocol: '协议暂不支持',
      capability_unsupported: '能力不支持',
      skipped: '已跳过',
    },
    defaultErrorLabel: '测试失败',
    troubleshootingHints: {
      auth: '请检查 API Key 是否正确、是否有多余空格，以及当前渠道是否需要额外组织/项目权限。',
      timeout: '可重试；若持续超时，请检查 Base URL、网络代理、服务商可用区或本地防火墙。',
      quota: '请检查余额、套餐额度、RPM/TPM 限流或并发设置，必要时稍后重试。',
      model_not_found: '请确认模型名与渠道协议匹配，并先用“获取模型”核对该渠道实际可用模型列表。',
      empty_response: '渠道已连通但未返回正文；可尝试切换兼容模型、关闭额外响应模式后再测试。',
      network_error: '请检查 Base URL、代理、TLS/证书、中转网关或本地网络策略，并可稍后重试。',
      invalid_config: '先补齐协议、Base URL、API Key 和模型配置，再执行一键测试。',
      unsupported_protocol: '当前仅对 OpenAI Compatible / DeepSeek 渠道提供自动模型发现，请改为手动维护模型列表。',
    },
    formatErrorDiscoveryHint: '该渠道返回的 /models 响应格式不兼容，请改为手动填写模型列表。',
    formatErrorChatHint: '返回结构与预期不一致，请确认该渠道兼容 Chat Completions 接口。',
    emptyResponseDiscoveryHint: '该渠道的 /models 接口未返回可用模型 ID；请检查 Base URL 是否指向兼容的模型列表接口，或改为手动填写模型列表。',
    reasonHints: {
      missing_api_key: 'API Key 为空，或逗号分隔后没有任何可用 Key；请填入至少一个有效 Key 后再测试。',
      api_key_rejected: '服务商拒绝了当前 API Key；请检查 Key、组织/项目权限、区域和账号状态。',
      rate_limit: '服务商触发 RPM/TPM 或并发限流；请降低请求频率或稍后重试。',
      insufficient_balance: '服务商返回余额、账单或额度不足；请检查账户余额和套餐状态。',
      quota_exceeded: '服务商返回配额已耗尽；请确认账号套餐、余量和项目额度。',
      provider_blocked: '请求被服务商或中转网关拦截；请检查账号风控、地域限制、模型权限、代理商网关策略、内容安全策略或请求来源限制。',
      dns_error: '域名解析失败；请检查 Base URL 域名、网络代理和 DNS 配置。',
      tls_error: 'TLS/证书握手失败；请检查 HTTPS 证书、中转网关或公司代理策略。',
      connection_refused: '目标服务拒绝连接；请确认 Base URL 端口、服务进程和防火墙配置。',
      model_access_denied: '当前账号无法使用该模型；请确认模型是否已开通、账号是否可见，或模型是否已被禁用。',
      provider_prefix_mismatch: '模型 provider 前缀与当前渠道不匹配；请确认模型名是否应使用该渠道的 OpenAI-compatible 路由。',
      capability_unsupported: '当前模型或兼容层不支持该能力；这不影响基础文本连接，可换模型或关闭该能力依赖。',
    },
    testModelHintPrefix: (model) => `本次测试模型：${model}。`,
    testScopeInfo: '基础连接测试默认只测试模型列表中的第一个模型。',
    testModelActionHint: '若该模型不可用，请调整模型顺序或移除不可用模型后重试。',
    failureSummaryWithError: (prefix, summary, rawError) => `${prefix}：${summary}（原始摘要：${rawError}）`,
    failureSummary: (prefix, summary) => `${prefix}：${summary}`,
    defaultFailureSummary: '测试失败',
    capabilitySummary: (passed, failed, skipped) => `能力检测完成：${passed} 通过 / ${failed} 失败 / ${skipped} 跳过`,
    validationEmptyChannelName: '渠道名称不能为空，且只能包含字母、数字或下划线。',
    validationDuplicateChannelName: '存在重复的渠道名称，请为每条渠道设置唯一名称。',
    serverValidationIssuesTitle: '服务端渠道配置校验未通过',
    validationMixedHermesRoute: 'Mixed Hermes/non-Hermes route 暂不支持作为主生成或备选模型，请选择纯 Hermes 或纯非 Hermes route。',
    validationNonCanonicalRouteAlias: '当前运行时模型使用非规范 route alias，请从下拉框重新选择规范模型。',
    validationInvalidPrimaryModel: '当前主模型不在已启用渠道的模型列表中，请重新选择。',
    validationInvalidAgentPrimaryModel: '当前 Agent 主模型没有 Agent-safe 非 Hermes deployment，请重新选择。',
    validationInvalidFallbackModel: '存在无效的备选模型，请重新选择。',
    validationInvalidVisionModel: '当前 Vision 模型不能包含 Hermes deployment，请重新选择纯非 Hermes route。',
    saveSuccessAi: 'AI 配置已保存',
    saveSuccessChannels: '渠道配置已保存',
    testLoadingText: '测试中...',
    testSuccessText: (resolvedModel, latencyMs) => (
      `连接成功${resolvedModel ? ` · ${resolvedModel}` : ''}${latencyMs ? ` · ${latencyMs} ms` : ''}`
    ),
    testFailureFallback: '测试失败',
    discoveryLoadingText: '正在获取模型列表...',
    discoverySuccessText: (count, latencyMs) => (
      `已获取 ${count} 个模型${latencyMs ? ` · ${latencyMs} ms` : ''}`
    ),
    discoveryFailureFallback: '获取模型失败',
    capabilityCheckingText: '正在检测运行时能力...',
    capabilityNoResultsText: '未返回能力检测结果',
    capabilityFailureFallback: '能力检测失败',
    headerTitle: 'AI 模型配置',
    headerBadge: '渠道管理',
    headerDesc: '添加服务商渠道后可自动获取模型列表并多选，也可继续手动填写。配置会自动同步到 .env 文件。',
    expandLabel: '▶ 展开',
    collapseLabel: '▼ 收起',
    quickAddTitle: '快速添加渠道',
    quickAddDesc: '先选择预设服务商，再一键创建配置草稿。',
    channelCountBadge: (count) => `${count} 个渠道`,
    addChannelButton: '+ 添加渠道',
    selectProviderPlaceholder: '选择服务商',
    channelListTitle: '渠道列表',
    enabledChannelsSummary: (enabled, total) => `${enabled}/${total} 已启用`,
    emptyChannelsTitle: '还没有渠道',
    emptyChannelsDesc: '选择服务商预设后点击“添加渠道”即可开始配置。',
    runtimeSectionTitle: '运行时参数',
    runtimeSectionDesc: '主模型、备选模型、Vision 与 Temperature 会直接写入运行时配置。',
    runtimeBadge: 'Runtime',
    temperatureLabel: 'Temperature',
    temperatureDesc: '控制模型输出随机性，0 为确定性输出，2 为最大随机性，推荐 0.7。',
    noAvailableModelsNotice: '先添加至少一个已启用渠道并填写模型，下面的主模型 / 备选模型 / Vision 选项才会出现。',
    primaryModelLabel: '主模型',
    primaryModelAutoOption: '自动（使用第一个可用模型）',
    agentPrimaryModelLabel: 'Agent 主模型',
    agentPrimaryModelAutoOption: '自动（继承普通分析主模型）',
    fallbackModelsLabel: '备选模型',
    fallbackModelsDesc: '备选模型只会在主模型失败时使用。主模型不会重复加入备选模型。',
    visionModelLabel: 'Vision 模型',
    visionModelAutoOption: '自动（跟随 Vision 默认逻辑）',
    yamlActiveNotice: '检测到已配置高级模型路由 YAML：此处仅管理渠道条目和基础连接信息。运行时主模型 / 备选模型 / Vision / Temperature 仍由下方通用字段决定；若 YAML 解析成功，则以其中的路由与可用模型声明为准，本配置不会覆盖 YAML 文件本身。',
    savingButton: '保存中...',
    saveAiConfigButton: '保存 AI 配置',
    saveChannelsButton: '保存渠道配置',
    noUnsavedChanges: '当前没有未保存的改动',
    saveWarningsTitle: '保存后提示',
  },
  en: {
    apiSurfaceOptions: [
      { value: 'chat_completions', label: 'Chat Completions (Default)' },
      { value: 'responses', label: 'Responses API' },
    ],
    invalidApiSurfaceOption: (value) => `Invalid config: ${value}`,
    runtimeCapabilityOptions: [
      { value: 'json', label: 'JSON', hint: 'Checks whether response_format JSON output works.' },
      { value: 'tools', label: 'Tools', hint: 'Checks whether function/tool calling works.' },
      { value: 'stream', label: 'Stream', hint: 'Checks whether streaming output returns valid chunks.' },
      { value: 'vision', label: 'Vision', hint: 'Checks whether the current model accepts image_url inputs.' },
    ],
    capabilityStatusLabels: {
      passed: 'Passed',
      failed: 'Failed',
      skipped: 'Skipped',
    },
    runtimeOnlyHermesSecretMessage: 'Runtime-injected Hermes keys are not echoed back. Re-enter the key or save it to .env to test from Settings.',
    helpDocs: [
      {
        label: 'LLM Configuration Guide',
        href: 'https://github.com/ZhuLinsen/daily_stock_analysis/blob/main/docs/LLM_CONFIG_GUIDE_EN.md',
      },
      {
        label: 'LLM Provider Reference',
        href: 'https://github.com/ZhuLinsen/daily_stock_analysis/blob/main/docs/llm-providers.md',
      },
    ],
    modelCountConfigured: (count) => `${count} ${count === 1 ? 'model' : 'models'} configured`,
    modelCountEmpty: 'No models configured',
    statusConnected: 'Connected',
    statusConnectionFailed: 'Connection failed',
    statusTesting: 'Testing',
    missingKeyBadge: 'Missing Key',
    removeChannelTooltip: 'Remove channel',
    channelNameLabel: 'Channel Name',
    protocolLabel: 'Protocol',
    protocolPlaceholder: 'Select protocol',
    apiSurfaceLabel: 'API Surface',
    apiSurfacePlaceholder: 'Select API Surface',
    baseUrlLabel: 'Base URL',
    baseUrlOfficialPlaceholder: 'Leave blank for official API',
    configReferenceTitle: 'Config Reference',
    officialSourcesPrefix: 'Official Sources: ',
    capabilityReferenceDisclaimer: 'Capability badges are for configuration reference only and do not guarantee runtime support.',
    apiKeyLabel: 'API Key',
    apiKeyOllamaPlaceholder: 'Leave blank for local Ollama',
    apiKeyMultiPlaceholder: 'Comma-separated for multiple keys',
    fetchModelsLoading: 'Fetching...',
    fetchModelsButton: 'Fetch Models',
    discoveryDefaultHint: 'OpenAI-compatible channels supporting `/models` can auto-fetch available models.',
    discoveredModelsLabel: 'Available Models (Multi-select)',
    manualModelsLabelWithDiscovery: 'Manual Models (comma-separated)',
    manualModelsLabelDefault: 'Models (comma-separated)',
    manualModelsHintWithDiscovery: 'Add any custom model IDs missing from the discovered list; values are saved as a comma-separated string.',
    manualModelsHintDefault: 'Enter model IDs manually if auto-discovery is unsupported or fails.',
    extraManualModelsPrefix: 'Additional manual models: ',
    listSeparator: ', ',
    testConnectionLoading: 'Testing...',
    testConnectionButton: 'Test Connection',
    firstModelTestNote: (model) => `Basic connectivity test uses the first model in the list: ${model}`,
    capabilitySectionTitle: 'Runtime Capability Checks (Optional)',
    capabilityHelpTitle: 'Runtime Capability Checks',
    capabilitySectionDesc: 'Sends live LLM requests only when triggered manually; multi-select checks may take 20-40s.',
    capabilityCheckLoading: 'Checking...',
    capabilityCheckButton: 'Check Capabilities',
    currentConfigOption: (model) => `${model} (current)`,
    stageLabels: {
      model_discovery: 'Model Discovery',
      chat_completion: 'Chat Completion',
      responses: 'Responses Call',
      response_parse: 'Response Parsing',
      capability_json: 'JSON Capability',
      capability_tools: 'Tools Capability',
      capability_stream: 'Stream Capability',
      capability_vision: 'Vision Capability',
    },
    defaultStageLabel: 'Connection Test',
    errorLabels: {
      auth: 'Authentication Failed',
      timeout: 'Request Timeout',
      quota: 'Quota or Rate Limit',
      model_not_found: 'Model Unavailable',
      request_blocked: 'Request Blocked',
      empty_response: 'Empty Response',
      format_error: 'Format Error',
      network_error: 'Network Error',
      invalid_config: 'Invalid Config',
      unsupported_protocol: 'Protocol Not Supported',
      capability_unsupported: 'Capability Unsupported',
      skipped: 'Skipped',
    },
    defaultErrorLabel: 'Test Failed',
    troubleshootingHints: {
      auth: 'Check whether the API Key is valid without extra spaces, and verify organization/project permissions if required.',
      timeout: 'Try again; if timeouts persist, check Base URL, proxy settings, provider region, or firewall rules.',
      quota: 'Check account balance, plan quota, RPM/TPM rate limits, or concurrency limits and try again later.',
      model_not_found: 'Verify that the model name matches the channel protocol, and use "Fetch Models" to inspect available models.',
      empty_response: 'Connected but returned no text content; try a compatible model or disable extra response modes.',
      network_error: 'Check Base URL, proxy, TLS certificates, gateway settings, or local network policies and try again.',
      invalid_config: 'Complete protocol, Base URL, API Key, and model settings before running a connection test.',
      unsupported_protocol: 'Auto-discovery is only available for OpenAI Compatible / DeepSeek channels; maintain the model list manually instead.',
    },
    formatErrorDiscoveryHint: 'The /models response format from this channel is incompatible; enter the model list manually.',
    formatErrorChatHint: 'Unexpected response structure; verify that this channel supports Chat Completions.',
    emptyResponseDiscoveryHint: 'The /models endpoint returned no usable model IDs; check that Base URL targets a compatible models endpoint or enter models manually.',
    reasonHints: {
      missing_api_key: 'API Key is empty or contains no valid comma-separated key; enter at least one valid key before testing.',
      api_key_rejected: 'Provider rejected this API Key; check the key value, org/project permissions, region, and account status.',
      rate_limit: 'Provider triggered RPM/TPM or concurrency rate limits; reduce request frequency or retry later.',
      insufficient_balance: 'Provider reported insufficient balance, billing issue, or quota exhaustion; check your billing status.',
      quota_exceeded: 'Provider reported exhausted quota; check your plan limits, credits, and project quota.',
      provider_blocked: 'Request was blocked by the provider or gateway; check risk controls, geo restrictions, model permissions, content policy, or origin rules.',
      dns_error: 'DNS resolution failed; check the Base URL hostname, proxy, and DNS configuration.',
      tls_error: 'TLS/certificate handshake failed; check HTTPS certificates, relay gateway, or corporate proxy rules.',
      connection_refused: 'Target service refused connection; check the Base URL port, service process, and firewall.',
      model_access_denied: 'This account does not have access to the model; confirm the model is enabled and not restricted.',
      provider_prefix_mismatch: 'Model provider prefix does not match this channel; confirm whether it should use OpenAI-compatible routing.',
      capability_unsupported: 'The selected model or compatibility layer does not support this capability; basic text calls still work, or you can switch models.',
    },
    testModelHintPrefix: (model) => `Tested model: ${model}.`,
    testScopeInfo: 'Basic connectivity tests only check the first model in the list.',
    testModelActionHint: 'If this model is unavailable, reorder or remove it and retry.',
    failureSummaryWithError: (prefix, summary, rawError) => `${prefix}: ${summary} (raw error: ${rawError})`,
    failureSummary: (prefix, summary) => `${prefix}: ${summary}`,
    defaultFailureSummary: 'Test failed',
    capabilitySummary: (passed, failed, skipped) => `Capability checks complete: ${passed} passed / ${failed} failed / ${skipped} skipped`,
    validationEmptyChannelName: 'Channel name cannot be empty and may only contain lowercase letters, numbers, or underscores.',
    validationDuplicateChannelName: 'Duplicate channel names detected; each channel must have a unique name.',
    serverValidationIssuesTitle: 'Server channel validation failed',
    validationMixedHermesRoute: 'Mixed Hermes/non-Hermes routes are not supported as primary or fallback models; select a pure Hermes or non-Hermes route.',
    validationNonCanonicalRouteAlias: 'A runtime model uses a non-canonical route alias; reselect a canonical model from the dropdown.',
    validationInvalidPrimaryModel: 'The primary model is not in any enabled channel model list; please reselect.',
    validationInvalidAgentPrimaryModel: 'The Agent primary model has no Agent-safe non-Hermes deployment; please reselect.',
    validationInvalidFallbackModel: 'One or more fallback models are invalid; please reselect.',
    validationInvalidVisionModel: 'The Vision model cannot use a Hermes deployment; please select a non-Hermes route.',
    saveSuccessAi: 'AI configuration saved',
    saveSuccessChannels: 'Channel configuration saved',
    testLoadingText: 'Testing...',
    testSuccessText: (resolvedModel, latencyMs) => (
      `Connected${resolvedModel ? ` · ${resolvedModel}` : ''}${latencyMs ? ` · ${latencyMs} ms` : ''}`
    ),
    testFailureFallback: 'Test failed',
    discoveryLoadingText: 'Fetching model list...',
    discoverySuccessText: (count, latencyMs) => (
      `Fetched ${count} ${count === 1 ? 'model' : 'models'}${latencyMs ? ` · ${latencyMs} ms` : ''}`
    ),
    discoveryFailureFallback: 'Failed to fetch models',
    capabilityCheckingText: 'Checking runtime capabilities...',
    capabilityNoResultsText: 'No capability check results returned',
    capabilityFailureFallback: 'Capability check failed',
    headerTitle: 'AI Model Configuration',
    headerBadge: 'Channel Manager',
    headerDesc: 'Add provider channels to auto-fetch and multi-select models, or enter them manually. Settings sync to your .env file.',
    expandLabel: '▶ Expand',
    collapseLabel: '▼ Collapse',
    quickAddTitle: 'Quick Add Channel',
    quickAddDesc: 'Select a preset provider to create a channel configuration draft.',
    channelCountBadge: (count) => `${count} ${count === 1 ? 'channel' : 'channels'}`,
    addChannelButton: '+ Add Channel',
    selectProviderPlaceholder: 'Select provider',
    channelListTitle: 'Channels',
    enabledChannelsSummary: (enabled, total) => `${enabled}/${total} enabled`,
    emptyChannelsTitle: 'No channels configured',
    emptyChannelsDesc: 'Select a provider preset above and click "+ Add Channel" to get started.',
    runtimeSectionTitle: 'Runtime Parameters',
    runtimeSectionDesc: 'Primary model, fallback models, Vision, and Temperature are saved directly to runtime configuration.',
    runtimeBadge: 'Runtime',
    temperatureLabel: 'Temperature',
    temperatureDesc: 'Controls model randomness (0 = deterministic, 2 = maximum randomness; 0.7 recommended).',
    noAvailableModelsNotice: 'Add at least one enabled channel with models to unlock Primary, Fallback, and Vision model options below.',
    primaryModelLabel: 'Primary Model',
    primaryModelAutoOption: 'Auto (use first available model)',
    agentPrimaryModelLabel: 'Agent Primary Model',
    agentPrimaryModelAutoOption: 'Auto (inherit primary analysis model)',
    fallbackModelsLabel: 'Fallback Models',
    fallbackModelsDesc: 'Fallback models are only used when the primary model fails. The primary model is not duplicated in fallbacks.',
    visionModelLabel: 'Vision Model',
    visionModelAutoOption: 'Auto (follow Vision default routing)',
    yamlActiveNotice: 'Advanced model routing YAML detected: this panel only manages channel entries and connectivity. Runtime primary, fallback, Vision models, and Temperature remain controlled by the general fields below (or by parsed YAML routes, without overwriting your YAML file).',
    savingButton: 'Saving...',
    saveAiConfigButton: 'Save AI Config',
    saveChannelsButton: 'Save Channel Config',
    noUnsavedChanges: 'No unsaved changes',
    saveWarningsTitle: 'Post-save Notices',
  },
};

export const LLM_CHANNEL_EDITOR_TEXT: Record<UiLanguagePreference, LlmChannelEditorLocale> = {
  ...LLM_CHANNEL_EDITOR_BASE_TEXT,
  ko: {
    ...LLM_CHANNEL_EDITOR_BASE_TEXT.en,
    validationDuplicateChannelName: '중복된 채널명이 있습니다. 각 채널마다 고유한 이름을 설정하세요.',
    serverValidationIssuesTitle: '서버 채널 설정 검증 실패',
    apiSurfaceOptions: [
      { value: 'chat_completions', label: 'Chat Completions (기본값)' },
      { value: 'responses', label: 'Responses API' },
    ],
    invalidApiSurfaceOption: (value) => `잘못된 설정: ${value}`,
    runtimeCapabilityOptions: [
      { value: 'json', label: 'JSON', hint: 'response_format JSON 출력 지원 여부를 확인합니다.' },
      { value: 'tools', label: '도구', hint: 'function/tool 호출 지원 여부를 확인합니다.' },
      { value: 'stream', label: '스트리밍', hint: '스트리밍 출력에서 유효한 청크가 반환되는지 확인합니다.' },
      { value: 'vision', label: 'Vision', hint: '현재 모델이 image_url 입력을 받는지 확인합니다.' },
    ],
    capabilityStatusLabels: { passed: '통과', failed: '실패', skipped: '건너뜀' },
    runtimeOnlyHermesSecretMessage: '런타임에서 주입된 Hermes 키는 다시 반환되지 않습니다. 설정에서 테스트하려면 키를 다시 입력하거나 .env에 저장하세요.',
    helpDocs: [
      { label: 'LLM 설정 가이드', href: 'https://github.com/ZhuLinsen/daily_stock_analysis/blob/main/docs/LLM_CONFIG_GUIDE.md' },
      { label: 'LLM 제공자 참고 자료', href: 'https://github.com/ZhuLinsen/daily_stock_analysis/blob/main/docs/llm-providers.md' },
    ],
    modelCountConfigured: (count) => `모델 ${count}개 설정됨`,
    modelCountEmpty: '설정된 모델 없음',
    statusConnected: '연결 정상',
    statusConnectionFailed: '연결 실패',
    statusTesting: '테스트 중',
    missingKeyBadge: 'API 키 미입력',
    removeChannelTooltip: '채널 삭제',
    channelNameLabel: '채널 이름',
    protocolLabel: '프로토콜',
    protocolPlaceholder: '프로토콜 선택',
    apiSurfaceLabel: 'API 유형',
    apiSurfacePlaceholder: 'API 유형 선택',
    baseUrlLabel: 'Base URL',
    baseUrlOfficialPlaceholder: '공식 API 사용 시 비워 둘 수 있습니다',
    configReferenceTitle: '설정 참고',
    officialSourcesPrefix: '공식 출처: ',
    capabilityReferenceDisclaimer: '기능 표시는 설정 참고용이며 런타임 지원을 보장하지 않습니다.',
    apiKeyLabel: 'API 키',
    apiKeyOllamaPlaceholder: '로컬 Ollama는 비워 둘 수 있습니다',
    apiKeyMultiPlaceholder: '여러 키는 쉼표로 구분하세요',
    fetchModelsLoading: '가져오는 중...',
    fetchModelsButton: '모델 가져오기',
    discoveryDefaultHint: 'OpenAI 호환 채널이 `/models`를 지원하면 모델 목록을 가져올 수 있습니다.',
    discoveredModelsLabel: '사용 가능한 모델(복수 선택)',
    manualModelsLabelWithDiscovery: '직접 입력한 모델(쉼표로 구분)',
    manualModelsLabelDefault: '모델(쉼표로 구분)',
    manualModelsHintWithDiscovery: '목록에 없는 사용자 지정 모델 ID는 쉼표로 구분해 추가하세요.',
    manualModelsHintDefault: '자동 검색을 지원하지 않거나 실패하면 모델 ID를 직접 입력하세요.',
    extraManualModelsPrefix: '추가로 입력한 모델: ',
    testConnectionLoading: '테스트 중...',
    testConnectionButton: '연결 테스트',
    firstModelTestNote: (model) => `기본 연결 테스트는 목록의 첫 번째 모델을 사용합니다: ${model}`,
    capabilitySectionTitle: '실행 기능 테스트(선택)',
    capabilityHelpTitle: '런타임 기능 테스트',
    capabilitySectionDesc: '직접 실행할 때만 실제 LLM 요청을 보냅니다. 여러 항목을 선택하면 20~40초가 걸릴 수 있습니다.',
    capabilityCheckLoading: '확인 중...',
    capabilityCheckButton: '기능 테스트',
    currentConfigOption: (model) => `${model} (현재 설정)`,
    stageLabels: {
      model_discovery: '모델 검색', chat_completion: '채팅 완료', responses: 'Responses 호출', response_parse: '응답 파싱',
      capability_json: 'JSON 기능', capability_tools: '도구 기능', capability_stream: '스트리밍 기능', capability_vision: 'Vision 기능',
    },
    defaultStageLabel: '연결 테스트',
    errorLabels: {
      auth: '인증 실패', timeout: '요청 시간 초과', quota: '할당량 또는 요청 제한', model_not_found: '모델을 사용할 수 없음',
      request_blocked: '요청 차단됨', empty_response: '빈 응답', format_error: '응답 형식 오류', network_error: '네트워크 오류',
      invalid_config: '잘못된 설정', unsupported_protocol: '지원하지 않는 프로토콜', capability_unsupported: '지원하지 않는 기능', skipped: '건너뜀',
    },
    defaultErrorLabel: '테스트 실패',
    troubleshootingHints: {
      auth: 'API 키와 필요한 조직/프로젝트 권한을 확인하세요.',
      timeout: 'Base URL, 프록시, 제공자 리전 및 방화벽을 확인하고 다시 시도하세요.',
      quota: '요금제, 사용량 한도 및 요청 제한을 확인하세요.',
      model_not_found: '모델 이름과 프로토콜을 확인하고 모델 가져오기로 사용 가능한 목록을 확인하세요.',
      empty_response: '호환 모델을 사용하거나 추가 응답 모드를 비활성화해 보세요.',
      network_error: 'Base URL, 프록시, TLS 인증서 및 네트워크 정책을 확인하세요.',
      invalid_config: '연결 테스트 전에 프로토콜, Base URL, API 키 및 모델을 입력하세요.',
      unsupported_protocol: '자동 검색은 OpenAI 호환/DeepSeek 채널에서만 지원됩니다. 모델 목록을 직접 관리하세요.',
    },
    formatErrorDiscoveryHint: '/models 응답 형식이 호환되지 않습니다. 모델 목록을 직접 입력하세요.',
    formatErrorChatHint: '예상하지 못한 응답 구조입니다. Chat Completions 지원 여부를 확인하세요.',
    emptyResponseDiscoveryHint: '/models에서 사용할 수 있는 모델 ID를 반환하지 않았습니다. Base URL을 확인하거나 모델을 직접 입력하세요.',
    reasonHints: {
      missing_api_key: 'API 키가 비어 있습니다. 테스트 전에 유효한 키를 하나 이상 입력하세요.',
      api_key_rejected: '제공자가 API 키를 거부했습니다. 키, 권한, 리전 및 계정 상태를 확인하세요.',
      rate_limit: '요청 제한에 도달했습니다. 요청 빈도를 낮추거나 나중에 다시 시도하세요.',
      insufficient_balance: '잔액 또는 할당량이 부족합니다. 결제 상태를 확인하세요.',
      quota_exceeded: '사용량 한도를 초과했습니다. 요금제와 프로젝트 할당량을 확인하세요.',
      provider_blocked: '제공자 또는 게이트웨이가 요청을 차단했습니다. 지역 및 모델 권한을 확인하세요.',
      dns_error: 'DNS 조회에 실패했습니다. Base URL 호스트와 DNS 설정을 확인하세요.',
      tls_error: 'TLS 인증서 연결에 실패했습니다. 인증서 또는 프록시를 확인하세요.',
      connection_refused: '대상 서비스가 연결을 거부했습니다. 포트, 서비스 및 방화벽을 확인하세요.',
      model_access_denied: '이 계정은 해당 모델에 접근할 수 없습니다. 모델 권한을 확인하세요.',
      provider_prefix_mismatch: '모델 제공자 접두사가 채널과 일치하지 않습니다. 라우팅 설정을 확인하세요.',
      capability_unsupported: '선택한 모델이나 호환 계층이 이 기능을 지원하지 않습니다. 다른 모델을 선택할 수 있습니다.',
    },
    testModelHintPrefix: (model) => `테스트한 모델: ${model}.`,
    testScopeInfo: '기본 연결 테스트는 목록의 첫 번째 모델만 확인합니다.',
    testModelActionHint: '모델을 사용할 수 없다면 순서를 바꾸거나 제거한 뒤 다시 시도하세요.',
    failureSummaryWithError: (prefix, summary, rawError) => `${prefix}: ${summary} (원본 오류: ${rawError})`,
    failureSummary: (prefix, summary) => `${prefix}: ${summary}`,
    defaultFailureSummary: '테스트 실패',
    capabilitySummary: (passed, failed, skipped) => `기능 점검 완료: ${passed} 통과 / ${failed} 실패 / ${skipped} 건너뜀`,
    testLoadingText: '테스트 중...',
    testSuccessText: (model, latency) => `연결 성공${model ? ` · ${model}` : ''}${latency ? ` · ${latency} ms` : ''}`,
    testFailureFallback: '테스트 실패',
    discoveryLoadingText: '모델 목록을 불러오는 중...',
    discoverySuccessText: (count, latency) => `모델 ${count}개 가져옴${latency ? ` · ${latency} ms` : ''}`,
    discoveryFailureFallback: '모델 목록을 가져오지 못했습니다',
    capabilityCheckingText: '실행 기능을 확인하는 중...',
    capabilityNoResultsText: '기능 테스트 결과가 없습니다',
    capabilityFailureFallback: '기능 테스트 실패',
    headerTitle: 'AI 모델 설정',
    headerBadge: '채널 관리',
    headerDesc: '제공자 채널을 추가해 모델 목록을 가져오거나 직접 입력하세요. 설정은 .env 파일에 동기화됩니다.',
    expandLabel: '▶ 펼치기',
    collapseLabel: '▼ 접기',
    quickAddTitle: '채널 빠른 추가',
    quickAddDesc: '제공자 프리셋을 선택해 채널 설정 초안을 만드세요.',
    channelCountBadge: (count) => `채널 ${count}개`,
    addChannelButton: '+ 채널 추가',
    selectProviderPlaceholder: '제공자 선택',
    channelListTitle: '채널 목록',
    enabledChannelsSummary: (enabled, total) => `${enabled}/${total} 활성화됨`,
    emptyChannelsTitle: '설정된 채널 없음',
    emptyChannelsDesc: '위에서 제공자 프리셋을 선택한 뒤 “채널 추가”를 누르세요.',
    runtimeSectionTitle: '실행 설정',
    runtimeSectionDesc: '주 모델, 대체 모델, Vision 및 Temperature를 실행 설정에 저장합니다.',
    runtimeBadge: '실행 설정',
    temperatureLabel: 'Temperature',
    temperatureDesc: '모델 출력의 무작위성을 조절합니다. 0은 결정적, 2는 최대 무작위성이며 0.7을 권장합니다.',
    noAvailableModelsNotice: '채널을 하나 이상 활성화하고 모델을 입력하면 아래에서 주 모델, 대체 모델, Vision을 선택할 수 있습니다.',
    primaryModelLabel: '주 모델',
    primaryModelAutoOption: '자동(첫 번째 사용 가능한 모델)',
    agentPrimaryModelLabel: 'Agent 주 모델',
    agentPrimaryModelAutoOption: '자동(일반 분석 주 모델 사용)',
    fallbackModelsLabel: '대체 모델',
    fallbackModelsDesc: '주 모델이 실패했을 때만 사용됩니다. 주 모델은 대체 목록에 중복되지 않습니다.',
    visionModelLabel: 'Vision 모델',
    visionModelAutoOption: '자동(Vision 기본 라우팅 사용)',
    yamlActiveNotice: '고급 모델 라우팅 YAML이 활성화되어 있습니다. 이 패널은 채널 항목과 연결 정보만 관리합니다. 런타임 모델 설정은 아래 공통 필드가 담당하며 YAML 파일 자체는 덮어쓰지 않습니다.',
    savingButton: '저장 중...',
    saveAiConfigButton: 'AI 설정 저장',
    saveChannelsButton: '채널 설정 저장',
    noUnsavedChanges: '저장할 변경 사항 없음',
    saveWarningsTitle: '저장 후 안내',
    saveSuccessAi: 'AI 설정을 저장했습니다',
    saveSuccessChannels: '채널 설정을 저장했습니다',
    validationEmptyChannelName: '채널 이름은 비워 둘 수 없으며 소문자, 숫자, 밑줄만 사용할 수 있습니다.',
    validationMixedHermesRoute: 'Hermes와 비-Hermes 경로를 혼합한 모델은 주 모델 또는 대체 모델로 사용할 수 없습니다.',
    validationNonCanonicalRouteAlias: '런타임 모델에 표준 경로 별칭이 사용되지 않았습니다. 목록에서 표준 모델을 다시 선택하세요.',
    validationInvalidPrimaryModel: '주 모델이 활성 채널의 모델 목록에 없습니다. 다시 선택하세요.',
    validationInvalidAgentPrimaryModel: 'Agent 주 모델에 Agent에서 사용할 수 있는 비-Hermes 배포가 없습니다.',
    validationInvalidFallbackModel: '유효하지 않은 대체 모델이 있습니다. 다시 선택하세요.',
    validationInvalidVisionModel: 'Vision 모델에는 Hermes 배포를 사용할 수 없습니다. 비-Hermes 모델을 선택하세요.',
  },
};
