from __future__ import annotations

import json
from typing import Any

from app.config import SOURCE_PATHS
from app.services.date_utils import excel_serial_to_iso
from app.services.source_info import latest_file, source_evidence


def latest_monitor_path():
    return latest_file(SOURCE_PATHS["monitor_inspect_glob"])


def read_monitor_rows() -> dict[str, Any]:
    path = latest_monitor_path()
    if not path:
        return {"items": [], "source_evidence": {}, "low_confidence_fields": ["monitor_inspect_missing"]}

    values = None
    for line in path.read_text(encoding="utf-8-sig", errors="replace").splitlines():
        try:
            obj = json.loads(line)
        except json.JSONDecodeError:
            continue
        if obj.get("kind") == "table" and obj.get("sheet") == "Monitor":
            values = obj.get("values")
            break
    if not values or len(values) < 2:
        return {"items": [], "source_evidence": source_evidence(path), "low_confidence_fields": ["monitor_table_missing"]}

    rows: list[dict[str, Any]] = []
    for raw in values[1:]:
        if len(raw) < 2 or not raw[1]:
            continue
        row = {
            "invoice_no": str(raw[1]).upper(),
            "customer": raw[2] if len(raw) > 2 else None,
            "bc_status": raw[3] if len(raw) > 3 else None,
            "booking_no": raw[4] if len(raw) > 4 else None,
            "mbl": raw[5] if len(raw) > 5 else None,
            "volume": raw[6] if len(raw) > 6 else None,
            "etd": excel_serial_to_iso(raw[7] if len(raw) > 7 else None),
            "vessel_voyage": raw[8] if len(raw) > 8 else None,
            "si_cutoff": excel_serial_to_iso(raw[10] if len(raw) > 10 else None),
            "vgm_cutoff": excel_serial_to_iso(raw[11] if len(raw) > 11 else None),
            "shipment_folder": raw[17] if len(raw) > 17 else None,
            "current_step": raw[30] if len(raw) > 30 else None,
            "next_action": raw[31] if len(raw) > 31 else None,
            "today_reminder": raw[32] if len(raw) > 32 else None,
            "action_statuses": {
                "si_to_forwarder": raw[33] if len(raw) > 33 else None,
                "vgm_to_forwarder": raw[34] if len(raw) > 34 else None,
                "cipl_truck_customs": raw[35] if len(raw) > 35 else None,
                "cipl_bc_warehouse": raw[36] if len(raw) > 36 else None,
                "cipl_sm_tagging": raw[37] if len(raw) > 37 else None,
                "cipl_details_kingdee": raw[38] if len(raw) > 38 else None,
                "container_seal_group": raw[39] if len(raw) > 39 else None,
                "salesperson_package": raw[40] if len(raw) > 40 else None,
                "draft_bl_confirmed": raw[41] if len(raw) > 41 else None,
                "bl_original_surrendered_received": raw[42] if len(raw) > 42 else None,
            },
            "source_evidence": source_evidence(path),
            "low_confidence_fields": [],
        }
        if row["shipment_folder"] and str(row["shipment_folder"]).startswith("Archive\\"):
            row["low_confidence_fields"].append("archived_or_canceled_shipment")
        rows.append(row)

    return {"items": rows, "source_evidence": source_evidence(path), "low_confidence_fields": []}


def monitor_summary() -> dict[str, Any]:
    data = read_monitor_rows()
    rows = data["items"]
    blocked = [
        row for row in rows
        if "blocked" in str(row.get("next_action", "")).lower()
        or "缺" in str(row.get("next_action", ""))
        or "待" in str(row.get("next_action", ""))
    ]
    low_confidence = [row for row in rows if row.get("low_confidence_fields")]
    return {
        "shipment_count": len(rows),
        "blocked_or_waiting_count": len(blocked),
        "low_confidence_count": len(low_confidence),
        "items": rows,
        "source_evidence": data["source_evidence"],
        "low_confidence_fields": data["low_confidence_fields"],
    }
