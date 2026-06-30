from __future__ import annotations

from dataclasses import dataclass
from datetime import timezone, timedelta
from pathlib import Path


@dataclass(frozen=True)
class Settings:
    project_root: Path
    api_prefix: str = "/api"
    timezone_name: str = "Asia/Bangkok"
    default_limit: int = 50
    max_limit: int = 200

    @property
    def timezone(self) -> timezone:
        return timezone(timedelta(hours=7), name=self.timezone_name)

    def rel(self, path: str) -> Path:
        return self.project_root / path

    @property
    def control_panel_data_dir(self) -> Path:
        return self.project_root / "control_panel" / "data"

    @property
    def manual_action_queue_path(self) -> Path:
        return self.control_panel_data_dir / "manual_action_queue.sqlite3"


SETTINGS = Settings(project_root=Path(__file__).resolve().parents[3])


SOURCE_PATHS = {
    "mail_index": "outputs/mail/index/mail_index.sqlite3",
    "new_mail_report": "outputs/mail/index/latest_new_mail_report.md",
    "booking_data": "outputs/booking_data.json",
    "pending_updates": "outputs/pending_updates.md",
    "daily_schedules": "outputs/daily_schedules",
    "northstar_calendar_events": "outputs/northstar_calendar_events.json",
    "monitor_inspect_glob": "outputs/Document Status *V*.xlsx.inspect.ndjson",
    "shipments": "Shipments",
}
