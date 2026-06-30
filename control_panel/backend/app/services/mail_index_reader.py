from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import Any

from app.config import SETTINGS, SOURCE_PATHS
from app.security import classify_mail, extract_invoice_numbers, mail_needs_attention, mask_email, mask_sensitive_text
from app.services.source_info import source_evidence


MAIL_INDEX = SETTINGS.rel(SOURCE_PATHS["mail_index"])


def _connect() -> sqlite3.Connection:
    uri = f"file:{MAIL_INDEX.as_posix()}?mode=ro"
    con = sqlite3.connect(uri, uri=True)
    con.row_factory = sqlite3.Row
    return con


def source_available() -> bool:
    return MAIL_INDEX.exists()


def _attachment_count(summary: str | None) -> int:
    if not summary:
        return 0
    return max(1, summary.count(";") + summary.count("\n") + summary.count(",") + 1)


def _row_to_message(row: sqlite3.Row, include_detail: bool = False) -> dict[str, Any]:
    subject = row["subject"] or ""
    body_preview = row["body_preview"] or ""
    content_note = row["content_note"] or ""
    invoice_numbers = extract_invoice_numbers(subject, body_preview, content_note, row["search_text"])
    message = {
        "id": f"{row['folder']}:{row['uid']}",
        "folder": row["folder"],
        "uid": str(row["uid"]),
        "date_iso": row["date_iso"],
        "from_display_masked": mask_email(row["from_addr"]),
        "to_display_masked": mask_email(row["to_addr"]),
        "subject": mask_sensitive_text(subject, 240),
        "invoice_numbers": invoice_numbers,
        "attachment_count": _attachment_count(row["attachments_summary"]),
        "body_preview_masked": mask_sensitive_text(body_preview or content_note, 360 if include_detail else 180),
        "ai_summary": mask_sensitive_text(content_note, 360) if content_note else "",
        "category": classify_mail(subject, body_preview or content_note),
        "dispatch_status": "unknown",
        "needs_attention": mail_needs_attention(subject, body_preview, content_note),
        "source_evidence": source_evidence(MAIL_INDEX, {"folder": row["folder"], "uid": str(row["uid"])}),
        "low_confidence_fields": [],
    }
    if not row["body_preview"] and not row["content_note"]:
        message["low_confidence_fields"].append("body_preview_missing")
    if include_detail:
        message["attachments_summary_masked"] = mask_sensitive_text(row["attachments_summary"], 500)
        message["cc_display_masked"] = mask_email(row["cc_addr"])
        message["message_id"] = mask_sensitive_text(row["message_id"], 180)
        message["indexed_at"] = row["indexed_at"]
    return message


def list_messages(
    invoice_no: str | None = None,
    folder: str | None = None,
    date_from: str | None = None,
    date_to: str | None = None,
    has_attachments: bool | None = None,
    needs_attention: bool | None = None,
    limit: int | None = None,
    offset: int = 0,
) -> dict[str, Any]:
    if not MAIL_INDEX.exists():
        return {"items": [], "total": 0, "source_evidence": source_evidence(MAIL_INDEX), "low_confidence_fields": ["mail_index_missing"]}

    limit = min(limit or SETTINGS.default_limit, SETTINGS.max_limit)
    clauses: list[str] = []
    params: list[Any] = []
    if invoice_no:
        clauses.append("search_text like ?")
        params.append(f"%{invoice_no}%")
    if folder:
        clauses.append("folder = ?")
        params.append(folder)
    if date_from:
        clauses.append("date_iso >= ?")
        params.append(date_from)
    if date_to:
        clauses.append("date_iso <= ?")
        params.append(date_to)
    if has_attachments is True:
        clauses.append("coalesce(attachments_summary, '') <> ''")
    elif has_attachments is False:
        clauses.append("coalesce(attachments_summary, '') = ''")
    where = f"where {' and '.join(clauses)}" if clauses else ""

    if needs_attention is not None:
        with _connect() as con:
            rows = con.execute(
                f"""
                select folder, uid, date_iso, from_addr, to_addr, cc_addr, subject, message_id,
                       indexed_at, body_preview, attachments_summary, content_note, search_text
                from messages
                {where}
                order by coalesce(date_ts, 0) desc, uid desc
                """,
                params,
            ).fetchall()
        items = [_row_to_message(row) for row in rows]
        items = [item for item in items if item["needs_attention"] is needs_attention]
        total = len(items)
        items = items[offset : offset + limit]
    else:
        with _connect() as con:
            total = con.execute(f"select count(*) from messages {where}", params).fetchone()[0]
            rows = con.execute(
                f"""
                select folder, uid, date_iso, from_addr, to_addr, cc_addr, subject, message_id,
                       indexed_at, body_preview, attachments_summary, content_note, search_text
                from messages
                {where}
                order by coalesce(date_ts, 0) desc, uid desc
                limit ? offset ?
                """,
                [*params, limit, offset],
            ).fetchall()
        items = [_row_to_message(row) for row in rows]

    return {
        "items": items,
        "total": total,
        "limit": limit,
        "offset": offset,
        "source_evidence": source_evidence(MAIL_INDEX),
        "low_confidence_fields": ["needs_attention_is_keyword_derived"] if needs_attention is not None else [],
    }


def get_message(folder: str, uid: str) -> dict[str, Any] | None:
    if not MAIL_INDEX.exists():
        return None
    with _connect() as con:
        row = con.execute(
            """
            select folder, uid, date_iso, from_addr, to_addr, cc_addr, subject, message_id,
                   indexed_at, body_preview, attachments_summary, content_note, search_text
            from messages
            where folder = ? and uid = ?
            """,
            (folder, uid),
        ).fetchone()
    return _row_to_message(row, include_detail=True) if row else None
