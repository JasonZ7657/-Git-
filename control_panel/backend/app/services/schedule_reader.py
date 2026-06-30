from __future__ import annotations

from datetime import datetime
from typing import Any

from app.config import SETTINGS, SOURCE_PATHS
from app.security import extract_invoice_numbers, mask_sensitive_text
from app.services.source_info import source_evidence


SCHEDULE_DIR = SETTINGS.rel(SOURCE_PATHS["daily_schedules"])


def today_schedule_path():
    today = datetime.now(SETTINGS.timezone).strftime("%Y-%m-%d")
    preferred_names = [
        f"{today} schedule.md",
        f"{today} Schedule.md",
        f"{today} 日程表.md",
    ]
    for name in preferred_names:
        path = SCHEDULE_DIR / name
        if path.exists():
            return path
    matches = sorted(SCHEDULE_DIR.glob(f"{today}*.md"))
    return matches[0] if matches else None


def _schedule_low_confidence_fields(path) -> list[str]:
    if "日程表" in path.name:
        return ["legacy_daily_schedule_format"]
    return []


def read_today_schedule() -> dict[str, Any]:
    path = today_schedule_path()
    if not path:
        return {
            "date": datetime.now(SETTINGS.timezone).date().isoformat(),
            "content_masked": "",
            "invoice_numbers": [],
            "source_evidence": {"source_path": str(SCHEDULE_DIR), "source_updated_at": None},
            "low_confidence_fields": ["today_schedule_missing"],
        }
    text = path.read_text(encoding="utf-8-sig", errors="replace")
    return {
        "date": datetime.now(SETTINGS.timezone).date().isoformat(),
        "content_masked": mask_sensitive_text(text, 12000),
        "invoice_numbers": extract_invoice_numbers(text),
        "source_evidence": source_evidence(path),
        "low_confidence_fields": _schedule_low_confidence_fields(path),
    }
