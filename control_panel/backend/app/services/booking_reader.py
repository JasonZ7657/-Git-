from __future__ import annotations

import json
from typing import Any

from app.config import SETTINGS, SOURCE_PATHS
from app.services.source_info import source_evidence


BOOKING_PATH = SETTINGS.rel(SOURCE_PATHS["booking_data"])


def load_bookings() -> dict[str, dict[str, Any]]:
    if not BOOKING_PATH.exists():
        return {}
    data = json.loads(BOOKING_PATH.read_text(encoding="utf-8-sig"))
    rows = data if isinstance(data, list) else list(data.values())
    result: dict[str, dict[str, Any]] = {}
    for row in rows:
        if not isinstance(row, dict):
            continue
        invoice = row.get("invoice") or row.get("invoice_no")
        if invoice:
            result[str(invoice).upper()] = row
    return result


def booking_evidence() -> dict[str, Any]:
    return source_evidence(BOOKING_PATH)
