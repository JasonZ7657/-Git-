from __future__ import annotations

import json
import re
import sys
from pathlib import Path

import openpyxl


ROOT = Path.cwd()
SHIPMENTS = ROOT / "Shipments" / "LCC"
OUTPUTS = ROOT / "outputs"


def invoice_from_name(name: str) -> str | None:
    match = re.search(r"TDHLCC\d{5}", name, re.IGNORECASE)
    return match.group(0).upper() if match else None


def latest_monitor() -> Path:
    files = sorted(
        OUTPUTS.glob("Document Status *V*.xlsx"),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    if not files:
        raise FileNotFoundError("No Document Status monitor workbook found under outputs/")
    return files[0]


def today_schedule() -> Path:
    # Use local workspace date from the current system clock; caller controls when this runs.
    from datetime import datetime

    return OUTPUTS / "daily_schedules" / f"{datetime.now().strftime('%Y-%m-%d')} 日程表.md"


def active_folder_invoices() -> list[str]:
    invoices: set[str] = set()
    for customer in ("Amcor", "Prosvic"):
        base = SHIPMENTS / customer
        if not base.exists():
            continue
        for child in base.iterdir():
            if child.is_dir():
                inv = invoice_from_name(child.name)
                if inv:
                    invoices.add(inv)
    return sorted(invoices)


def monitor_invoices(path: Path) -> set[str]:
    wb = openpyxl.load_workbook(path, data_only=True)
    ws = wb["Monitor"]
    invoices: set[str] = set()
    for row in range(2, ws.max_row + 1):
        inv = ws.cell(row, 2).value
        if inv:
            invoices.add(str(inv).strip().upper())
    return invoices


def schedule_text(path: Path) -> str:
    if not path.exists():
        return ""
    return path.read_text(encoding="utf-8", errors="replace")


def main() -> int:
    folders = active_folder_invoices()
    monitor_path = latest_monitor()
    monitor = monitor_invoices(monitor_path)
    schedule_path = today_schedule()
    schedule = schedule_text(schedule_path)

    missing_from_monitor = [inv for inv in folders if inv not in monitor]
    missing_from_schedule = [inv for inv in folders if inv not in schedule]

    report = {
        "monitor": str(monitor_path),
        "schedule": str(schedule_path),
        "active_folder_count": len(folders),
        "active_folder_invoices": folders,
        "missing_from_monitor": missing_from_monitor,
        "missing_from_schedule": missing_from_schedule,
        "pass": not missing_from_monitor and not missing_from_schedule,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["pass"] else 1


if __name__ == "__main__":
    sys.exit(main())
