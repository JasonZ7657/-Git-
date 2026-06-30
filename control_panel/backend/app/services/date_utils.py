from __future__ import annotations

from datetime import datetime, timedelta

from app.config import SETTINGS


EXCEL_EPOCH = datetime(1899, 12, 30, tzinfo=SETTINGS.timezone)


def excel_serial_to_iso(value: object) -> str | None:
    if value in (None, ""):
        return None
    if isinstance(value, (int, float)):
        return (EXCEL_EPOCH + timedelta(days=float(value))).isoformat()
    if isinstance(value, str):
        return value
    return None
