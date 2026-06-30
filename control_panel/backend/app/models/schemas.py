from __future__ import annotations

from typing import Any

from pydantic import BaseModel, ConfigDict


class ApiModel(BaseModel):
    model_config = ConfigDict(extra="allow")


class SourceEvidence(ApiModel):
    source_path: str
    source_updated_at: str | None = None


class ErrorBody(ApiModel):
    code: str
    message: str
    low_confidence_fields: list[str] = []


class ErrorResponse(ApiModel):
    error: ErrorBody


class RootResponse(ApiModel):
    name: str
    stage: str
    health: str
    write_capabilities_enabled: bool


class HealthResponse(ApiModel):
    status: str
    stage: str
    workspace_root: str
    timezone: str
    write_capabilities_enabled: bool
    source_status: dict[str, dict[str, Any]]
    low_confidence_fields: list[str] = []


class MailMessage(ApiModel):
    id: str
    folder: str
    uid: str
    date_iso: str | None = None
    from_display_masked: str
    to_display_masked: str
    subject: str
    invoice_numbers: list[str]
    attachment_count: int
    body_preview_masked: str
    ai_summary: str = ""
    category: str
    dispatch_status: str
    needs_attention: bool
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class MailListResponse(ApiModel):
    items: list[MailMessage]
    total: int
    limit: int
    offset: int
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class TaskItem(ApiModel):
    task_id: str
    task_type: str
    source: str
    source_mail_uid: str | None = None
    invoice_no: str | None = None
    shipment_folder: str | None = None
    current_status: str
    document_status: str
    action_status: str
    owner_agent: str
    priority: str
    deadline: str | None = None
    next_action: str
    low_confidence_fields: list[str] = []
    evidence_source: str
    derived_from: list[dict[str, Any]]


class TaskListResponse(ApiModel):
    items: list[TaskItem]
    total: int
    limit: int
    offset: int
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class ShipmentFile(ApiModel):
    invoice_no: str
    area: str
    relative_path: str
    file_name: str
    extension: str
    size_bytes: int
    last_modified: str | None = None
    role_guess: str
    is_archive: bool
    is_formal_output: bool
    is_pending_check: bool
    low_confidence_fields: list[str] = []


class ShipmentSummary(ApiModel):
    invoice_no: str
    customer: str | None = None
    booking_no: str | None = None
    mbl: str | None = None
    volume: str | None = None
    vessel_voyage: str | None = None
    etd: str | None = None
    si_cutoff: str | None = None
    vgm_cutoff: str | None = None
    current_step: str | None = None
    next_action: str | None = None
    urgent_flags: list[Any] = []
    document_statuses: dict[str, Any] = {}
    action_statuses: dict[str, Any] = {}
    shipment_folder: str | None = None
    source_evidence: list[dict[str, Any]]
    low_confidence_fields: list[str] = []


class ShipmentDetail(ShipmentSummary):
    files: list[ShipmentFile] = []


class ShipmentListResponse(ApiModel):
    items: list[ShipmentSummary]
    total: int
    limit: int
    offset: int
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class MonitorSummaryResponse(ApiModel):
    shipment_count: int
    blocked_or_waiting_count: int
    low_confidence_count: int
    items: list[dict[str, Any]]
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class ScheduleTodayResponse(ApiModel):
    date: str
    content_masked: str
    invoice_numbers: list[str]
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class DashboardMailMetricResponse(ApiModel):
    date: str
    timezone: str
    window_start: str
    window_end: str
    window_label: str
    key_mailboxes: list[dict[str, str]]
    new_mail_count: int
    needs_attention_count: int
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class CalendarEvent(ApiModel):
    invoice: str
    event_type: str
    datetime: str
    source: str = ""
    confidence: str = ""
    booking_no: str = ""
    customer: str = ""
    vessel_voyage: str = ""
    low_confidence_fields: list[str] = []


class DashboardCalendarEventsResponse(ApiModel):
    generated_at: str | None = None
    timezone: str
    calendar_event_types_allowed: list[str]
    calendar_event_types_hidden: list[str]
    items: list[CalendarEvent]
    total: int
    type_counts: dict[str, int]
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class ManualActionEvidence(ApiModel):
    evidence_id: str | None = None
    evidence_type: str = "source_label"
    source_label: str
    source_path_relative: str | None = None
    mail_folder: str | None = None
    mail_uid: str | None = None
    shipment_key: str | None = None
    source_updated_at: str | None = None
    low_confidence_fields: list[str] = []


class ManualActionCreate(ApiModel):
    request_type: str = "evidence_review"
    invoice_no: str | None = None
    target_block: str = "Workflow Creation"
    priority: str = "normal"
    proposed_action_summary: str
    evidence_refs: list[ManualActionEvidence | str] = []
    low_confidence_fields: list[str] = []
    expires_at: str | None = None
    source_page: str = "readiness"
    created_by_role: str = "Requester"


class ManualActionReviewUpdate(ApiModel):
    approval_status: str
    reviewer_note: str = ""
    actor_role: str = "Workflow Creation / Master Control"
    routed_to_block: str | None = None


class ManualActionRequest(ApiModel):
    request_id: str
    created_at: str
    created_by_role: str
    source_page: str
    request_type: str
    target_block: str
    invoice_no: str = ""
    priority: str
    approval_status: str
    redaction_status: str
    redaction_findings: list[dict[str, Any]] = []
    proposed_action_summary: str
    duplicate_group_key: str
    source_snapshot_at: str
    expires_at: str
    retention_until: str
    archived_at: str | None = None
    withdrawn_at: str | None = None
    reviewed_at: str | None = None
    reviewed_by_role: str | None = None
    routed_to_block: str | None = None
    reviewer_note: str = ""
    schema_version: int
    evidence_refs: list[ManualActionEvidence] = []
    is_stale: bool = False
    stale_reasons: list[str] = []
    is_duplicate_candidate: bool = False
    duplicate_count: int = 1
    weekly_review_reason: list[str] = []
    is_test_record: bool = False
    archive_candidate_reason: list[str] = []
    request_is_execution: bool = False
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class ManualActionDetailResponse(ManualActionRequest):
    pass


class ManualActionListResponse(ApiModel):
    items: list[ManualActionRequest]
    total: int
    limit: int
    offset: int
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class ManualActionWeeklyReviewResponse(ManualActionListResponse):
    pass


class ManualActionEvent(ApiModel):
    event_id: str
    request_id: str
    event_type: str
    from_status: str | None = None
    to_status: str | None = None
    actor_role: str
    note_redacted: str | None = None
    created_at: str


class ManualActionEventsResponse(ApiModel):
    items: list[ManualActionEvent]
    total: int
    source_evidence: SourceEvidence | dict[str, Any]
    low_confidence_fields: list[str] = []


class ManualActionMetaResponse(ApiModel):
    queue_enabled: bool
    request_is_execution: bool
    queue_path: str
    queue_exists: bool
    queue_size_bytes: int
    journal_mode: str
    retention_policy: dict[str, int]
    enums: dict[str, list[str]]
    forbidden_fields: list[str]
    operational_views: list[str] = []
    low_confidence_fields: list[str] = []
