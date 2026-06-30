from __future__ import annotations

import re
from typing import Any

from app.config import SETTINGS, SOURCE_PATHS
from app.services.source_info import source_evidence


PENDING_PATH = SETTINGS.rel(SOURCE_PATHS["pending_updates"])
ITEM_RE = re.compile(r"^-\s+(\d{4}-\d{2}-\d{2})(?:\s*[:|]\s*)(DEMO\d{5})(?:\s*\|\s*)?(.*)$", re.IGNORECASE)
FIELD_RE = re.compile(r"^\s{2,}([a-zA-Z_]+):\s*(.*)$")


def read_pending_items() -> dict[str, Any]:
    if not PENDING_PATH.exists():
        return {"items": [], "source_evidence": source_evidence(PENDING_PATH), "low_confidence_fields": ["pending_updates_missing"]}

    items: list[dict[str, Any]] = []
    current: dict[str, Any] | None = None
    for line in PENDING_PATH.read_text(encoding="utf-8-sig", errors="replace").splitlines():
        item_match = ITEM_RE.match(line)
        if item_match:
            if current:
                items.append(current)
            date, invoice, title = item_match.groups()
            current = {
                "task_id": f"pending:{invoice.upper()}:{len(items) + 1}",
                "task_type": "pending_update",
                "source": "pending_updates",
                "source_mail_uid": None,
                "invoice_no": invoice.upper(),
                "shipment_folder": None,
                "current_status": "unknown",
                "document_status": "unknown",
                "action_status": "unknown",
                "owner_agent": "unknown",
                "priority": "normal",
                "deadline": None,
                "next_action": title.strip(),
                "low_confidence_fields": [],
                "evidence_source": "",
                "derived_from": [source_evidence(PENDING_PATH, {"line_date": date})],
                "_raw_fields": {},
            }
            continue
        if not current:
            continue
        field_match = FIELD_RE.match(line)
        if not field_match:
            continue
        key, value = field_match.groups()
        key = key.strip()
        value = value.strip()
        current["_raw_fields"][key] = value
        if key == "owner":
            current["owner_agent"] = value
        elif key in {"current_status", "document_status", "action_status", "next_action", "evidence_source"}:
            current[key] = value
        elif key == "low_confidence_fields":
            current["low_confidence_fields"] = [] if value.lower() == "none" else [value]
    if current:
        items.append(current)

    for item in items:
        item.pop("_raw_fields", None)
        status_text = f"{item.get('current_status')} {item.get('next_action')}".lower()
        if any(word in status_text for word in ["urgent", "pending", "blocked", "not yet", "缺", "待"]):
            item["priority"] = "high"

    return {
        "items": items,
        "source_evidence": source_evidence(PENDING_PATH),
        "low_confidence_fields": [],
    }
