const STATUS_LABELS = {
  cipl_si_checked_ready_for_user_confirmation_vgm_isf_source_blocked: "CIPL/SI 已核对，待用户确认；VGM/ISF 来源仍有阻塞",
  truck_cancellation_request_sent_waiting_kapex_confirmation: "已发送取消拖车请求，等待 Logistics Partner A 确认",
  mail_followup_reopened_charge_position_conflict_only: "邮件跟进重新打开：仅处理费用立场冲突",
  postponed_waiting_revised_booking_update: "已延期，等待新版 booking update",
  "draft export entry confirmed": "报关草稿已确认",
  "blocked / failed": "阻塞 / 失败",
  blocked: "阻塞",
  failed: "失败",
  waiting: "等待确认",
  reopened: "重新打开",
  normal: "普通",
  high: "高优先级",
  low: "低优先级",
  submitted: "已提交待审核",
  reviewing: "审核中",
  clarification_requested: "需要补充说明",
  routed: "已路由给目标区块",
  rejected: "已拒绝",
  withdrawn: "已撤回",
  expired: "已过期",
  archived: "已归档",
  passed: "已通过脱敏检查",
  needs_review: "需要复核",
  redaction_blocked: "脱敏阻塞",
  evidence_review: "证据复核",
  route_to_block: "路由给区块",
  clarification_needed: "需要澄清",
  draft_followup_review: "邮件跟进草稿复核",
  status_recheck: "状态复查",
  shipment_file_review: "Shipment 文件复核",
};

const RISK_LABELS = {
  "blocked / failed": "阻塞 / 失败",
  low_confidence: "低置信",
  "low confidence": "低置信",
  schedule: "来自日程",
  "schedule-derived": "来自日程",
  evidence: "证据派生",
  "evidence-derived": "证据派生",
  high: "高优先级",
  normal: "普通",
};

const PHRASE_PATTERNS = [
  [/submit cipl\/si to user for confirmation/i, "将 CIPL/SI 提交给用户确认；确认后由 Document Dispatch 按稳定命名放入正式 Output"],
  [/keep follow-up open for logistics partner a confirmation/i, "继续跟进 Logistics Partner A 取消确认；同时保留 Carrier A/Carrier B 新版 booking update 待确认"],
  [/reopen only the cancellation-charge follow-up exception/i, "仅重新打开取消费用立场跟进；回复前先确认费用口径"],
  [/ask mail handling to prepare a truck-cancellation message/i, "请 Mail Handling 准备旧拖车 booking 的取消通知，并等待新版 booking 信息"],
  [/draft export entry confirmed/i, "报关草稿已确认"],
  [/review this .* decide/i, "请复核当前证据并判断是否需要路由或澄清"],
];

const EMBEDDED_FIELD_LABELS = {
  customer_site_or_address: "客户站点/地址",
  source_snapshot_at: "证据快照时间",
  source_updated_at: "来源更新时间",
  low_confidence_fields: "低置信字段",
  document_status: "单证状态",
  action_status: "处理状态",
  current_status: "当前状态",
  current_step: "当前步骤",
  next_action: "下一步",
  request_type: "请求类型",
  target_block: "目标区块",
  approval_status: "审核状态",
  redaction_status: "脱敏状态",
};

function normalize(value) {
  return String(value || "").trim();
}

function keyFor(value) {
  return normalize(value).toLowerCase();
}

function hasChinese(text) {
  return /[\u3400-\u9fff]/.test(text);
}

function displayEmbeddedBackendTokens(text) {
  return normalize(text).replace(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+){1,}\b/g, (token) => {
    const mapped = EMBEDDED_FIELD_LABELS[token.toLowerCase()];
    if (mapped) return mapped;
    return `待人工判断字段：${humanizeBackendPhrase(token)}`;
  });
}

function humanizeBackendPhrase(value) {
  return normalize(value)
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function dictionaryLookup(value, dictionary) {
  const raw = normalize(value);
  if (!raw) return "";
  const key = keyFor(raw);
  return dictionary[key] || dictionary[humanizeBackendPhrase(key)] || "";
}

export function formatBackendPhrase(value) {
  const raw = normalize(value);
  if (!raw) return "";
  const mapped = dictionaryLookup(raw, STATUS_LABELS);
  if (mapped) return mapped;
  const patternMatch = PHRASE_PATTERNS.find(([pattern]) => pattern.test(raw));
  if (patternMatch) return patternMatch[1];
  if (hasChinese(raw)) return displayEmbeddedBackendTokens(raw);
  const readable = humanizeBackendPhrase(raw);
  if (!readable) return "";
  return `待人工判断：${readable}`;
}

export function displayStatus(value) {
  return formatBackendPhrase(value);
}

export function displayAction(value) {
  return formatBackendPhrase(value);
}

export function displayRisk(value) {
  const mapped = dictionaryLookup(value, RISK_LABELS);
  return mapped || formatBackendPhrase(value);
}

export function displayRequestType(value) {
  return formatBackendPhrase(value);
}

export function displayApprovalStatus(value) {
  return formatBackendPhrase(value);
}

export function displayRedactionStatus(value) {
  return formatBackendPhrase(value);
}
