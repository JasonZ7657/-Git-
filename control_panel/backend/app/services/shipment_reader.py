from __future__ import annotations

from pathlib import Path
from typing import Any

from app.config import SETTINGS, SOURCE_PATHS
from app.services.booking_reader import booking_evidence, load_bookings
from app.services.monitor_reader import read_monitor_rows
from app.services.source_info import iso_mtime, rel_path, source_evidence


SHIPMENTS_DIR = SETTINGS.rel(SOURCE_PATHS["shipments"])


def _guess_role(path: Path) -> str:
    name = path.name.lower()
    if "cipl" in name or "inv" in name or "pkl" in name:
        return "cipl_or_invoice_pack"
    if "si" in name:
        return "si"
    if "vgm" in name:
        return "vgm"
    if "isf" in name:
        return "isf"
    if "booking" in name or "bkg" in name:
        return "booking_confirmation"
    if "bl" in name or "提单" in name:
        return "bill_of_lading"
    return "unknown"


def _shipment_dirs() -> dict[str, Path]:
    result: dict[str, Path] = {}
    if not SHIPMENTS_DIR.exists():
        return result
    for path in SHIPMENTS_DIR.rglob("*"):
        if path.is_dir() and path.name.upper().startswith("DEMO"):
            invoice = path.name.split()[0].upper()
            result.setdefault(invoice, path)
    return result


def list_shipments(
    customer: str | None = None,
    invoice_no: str | None = None,
    q: str | None = None,
    has_low_confidence: bool | None = None,
    limit: int | None = None,
    offset: int = 0,
) -> dict[str, Any]:
    bookings = load_bookings()
    monitor_rows = {row["invoice_no"]: row for row in read_monitor_rows()["items"]}
    dirs = _shipment_dirs()
    invoices = sorted(set(bookings) | set(monitor_rows) | set(dirs))
    items: list[dict[str, Any]] = []
    for invoice in invoices:
        booking = bookings.get(invoice, {})
        monitor = monitor_rows.get(invoice, {})
        folder = dirs.get(invoice)
        low_confidence: list[str] = []
        if invoice in bookings and invoice not in monitor_rows:
            low_confidence.append("missing_from_monitor")
        if invoice in monitor_rows and invoice not in dirs:
            low_confidence.append("shipment_folder_not_found_under_shipments")
        evidence = [
            booking_evidence(),
            monitor.get("source_evidence"),
            source_evidence(folder) if folder else source_evidence(SHIPMENTS_DIR),
        ]
        items.append({
            "invoice_no": invoice,
            "customer": monitor.get("customer") or booking.get("customer_value") or booking.get("customer"),
            "booking_no": monitor.get("booking_no") or booking.get("booking_no"),
            "mbl": monitor.get("mbl") or booking.get("mbl"),
            "volume": monitor.get("volume") or booking.get("container") or booking.get("volume"),
            "vessel_voyage": monitor.get("vessel_voyage") or booking.get("vessel"),
            "etd": monitor.get("etd") or booking.get("etd"),
            "si_cutoff": monitor.get("si_cutoff"),
            "vgm_cutoff": monitor.get("vgm_cutoff"),
            "current_step": monitor.get("current_step"),
            "next_action": monitor.get("next_action"),
            "urgent_flags": [monitor.get("today_reminder")] if monitor.get("today_reminder") else [],
            "document_statuses": {
                "bc_status": monitor.get("bc_status") or booking.get("bc_status"),
            },
            "action_statuses": monitor.get("action_statuses", {}),
            "shipment_folder": rel_path(folder) if folder else monitor.get("shipment_folder"),
            "source_evidence": [entry for entry in evidence if entry],
            "low_confidence_fields": low_confidence + monitor.get("low_confidence_fields", []),
        })
    if customer:
        needle = customer.lower()
        items = [item for item in items if needle in str(item.get("customer", "")).lower()]
    if invoice_no:
        needle = invoice_no.upper()
        items = [item for item in items if needle in item["invoice_no"]]
    if q:
        needle = q.lower()
        items = [
            item for item in items
            if needle in " ".join(str(item.get(k, "")) for k in ["invoice_no", "customer", "booking_no", "mbl", "vessel_voyage", "next_action"]).lower()
        ]
    if has_low_confidence is not None:
        items = [item for item in items if bool(item.get("low_confidence_fields")) is has_low_confidence]
    total = len(items)
    limit = min(limit or 50, 200)
    return {
        "items": items[offset : offset + limit],
        "total": total,
        "limit": limit,
        "offset": offset,
        "source_evidence": source_evidence(SHIPMENTS_DIR),
        "low_confidence_fields": [],
    }


def get_shipment(invoice_no: str) -> dict[str, Any] | None:
    invoice = invoice_no.upper()
    shipments = {item["invoice_no"]: item for item in list_shipments(limit=200)["items"]}
    item = shipments.get(invoice)
    if not item:
        return None
    folder_text = item.get("shipment_folder")
    folder = SETTINGS.project_root / folder_text if folder_text and not str(folder_text).startswith("Archive\\") else None
    files: list[dict[str, Any]] = []
    if folder and folder.exists():
        for path in sorted([p for p in folder.rglob("*") if p.is_file()], key=lambda p: p.stat().st_mtime, reverse=True)[:200]:
            rel = rel_path(path)
            parts = set(path.parts)
            files.append({
                "invoice_no": invoice,
                "area": path.parent.name,
                "relative_path": rel,
                "file_name": path.name,
                "extension": path.suffix.lower(),
                "size_bytes": path.stat().st_size,
                "last_modified": iso_mtime(path),
                "role_guess": _guess_role(path),
                "is_archive": "Archive" in parts,
                "is_formal_output": "Output" in parts and "待检查" not in parts,
                "is_pending_check": "待检查" in parts,
                "low_confidence_fields": ["role_guess_from_filename_only"],
            })
    item = dict(item)
    item["files"] = files
    return item
