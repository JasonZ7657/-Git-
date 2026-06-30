from __future__ import annotations

import hashlib
import json
import re
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Iterator

from fastapi import HTTPException

from app.config import SETTINGS

REQUEST_TYPES = [
    "evidence_review",
    "route_to_block",
    "clarification_needed",
    "draft_followup_review",
    "status_recheck",
    "shipment_file_review",
]
TARGET_BLOCKS = [
    "Workflow Creation",
    "Mail Handling",
    "Document Dispatch",
    "Document Creation",
    "Document Checking",
    "Ledger",
    "Origin Certificate",
]
APPROVAL_STATUSES = [
    "submitted",
    "reviewing",
    "clarification_requested",
    "routed",
    "rejected",
    "withdrawn",
    "expired",
    "archived",
]
REDACTION_STATUSES = ["passed", "needs_review", "blocked"]
PRIORITIES = ["low", "normal", "high"]

CLOSED_STATUSES = {"routed", "rejected", "withdrawn", "expired", "archived"}
OPEN_STATUSES = {"submitted", "reviewing", "clarification_requested", "routed"}
TEST_SOURCE_PAGES = {"api_regression", "safety_check"}
REVIEW_TRANSITIONS = {
    "submitted": {"reviewing", "clarification_requested", "routed", "rejected", "withdrawn", "expired", "archived"},
    "reviewing": {"clarification_requested", "routed", "rejected", "withdrawn", "expired", "archived"},
    "clarification_requested": {"submitted", "rejected", "withdrawn", "expired", "archived"},
    "routed": {"archived"},
    "rejected": {"archived"},
    "withdrawn": {"archived"},
    "expired": {"archived"},
    "archived": set(),
}

EMAIL_RE = re.compile(r"[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}", re.IGNORECASE)
ABSOLUTE_PATH_RE = re.compile(r"(?i)(?:[A-Z]:\\|\\\\[^\\/\s]+\\[^\\/\s]+|/Users/|C:/Users/)")
CREDENTIAL_RE = re.compile(
    r"(?i)\b(password|passwd|authorization|auth[-_ ]?code|token|secret|api[-_ ]?key|bearer)\b"
)
MAIL_BODY_RE = re.compile(r"(?im)^(from|to|cc|bcc|subject|date):\s+|-----Original Message-----|^On .+ wrote:")
ATTACHMENT_DUMP_RE = re.compile(r"(?i)\b(attachment content|file content|base64|begin attachment|content-transfer-encoding)\b")


def now_iso() -> str:
    return datetime.now(SETTINGS.timezone).isoformat(timespec="seconds")


def today_plus(days: int) -> str:
    return (datetime.now(SETTINGS.timezone) + timedelta(days=days)).date().isoformat()


def _now_dt() -> datetime:
    return datetime.now(SETTINGS.timezone)


def _parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    text = str(value).strip()
    try:
        if len(text) == 10:
            return datetime.fromisoformat(text).replace(tzinfo=SETTINGS.timezone)
        parsed = datetime.fromisoformat(text)
        return parsed if parsed.tzinfo else parsed.replace(tzinfo=SETTINGS.timezone)
    except ValueError:
        return None


def queue_path() -> Path:
    data_dir = SETTINGS.control_panel_data_dir
    data_dir.mkdir(parents=True, exist_ok=True)
    root = data_dir.resolve(strict=True)
    if root.is_symlink():
        raise HTTPException(status_code=500, detail={"code": "queue_path_guard_failed", "message": "Queue data directory failed safety checks."})
    path = SETTINGS.manual_action_queue_path
    parent = path.parent.resolve(strict=True)
    if parent != root:
        raise HTTPException(status_code=500, detail={"code": "queue_path_guard_failed", "message": "Queue path is outside the approved control_panel data directory."})
    if path.exists():
        resolved = path.resolve(strict=True)
        if resolved.parent != root or path.is_symlink():
            raise HTTPException(status_code=500, detail={"code": "queue_path_guard_failed", "message": "Queue database failed safety checks."})
    return path


def queue_meta() -> dict[str, Any]:
    path = queue_path()
    exists = path.exists()
    return {
        "queue_enabled": True,
        "request_is_execution": False,
        "queue_path": "control_panel/data/manual_action_queue.sqlite3",
        "queue_exists": exists,
        "queue_size_bytes": path.stat().st_size if exists else 0,
        "journal_mode": "DELETE",
        "retention_policy": {
            "submitted_stale_days": 7,
            "clarification_expire_days": 7,
            "routed_archive_review_days": 14,
            "closed_archive_days": 30,
            "retention_days": 90,
        },
        "enums": {
            "request_type": REQUEST_TYPES,
            "target_block": TARGET_BLOCKS,
            "approval_status": APPROVAL_STATUSES,
            "redaction_status": REDACTION_STATUSES,
            "priority": PRIORITIES,
        },
        "forbidden_fields": [
            "raw_mail_body",
            "full_email_list",
            "absolute_local_path",
            "attachment_content",
            "file_content",
            "password",
            "token",
            "authorization_code",
        ],
        "operational_views": [
            "active_requests",
            "weekly_review",
            "test_records",
            "archive_candidates",
        ],
        "low_confidence_fields": [],
    }


def queue_source_evidence() -> dict[str, str | None]:
    path = queue_path()
    updated = datetime.fromtimestamp(path.stat().st_mtime, SETTINGS.timezone).isoformat(timespec="seconds") if path.exists() else None
    return {"source_path": "control_panel/data/manual_action_queue.sqlite3", "source_updated_at": updated}


@contextmanager
def connect() -> Iterator[sqlite3.Connection]:
    path = queue_path()
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA journal_mode=DELETE")
        conn.execute("PRAGMA foreign_keys=ON")
        init_db(conn)
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db(conn: sqlite3.Connection) -> None:
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS manual_action_requests (
            request_id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            created_by_role TEXT NOT NULL,
            source_page TEXT NOT NULL,
            request_type TEXT NOT NULL,
            target_block TEXT NOT NULL,
            invoice_no TEXT,
            priority TEXT NOT NULL,
            approval_status TEXT NOT NULL,
            redaction_status TEXT NOT NULL,
            redaction_findings_json TEXT NOT NULL,
            proposed_action_summary TEXT NOT NULL,
            duplicate_group_key TEXT NOT NULL,
            source_snapshot_at TEXT NOT NULL,
            expires_at TEXT NOT NULL,
            retention_until TEXT NOT NULL,
            archived_at TEXT,
            withdrawn_at TEXT,
            reviewed_at TEXT,
            reviewed_by_role TEXT,
            routed_to_block TEXT,
            reviewer_note TEXT,
            schema_version INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS manual_action_request_events (
            event_id TEXT PRIMARY KEY,
            request_id TEXT NOT NULL,
            event_type TEXT NOT NULL,
            from_status TEXT,
            to_status TEXT,
            actor_role TEXT NOT NULL,
            note_redacted TEXT,
            created_at TEXT NOT NULL,
            FOREIGN KEY(request_id) REFERENCES manual_action_requests(request_id)
        );
        CREATE TABLE IF NOT EXISTS manual_action_evidence_refs (
            evidence_id TEXT PRIMARY KEY,
            request_id TEXT NOT NULL,
            evidence_type TEXT NOT NULL,
            source_label TEXT NOT NULL,
            source_path_relative TEXT,
            mail_folder TEXT,
            mail_uid TEXT,
            shipment_key TEXT,
            source_updated_at TEXT,
            low_confidence_fields_json TEXT NOT NULL,
            FOREIGN KEY(request_id) REFERENCES manual_action_requests(request_id)
        );
        CREATE INDEX IF NOT EXISTS idx_manual_action_status ON manual_action_requests(approval_status);
        CREATE INDEX IF NOT EXISTS idx_manual_action_invoice ON manual_action_requests(invoice_no);
        CREATE INDEX IF NOT EXISTS idx_manual_action_duplicate ON manual_action_requests(duplicate_group_key);
        """
    )


def _json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"))


def _load_json(value: str | None, default: Any) -> Any:
    if not value:
        return default
    try:
        return json.loads(value)
    except json.JSONDecodeError:
        return default


def _clean(value: Any, max_len: int) -> str:
    text = "" if value is None else str(value)
    text = text.replace("\x00", "").strip()
    return re.sub(r"\s+", " ", text)[:max_len]


def _normalized_invoice(value: Any) -> str:
    text = _clean(value, 64).upper()
    return text if re.fullmatch(r"[A-Z0-9_\-]{0,64}", text) else ""


def _safe_enum(value: Any, allowed: list[str], default: str) -> str:
    text = _clean(value, 80)
    return text if text in allowed else default


def _find_redaction_issues(text: str, field: str, *, max_len: int) -> list[dict[str, str]]:
    findings: list[dict[str, str]] = []
    if EMAIL_RE.search(text):
        findings.append({"field": field, "code": "raw_email_like_text", "severity": "blocked"})
    if ABSOLUTE_PATH_RE.search(text):
        findings.append({"field": field, "code": "absolute_path_like_text", "severity": "blocked"})
    if CREDENTIAL_RE.search(text):
        findings.append({"field": field, "code": "credential_like_text", "severity": "blocked"})
    if MAIL_BODY_RE.search(text):
        findings.append({"field": field, "code": "raw_mail_body_like_text", "severity": "blocked"})
    if ATTACHMENT_DUMP_RE.search(text):
        findings.append({"field": field, "code": "attachment_or_file_content_like_text", "severity": "blocked"})
    if len(text) >= max_len:
        findings.append({"field": field, "code": "text_too_long", "severity": "blocked"})
    elif len(text) >= 600:
        findings.append({"field": field, "code": "long_free_text_needs_review", "severity": "needs_review"})
    return findings


def validate_payload(payload: dict[str, Any], *, note: str | None = None) -> dict[str, Any]:
    findings: list[dict[str, str]] = []
    summary = _clean(payload.get("proposed_action_summary"), 1400)
    findings.extend(_find_redaction_issues(summary, "proposed_action_summary", max_len=1201))
    if note is not None:
        findings.extend(_find_redaction_issues(_clean(note, 900), "reviewer_note", max_len=801))
    for field in ["invoice_no", "target_block", "source_page", "created_by_role", "actor_role", "routed_to_block"]:
        findings.extend(_find_redaction_issues(_clean(payload.get(field), 300), field, max_len=300))
    for index, field in enumerate(payload.get("low_confidence_fields") or []):
        findings.extend(_find_redaction_issues(_clean(field, 160), f"low_confidence_fields[{index}]", max_len=160))
    for index, evidence in enumerate(payload.get("evidence_refs") or []):
        if isinstance(evidence, str):
            evidence_text = evidence
        else:
            evidence_text = " ".join(str(evidence.get(key, "")) for key in ["source_label", "source_path_relative", "mail_folder", "mail_uid", "shipment_key"])
        findings.extend(_find_redaction_issues(_clean(evidence_text, 500), f"evidence_refs[{index}]", max_len=500))
    blocked = [item for item in findings if item["severity"] == "blocked"]
    if blocked:
        raise HTTPException(
            status_code=422,
            detail={
                "code": "redaction_blocked",
                "message": "Request contains sensitive or oversized content that cannot be stored in the local queue.",
                "low_confidence_fields": [item["code"] for item in blocked],
            },
        )
    status = "needs_review" if findings else "passed"
    return {"redaction_status": status, "redaction_findings": findings}


def _duplicate_key(request_type: str, target_block: str, invoice_no: str, summary: str) -> str:
    basis = "|".join([request_type, target_block, invoice_no, summary[:140].lower()])
    return hashlib.sha256(basis.encode("utf-8")).hexdigest()[:24]


def _event(conn: sqlite3.Connection, request_id: str, event_type: str, actor_role: str, from_status: str | None, to_status: str | None, note: str = "") -> None:
    conn.execute(
        """
        INSERT INTO manual_action_request_events
        (event_id, request_id, event_type, from_status, to_status, actor_role, note_redacted, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (f"evt_{uuid.uuid4().hex}", request_id, event_type, from_status, to_status, actor_role, _clean(note, 800), now_iso()),
    )


def _is_test_record(row: sqlite3.Row) -> bool:
    source_page = (row["source_page"] or "").lower()
    summary = (row["proposed_action_summary"] or "").lower()
    created_by = (row["created_by_role"] or "").lower()
    return (
        source_page in TEST_SOURCE_PAGES
        or "regression" in summary
        or "safety check" in summary
        or created_by in {"api_regression", "safety_check"}
    )


def _stale_reasons(row: sqlite3.Row, evidence: list[dict[str, Any]]) -> list[str]:
    reasons: list[str] = []
    now = _now_dt()
    expires_at = _parse_dt(row["expires_at"])
    if expires_at and expires_at < now:
        reasons.append("expires_at_is_past")
    reviewed_at = _parse_dt(row["reviewed_at"])
    if row["approval_status"] == "routed" and reviewed_at and reviewed_at < now - timedelta(days=14):
        reasons.append("routed_over_14_days")
    if row["approval_status"] == "clarification_requested" and reviewed_at and reviewed_at < now - timedelta(days=7):
        reasons.append("clarification_over_7_days")
    snapshot_at = _parse_dt(row["source_snapshot_at"])
    if snapshot_at:
        for item in evidence:
            updated_at = _parse_dt(item.get("source_updated_at"))
            if updated_at and updated_at > snapshot_at:
                reasons.append("evidence_updated_after_source_snapshot")
                break
    return reasons


def _archive_candidate_reasons(row: sqlite3.Row, is_test_record: bool) -> list[str]:
    reasons: list[str] = []
    now = _now_dt()
    reviewed_at = _parse_dt(row["reviewed_at"])
    if is_test_record:
        reasons.append("test_record_archive_candidate")
    if row["approval_status"] in {"rejected", "withdrawn", "expired"} and reviewed_at and reviewed_at < now - timedelta(days=30):
        reasons.append("closed_over_30_days")
    if row["approval_status"] == "routed" and reviewed_at and reviewed_at < now - timedelta(days=14):
        reasons.append("routed_over_14_days_archive_review")
    return reasons


def _weekly_review_reasons(
    row: sqlite3.Row,
    *,
    is_test_record: bool,
    stale_reasons: list[str],
    duplicate_count: int,
    archive_candidate_reasons: list[str],
) -> list[str]:
    reasons: list[str] = []
    if is_test_record:
        reasons.append("test_record")
    reasons.extend(stale_reasons)
    if duplicate_count > 1:
        reasons.append("duplicate_candidate")
    if row["redaction_status"] == "needs_review":
        reasons.append("redaction_needs_review")
    reasons.extend(archive_candidate_reasons)
    return list(dict.fromkeys(reasons))


def _duplicate_counts(conn: sqlite3.Connection) -> dict[str, int]:
    rows = conn.execute(
        "SELECT duplicate_group_key, COUNT(*) AS count FROM manual_action_requests GROUP BY duplicate_group_key"
    ).fetchall()
    return {row["duplicate_group_key"]: int(row["count"]) for row in rows}


def _row_to_request(
    row: sqlite3.Row,
    evidence: list[dict[str, Any]] | None = None,
    duplicate_count: int = 1,
) -> dict[str, Any]:
    evidence_items = evidence or []
    is_test = _is_test_record(row)
    stale_reasons = _stale_reasons(row, evidence_items)
    archive_reasons = _archive_candidate_reasons(row, is_test)
    weekly_reasons = _weekly_review_reasons(
        row,
        is_test_record=is_test,
        stale_reasons=stale_reasons,
        duplicate_count=duplicate_count,
        archive_candidate_reasons=archive_reasons,
    )
    return {
        "request_id": row["request_id"],
        "created_at": row["created_at"],
        "created_by_role": row["created_by_role"],
        "source_page": row["source_page"],
        "request_type": row["request_type"],
        "target_block": row["target_block"],
        "invoice_no": row["invoice_no"] or "",
        "priority": row["priority"],
        "approval_status": row["approval_status"],
        "redaction_status": row["redaction_status"],
        "redaction_findings": _load_json(row["redaction_findings_json"], []),
        "proposed_action_summary": row["proposed_action_summary"],
        "duplicate_group_key": row["duplicate_group_key"],
        "source_snapshot_at": row["source_snapshot_at"],
        "expires_at": row["expires_at"],
        "retention_until": row["retention_until"],
        "archived_at": row["archived_at"],
        "withdrawn_at": row["withdrawn_at"],
        "reviewed_at": row["reviewed_at"],
        "reviewed_by_role": row["reviewed_by_role"],
        "routed_to_block": row["routed_to_block"],
        "reviewer_note": row["reviewer_note"] or "",
        "schema_version": row["schema_version"],
        "evidence_refs": evidence_items,
        "is_stale": bool(stale_reasons),
        "stale_reasons": stale_reasons,
        "is_duplicate_candidate": duplicate_count > 1,
        "duplicate_count": duplicate_count,
        "weekly_review_reason": weekly_reasons,
        "is_test_record": is_test,
        "archive_candidate_reason": archive_reasons,
        "request_is_execution": False,
        "source_evidence": queue_source_evidence(),
        "low_confidence_fields": ["manual_action_request_is_not_execution"],
    }


def _evidence_rows(conn: sqlite3.Connection, request_id: str) -> list[dict[str, Any]]:
    rows = conn.execute(
        "SELECT * FROM manual_action_evidence_refs WHERE request_id = ? ORDER BY rowid",
        (request_id,),
    ).fetchall()
    return [
        {
            "evidence_id": row["evidence_id"],
            "evidence_type": row["evidence_type"],
            "source_label": row["source_label"],
            "source_path_relative": row["source_path_relative"] or "",
            "mail_folder": row["mail_folder"] or "",
            "mail_uid": row["mail_uid"] or "",
            "shipment_key": row["shipment_key"] or "",
            "source_updated_at": row["source_updated_at"],
            "low_confidence_fields": _load_json(row["low_confidence_fields_json"], []),
        }
        for row in rows
    ]


def list_requests(
    *,
    approval_status: str | None = None,
    target_block: str | None = None,
    invoice_no: str | None = None,
    priority: str | None = None,
    redaction_status: str | None = None,
    source_page: str | None = None,
    is_test_record: bool | None = None,
    is_stale: bool | None = None,
    duplicate_group_key: str | None = None,
    weekly_review: bool | None = None,
    limit: int = 50,
    offset: int = 0,
) -> dict[str, Any]:
    clauses: list[str] = []
    params: list[Any] = []
    if approval_status:
        clauses.append("approval_status = ?")
        params.append(approval_status)
    if target_block:
        clauses.append("target_block = ?")
        params.append(target_block)
    if invoice_no:
        clauses.append("invoice_no = ?")
        params.append(invoice_no.upper())
    if priority:
        clauses.append("priority = ?")
        params.append(priority)
    if redaction_status:
        clauses.append("redaction_status = ?")
        params.append(redaction_status)
    if source_page:
        clauses.append("source_page = ?")
        params.append(source_page)
    if duplicate_group_key:
        clauses.append("duplicate_group_key = ?")
        params.append(duplicate_group_key)
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    with connect() as conn:
        duplicate_counts = _duplicate_counts(conn)
        rows = conn.execute(
            f"SELECT * FROM manual_action_requests {where} ORDER BY created_at DESC",
            params,
        ).fetchall()
        items = [
            _row_to_request(row, _evidence_rows(conn, row["request_id"]), duplicate_counts.get(row["duplicate_group_key"], 1))
            for row in rows
        ]
    if is_test_record is not None:
        items = [item for item in items if item["is_test_record"] is is_test_record]
    if is_stale is not None:
        items = [item for item in items if item["is_stale"] is is_stale]
    if weekly_review is not None:
        items = [item for item in items if bool(item["weekly_review_reason"]) is weekly_review]
    total = len(items)
    page_items = items[offset : offset + limit]
    return {
        "items": page_items,
        "total": total,
        "limit": limit,
        "offset": offset,
        "source_evidence": queue_source_evidence(),
        "low_confidence_fields": ["manual_action_queue_is_not_execution"],
    }


def get_request(request_id: str) -> dict[str, Any] | None:
    with connect() as conn:
        row = conn.execute("SELECT * FROM manual_action_requests WHERE request_id = ?", (request_id,)).fetchone()
        if not row:
            return None
        duplicate_counts = _duplicate_counts(conn)
        return _row_to_request(row, _evidence_rows(conn, request_id), duplicate_counts.get(row["duplicate_group_key"], 1))


def weekly_review(limit: int = 200, offset: int = 0) -> dict[str, Any]:
    return list_requests(weekly_review=True, limit=limit, offset=offset)


def list_events(request_id: str) -> list[dict[str, Any]] | None:
    with connect() as conn:
        exists = conn.execute("SELECT 1 FROM manual_action_requests WHERE request_id = ?", (request_id,)).fetchone()
        if not exists:
            return None
        rows = conn.execute(
            "SELECT * FROM manual_action_request_events WHERE request_id = ? ORDER BY created_at",
            (request_id,),
        ).fetchall()
    return [dict(row) for row in rows]


def create_request(payload: dict[str, Any]) -> dict[str, Any]:
    validation = validate_payload(payload)
    created_at = now_iso()
    request_id = f"MAR-{datetime.now(SETTINGS.timezone).strftime('%Y%m%d-%H%M%S')}-{uuid.uuid4().hex[:6].upper()}"
    request_type = _safe_enum(payload.get("request_type"), REQUEST_TYPES, "evidence_review")
    target_block = _safe_enum(payload.get("target_block"), TARGET_BLOCKS, "Workflow Creation")
    priority = _safe_enum(payload.get("priority"), PRIORITIES, "normal")
    invoice_no = _normalized_invoice(payload.get("invoice_no"))
    summary = _clean(payload.get("proposed_action_summary"), 1200)
    source_page = _clean(payload.get("source_page") or "readiness", 80) or "readiness"
    duplicate_group_key = _duplicate_key(request_type, target_block, invoice_no, summary)
    expires_at = _clean(payload.get("expires_at"), 20) or today_plus(7)
    retention_until = today_plus(90)

    with connect() as conn:
        conn.execute(
            """
            INSERT INTO manual_action_requests
            (request_id, created_at, created_by_role, source_page, request_type, target_block, invoice_no, priority,
             approval_status, redaction_status, redaction_findings_json, proposed_action_summary,
             duplicate_group_key, source_snapshot_at, expires_at, retention_until, schema_version)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                request_id,
                created_at,
                _clean(payload.get("created_by_role") or "Requester", 80),
                source_page,
                request_type,
                target_block,
                invoice_no,
                priority,
                "submitted",
                validation["redaction_status"],
                _json(validation["redaction_findings"]),
                summary,
                duplicate_group_key,
                created_at,
                expires_at,
                retention_until,
                1,
            ),
        )
        for evidence in (payload.get("evidence_refs") or [])[:20]:
            if isinstance(evidence, str):
                item = {"source_label": _clean(evidence, 180), "evidence_type": "source_label"}
            else:
                item = evidence
            conn.execute(
                """
                INSERT INTO manual_action_evidence_refs
                (evidence_id, request_id, evidence_type, source_label, source_path_relative, mail_folder,
                 mail_uid, shipment_key, source_updated_at, low_confidence_fields_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    f"ev_{uuid.uuid4().hex}",
                    request_id,
                    _clean(item.get("evidence_type") or "source_label", 80),
                    _clean(item.get("source_label") or item.get("source_path_relative") or "source evidence", 180),
                    _clean(item.get("source_path_relative"), 220),
                    _clean(item.get("mail_folder"), 120),
                    _clean(item.get("mail_uid"), 80),
                    _clean(item.get("shipment_key"), 80),
                    _clean(item.get("source_updated_at"), 80) or None,
                    _json(item.get("low_confidence_fields") or payload.get("low_confidence_fields") or []),
                ),
            )
        _event(conn, request_id, "created", "Requester", None, "submitted", "request != execution")
    created = get_request(request_id)
    if not created:
        raise HTTPException(status_code=500, detail={"code": "queue_write_failed", "message": "Request was not available after queue write."})
    return created


def update_review_status(request_id: str, payload: dict[str, Any]) -> dict[str, Any]:
    requested_status = _safe_enum(payload.get("approval_status"), APPROVAL_STATUSES, "")
    if not requested_status:
        raise HTTPException(status_code=422, detail={"code": "invalid_status", "message": "Unsupported review status."})
    reviewer_note = _clean(payload.get("reviewer_note"), 800)
    validation = validate_payload(
        {
            "proposed_action_summary": "",
            "evidence_refs": [],
            "actor_role": payload.get("actor_role"),
            "routed_to_block": payload.get("routed_to_block") or payload.get("target_block"),
        },
        note=reviewer_note,
    )
    routed_to_block = _safe_enum(payload.get("routed_to_block") or payload.get("target_block"), TARGET_BLOCKS, "")
    actor_role = _clean(payload.get("actor_role") or "Workflow Creation / Master Control", 80)
    when = now_iso()

    with connect() as conn:
        row = conn.execute("SELECT * FROM manual_action_requests WHERE request_id = ?", (request_id,)).fetchone()
        if not row:
            return {}
        current = row["approval_status"]
        if requested_status not in REVIEW_TRANSITIONS.get(current, set()):
            raise HTTPException(
                status_code=422,
                detail={"code": "invalid_status_transition", "message": f"Cannot move request from {current} to {requested_status}."},
            )
        updates = {
            "approval_status": requested_status,
            "reviewed_at": when,
            "reviewed_by_role": actor_role,
            "reviewer_note": reviewer_note,
            "redaction_status": "needs_review" if validation["redaction_status"] == "needs_review" else row["redaction_status"],
        }
        if requested_status == "routed":
            updates["routed_to_block"] = routed_to_block or row["target_block"]
        if requested_status == "archived":
            updates["archived_at"] = when
        if requested_status == "withdrawn":
            updates["withdrawn_at"] = when
        set_clause = ", ".join(f"{key} = ?" for key in updates)
        conn.execute(
            f"UPDATE manual_action_requests SET {set_clause} WHERE request_id = ?",
            [*updates.values(), request_id],
        )
        _event(conn, request_id, "status_changed", actor_role, current, requested_status, reviewer_note or "review status update only")
    updated = get_request(request_id)
    if not updated:
        raise HTTPException(status_code=500, detail={"code": "queue_update_failed", "message": "Request was not available after queue update."})
    return updated
