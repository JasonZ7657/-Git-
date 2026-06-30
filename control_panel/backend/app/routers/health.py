from __future__ import annotations

from fastapi import APIRouter

from app.config import SETTINGS, SOURCE_PATHS
from app.models.schemas import HealthResponse
from app.services.monitor_reader import latest_monitor_path
from app.services.schedule_reader import today_schedule_path
from app.services.source_info import file_status

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health():
    source_status = {}
    for key, rel in SOURCE_PATHS.items():
        if key == "monitor_inspect_glob":
            path = latest_monitor_path()
            source_status["monitor_inspect"] = file_status(path) if path else {"exists": False, "source_path": rel}
        else:
            source_status[key] = file_status(SETTINGS.rel(rel))
    today_path = today_schedule_path()
    source_status["today_schedule"] = file_status(today_path) if today_path else {"exists": False, "source_path": SOURCE_PATHS["daily_schedules"]}
    return {
        "status": "ok",
        "stage": "stage_3_2_manual_action_queue",
        "workspace_root": str(SETTINGS.project_root),
        "timezone": SETTINGS.timezone_name,
        "write_capabilities_enabled": False,
        "source_status": source_status,
        "low_confidence_fields": [],
    }
