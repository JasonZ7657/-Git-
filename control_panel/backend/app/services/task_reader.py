from __future__ import annotations

from typing import Any

from app.services.pending_reader import read_pending_items
from app.services.schedule_reader import read_today_schedule


def list_tasks(
    status: str | None = None,
    invoice_no: str | None = None,
    owner_agent: str | None = None,
    priority: str | None = None,
    limit: int | None = None,
    offset: int = 0,
) -> dict[str, Any]:
    pending = read_pending_items()
    items = pending["items"]
    schedule = read_today_schedule()
    if schedule["invoice_numbers"]:
        items.append({
            "task_id": "schedule:today",
            "task_type": "daily_schedule",
            "source": "daily_schedules",
            "source_mail_uid": None,
            "invoice_no": ",".join(schedule["invoice_numbers"]),
            "shipment_folder": None,
            "current_status": "NEED_REVIEW",
            "document_status": "not_applicable",
            "action_status": "not_applicable",
            "owner_agent": "Automation Monitoring",
            "priority": "high",
            "deadline": schedule["date"],
            "next_action": "Review today's schedule reminders",
            "low_confidence_fields": schedule["low_confidence_fields"],
            "evidence_source": "today daily schedule",
            "derived_from": [schedule["source_evidence"]],
        })
    if status:
        needle = status.upper()
        items = [
            item for item in items
            if needle in str(item.get("current_status", "")).upper()
            or needle in str(item.get("priority", "")).upper()
        ]
    if invoice_no:
        needle = invoice_no.upper()
        items = [item for item in items if needle in str(item.get("invoice_no", "")).upper()]
    if owner_agent:
        needle = owner_agent.lower()
        items = [item for item in items if needle in str(item.get("owner_agent", "")).lower()]
    if priority:
        needle = priority.lower()
        items = [item for item in items if needle == str(item.get("priority", "")).lower()]
    total = len(items)
    limit = min(limit or 50, 200)
    items = items[offset : offset + limit]
    return {
        "items": items,
        "total": total,
        "limit": limit,
        "offset": offset,
        "source_evidence": pending["source_evidence"],
        "low_confidence_fields": pending["low_confidence_fields"],
    }
