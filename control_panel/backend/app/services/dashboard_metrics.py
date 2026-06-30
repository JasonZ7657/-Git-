from __future__ import annotations

from datetime import datetime, time, timedelta
from typing import Any

from app.config import SETTINGS
from app.security import mail_needs_attention
from app.services.mail_index_reader import MAIL_INDEX, _connect
from app.services.source_info import source_evidence


KEY_MAILBOXES = [
    {"label": "MAILBOX_A", "folder": "MAILBOX_A"},
    {"label": "INBOX", "folder": "INBOX"},
    {"label": "Sent", "folder": "&XfJT0ZAB-"},
]


def _metric_date(date_text: str | None) -> datetime:
    if date_text:
        return datetime.strptime(date_text, "%Y-%m-%d").replace(tzinfo=SETTINGS.timezone)
    return datetime.now(tz=SETTINGS.timezone)


def _mail_window(date_text: str | None) -> tuple[datetime, datetime, str]:
    date_value = _metric_date(date_text).date()
    end = datetime.combine(date_value, time(17, 0), tzinfo=SETTINGS.timezone)
    start = end - timedelta(days=1)
    return start, end, date_value.isoformat()


def important_mail_metric(date_text: str | None = None) -> dict[str, Any]:
    start, end, metric_date = _mail_window(date_text)
    evidence = source_evidence(MAIL_INDEX)
    if not MAIL_INDEX.exists():
        return {
            "date": metric_date,
            "timezone": SETTINGS.timezone_name,
            "window_start": start.isoformat(),
            "window_end": end.isoformat(),
            "window_label": "17:00-17:00 TH",
            "key_mailboxes": KEY_MAILBOXES,
            "new_mail_count": 0,
            "needs_attention_count": 0,
            "source_evidence": evidence,
            "low_confidence_fields": ["mail_index_missing"],
        }

    folders = [mailbox["folder"] for mailbox in KEY_MAILBOXES]
    placeholders = ",".join("?" for _ in folders)
    with _connect() as con:
        rows = con.execute(
            f"""
            select folder, uid, subject, body_preview, content_note
            from messages
            where folder in ({placeholders})
              and coalesce(date_ts, 0) >= ?
              and coalesce(date_ts, 0) < ?
            order by coalesce(date_ts, 0) desc, uid desc
            """,
            [*folders, int(start.timestamp()), int(end.timestamp())],
        ).fetchall()

    needs_attention_count = sum(
        1 for row in rows if mail_needs_attention(row["subject"], row["body_preview"], row["content_note"])
    )
    return {
        "date": metric_date,
        "timezone": SETTINGS.timezone_name,
        "window_start": start.isoformat(),
        "window_end": end.isoformat(),
        "window_label": "17:00-17:00 TH",
        "key_mailboxes": KEY_MAILBOXES,
        "new_mail_count": len(rows),
        "needs_attention_count": needs_attention_count,
        "source_evidence": evidence,
        "low_confidence_fields": ["new_mail_window_derived", "sent_mailbox_internal_name_mapped"],
    }
