from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.request
import sqlite3
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[3]
BACKEND_ROOT = PROJECT_ROOT / "control_panel" / "backend"
APP_ROOT = BACKEND_ROOT / "app"

BUSINESS_PATHS = [
    PROJECT_ROOT / "outputs" / "pending_updates.md",
    PROJECT_ROOT / "outputs" / "mail" / "index" / "mail_index.sqlite3",
    PROJECT_ROOT / "Shipments",
]
BUSINESS_GLOBS = [
    "outputs/Document Status *V*.xlsx",
    "outputs/Document Status *V*.xlsx.inspect.ndjson",
]

APPROVED_MUTATIONS = {
    ("/api/manual-actions", "POST"),
    ("/api/manual-actions/{request_id}/review", "PATCH"),
}
FORBIDDEN_METHODS = {"POST", "PUT", "DELETE", "PATCH"}
QUEUE_PATH = PROJECT_ROOT / "control_panel" / "data" / "manual_action_queue.sqlite3"
EMAIL_RE = re.compile(r"[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}", re.IGNORECASE)
ABSOLUTE_PATH_RE = re.compile(r"(?i)(?:[A-Z]:\\|C:/Users/|\\\\[^\\/\s]+\\[^\\/\s]+)")
SECRET_WORD_RE = re.compile(r"(?i)(password|passwd|authorization|auth[-_ ]?code|token|secret|api[-_ ]?key|bearer)")
WRITE_PATTERNS = [
    r"\.write_text\(",
    r"\.write_bytes\(",
    r"\bopen\([^)]*['\"]w",
    r"\bopen\([^)]*['\"]a",
    r"shutil\.(move|copy|copy2|rmtree)",
    r"os\.remove\(",
    r"unlink\(",
    r"rename\(",
]


def _snapshot(paths: list[Path]) -> dict[str, tuple[int | None, int | None]]:
    snap: dict[str, tuple[int | None, int | None]] = {}
    for path in paths:
        if path.exists():
            stat = path.stat()
            snap[str(path)] = (stat.st_mtime_ns, stat.st_size if path.is_file() else None)
        else:
            snap[str(path)] = (None, None)
    return snap


def _protected_paths() -> list[Path]:
    paths = list(BUSINESS_PATHS)
    for pattern in BUSINESS_GLOBS:
        paths.extend(PROJECT_ROOT.glob(pattern))
    return sorted(set(paths))


def _scan_code() -> list[str]:
    findings: list[str] = []
    for path in APP_ROOT.rglob("*.py"):
        text = path.read_text(encoding="utf-8", errors="replace")
        if ".env" in text or "dotenv" in text.lower():
            findings.append(f"{path.relative_to(PROJECT_ROOT)} references .env/dotenv")
        for pattern in WRITE_PATTERNS:
            if re.search(pattern, text):
                findings.append(f"{path.relative_to(PROJECT_ROOT)} matches forbidden pattern {pattern}")
    return findings


def _load_openapi(base_url: str | None) -> dict[str, Any]:
    if base_url:
        with urllib.request.urlopen(f"{base_url.rstrip('/')}/openapi.json", timeout=10) as response:
            return json.loads(response.read().decode("utf-8"))

    sys.path.insert(0, str(BACKEND_ROOT))
    from app.main import app

    return app.openapi()


def _check_methods(openapi: dict[str, Any]) -> list[str]:
    findings: list[str] = []
    for path, details in openapi.get("paths", {}).items():
        for method in details:
            upper = method.upper()
            if upper in FORBIDDEN_METHODS and (path, upper) not in APPROVED_MUTATIONS:
                findings.append(f"{path} exposes {upper}")
    return findings


def _call_read_endpoints(base_url: str) -> None:
    endpoints = [
        "/api/health",
        "/api/mails?limit=1",
        "/api/tasks?limit=1",
        "/api/shipments?limit=1",
        "/api/monitor/summary",
        "/api/schedules/today",
        "/api/dashboard/important-mail-today",
        "/api/manual-actions/meta",
        "/api/manual-actions?limit=1",
        "/api/manual-actions/weekly-review?limit=1",
    ]
    for endpoint in endpoints:
        with urllib.request.urlopen(f"{base_url.rstrip('/')}{endpoint}", timeout=15) as response:
            if response.status != 200:
                raise RuntimeError(f"{endpoint} returned {response.status}")


def _queue_path_guard() -> list[str]:
    findings: list[str] = []
    sys.path.insert(0, str(BACKEND_ROOT))
    from app.services.manual_action_queue import queue_path

    approved_dir = (PROJECT_ROOT / "control_panel" / "data").resolve(strict=True)
    path = queue_path()
    parent = path.parent.resolve(strict=True)
    if parent != approved_dir:
        findings.append("queue path guard resolved outside control_panel/data")
    if path.exists() and path.is_symlink():
        findings.append("queue database is a symlink")
    return findings


def _scan_db_content() -> list[str]:
    findings: list[str] = []
    if not QUEUE_PATH.exists():
        return findings
    conn = sqlite3.connect(QUEUE_PATH)
    try:
        for table in ["manual_action_requests", "manual_action_request_events", "manual_action_evidence_refs"]:
            rows = conn.execute(f"SELECT * FROM {table}").fetchall()
            for row_index, row in enumerate(rows):
                text = json.dumps(list(row), ensure_ascii=False)
                if EMAIL_RE.search(text):
                    findings.append(f"{table}[{row_index}] contains raw email-like text")
                if ABSOLUTE_PATH_RE.search(text):
                    findings.append(f"{table}[{row_index}] contains absolute local path-like text")
                if SECRET_WORD_RE.search(text):
                    findings.append(f"{table}[{row_index}] contains credential-like text")
    finally:
        conn.close()
    return findings


def _scan_destructive_surface(openapi: dict[str, Any]) -> list[str]:
    findings: list[str] = []
    text = json.dumps(openapi, ensure_ascii=False).lower()
    for forbidden in ["delete", "purge", "bulk", "auto archive", "auto_archive"]:
        if forbidden in text:
            findings.append(f"OpenAPI contains destructive/bulk marker: {forbidden}")
    for path in APP_ROOT.rglob("*.py"):
        code = path.read_text(encoding="utf-8", errors="replace").lower()
        for forbidden in ["purge", "bulk_archive", "bulk status", "delete from manual_action"]:
            if forbidden in code:
                findings.append(f"{path.relative_to(PROJECT_ROOT)} contains destructive/bulk marker: {forbidden}")
    return findings


def _call_weekly_review_readonly(base_url: str) -> bool:
    before = _snapshot([QUEUE_PATH])
    with urllib.request.urlopen(f"{base_url.rstrip('/')}/api/manual-actions/weekly-review?limit=5", timeout=15) as response:
        if response.status != 200:
            raise RuntimeError(f"weekly-review returned {response.status}")
        response.read()
    after = _snapshot([QUEUE_PATH])
    return before == after


def _json_request(base_url: str, method: str, path: str, payload: dict[str, Any], expected_status: int) -> dict[str, Any]:
    request = urllib.request.Request(
        f"{base_url.rstrip('/')}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method=method,
    )
    try:
        with urllib.request.urlopen(request, timeout=15) as response:
            body = response.read().decode("utf-8")
            if response.status != expected_status:
                raise RuntimeError(f"{method} {path} returned {response.status}, expected {expected_status}")
            return json.loads(body)
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8")
        if exc.code != expected_status:
            raise RuntimeError(f"{method} {path} returned {exc.code}, expected {expected_status}: {body[:200]}") from exc
        return json.loads(body)


def _call_queue_safety_endpoints(base_url: str) -> dict[str, Any]:
    created = _json_request(
        base_url,
        "POST",
        "/api/manual-actions",
        {
            "request_type": "evidence_review",
            "target_block": "Workflow Creation",
            "invoice_no": "DEMO26335",
            "priority": "normal",
            "proposed_action_summary": "Safety check request. Request only; this does not execute any action.",
            "evidence_refs": [{"source_label": "control_panel/docs/STAGE_3_MANUAL_ACTION_REVIEW_DRAFT.md"}],
            "source_page": "safety_check",
        },
        201,
    )
    updated = _json_request(
        base_url,
        "PATCH",
        f"/api/manual-actions/{created['request_id']}/review",
        {
            "approval_status": "reviewing",
            "reviewer_note": "Safety check review state only.",
            "actor_role": "Workflow Creation / Master Control",
        },
        200,
    )
    blocked_codes = []
    blocked_payloads = {
        "raw_email": "Please contact full.address@example.com about this.",
        "absolute_path": r"Review C:\\Users\\Administrator\\Desktop\\Thai\\file.pdf",
        "credential": "authorization code: abc123",
        "raw_mail_body": "From: user@example.com\nSubject: Raw message\nBody text",
        "long_text": "x" * 1201,
        "attachment_content": "attachment content base64 AAAABBBB",
    }
    for label, text in blocked_payloads.items():
        result = _json_request(
            base_url,
            "POST",
            "/api/manual-actions",
            {"proposed_action_summary": text, "evidence_refs": [], "source_page": "safety_check"},
            422,
        )
        blocked_codes.append({"label": label, "code": result.get("error", {}).get("code")})
    return {
        "created_request_id": created["request_id"],
        "review_status": updated["approval_status"],
        "redaction_tests": blocked_codes,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Export Docs Control Panel read-only safety check")
    parser.add_argument("--base-url", default=None, help="Optional running API base URL, e.g. http://127.0.0.1:8787")
    args = parser.parse_args()

    protected = _protected_paths()
    before = _snapshot(protected)
    findings = []
    findings.extend(_scan_code())
    openapi = _load_openapi(args.base_url)
    findings.extend(_check_methods(openapi))
    findings.extend(_scan_destructive_surface(openapi))
    findings.extend(_queue_path_guard())
    findings.extend(_scan_db_content())

    queue_safety = {}
    weekly_review_readonly = None
    if args.base_url:
        _call_read_endpoints(args.base_url)
        weekly_review_readonly = _call_weekly_review_readonly(args.base_url)
        if not weekly_review_readonly:
            findings.append("weekly-review endpoint changed queue database mtime/size")
        queue_safety = _call_queue_safety_endpoints(args.base_url)

    after = _snapshot(protected)
    if before != after:
        findings.append("protected business source mtimes/sizes changed during safety check")

    result = {
        "ok": not findings,
        "findings": findings,
        "protected_path_count": len(protected),
        "checked_openapi_methods": True,
        "checked_env_reference": True,
        "checked_write_patterns": True,
        "checked_protected_mtimes": True,
        "checked_queue_path_guard": True,
        "checked_db_content_redaction": True,
        "checked_no_bulk_destructive_surface": True,
        "checked_weekly_review_readonly": weekly_review_readonly,
        "queue_safety": queue_safety,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 1 if findings else 0


if __name__ == "__main__":
    raise SystemExit(main())
