from __future__ import annotations

import json
from collections import Counter
from typing import Any

from app.config import SETTINGS, SOURCE_PATHS
from app.services.source_info import source_evidence


CALENDAR_EVENTS_PATH = SETTINGS.rel(SOURCE_PATHS["northstar_calendar_events"])
ALLOWED_EVENT_TYPES = {"vgm_cutoff", "loading"}
HIDDEN_EVENT_TYPES = {"si_cutoff"}
EXCLUDED_INVOICES = {"DEMO26052", "DEMO26331", "DEMO26332", "DEMO26342"}


def _clean_event(raw: dict[str, Any]) -> dict[str, Any] | None:
    event_type = str(raw.get("event_type") or "").strip()
    invoice = str(raw.get("invoice") or "").strip()
    if event_type not in ALLOWED_EVENT_TYPES:
        return None
    if event_type in HIDDEN_EVENT_TYPES:
        return None
    if invoice in EXCLUDED_INVOICES:
        return None
    return {
        "invoice": invoice,
        "event_type": event_type,
        "datetime": str(raw.get("datetime") or "").strip(),
        "source": str(raw.get("source") or "").strip(),
        "confidence": str(raw.get("confidence") or "").strip(),
        "booking_no": str(raw.get("booking_no") or "").strip(),
        "customer": str(raw.get("customer") or "").strip(),
        "vessel_voyage": str(raw.get("vessel_voyage") or "").strip(),
        "low_confidence_fields": list(raw.get("low_confidence_fields") or []),
    }


def read_calendar_events() -> dict[str, Any]:
    evidence = source_evidence(CALENDAR_EVENTS_PATH)
    if not CALENDAR_EVENTS_PATH.exists():
        return {
            "generated_at": None,
            "timezone": SETTINGS.timezone_name,
            "calendar_event_types_allowed": sorted(ALLOWED_EVENT_TYPES),
            "calendar_event_types_hidden": sorted(HIDDEN_EVENT_TYPES),
            "items": [],
            "total": 0,
            "type_counts": {},
            "source_evidence": evidence,
            "low_confidence_fields": ["calendar_events_source_missing"],
        }

    try:
        payload = json.loads(CALENDAR_EVENTS_PATH.read_text(encoding="utf-8"))
    except Exception:
        return {
            "generated_at": None,
            "timezone": SETTINGS.timezone_name,
            "calendar_event_types_allowed": sorted(ALLOWED_EVENT_TYPES),
            "calendar_event_types_hidden": sorted(HIDDEN_EVENT_TYPES),
            "items": [],
            "total": 0,
            "type_counts": {},
            "source_evidence": evidence,
            "low_confidence_fields": ["calendar_events_parse_failed"],
        }

    allowed = [item for item in payload.get("calendar_event_types_allowed", []) if item in ALLOWED_EVENT_TYPES]
    hidden = [item for item in payload.get("calendar_event_types_hidden", []) if item in HIDDEN_EVENT_TYPES]
    events = [_clean_event(item) for item in payload.get("events", []) if isinstance(item, dict)]
    items = sorted(
        [item for item in events if item and item["datetime"]],
        key=lambda item: (item["datetime"], item["invoice"], item["event_type"]),
    )
    type_counts = dict(Counter(item["event_type"] for item in items))
    return {
        "generated_at": payload.get("generated_at"),
        "timezone": payload.get("timezone") or SETTINGS.timezone_name,
        "calendar_event_types_allowed": allowed or sorted(ALLOWED_EVENT_TYPES),
        "calendar_event_types_hidden": hidden or sorted(HIDDEN_EVENT_TYPES),
        "items": items,
        "total": len(items),
        "type_counts": type_counts,
        "source_evidence": evidence,
        "low_confidence_fields": [],
    }
