from __future__ import annotations

import json
import re
from datetime import datetime
from pathlib import Path

import pdfplumber
from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parents[1]
SOURCE_XLSX = ROOT / "document status.xlsx"
SHIPMENTS_DIR = ROOT / "Shipments"
ROOT_ARCHIVE_DIR = ROOT / "Archive"
OUTPUT_JSON = ROOT / "outputs" / "booking_data.json"


MONTHS = {
    "jan": 1,
    "january": 1,
    "feb": 2,
    "february": 2,
    "mar": 3,
    "march": 3,
    "apr": 4,
    "april": 4,
    "may": 5,
    "jun": 6,
    "june": 6,
    "jul": 7,
    "july": 7,
    "aug": 8,
    "august": 8,
    "sep": 9,
    "sept": 9,
    "september": 9,
    "oct": 10,
    "october": 10,
    "nov": 11,
    "november": 11,
    "dec": 12,
    "december": 12,
}


MANUAL_IMAGE_FALLBACKS = {
    "TDHLCC26335": {
        "booking_no": "EBKG17241230",
        "mbl": "",
        "volume": "5X20'ST",
        "etd": "2026-07-02",
        "vessel_voyage": "MSC ILARIA V.FV626N",
        "first_return": "2026-06-26",
        "vgm_cutoff": "2026-06-26 17:00",
        "si_cutoff": "2026-06-25 12:00",
        "cy_empty_deadline": "2026-06-26 12:00",
        "parse_note": "图片型PDF，已按预览人工补录关键字段",
    }
}


def clean_text(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def excel_value(value):
    if isinstance(value, datetime):
        return value.isoformat(sep=" ")
    return value


def parse_english_date(raw: str):
    m = re.search(r"(\d{1,2})[- ]([A-Za-z]+)[- ](\d{2,4})", raw)
    if not m:
        return None
    day = int(m.group(1))
    month = MONTHS.get(m.group(2).lower())
    year = int(m.group(3))
    if year < 100:
        year += 2000
    if not month:
        return None
    return datetime(year, month, day)


def parse_slash_date(raw: str, default_year: int | None = None):
    m = re.search(r"(\d{1,2})/(\d{1,2})(?:/(\d{2,4}))?", raw)
    if not m:
        return None
    day = int(m.group(1))
    month = int(m.group(2))
    year = int(m.group(3)) if m.group(3) else default_year
    if year is None:
        return None
    if year < 100:
        year += 2000
    return datetime(year, month, day)


def parse_any_date(raw: str, default_year: int | None = None):
    return parse_english_date(raw) or parse_slash_date(raw, default_year)


def with_time(dt: datetime | None, raw: str):
    if dt is None:
        return None
    matches = re.findall(r"(?<!\d)(\d{1,2})[:.-](\d{2})(?!\d)", raw)
    m = matches[-1] if matches else None
    if not m:
        return dt
    return dt.replace(hour=int(m[0]), minute=int(m[1]))


def fmt_date(dt: datetime | None):
    return dt.strftime("%Y-%m-%d") if dt else ""


def fmt_datetime(dt: datetime | None):
    return dt.strftime("%Y-%m-%d %H:%M") if dt else ""


def customer_from_invoice(invoice: str):
    number = int(re.search(r"(\d+)$", invoice).group(1))
    if 26001 <= number <= 26299:
        return "AMCOR"
    if 26300 <= number <= 26499:
        return "PROSVIC"
    return ""


def first_match(text: str, pattern: str, flags=re.I):
    m = re.search(pattern, text, flags)
    return m.group(1).strip() if m else ""


def find_booking_pdf(shipment_id: str):
    shipment_dirs = [
        p
        for p in SHIPMENTS_DIR.rglob(f"{shipment_id}*")
        if p.is_dir() and p.name.startswith(shipment_id)
    ]
    search_roots = []
    for shipment_dir in shipment_dirs:
        input_dir = shipment_dir / "Input"
        search_roots.append(input_dir if input_dir.exists() else shipment_dir)
    if not search_roots:
        archived_dirs = [
            p
            for p in ROOT_ARCHIVE_DIR.rglob(f"{shipment_id}*")
            if p.is_dir() and p.name.startswith(shipment_id)
        ] if ROOT_ARCHIVE_DIR.exists() else []
        for archived_dir in archived_dirs:
            input_dir = archived_dir / "Input"
            search_roots.append(input_dir if input_dir.exists() else archived_dir)
    if not search_roots:
        search_roots = [SHIPMENTS_DIR]

    files = []
    for search_root in search_roots:
        files.extend(
            p
            for p in search_root.rglob(f"*{shipment_id}*.pdf")
            if not (p.parent.name == "Archive" and p.parent.parent.name.startswith(shipment_id))
        )
    candidates = [
        p
        for p in files
        if re.search(r"(booking|bkg|confirmation|cfm)", p.name, re.I)
        and not re.search(r"(draft\s*bl|hbl|obl)", p.name, re.I)
    ]
    if not candidates:
        candidates = [
            p
            for p in files
            if not re.search(r"(draft\s*bl|hbl|obl|qiqh|isf|container|seal)", p.name, re.I)
        ]
    candidates.sort(
        key=lambda p: (
            "Input" not in p.parts,
            -int((re.search(r"REV\s*(\d*)", p.name, re.I) or ["", "0"])[1] or "1"),
            p.name,
        )
    )
    return candidates[0] if candidates else None


def extract_pdf_text(path: Path):
    text = ""
    with pdfplumber.open(path) as pdf:
        for page in pdf.pages[:2]:
            text += "\n" + (page.extract_text(x_tolerance=1, y_tolerance=3) or "")
    return clean_text(text)


def parse_sun_ocean(text: str):
    booking_no = first_match(text, r"BOOKING NO\.\s*([A-Z0-9]+)")
    volume = first_match(text, r"QUANTITIES\s+(.+?)\s*/")
    vessel_voyage = first_match(text, r"VESSEL\s+(.+?)\s+PORT")
    etd = parse_slash_date(first_match(text, r"\bETD\s+(\d{1,2}/\d{1,2}/\d{4})"))
    year = etd.year if etd else 2026
    first_return = parse_slash_date(
        first_match(text, r"FIRST RETURN[: ]+(\d{1,2}/\d{1,2}/\d{4})"), year
    ) or parse_slash_date(first_match(text, r"RETURN DATE\s+(\d{1,2}/\d{1,2}/\d{4})"), year)
    vgm_raw = first_match(text, r"VGM CUT OFF\s+(\d{1,2}/\d{1,2}\s+\d{1,2}:\d{2})")
    vgm = with_time(parse_slash_date(vgm_raw, year), vgm_raw)
    si_raw = first_match(text, r"SI CUT OFF:?\s*(\d{1,2}/\d{1,2}\s+\d{1,2}:\d{2})")
    si_cutoff = with_time(parse_slash_date(si_raw, year), si_raw)
    return {
        "booking_no": booking_no,
        "mbl": "",
        "volume": volume,
        "etd": fmt_date(etd),
        "vessel_voyage": vessel_voyage,
        "first_return": fmt_date(first_return),
        "vgm_cutoff": fmt_datetime(vgm),
        "si_cutoff": fmt_datetime(si_cutoff),
        "cy_empty_deadline": "",
        "parse_note": "自动读取",
    }


def parse_rhenus(text: str):
    booking_no = first_match(text, r"Booking nbr\s+([A-Z0-9]+)")
    mbl = first_match(text, r"MBL\s*:?\s*([A-Z0-9]+)")
    volume = first_match(text, r"Volume\s*:\s*([^ ]+\s*[A-Z0-9' ]*)\s+CY DATE")
    if not volume:
        qty = first_match(text, r"Qty Container type Commodity Weight \[kg\]\s+(\d+)\s+([^0-9]+?)\s+GENERAL")
        volume = clean_text(qty)
    vessel = first_match(text, r"Vessel\s+(.+?)\s+Port of loading")
    if not vessel:
        vessel = first_match(text, r"Vessel\s+(.+?)\s+Departure date")
    voyage = first_match(text, r"Voyage no\.\s+([A-Z0-9]+)")
    etd = parse_english_date(first_match(text, r"Departure date\s+(\d{1,2}-[A-Za-z]+-\d{4})"))
    first_return = parse_english_date(first_match(text, r"1st RTN DATE\s+(\d{1,2}\s+[A-Za-z]+\s+\d{4})"))
    vgm_raw = first_match(text, r"VGM closing\s+(\d{1,2}-[A-Za-z]+-\d{4}\s+\d{1,2}-\d{2})")
    vgm = with_time(parse_english_date(vgm_raw), vgm_raw)
    return {
        "booking_no": booking_no,
        "mbl": mbl,
        "volume": volume,
        "etd": fmt_date(etd),
        "vessel_voyage": clean_text(f"{vessel} V.{voyage}" if voyage else vessel),
        "first_return": fmt_date(first_return),
        "vgm_cutoff": fmt_datetime(vgm),
        "si_cutoff": "",
        "cy_empty_deadline": "",
        "parse_note": "自动读取",
    }


def parse_bkg_cfm(text: str):
    booking_no = first_match(text, r"(?<!E-)BOOKING NO\.?\s*([A-Z0-9]+)")
    volume = first_match(text, r"VOLUME\s*:\s*(.+?)\s+COMMODITY")
    vessel_voyage = first_match(text, r"FEEDER VESSEL\s*:\s*(.+?)\s+ETD-LCB")
    etd = parse_english_date(first_match(text, r"ETD-LCB\s*:\s*(\d{1,2}-[A-Za-z]+-\d{4})"))
    year = etd.year if etd else 2026
    first_return = parse_english_date(
        first_match(text, r"1ST DATE CAN RETURN\s*:\s*(\d{1,2}-[A-Za-z]+-\d{2,4})")
    )
    vgm_raw = first_match(
        text,
        r"CUTOFF VGM/REVISE S/I:?\s*(\d{1,2}-[A-Za-z]+-\d{2,4}\s+BEFORE\s+\d{1,2}[.:]\d{2})",
    )
    vgm = with_time(parse_english_date(vgm_raw), vgm_raw)
    si_raw = first_match(
        text,
        r"CUTOFF S/I\s*:?\s*(\d{1,2}-[A-Za-z]+-\d{2,4}\s+BEFORE\s+\d{1,2}[.:]\d{2})",
    )
    si_cutoff = with_time(parse_english_date(si_raw), si_raw)
    deadline_raw = first_match(
        text,
        r"DEAD LINE FOR CY EMPTY CONTAINER\s*=\s*(\d{1,2}/\d{1,2}/\d{2,4}\s+before\s+\d{1,2}[.:]\d{2})",
    )
    deadline = with_time(parse_slash_date(deadline_raw, year), deadline_raw)
    return {
        "booking_no": booking_no,
        "mbl": "",
        "volume": volume,
        "etd": fmt_date(etd),
        "vessel_voyage": vessel_voyage,
        "first_return": fmt_date(first_return),
        "vgm_cutoff": fmt_datetime(vgm),
        "si_cutoff": fmt_datetime(si_cutoff),
        "cy_empty_deadline": fmt_datetime(deadline),
        "parse_note": "自动读取",
    }


def parse_booking(text: str):
    upper = text.upper()
    if "RHENUS LOGISTICS" in upper:
        parsed = parse_rhenus(text)
        parsed["forwarder"] = "RHENUS LOGISTICS"
        return parsed
    if "DEAD LINE FOR CY EMPTY CONTAINER" in upper or "ETD-LCB" in upper:
        parsed = parse_bkg_cfm(text)
        parsed["forwarder"] = "KLN" if "KLN" in upper else ""
        return parsed
    if "SUN-OCEAN" in upper or "BOOKING CONFIRMATION" in upper:
        parsed = parse_sun_ocean(text)
        parsed["forwarder"] = "SUN OCEAN" if "SUN-OCEAN" in upper or "SUN OCEAN" in upper else ""
        return parsed
    return {"parse_note": "未识别版式"}


def read_status_rows():
    wb_values = load_workbook(SOURCE_XLSX, data_only=True)
    wb_formulas = load_workbook(SOURCE_XLSX, data_only=False)
    ws_values = wb_values["Sheet1"]
    ws_formulas = wb_formulas["Sheet1"]
    rows = []
    for row in range(2, 80):
        invoice = ws_values.cell(row, 2).value
        if not invoice or not str(invoice).strip().startswith("TDHLCC"):
            continue
        rows.append(
            {
                "row": row,
                "invoice": str(invoice).strip(),
                "customer_formula": ws_formulas.cell(row, 3).value,
                "customer_value": ws_values.cell(row, 3).value,
                "bc_status": ws_values.cell(row, 4).value,
                "truck_group": ws_values.cell(row, 5).value,
                "plan": ws_values.cell(row, 6).value,
                "truck_mail": ws_values.cell(row, 7).value,
                "cipl_entry": ws_values.cell(row, 8).value,
                "kingdee": ws_values.cell(row, 9).value,
                "si": ws_values.cell(row, 10).value,
                "vgm_status": ws_values.cell(row, 11).value,
                "isf": ws_values.cell(row, 12).value,
                "send_sales": ws_values.cell(row, 13).value,
                "co": ws_values.cell(row, 14).value,
                "submit_docs": ws_values.cell(row, 15).value,
                "source_vgm_cutoff": excel_value(ws_values.cell(row, 16).value),
                "source_first_return": excel_value(ws_values.cell(row, 17).value),
                "cargo_ready": excel_value(ws_values.cell(row, 18).value),
                "loading": excel_value(ws_values.cell(row, 19).value),
                "remarks": ws_values.cell(row, 20).value,
            }
        )
    known_invoices = {row["invoice"] for row in rows}
    next_row = 1000
    shipment_roots = [SHIPMENTS_DIR]
    if ROOT_ARCHIVE_DIR.exists():
        shipment_roots.append(ROOT_ARCHIVE_DIR)
    for base_dir in shipment_roots:
        shipment_candidates = sorted(base_dir.rglob("TDHLCC*"))
        for shipment_dir in shipment_candidates:
            if not shipment_dir.is_dir():
                continue
            invoice = shipment_dir.name.split()[0].strip()
            if not re.fullmatch(r"TDHLCC\d+", invoice) or invoice in known_invoices:
                continue
            customer = customer_from_invoice(invoice)
            rows.append(
                {
                    "row": next_row,
                    "invoice": invoice,
                    "customer_formula": f'=IF(AND(VALUE(RIGHT(B{next_row},5))>=26001,VALUE(RIGHT(B{next_row},5))<=26299),"AMCOR",IF(AND(VALUE(RIGHT(B{next_row},5))>=26300,VALUE(RIGHT(B{next_row},5))<=26499),"PROSVIC",""))',
                    "customer_value": customer,
                    "bc_status": "\u5df2\u653e",
                    "truck_group": "\u672a\u901a\u77e5",
                    "plan": "\u672a\u901a\u77e5",
                    "truck_mail": "\u672a\u901a\u77e5",
                    "cipl_entry": "\u5f85\u505a",
                    "kingdee": "\u5f85\u505a",
                    "si": "\u5f85\u505a",
                    "vgm_status": "\u672a\u653e",
                    "isf": "\u5f85\u505a",
                    "send_sales": "\u5f85\u505a",
                    "co": "\u5f85\u505a",
                    "submit_docs": "\u5f85\u505a",
                    "source_vgm_cutoff": None,
                    "source_first_return": None,
                    "cargo_ready": None,
                    "loading": None,
                    "remarks": "\u65b0\u589eBC\uff0c\u5f85\u786e\u8ba4\u8d27\u597d\u65e5\u671f",
                }
            )
            known_invoices.add(invoice)
            next_row += 1
    return rows


def main():
    rows = read_status_rows()
    enriched = []
    for row in rows:
        invoice = row["invoice"]
        pdf_path = find_booking_pdf(invoice)
        parsed = {}
        if pdf_path:
            try:
                text = extract_pdf_text(pdf_path)
                if text:
                    parsed = parse_booking(text)
                elif invoice in MANUAL_IMAGE_FALLBACKS:
                    parsed = MANUAL_IMAGE_FALLBACKS[invoice].copy()
                else:
                    parsed = {"parse_note": "PDF为图片或无可读取文字"}
            except Exception as exc:
                parsed = {"parse_note": f"读取失败: {exc}"}
        else:
            parsed = {"parse_note": "未找到BC PDF"}
        if invoice in {"TDHLCC26331", "TDHLCC26332"} and not parsed.get("booking_no"):
            parsed["parse_note"] = "备注延一水，货代尚未给预配"
        if parsed.get("vgm_cutoff") and parsed.get("etd"):
            try:
                vgm_dt = datetime.fromisoformat(parsed["vgm_cutoff"])
                etd_dt = datetime.fromisoformat(parsed["etd"])
                if vgm_dt.date() > etd_dt.date() and row.get("source_vgm_cutoff"):
                    parsed["vgm_cutoff"] = str(row["source_vgm_cutoff"])[:16]
                    parsed["parse_note"] = f"{parsed.get('parse_note', '')}; BC VGM日期晚于ETD，采用原表截VGM"
            except ValueError:
                pass
        row.update(parsed)
        if row.get("booking_no") and pdf_path:
            row["bc_status"] = "已放"
        row["bc_file"] = str(pdf_path.relative_to(ROOT)) if pdf_path else ""
        enriched.append(row)

    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_JSON.write_text(json.dumps(enriched, ensure_ascii=False, indent=2), encoding="utf-8")
    print(OUTPUT_JSON)


if __name__ == "__main__":
    main()
