import React from "react";
import { createRoot } from "react-dom/client";
import { AlertCircle, CalendarClock, CheckCircle2, ClipboardList, Database, EyeOff, FileText, Inbox, LayoutDashboard, Lock, RefreshCw, Search, Ship, ShieldCheck, Users, X } from "lucide-react";
import { labelList, labelTuple, t } from "./i18n/labels";
import { displayAction, displayApprovalStatus, displayRedactionStatus, displayRequestType, displayRisk, displayStatus } from "./i18n/statusDisplay";
import "./styles.css";

const API_BASE = "http://127.0.0.1:8787";

const navItems = [
  { id: "dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { id: "mail", labelKey: "nav.mail", icon: Inbox },
  { id: "tasks", labelKey: "nav.tasks", icon: CheckCircle2 },
  { id: "shipments", labelKey: "nav.shipments", icon: Ship },
  { id: "agents", labelKey: "nav.agents", icon: Users },
  { id: "manualActions", labelKey: "nav.manualActions", icon: ClipboardList },
  { id: "readiness", labelKey: "nav.readiness", icon: ShieldCheck },
];

const PAGE_SIZE = {
  mail: 25,
  tasks: 25,
  shipments: 20,
};

const REQUEST_TYPES = [
  "evidence_review",
  "route_to_block",
  "clarification_needed",
  "draft_followup_review",
  "status_recheck",
  "shipment_file_review",
];

const TARGET_BLOCKS = [
  "Workflow Creation",
  "Mail Handling",
  "Document Dispatch",
  "Document Creation",
  "Document Checking",
  "Ledger",
  "Origin Certificate",
];

function NorthstarLogo() {
  return (
    <svg className="northstar-logo" viewBox="0 0 48 48" role="img" aria-label={t("brand.logoAlt")}>
      <circle className="northstar-orbit" cx="24" cy="24" r="18" />
      <path className="northstar-long" d="M24 5.5 28.7 19.3 42.5 24 28.7 28.7 24 42.5 19.3 28.7 5.5 24 19.3 19.3 24 5.5Z" />
      <path className="northstar-short" d="M24 14.2 26.7 21.3 33.8 24 26.7 26.7 24 33.8 21.3 26.7 14.2 24 21.3 21.3 24 14.2Z" />
      <circle className="northstar-core" cx="24" cy="24" r="3.2" />
    </svg>
  );
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function foldPath(value) {
  if (!value) return t("common.notAvailable");
  const text = String(value).replaceAll("\\", "/");
  if (text.length <= 58) return text;
  const parts = text.split("/");
  if (parts.length <= 3) return `${text.slice(0, 24)}...${text.slice(-24)}`;
  return `${parts.slice(0, 2).join("/")}/.../${parts.slice(-2).join("/")}`;
}

function sourceText(source) {
  if (!source) return t("common.noSourceEvidence");
  if (Array.isArray(source)) {
    return source.map((item) => foldPath(item?.source_path)).join(" | ");
  }
  return foldPath(source.source_path);
}

function sourceItems(source) {
  if (!source) return [];
  const items = Array.isArray(source) ? source : [source];
  return items.filter(Boolean).map((item) => ({
    path: foldPath(item.source_path),
    updated: item.source_updated_at || "",
  }));
}

function fileTone(file) {
  if (file?.is_formal_output) return "ok";
  if (file?.is_pending_check) return "info";
  if (file?.is_archive) return "warn";
  return "neutral";
}

function fileRoleLabel(file) {
  if (file?.is_formal_output) return t("evidence.formalOutput");
  if (file?.is_pending_check) return t("evidence.pendingCheck");
  if (file?.is_archive) return t("evidence.archive");
  return file?.role_guess || t("evidence.metadata");
}

function formatBytes(value) {
  const bytes = Number(value || 0);
  if (!bytes) return t("evidence.sizeUnknown");
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function parseDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateTime(value) {
  const date = parseDateTime(value);
  if (!date) return t("common.notAvailable");
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function dayStart(dateValue) {
  const date = parseDateTime(dateValue) || new Date();
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBetween(baseDate, targetDate) {
  const base = dayStart(baseDate);
  const target = dayStart(targetDate);
  return Math.round((target.getTime() - base.getTime()) / 86400000);
}

function dateKey(dateValue) {
  const date = parseDateTime(dateValue);
  if (!date) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function monthLabel(dateValue) {
  const date = parseDateTime(dateValue) || new Date();
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
}

function calendarGridDays(year, month) {
  const first = new Date(year, month, 1);
  const start = new Date(first);
  start.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

function deadlineDistanceHours(baseDate, targetDate) {
  const base = parseDateTime(baseDate) || new Date();
  const target = parseDateTime(targetDate);
  if (!target) return null;
  return (target.getTime() - base.getTime()) / 3600000;
}

function compactText(value, max = 150) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max - 3)}...` : text;
}

function formatScheduleText(value) {
  return String(value || "")
    .replace(/\s+##\s+/g, "\n\n## ")
    .replace(/\s+###\s+/g, "\n\n### ")
    .replace(/\s+-\s+(?=DEMO|No normal|No cutoff|No item|[0-9]{4}-|[A-Z])/g, "\n- ")
    .trim();
}

function scheduleSectionKind(title) {
  const text = String(title || "").toLowerCase();
  if (text.includes("已排除") || text.includes("不进正常提醒")) return "excluded";
  if (text.includes("已闭环") || text.includes("背景")) return "completed";
  if (text.includes("低置信度")) return "review";
  if (text.includes("紧急")) return "priority";
  if (text.includes("提醒")) return "reminder";
  if (text.includes("today priority")) return "priority";
  if (text.includes("reminder")) return "reminder";
  if (text.includes("cutoff timeline")) return "timeline";
  if (text.includes("needs review") || text.includes("low confidence")) return "review";
  if (text.includes("excluded") || text.includes("not normal reminder")) return "excluded";
  if (text.includes("completed") || text.includes("context only")) return "completed";
  return "general";
}

function parseScheduleBullet(text) {
  const raw = String(text || "").trim();
  const parts = raw.split(/\s+\|\s+/).map((part) => part.trim()).filter(Boolean);
  const colonMatch = raw.match(/^(.{2,90}?)[：:]\s*(.+)$/);
  const invoiceGroupMatch = raw.match(/\bDEMO[0-9A-Z_-]+(?:\s*\/\s*(?:DEMO)?[0-9A-Z_-]+)*\b/i);
  const title = compactText((colonMatch?.[1] || invoiceGroupMatch?.[0] || "").trim(), 90);
  const summary = colonMatch
    ? colonMatch[2]
    : title && parts[0]?.includes(title)
      ? parts[1] || parts[0]
      : parts[0] || raw;
  const meta = parts.length > 1 && !colonMatch
    ? parts.filter((part) => part !== summary && part !== title && !part.includes(title)).slice(0, 3)
    : [];
  const priorityText = parts.length > 1
    ? parts.find((part) => /priority|high|medium|low|urgent|review|blocked|cutoff|today|tomorrow/i.test(part)) || ""
    : "";
  return {
    raw,
    invoice: invoiceGroupMatch?.[0] || "",
    title,
    summary: compactText(summary, 190),
    meta: meta.map((part) => compactText(part, 120)),
    priorityText: compactText(priorityText, 48),
  };
}

function parseScheduleContent(value) {
  const text = formatScheduleText(String(value || "").replace(/<!--[\s\S]*?-->/g, " "));
  if (!text) return { rendered: false, text: "" };
  const lines = text.split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const sections = [];
  let meta = "";
  let currentSection = null;
  let currentGroup = null;

  const ensureGroup = (section) => {
    if (!section.groups.length) {
      section.groups.push({ title: "", items: [], notes: [] });
    }
    return section.groups[section.groups.length - 1];
  };

  lines.forEach((line) => {
    if (line.startsWith("# ") && !meta) {
      meta = line.replace(/^#\s+/, "");
      return;
    }
    if (line.startsWith("## ")) {
      currentSection = {
        title: line.replace(/^##\s+/, ""),
        kind: scheduleSectionKind(line),
        groups: [],
      };
      sections.push(currentSection);
      currentGroup = null;
      return;
    }
    if (line.startsWith("### ") && currentSection) {
      currentGroup = { title: line.replace(/^###\s+/, ""), items: [], notes: [] };
      currentSection.groups.push(currentGroup);
      return;
    }
    if (!currentSection) {
      meta = meta ? `${meta} | ${line.replace(/^#+\s*/, "")}` : line.replace(/^#+\s*/, "");
      return;
    }
    const group = currentGroup || ensureGroup(currentSection);
    if (line.startsWith("- ")) {
      group.items.push(parseScheduleBullet(line.replace(/^-\s+/, "")));
    } else {
      group.notes.push(compactText(line.replace(/^#+\s*/, ""), 180));
    }
  });

  const visibleSections = sections.filter((section) =>
    section.groups.some((group) => group.items.length || group.notes.length)
  );
  return {
    rendered: visibleSections.length >= 2,
    text,
    meta,
    sections: visibleSections,
  };
}

function scheduleUpdatedMeta(meta) {
  const match = String(meta || "").match(/Generated\/updated:\s*([^|]+?)(?:\s+Basis:|$)/i);
  if (!match) return "";
  return `updated: ${compactText(match[1], 60)}`;
}

function scheduleKindBadgeLabel(kind) {
  return {
    priority: t("dashboard.scheduleUrgent"),
    reminder: t("dashboard.scheduleReminder"),
    timeline: t("dashboard.scheduleTimeline"),
    review: t("dashboard.scheduleLowConfidence"),
    excluded: t("dashboard.scheduleExcluded"),
    completed: t("dashboard.scheduleContext"),
    general: t("dashboard.scheduleSection"),
  }[kind] || t("dashboard.scheduleSection");
}

function scheduleKindTone(kind) {
  return {
    priority: "warn",
    reminder: "info",
    timeline: "info",
    review: "warn",
    excluded: "neutral",
    completed: "ok",
  }[kind] || "neutral";
}

function priorityTone(item) {
  if (item.risk === "blocked") return "alert";
  if (item.risk === "needs_review" || item.risk === "low_confidence" || item.priority === "high") return "warn";
  return "info";
}

function shipmentStatusText(shipment) {
  return [
    shipment?.current_step,
    shipment?.next_action,
    shipment?.document_status,
    shipment?.today_reminder,
    shipment?.shipment_folder,
    ...safeArray(shipment?.low_confidence_fields),
  ].filter(Boolean).join(" ").toLowerCase();
}

function isCanceledOrArchivedShipment(shipment) {
  const text = shipmentStatusText(shipment);
  return (
    safeArray(shipment?.low_confidence_fields).includes("archived_or_canceled_shipment") ||
    /^archive[\\/]/i.test(String(shipment?.shipment_folder || "")) ||
    /cancellation charge|canceled archived|cancelled|canceled|已取消/.test(text)
  );
}

function buildPriorityItems({ tasks, monitorItems, schedule, baseDate }) {
  const seen = new Set();
  const taskItems = safeArray(tasks).map((task) => {
    const lowConfidence = safeArray(task.low_confidence_fields);
    const statusText = `${task.current_status || ""} ${task.action_status || ""} ${task.next_action || ""}`.toLowerCase();
    const deadlineHours = deadlineDistanceHours(baseDate, task.deadline);
    const isBlocked = /blocked|failed|conflict|postponed|waiting|reopened/.test(statusText);
    const score =
      (isBlocked ? 50 : 0) +
      (lowConfidence.length ? 35 : 0) +
      (task.priority === "high" ? 30 : 0) +
      (deadlineHours !== null && deadlineHours >= 0 && deadlineHours <= 48 ? 25 : 0);
    return {
      key: task.task_id || `${task.invoice_no}-${task.current_status}`,
      invoice: task.invoice_no || t("common.noInvoice"),
      summary: compactText(task.current_status || task.action_status || task.document_status, 110),
      deadline: task.deadline,
      nextStep: compactText(task.next_action || task.action_status, 150),
      evidence: sourceText(task.derived_from),
      lowConfidenceFields: lowConfidence,
      priority: task.priority || "normal",
      risk: isBlocked ? "blocked" : lowConfidence.length ? "low_confidence" : "evidence",
      basis: "task",
      score,
    };
  });
  const monitorPriorityItems = safeArray(monitorItems).map((item) => {
    const lowConfidence = safeArray(item.low_confidence_fields);
    const deadline = item.vgm_cutoff || item.si_cutoff || item.etd;
    const deadlineHours = deadlineDistanceHours(baseDate, deadline);
    const statusText = `${item.current_step || ""} ${item.next_action || ""} ${item.today_reminder || ""}`.toLowerCase();
    const needsReview = lowConfidence.length || /not confirmed|waiting|wait|low|缺|等/.test(statusText);
    const score =
      (needsReview ? 28 : 0) +
      (deadlineHours !== null && deadlineHours >= 0 && deadlineHours <= 48 ? 24 : 0) +
      (item.today_reminder ? 15 : 0);
    return {
      key: `monitor:${item.invoice_no || item.booking_no}`,
      invoice: item.invoice_no || t("common.noInvoice"),
      summary: compactText(item.current_step || item.today_reminder || item.next_action, 110),
      deadline,
      nextStep: compactText(item.next_action || item.today_reminder, 150),
      evidence: sourceText(item.source_evidence),
      lowConfidenceFields: lowConfidence,
      priority: "normal",
      risk: lowConfidence.length ? "low_confidence" : "schedule",
      basis: "monitor",
      score,
    };
  });
  const scheduleFallback = safeArray(schedule?.invoice_numbers).slice(0, 4).map((invoice, index) => ({
    key: `schedule:${invoice}`,
    invoice,
    summary: t("dashboard.riskScheduleDerived"),
    deadline: schedule?.date,
    nextStep: t("dashboard.todayPrioritySubtitle"),
    evidence: sourceText(schedule?.source_evidence),
    lowConfidenceFields: ["schedule_text_requires_human_review"],
    priority: "normal",
    risk: "schedule",
    basis: "schedule",
    score: 10 - index,
  }));
  return [...taskItems, ...monitorPriorityItems, ...scheduleFallback]
    .filter((item) => item.invoice && item.summary)
    .sort((a, b) => b.score - a.score)
    .filter((item) => {
      const duplicateKey = `${item.invoice}:${item.summary}`;
      if (seen.has(duplicateKey)) return false;
      seen.add(duplicateKey);
      return true;
    })
    .slice(0, 8);
}

function countUrgentTimelineItems(items, baseDate) {
  const base = dayStart(baseDate);
  const end = new Date(base.getTime() + 3 * 86400000);
  return safeArray(items).filter((item) => item.date && item.date >= base && item.date < end).length;
}

function calendarEventKind(type) {
  const text = String(type || "").toLowerCase();
  if (text === "vgm_cutoff" || text.includes("vgm")) return "vgm";
  if (text === "loading" || text.includes("loading")) return "loading";
  return "calendar";
}

function calendarEventTypeLabel(type) {
  return {
    vgm_cutoff: t("dashboard.vgmCutoffShort"),
    loading: t("dashboard.loadingEventShort"),
  }[String(type || "").toLowerCase()] || displayStatus(type);
}

function formatCalendarEventTime(value) {
  if (!value) return "";
  const raw = String(value).trim();
  const date = parseDateTime(raw);
  if (!date) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return new Intl.DateTimeFormat("en-GB", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(date);
  }
  return new Intl.DateTimeFormat("en-GB", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function displayCalendarConfidence(value) {
  const text = String(value || "").toLowerCase();
  if (text === "high") return t("dashboard.confidenceHigh");
  if (text === "medium") return t("dashboard.confidenceMedium");
  if (text === "low") return t("dashboard.confidenceLow");
  return displayRisk(value);
}

function calendarEventContext(event) {
  const primary = [
    event.customer,
    event.bookingNo ? `Booking ${event.bookingNo}` : "",
  ].filter(Boolean).join(" \u00b7 ");
  return {
    primary: compactText(primary, 95),
    secondary: compactText(event.vessel, 95),
  };
}

function calendarEventTrace(event) {
  return [
    event.confidence ? `${t("dashboard.confidence")}: ${displayCalendarConfidence(event.confidence)}` : "",
    event.source ? `${t("dashboard.calendarSourceLabel")}: ${event.source}` : t("dashboard.calendarMissingSourceOwner"),
  ].filter(Boolean).join(" | ");
}

function buildCalendarEvents(calendarData, monitorItems = []) {
  const allowed = new Set(safeArray(calendarData?.calendar_event_types_allowed));
  const monitorByInvoice = safeArray(monitorItems).reduce((current, item) => ({
    ...current,
    [item.invoice_no]: item,
  }), {});
  return safeArray(calendarData?.items)
    .filter((item) => !allowed.size || allowed.has(item.event_type))
    .map((item) => {
      const date = parseDateTime(item.datetime);
      const monitorItem = monitorByInvoice[item.invoice] || {};
      return {
        key: `${item.invoice}:${item.event_type}:${item.datetime}`,
        invoice: item.invoice || t("common.noInvoice"),
        type: calendarEventTypeLabel(item.event_type),
        eventType: item.event_type,
        value: item.datetime,
        date,
        dateKey: dateKey(date),
        kind: calendarEventKind(item.event_type),
        customer: item.customer || monitorItem.customer || "",
        vessel: item.vessel_voyage || monitorItem.vessel_voyage || "",
        bookingNo: item.booking_no || monitorItem.booking_no || "",
        source: item.source || "",
        confidence: item.confidence || "",
        lowConfidenceFields: safeArray(item.low_confidence_fields),
      };
    })
    .filter((item) => item.dateKey);
}

function makeRequestDraft(seed = {}) {
  return {
    request_type: seed.request_type || "evidence_review",
    invoice_no: seed.invoice_no || "",
    target_block: seed.target_block || "Workflow Creation",
    proposed_action_summary: seed.proposed_action_summary || "Review the selected evidence and decide whether a block handoff is needed.",
    evidence_refs: safeArray(seed.evidence_refs).slice(0, 3),
    low_confidence_fields: safeArray(seed.low_confidence_fields),
    expires_at: seed.expires_at || addDays(7),
    source_page: seed.source_page || "readiness",
    priority: seed.priority || "normal",
  };
}

function validateDraft(draft) {
  const text = [
    draft.invoice_no,
    draft.target_block,
    draft.proposed_action_summary,
    draft.expires_at,
    ...safeArray(draft.evidence_refs),
    ...safeArray(draft.low_confidence_fields),
  ].join(" ");
  const warnings = [];
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) warnings.push("raw_email_like_text");
  if (/[A-Z]:\\Users\\|[A-Z]:\\|\\\\[^\\/]+\\[^\\/]+|\/Users\//i.test(text)) warnings.push("absolute_path_like_text");
  if (/(token|password|authorization|secret|auth code|api key|bearer)/i.test(text)) warnings.push("credential_like_text");
  if (/^(from|to|cc|bcc|subject|date):\s+/im.test(text) || /-----Original Message-----|^On .+ wrote:/im.test(text)) warnings.push("raw_mail_body_like_text");
  if (/(attachment content|file content|base64|content-transfer-encoding)/i.test(text)) warnings.push("attachment_or_file_content_like_text");
  if ((draft.proposed_action_summary || "").length >= 1200) warnings.push("summary_blocked_too_long");
  else if ((draft.proposed_action_summary || "").length >= 600) warnings.push("summary_needs_review_long_text");
  return {
    warnings,
    status: warnings.length ? "needs redaction review" : "redaction preview clear",
  };
}

function sourceLabels(source) {
  const items = sourceItems(source);
  return items.map((item) => item.path).filter(Boolean);
}

function Badge({ tone = "neutral", children }) {
  const className = {
    neutral: "badge badge-neutral",
    ok: "badge badge-ok",
    warn: "badge badge-warn",
    alert: "badge badge-alert",
    info: "badge badge-info",
  }[tone] || "badge badge-neutral";
  return <span className={className}>{children}</span>;
}

function HelpTip({ label, text }) {
  return (
    <span className="help-tip" tabIndex="0" title={text} aria-label={`${label}: ${text}`}>
      ?
    </span>
  );
}

function LabelWithHelp({ children, help }) {
  return (
    <span className="label-help">
      <span>{children}</span>
      <HelpTip label={children} text={help} />
    </span>
  );
}

function LowConfidence({ fields }) {
  const items = safeArray(fields).filter(Boolean);
  if (!items.length) return <Badge tone="ok">{t("evidence.confidenceClear")}</Badge>;
  return (
    <div className="low-confidence">
      <AlertCircle size={14} aria-hidden="true" />
      <div>
        <strong>{t("evidence.lowConfidence")}</strong>
        <span title={items.join("; ")}>{items.map((item) => displayStatus(item)).join("; ")}</span>
      </div>
    </div>
  );
}

function SourceLine({ source }) {
  return (
    <div className="source-line" title={sourceText(source)}>
      <Database size={13} aria-hidden="true" />
      <span>{sourceText(source)}</span>
    </div>
  );
}

function EvidenceBlock({ source, label = t("evidence.sourceEvidence") }) {
  const items = sourceItems(source);
  if (!items.length) {
    return <SourceLine source={source} />;
  }
  return (
    <details className="evidence-block">
      <summary>
        <Database size={13} aria-hidden="true" />
        <span>{label}</span>
      </summary>
      <div className="evidence-list">
        {items.map((item, index) => (
          <div className="evidence-row" key={`${item.path}-${index}`}>
            <span title={item.path}>{item.path}</span>
            {item.updated && <time>{item.updated}</time>}
          </div>
        ))}
      </div>
    </details>
  );
}

function ReadOnlyNotice() {
  return (
    <div className="read-only">
      <ShieldCheck size={16} aria-hidden="true" />
      <span>{t("safety.readOnlyNotice")}</span>
    </div>
  );
}

function DisabledAction({ children }) {
  return (
    <button className="disabled-action" type="button" disabled title={t("safety.disabledExecutionTitle")}>
      <Lock size={14} aria-hidden="true" />
      <span>{children}</span>
    </button>
  );
}

function SessionAction({ children, onClick, title }) {
  return (
    <button className="session-action" type="button" onClick={onClick} title={title || t("safety.sessionOnlyTitle")}>
      <FileText size={14} aria-hidden="true" />
      <span>{children}</span>
    </button>
  );
}

function PageControls({ total = 0, limit = 25, offset = 0, onOffsetChange }) {
  const currentStart = total === 0 ? 0 : offset + 1;
  const currentEnd = Math.min(offset + limit, total);
  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  return (
    <div className="pager" aria-label={t("common.pagination")}>
      <span>{currentStart}-{currentEnd} of {total}</span>
      <button type="button" disabled={!canPrev} onClick={() => onOffsetChange(Math.max(0, offset - limit))} aria-label={t("common.previousPage")}>{t("common.prev")}</button>
      <button type="button" disabled={!canNext} onClick={() => onOffsetChange(offset + limit)} aria-label={t("common.nextPage")}>{t("common.next")}</button>
    </div>
  );
}

function EmptyCollection({ label }) {
  return (
    <div className="empty-state">
      <strong>{t("common.emptyState")}</strong>
      <span>{t("common.noRecordsForFilters", { label })}</span>
    </div>
  );
}

function useApi(path, deps = []) {
  const [state, setState] = React.useState({ data: null, loading: true, error: "" });
  React.useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, loading: true, error: "" }));
    fetch(`${API_BASE}${path}`, { method: "GET" })
      .then(async (response) => {
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          const message = payload?.error?.message || `${t("common.requestFailed")}: ${response.status}`;
          throw new Error(message);
        }
        return payload;
      })
      .then((data) => {
        if (!cancelled) setState({ data, loading: false, error: "" });
      })
      .catch((error) => {
        if (!cancelled) setState({ data: null, loading: false, error: error.message });
      });
    return () => {
      cancelled = true;
    };
  }, [path, ...deps]);
  return state;
}

async function apiMutation(path, method, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || `${t("common.requestFailed")}: ${response.status}`;
    const error = new Error(message);
    error.payload = payload;
    throw error;
  }
  return payload;
}

function LoadingBox({ label }) {
  return <div className="empty-state">{t("common.loading")} {label}...</div>;
}

function ErrorBox({ message }) {
  if (!message) return null;
  return (
    <div className="error-box" role="alert">
      <AlertCircle size={16} aria-hidden="true" />
      <div>
        <strong>{t("common.readOnlyApiError")}</strong>
        <span>{message}</span>
      </div>
    </div>
  );
}

function Dashboard({ filters, setFilters, onNavigate }) {
  const health = useApi("/api/health");
  const monitor = useApi("/api/monitor/summary");
  const schedule = useApi("/api/schedules/today");
  const calendar = useApi("/api/dashboard/calendar-events");
  const dashboardDate = schedule.data?.date || new Date().toISOString().slice(0, 10);
  const importantMailToday = useApi(`/api/dashboard/important-mail-today?date=${dashboardDate}`, [dashboardDate]);
  const needReviewTasks = useApi("/api/tasks?status=NEED_REVIEW&limit=1");
  const failedTasks = useApi("/api/tasks?status=FAILED&limit=1");
  const dashboardTasks = useApi("/api/tasks?limit=12");
  const queueSubmitted = useApi("/api/manual-actions?approval_status=submitted&is_test_record=false&limit=1");
  const queueReviewing = useApi("/api/manual-actions?approval_status=reviewing&is_test_record=false&limit=1");
  const weeklyReview = useApi("/api/manual-actions?weekly_review=true&is_test_record=false&limit=1");
  const loading = health.loading || monitor.loading || schedule.loading || calendar.loading || importantMailToday.loading || needReviewTasks.loading || failedTasks.loading || dashboardTasks.loading || queueSubmitted.loading || queueReviewing.loading || weeklyReview.loading;
  if (loading) return <LoadingBox label={t("dashboard.loadingLabel")} />;
  const errors = [health.error, monitor.error, schedule.error, calendar.error, importantMailToday.error, needReviewTasks.error, failedTasks.error, dashboardTasks.error, queueSubmitted.error, queueReviewing.error, weeklyReview.error].filter(Boolean);
  const monitorItems = safeArray(monitor.data?.items);
  const monitoredShipmentCount = monitor.data?.shipment_count ?? monitorItems.length;
  const activeShipmentCount = monitorItems.filter((item) => !isCanceledOrArchivedShipment(item)).length;
  const sourceMissingCount = Object.values(health.data?.source_status || {}).filter((source) => !source?.exists).length;
  const needMyReviewCount = (needReviewTasks.data?.total || 0) + (queueSubmitted.data?.total || 0) + (queueReviewing.data?.total || 0);
  const blockedRiskCount = (failedTasks.data?.total || 0) + (monitor.data?.low_confidence_count || 0) + (weeklyReview.data?.total || 0) + sourceMissingCount;
  const priorityItems = buildPriorityItems({
    tasks: dashboardTasks.data?.items,
    monitorItems,
    schedule: schedule.data,
    baseDate: dashboardDate,
  });
  const calendarEvents = buildCalendarEvents(calendar.data, monitorItems);
  const urgentDeadlineCount = countUrgentTimelineItems(calendarEvents, dashboardDate);
  const scheduleLowConfidence = safeArray(schedule.data?.low_confidence_fields);
  const scheduleTitle = schedule.data?.date ? t("dashboard.datedSchedule", { date: schedule.data.date }) : t("dashboard.todaySchedule");
  const isLegacySchedule = scheduleLowConfidence.includes("legacy_daily_schedule_format");
  return (
    <section className="view">
      {errors.map((error) => <ErrorBox key={error} message={error} />)}
      <div className="metric-grid">
        <Metric title={t("dashboard.activeShipments")} value={activeShipmentCount} detail={t("dashboard.activeShipmentsDetail", { active: activeShipmentCount, total: monitoredShipmentCount })} onClick={() => onNavigate("shipments")} />
        <Metric title={t("dashboard.importantMailToday")} value={importantMailToday.data?.new_mail_count ?? "-"} detail={t("dashboard.todayImportantMailDetail", { window: importantMailToday.data?.window_label || "17:00-17:00 TH" })} tone="warn" onClick={() => onNavigate("mail")} />
        <Metric title={t("dashboard.urgentDeadlines")} value={urgentDeadlineCount} detail={t("dashboard.urgentDeadlinesDetail")} tone={urgentDeadlineCount ? "warn" : "ok"} onClick={() => onNavigate("shipments")} />
        <Metric title={t("dashboard.needMyReview")} value={needMyReviewCount} detail={t("dashboard.needMyReviewDetail")} tone={needMyReviewCount ? "warn" : "ok"} onClick={() => onNavigate("manualActions")} />
        <Metric title={t("dashboard.blockedRiskItems")} value={blockedRiskCount} detail={t("dashboard.blockedRiskDetail")} tone={blockedRiskCount ? "alert" : "ok"} onClick={() => onNavigate("manualActions")} />
      </div>
      <Panel title={scheduleTitle} icon={CalendarClock}>
        {isLegacySchedule && <Badge tone="neutral">{t("dashboard.legacyScheduleFormat")}</Badge>}
        <ScheduleRenderer content={schedule.data?.content_masked} />
        {scheduleLowConfidence.length > 0 && <LowConfidence fields={scheduleLowConfidence} />}
      </Panel>
      <TodayPriority
        items={priorityItems}
        onPick={(invoice) => {
          setFilters((current) => ({ ...current, invoice }));
          onNavigate("shipments");
        }}
        onViewMore={() => onNavigate("shipments")}
      />
      <DashboardCalendar
        events={calendarEvents}
        calendarData={calendar.data}
        baseDate={dashboardDate}
        onPick={(invoice) => {
          setFilters((current) => ({ ...current, invoice }));
          onNavigate("shipments");
        }}
      />
      <SystemStatusStrip sources={health.data?.source_status} />
    </section>
  );
}

function SystemStatusStrip({ sources }) {
  const entries = Object.entries(sources || {});
  const missing = entries.filter(([, value]) => !value?.exists);
  const hasAttention = missing.length > 0;
  return (
    <details className={hasAttention ? "system-status attention" : "system-status"}>
      <summary>
        <span className={hasAttention ? "status-light attention" : "status-light ok"} aria-hidden="true" />
        <strong>{hasAttention ? t("dashboard.systemAttention") : t("dashboard.systemOk")}</strong>
        <span>{hasAttention ? t("dashboard.missingSources", { count: missing.length }) : t("dashboard.allSourcesAvailable")}</span>
        <span className="system-status-safety">{t("dashboard.footerSafetyNote")}</span>
      </summary>
      <div className="system-status-details" aria-label={t("dashboard.dataSourceDetails")}>
        {entries.map(([key, value]) => (
          <div className="source-row compact" key={key}>
            <span>{key}</span>
            <Badge tone={value?.exists ? "ok" : "alert"}>{value?.exists ? t("dashboard.available") : t("dashboard.missing")}</Badge>
          </div>
        ))}
      </div>
      <p className="system-status-note">{t("dashboard.footerSafetyNote")}</p>
    </details>
  );
}

function TodayPriority({ items, onPick, onViewMore }) {
  const rows = safeArray(items);
  const visibleRows = rows.slice(0, 6);
  return (
    <Panel title={t("dashboard.todayPriority")} icon={ClipboardList}>
      <div className="priority-list">
        {visibleRows.length ? visibleRows.map((item) => (
          <button className="priority-row" key={item.key} type="button" onClick={() => onPick(item.invoice)}>
            <span className="priority-main">
              <strong>{item.invoice}</strong>
              <span className="priority-badges">
                <Badge tone={priorityTone(item)}>{displayRisk(item.risk === "blocked" ? "blocked / failed" : item.risk === "low_confidence" ? "low confidence" : item.risk === "schedule" ? "schedule-derived" : "evidence-derived")}</Badge>
                <Badge tone={item.priority === "high" ? "warn" : "neutral"}>{displayRisk(item.priority || "normal")}</Badge>
              </span>
            </span>
            <span className="priority-copy" title={`${item.summary || ""} ${item.nextStep || ""}`}>
              <span className="priority-summary">{displayStatus(item.summary)}</span>
              {item.nextStep && <span className="priority-next">{displayAction(item.nextStep)}</span>}
            </span>
            <span className="priority-meta">
              {item.deadline && <span>{t("dashboard.deadline")}: {formatDateTime(item.deadline)}</span>}
              {item.lowConfidenceFields.length > 0 && <Badge tone="warn">{displayRisk("low confidence")}</Badge>}
              <span className="source-line inline" title={item.evidence}>
                <Database size={13} aria-hidden="true" />
                <span>{item.evidence || t("common.noSourceEvidence")}</span>
              </span>
            </span>
          </button>
        )) : <EmptyCollection label={t("dashboard.todayPriority")} />}
      </div>
      {rows.length > visibleRows.length && (
        <button className="link-button subdued" type="button" onClick={onViewMore}>
          {t("dashboard.todayPriorityMore", { visible: visibleRows.length, total: rows.length })}
        </button>
      )}
    </Panel>
  );
}

function DashboardCalendar({ events, calendarData, baseDate, onPick }) {
  const initial = dayStart(baseDate);
  const eventYears = safeArray(events).map((event) => event.date?.getFullYear()).filter(Boolean);
  const yearOptions = Array.from(new Set([
    initial.getFullYear() - 1,
    initial.getFullYear(),
    initial.getFullYear() + 1,
    ...eventYears,
  ])).sort((a, b) => a - b);
  const [year, setYear] = React.useState(initial.getFullYear());
  const [month, setMonth] = React.useState(initial.getMonth());
  const [selectedKey, setSelectedKey] = React.useState(dateKey(initial));
  const days = calendarGridDays(year, month);
  const eventsByDate = safeArray(events).reduce((current, event) => ({
    ...current,
    [event.dateKey]: [...(current[event.dateKey] || []), event],
  }), {});
  const selectedEvents = safeArray(eventsByDate[selectedKey]).sort((a, b) => a.date - b.date);
  const selectedDate = parseDateTime(selectedKey);
  const sourceUnavailable = safeArray(calendarData?.low_confidence_fields).includes("calendar_events_source_missing") ||
    safeArray(calendarData?.low_confidence_fields).includes("calendar_events_parse_failed");
  return (
    <Panel title={t("dashboard.calendarTitle")} icon={CalendarClock}>
      <div className="calendar-shell">
        <div className="calendar-toolbar">
          <div>
            <strong>{monthLabel(new Date(year, month, 1))}</strong>
            <span>{sourceUnavailable ? t("dashboard.calendarSourceUnavailable") : t("dashboard.calendarSubtitle")}</span>
          </div>
          <div className="calendar-controls">
            <select value={month} onChange={(event) => setMonth(Number(event.target.value))} aria-label={t("dashboard.monthSelect")}>
              {Array.from({ length: 12 }, (_, index) => (
                <option value={index} key={index}>{new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(2026, index, 1))}</option>
              ))}
            </select>
            <select value={year} onChange={(event) => setYear(Number(event.target.value))} aria-label={t("dashboard.yearSelect")}>
              {yearOptions.map((item) => <option value={item} key={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <div className="calendar-grid" role="grid" aria-label={t("dashboard.calendarTitle")}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
          {days.map((day) => {
            const key = dateKey(day);
            const dayEvents = safeArray(eventsByDate[key]);
            const isOutside = day.getMonth() !== month;
            const isSelected = key === selectedKey;
            const isToday = key === dateKey(baseDate);
            return (
              <button
                className={`calendar-day ${isOutside ? "outside" : ""} ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
                key={key}
                type="button"
                onClick={() => setSelectedKey(key)}
                aria-pressed={isSelected}
              >
                <span>{day.getDate()}</span>
                <span className="calendar-markers" aria-label={dayEvents.length ? t("dashboard.calendarEventCount", { count: dayEvents.length }) : t("dashboard.noCalendarEvents")}>
                  {dayEvents.slice(0, 4).map((event) => <i className={`event-dot event-${event.kind}`} key={event.key} aria-hidden="true" />)}
                </span>
              </button>
            );
          })}
        </div>
        <div className="calendar-legend" aria-label={t("dashboard.calendarLegend")}>
          <span><i className="event-dot event-vgm" aria-hidden="true" />{t("dashboard.vgmCutoff")}</span>
          <span><i className="event-dot event-loading" aria-hidden="true" />{t("dashboard.loadingEvent")}</span>
        </div>
        {sourceUnavailable && <p className="calendar-source-note">{t("dashboard.calendarDoNotGuess")}</p>}
        <div className="calendar-day-detail">
          <div className="calendar-day-heading">
            <strong>{selectedDate ? new Intl.DateTimeFormat("en-GB", { weekday: "short", month: "short", day: "2-digit", year: "numeric" }).format(selectedDate) : selectedKey}</strong>
            <Badge tone={selectedEvents.length ? "info" : "neutral"}>{t("dashboard.calendarEventCount", { count: selectedEvents.length })}</Badge>
          </div>
          {selectedEvents.length ? selectedEvents.map((event) => (
            <button className="calendar-event-row" key={event.key} type="button" onClick={() => onPick(event.invoice)} title={calendarEventTrace(event)}>
              <span className={`event-dot event-${event.kind}`} aria-hidden="true" />
              <span className="calendar-event-main">
                <strong>{event.invoice} · {event.type}</strong>
                {formatCalendarEventTime(event.value) && <span>{formatCalendarEventTime(event.value)}</span>}
              </span>
              {(calendarEventContext(event).primary || calendarEventContext(event).secondary) && (
                <span className="calendar-event-sub">
                  {calendarEventContext(event).primary && <span>{calendarEventContext(event).primary}</span>}
                  {calendarEventContext(event).secondary && <span>{calendarEventContext(event).secondary}</span>}
                </span>
              )}
              {event.lowConfidenceFields.length > 0 && <Badge tone="warn">{t("dashboard.riskLowConfidence")}</Badge>}
            </button>
          )) : <p className="calendar-empty-note">{t("dashboard.noCalendarEventsForDay")}</p>}
        </div>
      </div>
    </Panel>
  );
}

function BoundaryStrip() {
  return (
    <div className="boundary-strip" aria-label={t("safety.boundaryLabel")}>
      <Badge tone="ok">{t("safety.businessGetOnly")}</Badge>
      <Badge tone="warn">{t("safety.queueMutationOnly")}</Badge>
      <Badge tone="neutral">{t("safety.maskedMail")}</Badge>
      <Badge tone="neutral">{t("safety.relativePaths")}</Badge>
      <Badge tone="neutral">{t("safety.noDrafts")}</Badge>
      <Badge tone="neutral">{t("safety.noFileMovement")}</Badge>
      <Badge tone="neutral">{t("safety.noExternalSubmit")}</Badge>
    </div>
  );
}

function InvoiceChips({ invoices, activeInvoice, onPick }) {
  const items = safeArray(invoices).slice(0, 18);
  if (!items.length) return null;
  return (
    <div className="chip-list" aria-label={t("dashboard.scheduleInvoices")}>
      {items.map((invoice) => (
        <button
          className={activeInvoice === invoice ? "chip active" : "chip"}
          key={invoice}
          type="button"
          onClick={() => onPick(invoice)}
          aria-label={t("dashboard.filterByInvoice", { invoice })}
        >
          {invoice}
        </button>
      ))}
    </div>
  );
}

function ScheduleRenderer({ content }) {
  const parsed = parseScheduleContent(content);
  if (!parsed.text) return <EmptyCollection label="schedule" />;
  const sections = safeArray(parsed.sections).filter((section) => !["excluded", "completed"].includes(section.kind));
  if (!parsed.rendered) {
    return (
      <div className="schedule-fallback">
        <Badge tone="neutral">{t("dashboard.scheduleRenderedAsText")}</Badge>
        <p className="preview-text">{parsed.text}</p>
      </div>
    );
  }
  const updatedMeta = scheduleUpdatedMeta(parsed.meta);
  return (
    <div className="schedule-renderer">
      {updatedMeta && <div className="schedule-meta"><span>{updatedMeta}</span></div>}
      <div className="schedule-section-grid">
        {sections.map((section) => (
          <section className={`schedule-section schedule-section-${section.kind}`} key={section.title}>
            <div className="schedule-section-heading">
              <h3>{section.title}</h3>
              <Badge tone={scheduleKindTone(section.kind)}>{scheduleKindBadgeLabel(section.kind)}</Badge>
            </div>
            <div className="schedule-group-list">
              {section.groups.map((group, groupIndex) => (
                <div className="schedule-group" key={`${section.title}-${group.title || groupIndex}`}>
                  {group.title && <h4>{group.title}</h4>}
                  {group.notes.map((note) => (
                    <p className="schedule-note" key={note}>{note}</p>
                  ))}
                  {group.items.map((item, itemIndex) => (
                    <div className="schedule-row" key={`${item.raw}-${itemIndex}`}>
                      <div className="schedule-row-main">
                        {item.title && <strong>{item.title}</strong>}
                        <span>{item.summary}</span>
                      </div>
                      {(item.priorityText || item.meta.length > 0) && (
                        <div className="schedule-row-meta">
                          {item.priorityText && <Badge tone={section.kind === "review" ? "warn" : "neutral"}>{item.priorityText}</Badge>}
                          {item.meta.map((part) => <span key={part}>{part}</span>)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function MonitorDrilldown({ items, onPick }) {
  const rows = safeArray(items).slice(0, 8);
  if (!rows.length) return <EmptyCollection label="monitor items" />;
  return (
    <div className="monitor-list">
      {rows.map((item) => (
        <button className="monitor-row" key={item.invoice_no || item.booking_no} type="button" onClick={() => onPick(item.invoice_no)}>
          <span className="row-title">{item.invoice_no || t("common.noInvoice")} <Badge tone="neutral">{item.customer || t("common.unknown")}</Badge></span>
          <span className="row-sub">{item.current_step || t("dashboard.noStep")} | {item.vessel_voyage || t("dashboard.noVessel")}</span>
          <span className="row-sub">{item.next_action || t("dashboard.noNextAction")}</span>
          <LowConfidence fields={item.low_confidence_fields} />
        </button>
      ))}
    </div>
  );
}

function Metric({ title, value, detail, tone = "info", onClick }) {
  const Component = onClick ? "button" : "div";
  return (
    <Component className={onClick ? "metric metric-button" : "metric"} type={onClick ? "button" : undefined} onClick={onClick}>
      <span>{title}</span>
      <strong>{value}</strong>
      <Badge tone={tone}>{detail}</Badge>
    </Component>
  );
}

function Panel({ title, icon: Icon, children }) {
  return (
    <div className="panel">
      <div className="panel-heading">
        <Icon size={17} aria-hidden="true" />
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}

function MailCenter({ filters, onStartRequest }) {
  const [attention, setAttention] = React.useState("true");
  const [selected, setSelected] = React.useState(null);
  const [offset, setOffset] = React.useState(0);
  React.useEffect(() => {
    setOffset(0);
    setSelected(null);
  }, [filters.invoice, attention]);
  const query = new URLSearchParams({ limit: String(PAGE_SIZE.mail), offset: String(offset) });
  if (filters.invoice.trim()) query.set("invoice_no", filters.invoice.trim());
  if (attention !== "all") query.set("needs_attention", attention);
  const mails = useApi(`/api/mails?${query.toString()}`, [filters.invoice, attention, offset]);
  const detailPath = selected ? `/api/mails/${encodeURIComponent(selected.folder)}/${encodeURIComponent(selected.uid)}` : null;
  const detail = useApi(detailPath || "/api/mails?limit=1", [detailPath]);
  const detailData = selected ? detail.data : null;
  return (
    <section className="view">
      <ViewTitle title={t("mail.title")} subtitle={t("mail.subtitle")} />
      <div className="toolbar">
        <FilterNote invoice={filters.invoice} />
        <select value={attention} onChange={(event) => setAttention(event.target.value)}>
          <option value="true">{t("mail.needsAttention")}</option>
          <option value="false">{t("mail.noAttentionFlag")}</option>
          <option value="all">{t("mail.allMail")}</option>
        </select>
        <DisabledAction>{t("mail.draftReply")}</DisabledAction>
      </div>
      <ErrorBox message={mails.error || detail.error} />
      <div className="mail-layout">
        <div className="list-panel">
          {mails.loading ? <LoadingBox label="mail" /> : (
            <>
              <PageControls total={mails.data?.total || 0} limit={mails.data?.limit || PAGE_SIZE.mail} offset={mails.data?.offset || 0} onOffsetChange={setOffset} />
              {safeArray(mails.data?.items).length ? safeArray(mails.data?.items).map((mail) => (
                <button className={`mail-row ${selected?.id === mail.id ? "active" : ""}`} key={mail.id} type="button" onClick={() => setSelected(mail)} aria-pressed={selected?.id === mail.id}>
                  <span className="row-title">{mail.subject || t("mail.noSubject")}</span>
                  <span className="row-sub">{mail.date_iso || t("mail.noDate")} | {mail.from_display_masked}</span>
                  <span className="row-sub">{safeArray(mail.invoice_numbers).join(", ") || t("common.noInvoice")} | {t("mail.attachmentCount", { count: mail.attachment_count })}</span>
                  <LowConfidence fields={mail.low_confidence_fields} />
                </button>
              )) : <EmptyCollection label="mail" />}
            </>
          )}
        </div>
        <div className="detail-panel sticky-detail" aria-live="polite">
          {selected ? (
            detail.loading ? <LoadingBox label="mail detail" /> : (
              <>
                <DetailHeader title={detailData?.subject || selected.subject} onClose={() => setSelected(null)} />
                <div className="detail-meta">
                  <Badge tone="info">{detailData?.category || selected.category}</Badge>
                  <Badge tone={detailData?.needs_attention ? "warn" : "ok"}>{detailData?.needs_attention ? t("mail.categoryNeedsAttention") : t("mail.categoryNoFlag")}</Badge>
                </div>
                <p className="preview-text">{detailData?.body_preview_masked || t("mail.noPreview")}</p>
                <EvidenceBlock source={detailData?.source_evidence} />
                <LowConfidence fields={detailData?.low_confidence_fields} />
                <div className="request-entry">
                  <SessionAction
                    onClick={() => onStartRequest({
                      request_type: "draft_followup_review",
                      invoice_no: safeArray(detailData?.invoice_numbers || selected.invoice_numbers)[0] || "",
                      target_block: "Mail Handling",
                      proposed_action_summary: "Ask Master Control to review whether this masked mail evidence needs a follow-up handoff.",
                      evidence_refs: sourceLabels(detailData?.source_evidence),
                      low_confidence_fields: detailData?.low_confidence_fields || selected.low_confidence_fields,
                      source_page: "mail",
                    })}
                  >
                    {t("mail.previewRequest")}
                  </SessionAction>
                  <span>{t("mail.requestEntryNote")}</span>
                </div>
              </>
            )
          ) : (
            <div className="empty-state">{t("mail.selectMessage")}</div>
          )}
        </div>
      </div>
    </section>
  );
}

function TaskCenter({ filters, onStartRequest }) {
  const [priority, setPriority] = React.useState("");
  const [offset, setOffset] = React.useState(0);
  React.useEffect(() => setOffset(0), [filters.invoice, priority]);
  const query = new URLSearchParams({ limit: String(PAGE_SIZE.tasks), offset: String(offset) });
  if (filters.invoice.trim()) query.set("invoice_no", filters.invoice.trim());
  if (priority) query.set("priority", priority);
  const tasks = useApi(`/api/tasks?${query.toString()}`, [filters.invoice, priority, offset]);
  return (
    <section className="view">
      <ViewTitle title={t("tasks.title")} subtitle={t("tasks.subtitle")} />
      <FieldGuide />
      <div className="toolbar">
        <FilterNote invoice={filters.invoice} />
        <select value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="">{t("tasks.allPriorities")}</option>
          <option value="high">{t("tasks.high")}</option>
          <option value="normal">{t("tasks.normal")}</option>
        </select>
        <DisabledAction>{t("tasks.markReviewed")}</DisabledAction>
      </div>
      <ErrorBox message={tasks.error} />
      {tasks.loading ? <LoadingBox label="tasks" /> : (
        <>
          <PageControls total={tasks.data?.total || 0} limit={tasks.data?.limit || PAGE_SIZE.tasks} offset={tasks.data?.offset || 0} onOffsetChange={setOffset} />
          {safeArray(tasks.data?.items).length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t("tasks.invoice")}</th>
                    <th><LabelWithHelp help={t("tasks.statusHelp")}>{t("tasks.status")}</LabelWithHelp></th>
                    <th>{t("tasks.owner")}</th>
                    <th><LabelWithHelp help={t("tasks.nextActionHelp")}>{t("tasks.nextAction")}</LabelWithHelp></th>
                    <th><LabelWithHelp help={t("tasks.confidenceHelp")}>{t("tasks.confidence")}</LabelWithHelp></th>
                    <th>{t("tasks.prototype")}</th>
                  </tr>
                </thead>
                <tbody>
                  {safeArray(tasks.data?.items).map((task) => (
                    <tr key={task.task_id}>
                      <td>{task.invoice_no}</td>
                      <td title={task.current_status}><Badge tone={task.priority === "high" ? "warn" : "info"}>{displayStatus(task.current_status)}</Badge></td>
                      <td>{task.owner_agent}</td>
                      <td title={task.next_action}>{displayAction(task.next_action)}</td>
                      <td><LowConfidence fields={task.low_confidence_fields} /></td>
                      <td>
                        <SessionAction
                          onClick={() => onStartRequest({
                            request_type: "route_to_block",
                            invoice_no: task.invoice_no || "",
                            target_block: task.owner_agent || "Workflow Creation",
                            proposed_action_summary: task.next_action || "Ask Master Control to review this task for routing.",
                            evidence_refs: safeArray(task.derived_from).map((item) => item.source || item.source_path || task.evidence_source).filter(Boolean).slice(0, 3),
                            low_confidence_fields: task.low_confidence_fields,
                            source_page: "tasks",
                          })}
                        >
                          {t("tasks.preview")}
                        </SessionAction>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyCollection label="tasks" />}
        </>
      )}
    </section>
  );
}

function FieldGuide() {
  return (
    <div className="guide-row">
      <div>
        <strong>{t("tasks.fieldGuide")}</strong>
        <span>{t("tasks.fieldGuideText")}</span>
      </div>
      <Badge tone="info">{t("tasks.readOnlyInterpretation")}</Badge>
    </div>
  );
}

function ShipmentView({ filters, onStartRequest }) {
  const [customer, setCustomer] = React.useState("");
  const [selected, setSelected] = React.useState(null);
  const [offset, setOffset] = React.useState(0);
  React.useEffect(() => {
    setOffset(0);
    setSelected(null);
  }, [customer, filters.invoice]);
  const query = new URLSearchParams({ limit: String(PAGE_SIZE.shipments), offset: String(offset) });
  if (customer) query.set("customer", customer);
  if (filters.invoice.trim()) query.set("q", filters.invoice.trim());
  const shipments = useApi(`/api/shipments?${query.toString()}`, [customer, filters.invoice, offset]);
  const detail = useApi(selected ? `/api/shipments/${selected}` : "/api/shipments?limit=1", [selected]);
  const item = selected ? detail.data : null;
  return (
    <section className="view">
      <ViewTitle title={t("shipments.title")} subtitle={t("shipments.subtitle")} />
      <FieldGuide />
      <div className="toolbar">
        <FilterNote invoice={filters.invoice} />
        <select value={customer} onChange={(event) => setCustomer(event.target.value)}>
          <option value="">{t("shipments.allCustomers")}</option>
          <option value="CUSTOMER_A">CUSTOMER_A</option>
          <option value="CUSTOMER_B">CUSTOMER_B</option>
        </select>
        <DisabledAction>{t("shipments.moveFile")}</DisabledAction>
      </div>
      <ErrorBox message={shipments.error || detail.error} />
      <div className="shipment-layout">
        <div className="list-panel">
          {shipments.loading ? <LoadingBox label="shipments" /> : (
            <>
              <PageControls total={shipments.data?.total || 0} limit={shipments.data?.limit || PAGE_SIZE.shipments} offset={shipments.data?.offset || 0} onOffsetChange={setOffset} />
              {safeArray(shipments.data?.items).length ? safeArray(shipments.data?.items).map((shipment) => (
                <button className={`shipment-row ${selected === shipment.invoice_no ? "active" : ""}`} key={shipment.invoice_no} type="button" onClick={() => setSelected(shipment.invoice_no)} aria-pressed={selected === shipment.invoice_no}>
                  <span className="row-title">{shipment.invoice_no} <Badge tone="neutral">{shipment.customer || t("common.unknown")}</Badge></span>
                  <span className="row-sub">{shipment.booking_no || t("shipments.noBooking")} | {shipment.vessel_voyage || t("dashboard.noVessel")}</span>
                  <span className="row-sub" title={shipment.next_action}>{shipment.next_action ? displayAction(shipment.next_action) : t("dashboard.noNextAction")}</span>
                  <LowConfidence fields={shipment.low_confidence_fields} />
                </button>
              )) : <EmptyCollection label="shipments" />}
            </>
          )}
        </div>
        <div className="detail-panel sticky-detail" aria-live="polite">
          {selected ? (
            detail.loading ? <LoadingBox label="shipment detail" /> : (
              <>
                <DetailHeader title={item?.invoice_no} onClose={() => setSelected(null)} />
                <div className="detail-grid">
                  <Info label={t("shipments.customer")} value={item?.customer} />
                  <Info label={t("shipments.booking")} value={item?.booking_no} />
                  <Info label="ETD" value={item?.etd} />
                  <Info label={t("shipments.siCutoff")} value={item?.si_cutoff} help={t("shipments.cutoffHelp")} />
                  <Info label={t("shipments.vgmCutoff")} value={item?.vgm_cutoff} help={t("shipments.cutoffHelp")} />
                  <Info label={t("tasks.status")} value={displayStatus(item?.current_step)} help={item?.current_step} />
                  <Info label={t("tasks.nextAction")} value={displayAction(item?.next_action)} help={item?.next_action} />
                  <Info label={t("shipments.folder")} value={foldPath(item?.shipment_folder)} help={t("shipments.folderHelp")} />
                </div>
                <LowConfidence fields={item?.low_confidence_fields} />
                <EvidenceBlock source={item?.source_evidence} />
                <div className="request-entry">
                  <SessionAction
                    onClick={() => onStartRequest({
                      request_type: "evidence_review",
                      invoice_no: item?.invoice_no || selected,
                      target_block: "Workflow Creation",
                      proposed_action_summary: item?.next_action || "Ask Master Control to review this shipment evidence and decide routing.",
                      evidence_refs: sourceLabels(item?.source_evidence),
                      low_confidence_fields: item?.low_confidence_fields,
                      source_page: "shipments",
                    })}
                  >
                    {t("mail.previewRequest")}
                  </SessionAction>
                  <span>{t("safety.requestOnlyStrong")}</span>
                </div>
                <h3>{t("shipments.files")}</h3>
                <div className="file-list">
                  {safeArray(item?.files).slice(0, 18).map((file) => (
                    <div className="file-row" key={file.relative_path} title={file.relative_path}>
                      <FileText size={15} aria-hidden="true" />
                      <div>
                        <strong>{foldPath(file.file_name || file.relative_path)}</strong>
                        <span>{file.area || t("shipments.fileFallback")} | {formatBytes(file.size_bytes)} | {file.last_modified || t("shipments.noModifiedTime")}</span>
                      </div>
                      <Badge tone={fileTone(file)}>{fileRoleLabel(file)}</Badge>
                    </div>
                  ))}
                </div>
              </>
            )
          ) : (
            <div className="empty-state">{t("shipments.selectShipment")}</div>
          )}
        </div>
      </div>
    </section>
  );
}

function FilterNote({ invoice }) {
  if (!invoice.trim()) return <Badge tone="neutral">{t("shipments.noInvoiceFilter")}</Badge>;
  return <Badge tone="info">{t("shipments.filterPrefix")}: {invoice.trim()}</Badge>;
}

function DetailHeader({ title, onClose }) {
  return (
    <div className="detail-header">
      <h2>{title || t("shipments.detail")}</h2>
      <button type="button" onClick={onClose} aria-label={t("shipments.closeDetail")}>
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

function AgentStatus({ onStartRequest }) {
  return (
    <section className="view">
      <ViewTitle title={t("agent.title")} subtitle={t("agent.subtitle")} />
      <div className="agent-grid">
        {["Workflow Creation", "Automation Monitoring", "Mail Handling", "Document Dispatch", "Document Creation", "Document Checking", "Ledger", "Origin Certificate"].map((name) => (
          <div className="agent-card" key={name}>
            <div>
              <h2>{name}</h2>
              <p>{t("agent.evidenceOnly")}</p>
            </div>
            <Badge tone="neutral">{t("agent.placeholder")}</Badge>
          </div>
        ))}
      </div>
      <Panel title={t("agent.manualActionDesignDraft")} icon={Lock}>
        <div className="manual-design">
          <div>
            <strong>{t("agent.futureQueueConcept")}</strong>
            <span>{t("agent.queueConceptDetail")}</span>
          </div>
          <SessionAction
            onClick={() => onStartRequest({
              request_type: "clarification_needed",
              invoice_no: "",
              target_block: "Workflow Creation",
              proposed_action_summary: "Review this session-only request prototype and decide whether Stage 3.2 storage design should be discussed.",
              evidence_refs: ["control_panel/docs/STAGE_3_MANUAL_ACTION_REVIEW_DRAFT.md"],
              low_confidence_fields: ["stage3_1_is_not_a_real_queue"],
              source_page: "agents",
            })}
          >
            {t("agent.previewDesignRequest")}
          </SessionAction>
          <DisabledAction>{t("agent.createReviewRequest")}</DisabledAction>
          <DisabledAction>{t("agent.markTaskReviewed")}</DisabledAction>
        </div>
      </Panel>
      <DisabledAction>{t("agent.requestHandoff")}</DisabledAction>
    </section>
  );
}

function ViewTitle({ title, subtitle }) {
  return (
    <div className="view-title">
      <div>
        {subtitle && <p aria-label={`${title} context`}>{subtitle}</p>}
      </div>
      <ReadOnlyNotice />
    </div>
  );
}

function Info({ label, value, help }) {
  return (
    <div className="info">
      {help ? <LabelWithHelp help={help}>{label}</LabelWithHelp> : <span>{label}</span>}
      <strong>{value || t("common.notAvailable")}</strong>
    </div>
  );
}

function Readiness({ requestDraft, setRequestDraft, onStartRequest, onSubmitRequest, queueNotice }) {
  const health = useApi("/api/health");
  const openapi = useApi("/openapi.json");
  const methods = Object.values(openapi.data?.paths || {}).flatMap((pathItem) => Object.keys(pathItem || {}));
  const pathEntries = Object.entries(openapi.data?.paths || {});
  const mutationEntries = pathEntries.flatMap(([path, pathItem]) => Object.keys(pathItem || {})
    .filter((method) => ["post", "put", "patch", "delete"].includes(method.toLowerCase()))
    .map((method) => ({ path, method: method.toUpperCase() })));
  const unapprovedMutations = mutationEntries.filter((item) => !(
    (item.path === "/api/manual-actions" && item.method === "POST") ||
    (item.path === "/api/manual-actions/{request_id}/review" && item.method === "PATCH")
  ));
  const checklist = [
    { label: t("readiness.backendHealth"), ok: health.data?.status === "ok", detail: health.loading ? "loading" : health.error || health.data?.status || t("common.unknown") },
    { label: t("readiness.writeFlagFalse"), ok: health.data?.write_capabilities_enabled === false, detail: String(health.data?.write_capabilities_enabled ?? t("common.unknown")) },
    { label: t("readiness.approvedQueueMutations"), ok: !openapi.loading && !openapi.error && unapprovedMutations.length === 0, detail: t("readiness.approvedMutationDetail", { methodCount: methods.length || 0, mutationCount: mutationEntries.length }) },
    { label: t("readiness.executionDisabled"), ok: true, detail: t("readiness.executionDisabledDetail") },
    { label: t("readiness.sensitiveValues"), ok: true, detail: t("readiness.sensitiveValuesDetail") },
  ];
  return (
    <section className="view">
      <ViewTitle title={t("readiness.title")} subtitle={t("readiness.subtitle")} />
      <BoundaryStrip />
      <ErrorBox message={health.error || openapi.error} />
      <div className="split-grid">
        <Panel title={t("readiness.acceptanceChecklist")} icon={ShieldCheck}>
          <div className="check-list">
            {checklist.map((item) => (
              <div className="check-row" key={item.label}>
                <Badge tone={item.ok ? "ok" : "alert"}>{item.ok ? t("common.pass") : t("common.check")}</Badge>
                <div>
                  <strong>{item.label}</strong>
                  <span>{item.detail}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title={t("readiness.stateExamples")} icon={AlertCircle}>
          <ErrorBox message={t("readiness.exampleError")} />
          <EmptyCollection label="records" />
          <div className="guide-row compact">
            <div>
              <strong>{t("evidence.lowConfidence")}</strong>
              <span>{t("readiness.lowConfidenceHelp")}</span>
            </div>
            <LowConfidence fields={["example_field_requires_review"]} />
          </div>
        </Panel>
      </div>
      <Panel title={t("readiness.boundaryMatrix")} icon={Lock}>
        <div className="boundary-grid">
          {[
            labelTuple("boundaryAreas.mail"),
            labelTuple("boundaryAreas.pending"),
            labelTuple("boundaryAreas.monitor"),
            labelTuple("boundaryAreas.shipments"),
            labelTuple("boundaryAreas.external"),
          ].map(([area, allowed, blocked]) => (
            <div className="boundary-card" key={area}>
              <strong>{area}</strong>
              <span>{allowed}</span>
              <Badge tone="neutral">{blocked}</Badge>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title={t("readiness.stage3Draft")} icon={FileText}>
        <div className="review-grid">
          {[
            labelTuple("reviewDraft.strengths"),
            labelTuple("reviewDraft.weaknesses"),
            labelTuple("reviewDraft.opportunities"),
            labelTuple("reviewDraft.threats"),
          ].map(([title, text]) => (
            <div className="review-card" key={title}>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <div className="stage3-note">
          <Badge tone="warn">{t("safety.queueOnly")}</Badge>
          <span>{t("readiness.stage3QueueOnly")} {t("safety.requestNotExecution")}; {t("safety.routeNotDone")}; {t("safety.reviewNotAuthorization")}.</span>
        </div>
      </Panel>
      <Panel title={t("readiness.manualActionDraft")} icon={FileText}>
        {queueNotice && <QueueNotice notice={queueNotice} />}
        <RequestPrototypePanel
          draft={requestDraft}
          setDraft={setRequestDraft}
          onStartRequest={onStartRequest}
          onSubmitRequest={onSubmitRequest}
        />
      </Panel>
    </section>
  );
}

function RequestPrototypePanel({ draft, setDraft, onStartRequest, onSubmitRequest }) {
  const [confirmed, setConfirmed] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const validation = validateDraft(draft);
  const update = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const blocked = validation.warnings.some((warning) => warning.includes("blocked") || warning.includes("credential") || warning.includes("raw_email") || warning.includes("absolute_path") || warning.includes("raw_mail_body") || warning.includes("attachment"));
  const submit = async () => {
    if (!confirmed || blocked) return;
    setSubmitting(true);
    try {
      await onSubmitRequest(draft);
      setConfirmed(false);
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="request-prototype">
      <div className="request-warning">
        <AlertCircle size={16} aria-hidden="true" />
        <div>
          <strong>{t("safety.requestOnlyStrong")}</strong>
          <span>{t("requestDraft.requestStorageBoundary")}</span>
        </div>
      </div>
      <div className="prototype-grid">
        <label>
          <span>{t("requestDraft.requestType")}</span>
          <select value={draft.request_type} onChange={(event) => update("request_type", event.target.value)}>
            {REQUEST_TYPES.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          <span>{t("requestDraft.targetBlock")}</span>
          <select value={TARGET_BLOCKS.includes(draft.target_block) ? draft.target_block : "Workflow Creation"} onChange={(event) => update("target_block", event.target.value)}>
            {TARGET_BLOCKS.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          <span>{t("requestDraft.invoice")}</span>
          <input value={draft.invoice_no} onChange={(event) => update("invoice_no", event.target.value)} placeholder={t("requestDraft.optionalInvoice")} />
        </label>
        <label>
          <span>{t("requestDraft.expires")}</span>
          <input value={draft.expires_at} onChange={(event) => update("expires_at", event.target.value)} placeholder="YYYY-MM-DD" />
        </label>
        <label>
          <span>{t("requestDraft.priority")}</span>
          <select value={draft.priority || "normal"} onChange={(event) => update("priority", event.target.value)}>
            {["low", "normal", "high"].map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <label className="prototype-textarea">
        <span>{t("requestDraft.summary")}</span>
        <textarea
          value={draft.proposed_action_summary}
          onChange={(event) => update("proposed_action_summary", event.target.value)}
          maxLength={1200}
          placeholder={t("requestDraft.summaryPlaceholder")}
        />
      </label>
      <div className="prototype-grid">
        <ReadonlyList title={t("requestDraft.evidenceRefs")} items={draft.evidence_refs} empty={t("requestDraft.noEvidenceSelected")} />
        <ReadonlyList title={t("requestDraft.lowConfidenceFields")} items={draft.low_confidence_fields} empty={t("requestDraft.noLowConfidenceFields")} />
      </div>
      <div className="redaction-panel">
        <Badge tone={validation.warnings.length ? "warn" : "ok"}>{validation.status}</Badge>
        {validation.warnings.length ? (
          <ul>
            {validation.warnings.map((warning) => <li key={warning}>{warning}</li>)}
          </ul>
        ) : (
          <span>{t("requestDraft.noRedactionWarning")}</span>
        )}
      </div>
      <div className="lifecycle-mock" aria-label={t("requestDraft.lifecycleAria")}>
        {labelList("requestDraft.lifecycle").map((item, index) => (
          <div className="lifecycle-step" key={item}>
            <Badge tone={index === 0 ? "info" : "neutral"}>{index + 1}</Badge>
            <span>{item}</span>
          </div>
        ))}
      </div>
      <div className="prototype-actions">
        <SessionAction
          onClick={() => onStartRequest({
            request_type: draft.request_type,
            invoice_no: draft.invoice_no,
            target_block: draft.target_block,
            proposed_action_summary: draft.proposed_action_summary,
            evidence_refs: draft.evidence_refs,
            low_confidence_fields: draft.low_confidence_fields,
            expires_at: draft.expires_at,
          })}
        >
          {t("requestDraft.refreshPreview")}
        </SessionAction>
        <button className="session-secondary" type="button" onClick={() => setDraft(makeRequestDraft())}>{t("requestDraft.clearPreview")}</button>
        <label className="confirm-check">
          <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
          <span>{t("requestDraft.understand")}</span>
        </label>
        <button className="queue-submit" type="button" disabled={!confirmed || blocked || submitting} onClick={submit}>
          <ClipboardList size={14} aria-hidden="true" />
          <span>{submitting ? t("requestDraft.creatingRequest") : t("requestDraft.createQueueRequest")}</span>
        </button>
        <DisabledAction>{t("requestDraft.executeAction")}</DisabledAction>
      </div>
    </div>
  );
}

function QueueNotice({ notice }) {
  if (!notice?.message) return null;
  return (
    <div className={notice.type === "error" ? "queue-notice error" : "queue-notice"}>
      <AlertCircle size={16} aria-hidden="true" />
      <span>{notice.message}</span>
    </div>
  );
}

function ReadonlyList({ title, items, empty }) {
  const values = safeArray(items).filter(Boolean);
  return (
    <div className="readonly-list">
      <strong>{title}</strong>
      {values.length ? values.map((item, index) => <span key={`${item}-${index}`}>{foldPath(item)}</span>) : <span>{empty}</span>}
    </div>
  );
}

function ManualActionQueue({ refreshSignal, onReviewUpdate, queueNotice }) {
  const [queueView, setQueueView] = React.useState("active");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [selected, setSelected] = React.useState(null);
  const [reviewerNote, setReviewerNote] = React.useState("");
  const [busyStatus, setBusyStatus] = React.useState("");
  const query = new URLSearchParams({ limit: "100", offset: "0" });
  if (statusFilter && queueView !== "weekly") query.set("approval_status", statusFilter);
  if (queueView === "active") query.set("is_test_record", "false");
  if (queueView === "test") query.set("is_test_record", "true");
  if (queueView === "weekly" || queueView === "archive") query.set("weekly_review", "true");
  const listPath = queueView === "weekly" || queueView === "archive"
    ? `/api/manual-actions/weekly-review?${new URLSearchParams({ limit: "100", offset: "0" }).toString()}`
    : `/api/manual-actions?${query.toString()}`;
  const list = useApi(listPath, [statusFilter, queueView, refreshSignal]);
  const testCount = useApi("/api/manual-actions?is_test_record=true&limit=1", [refreshSignal]);
  const detail = useApi(selected ? `/api/manual-actions/${selected}` : "/api/manual-actions?limit=1", [selected, refreshSignal]);
  const events = useApi(selected ? `/api/manual-actions/${selected}/events` : "/api/manual-actions?limit=1", [selected, refreshSignal]);
  const item = selected ? detail.data : null;
  const rawItems = safeArray(list.data?.items);
  const displayedItems = rawItems.filter((request) => {
    if (queueView === "active") return ["submitted", "reviewing", "clarification_requested", "routed"].includes(request.approval_status) && !request.is_test_record;
    if (queueView === "archive") return safeArray(request.archive_candidate_reason).length > 0;
    return true;
  });
  const reviewActions = [
    ["reviewing", "标记审核中"],
    ["clarification_requested", "请求澄清"],
    ["routed", "路由"],
    ["rejected", "拒绝"],
    ["withdrawn", "撤回"],
    ["expired", "过期"],
    ["archived", "归档"],
  ];
  const applyStatus = async (approvalStatus) => {
    if (!item) return;
    setBusyStatus(approvalStatus);
    try {
      await onReviewUpdate(item.request_id, {
        approval_status: approvalStatus,
        reviewer_note: reviewerNote,
        routed_to_block: item.target_block,
      });
      setReviewerNote("");
    } finally {
      setBusyStatus("");
    }
  };
  return (
    <section className="view">
      <ViewTitle title={t("manualActions.title")} subtitle={t("manualActions.subtitle")} />
      <BoundaryStrip />
      {queueNotice && <QueueNotice notice={queueNotice} />}
      <div className="queue-tabs" role="tablist" aria-label={t("manualActions.queueViews")}>
        {[
          ["active", t("manualActions.activeRequests")],
          ["weekly", t("manualActions.needsWeeklyReview")],
          ["archive", t("manualActions.archiveCandidates")],
          ["test", t("manualActions.testRecords")],
        ].map(([id, label]) => (
          <button
            className={queueView === id ? "active" : ""}
            key={id}
            type="button"
            onClick={() => {
              setQueueView(id);
              setSelected(null);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="toolbar">
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">{t("manualActions.allStatuses")}</option>
          {["submitted", "reviewing", "clarification_requested", "routed", "rejected", "withdrawn", "expired", "archived"].map((status) => (
            <option value={status} key={status}>{displayApprovalStatus(status)}</option>
          ))}
        </select>
        <DisabledAction>{t("requestDraft.executeAction")}</DisabledAction>
        <DisabledAction>{t("manualActions.sendMail")}</DisabledAction>
        <DisabledAction>{t("manualActions.moveFile")}</DisabledAction>
      </div>
      <div className="guide-row compact">
        <div>
          <strong>{queueView === "active" ? t("manualActions.defaultHidesTest") : t("manualActions.hardeningView")}</strong>
          <span>{t("manualActions.hiddenTestRecords", { count: testCount.data?.total ?? "loading" })}</span>
        </div>
        <Badge tone="warn">{t("safety.requestNotExecution")}</Badge>
      </div>
      <ErrorBox message={list.error || detail.error || events.error} />
      <div className="manual-layout">
        <div className="list-panel">
          {list.loading ? <LoadingBox label="manual action queue" /> : (
            <>
              <div className="queue-summary">
                <Badge tone="info">{t("manualActions.visibleCount", { count: displayedItems.length })}</Badge>
                <span>{t("manualActions.matchedCount", { count: list.data?.total || 0 })}</span>
              </div>
              {displayedItems.length ? displayedItems.map((request) => (
                <button
                  className={`request-row ${selected === request.request_id ? "active" : ""}`}
                  key={request.request_id}
                  type="button"
                  onClick={() => {
                    setSelected(request.request_id);
                    setReviewerNote("");
                  }}
                  aria-pressed={selected === request.request_id}
                >
                  <span className="row-title">{request.request_id} <QueueBadges request={request} /></span>
                  <span className="row-sub" title={`${request.approval_status} | ${request.request_type}`}>
                    {displayApprovalStatus(request.approval_status)} | {displayRequestType(request.request_type)} | {request.target_block}
                  </span>
                  <span className="row-sub">{request.invoice_no || t("common.noInvoice")} | expires {request.expires_at}</span>
                  {safeArray(request.weekly_review_reason).length > 0 && <span className="row-sub">weekly: {request.weekly_review_reason.join(", ")}</span>}
                </button>
              )) : <EmptyCollection label="manual action requests" />}
            </>
          )}
        </div>
        <div className="detail-panel sticky-detail" aria-live="polite">
          {selected ? (
            detail.loading ? <LoadingBox label="request detail" /> : (
              <>
                <DetailHeader title={item?.request_id} onClose={() => setSelected(null)} />
                <div className="request-warning">
                  <AlertCircle size={16} aria-hidden="true" />
                  <div>
                    <strong>{t("safety.requestOnlyStrong")}</strong>
                    <span>{t("manualActions.requestDetailBoundary")} {t("safety.routeNotDone")}; {t("safety.reviewNotAuthorization")}.</span>
                  </div>
                </div>
                <div className="detail-grid">
                  <Info label={t("manualActions.status")} value={displayApprovalStatus(item?.approval_status)} help={item?.approval_status} />
                  <Info label={t("manualActions.type")} value={displayRequestType(item?.request_type)} help={item?.request_type} />
                  <Info label={t("manualActions.targetBlock")} value={item?.target_block} />
                  <Info label={t("manualActions.invoice")} value={item?.invoice_no} />
                  <Info label={t("manualActions.priority")} value={displayRisk(item?.priority)} help={item?.priority} />
                  <Info label={t("manualActions.expires")} value={item?.expires_at} />
                  <Info label={t("manualActions.retentionUntil")} value={item?.retention_until} />
                  <Info label={t("manualActions.duplicateKey")} value={item?.duplicate_group_key} />
                  <Info label={t("manualActions.duplicateCount")} value={String(item?.duplicate_count ?? 1)} />
                  <Info label={t("manualActions.testRecord")} value={item?.is_test_record ? t("common.yes") : t("common.no")} />
                </div>
                <div className="queue-badge-row">
                  <QueueBadges request={item || {}} />
                </div>
                <div className="summary-box">
                  <strong>{t("manualActions.summary")}</strong>
                  <span>{item?.proposed_action_summary}</span>
                </div>
                <ReadonlyList title={t("manualActions.weeklyReviewReasons")} items={item?.weekly_review_reason} empty={t("manualActions.noWeeklyReason")} />
                <ReadonlyList title={t("manualActions.staleReasons")} items={item?.stale_reasons} empty={t("manualActions.noStaleReason")} />
                <ReadonlyList title={t("manualActions.archiveCandidateReasons")} items={item?.archive_candidate_reason} empty={t("manualActions.notArchiveCandidate")} />
                <LowConfidence fields={item?.low_confidence_fields} />
                <ReadonlyList title={t("requestDraft.evidenceRefs")} items={safeArray(item?.evidence_refs).map((evidence) => evidence.source_label || evidence.source_path_relative || evidence.mail_uid)} empty={t("requestDraft.noEvidenceRefs")} />
                <div className="review-controls">
                  <label className="prototype-textarea">
                    <span>{t("manualActions.reviewerNote")}</span>
                    <textarea
                      value={reviewerNote}
                      onChange={(event) => setReviewerNote(event.target.value)}
                      maxLength={800}
                      placeholder={t("manualActions.reviewerNotePlaceholder")}
                    />
                  </label>
                  <div className="prototype-actions">
                    {reviewActions.map(([status, label]) => (
                      <button
                        className="session-secondary"
                        type="button"
                        key={status}
                        onClick={() => applyStatus(status)}
                        disabled={busyStatus === status}
                      >
                        {busyStatus === status ? t("manualActions.saving") : label}
                      </button>
                    ))}
                  </div>
                </div>
                <Panel title={t("manualActions.statusHistory")} icon={ClipboardList}>
                  {events.loading ? <LoadingBox label="events" /> : (
                    <div className="event-list">
                      {safeArray(events.data?.items).map((event) => (
                        <div className="event-row" key={event.event_id}>
                          <Badge tone="neutral">{displayApprovalStatus(event.to_status || event.event_type)}</Badge>
                          <span>{event.created_at} | {event.actor_role}</span>
                          {event.note_redacted && <small>{event.note_redacted}</small>}
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>
              </>
            )
          ) : (
            <div className="empty-state">{t("manualActions.selectRequest")}</div>
          )}
        </div>
      </div>
    </section>
  );
}

function QueueBadges({ request }) {
  if (!request) return null;
  const badges = [];
  badges.push([request.redaction_status === "passed" ? "ok" : "warn", displayRedactionStatus(request.redaction_status || "unknown")]);
  if (request.is_test_record) badges.push(["warn", "测试记录"]);
  if (request.is_stale) badges.push(["alert", "已过期/陈旧"]);
  if (request.is_duplicate_candidate) badges.push(["info", `疑似重复 x${request.duplicate_count || 1}`]);
  if (safeArray(request.weekly_review_reason).length) badges.push(["warn", "周整理"]);
  if (safeArray(request.archive_candidate_reason).length) badges.push(["neutral", "可归档候选"]);
  return (
    <span className="queue-badges">
      {badges.map(([tone, label]) => <Badge tone={tone} key={`${tone}-${label}`}>{label}</Badge>)}
    </span>
  );
}

function App() {
  const [active, setActive] = React.useState("dashboard");
  const [filters, setFilters] = React.useState({ invoice: "" });
  const [queueRefresh, setQueueRefresh] = React.useState(0);
  const [queueNotice, setQueueNotice] = React.useState(null);
  const [requestDraft, setRequestDraft] = React.useState(makeRequestDraft({
    low_confidence_fields: ["session_only_preview"],
    evidence_refs: ["control_panel/docs/STAGE_3_MANUAL_ACTION_REVIEW_DRAFT.md"],
  }));
  const startRequestPreview = React.useCallback((seed) => {
    setRequestDraft(makeRequestDraft(seed));
    setActive("readiness");
  }, []);
  const submitRequest = React.useCallback(async (draft) => {
    setQueueNotice(null);
    try {
      const created = await apiMutation("/api/manual-actions", "POST", {
        ...draft,
        evidence_refs: safeArray(draft.evidence_refs).map((item) => ({ source_label: item })),
        created_by_role: "Requester",
      });
      setQueueRefresh((value) => value + 1);
      setQueueNotice({ type: "ok", message: `Queue request ${created.request_id} created. ${t("safety.requestNotExecution")}.` });
      setActive("manualActions");
      setRequestDraft(makeRequestDraft({
        low_confidence_fields: ["manual_action_request_created"],
        evidence_refs: ["control_panel/data/manual_action_queue.sqlite3"],
      }));
    } catch (error) {
      setQueueNotice({ type: "error", message: error.message || "Queue request was not created." });
      throw error;
    }
  }, []);
  const reviewRequest = React.useCallback(async (requestId, payload) => {
    setQueueNotice(null);
    try {
      const updated = await apiMutation(`/api/manual-actions/${encodeURIComponent(requestId)}/review`, "PATCH", {
        actor_role: "Workflow Creation / Master Control",
        ...payload,
      });
      setQueueRefresh((value) => value + 1);
      setQueueNotice({ type: "ok", message: `Queue request ${updated.request_id} moved to ${updated.approval_status}. ${t("safety.requestNotExecution")}.` });
    } catch (error) {
      setQueueNotice({ type: "error", message: error.message || "Queue status was not updated." });
      throw error;
    }
  }, []);
  const activeTitle = t(navItems.find((item) => item.id === active)?.labelKey || "dashboard.title");
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <NorthstarLogo />
          <div>
            <strong>{t("brand.name")}</strong>
            <span>{t("brand.product")}</span>
          </div>
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button className={active === item.id ? "active" : ""} key={item.id} type="button" aria-current={active === item.id ? "page" : undefined} onClick={() => setActive(item.id)}>
                <Icon size={17} aria-hidden="true" />
                <span>{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-note">
          <EyeOff size={15} aria-hidden="true" />
          <span>{t("brand.maskedDefault")}</span>
        </div>
      </aside>
      <div className="content">
        <GlobalTopbar title={activeTitle} filters={filters} setFilters={setFilters} />
        {active === "dashboard" && <Dashboard filters={filters} setFilters={setFilters} onNavigate={setActive} />}
        {active === "mail" && <MailCenter filters={filters} onStartRequest={startRequestPreview} />}
        {active === "tasks" && <TaskCenter filters={filters} onStartRequest={startRequestPreview} />}
        {active === "shipments" && <ShipmentView filters={filters} onStartRequest={startRequestPreview} />}
        {active === "agents" && <AgentStatus onStartRequest={startRequestPreview} />}
        {active === "manualActions" && <ManualActionQueue refreshSignal={queueRefresh} onReviewUpdate={reviewRequest} queueNotice={queueNotice} />}
        {active === "readiness" && <Readiness requestDraft={requestDraft} setRequestDraft={setRequestDraft} onStartRequest={startRequestPreview} onSubmitRequest={submitRequest} queueNotice={queueNotice} />}
      </div>
    </main>
  );
}

function GlobalTopbar({ title, filters, setFilters }) {
  return (
    <header className="global-topbar">
      <h1 className="topbar-title">{title}</h1>
      <GlobalFilters filters={filters} setFilters={setFilters} />
      <div className="language-placeholders" aria-label={t("language.placeholderGroup")}>
        <button type="button" disabled title={t("language.systemPlaceholderTitle")}>
          <span>{t("language.systemLabel")}</span>
          <strong>{t("language.systemValue")}</strong>
        </button>
        <button type="button" disabled title={t("language.businessPlaceholderTitle")}>
          <span>{t("language.businessLabel")}</span>
          <strong>{t("language.businessValue")}</strong>
        </button>
      </div>
    </header>
  );
}

function GlobalFilters({ filters, setFilters }) {
  return (
    <div className="global-filter" role="search" aria-label={t("globalFilter.aria")}>
      <label className="search-box">
        <Search size={15} aria-hidden="true" />
        <input
          aria-label={t("globalFilter.input")}
          value={filters.invoice}
          onChange={(event) => setFilters((current) => ({ ...current, invoice: event.target.value }))}
          placeholder={t("globalFilter.input")}
        />
      </label>
      {filters.invoice && (
        <button type="button" onClick={() => setFilters((current) => ({ ...current, invoice: "" }))}>
          <X size={14} aria-hidden="true" />
          <span>{t("common.clear")}</span>
        </button>
      )}
      {t("globalFilter.note") && <span>{t("globalFilter.note")}</span>}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
