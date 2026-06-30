from __future__ import annotations

import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[3]

BUSINESS_PATHS = [
    PROJECT_ROOT / "outputs" / "pending_updates.md",
    PROJECT_ROOT / "outputs" / "mail" / "index" / "mail_index.sqlite3",
    PROJECT_ROOT / "Shipments",
]
BUSINESS_GLOBS = [
    "outputs/Document Status *V*.xlsx",
    "outputs/Document Status *V*.xlsx.inspect.ndjson",
]

EMAIL_RE = re.compile(r"[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}", re.IGNORECASE)
MASKED_EMAIL_RE = re.compile(r"[A-Z0-9._%+\-]*\*{3,}@[A-Z0-9.\-]*\*{3,}\.[A-Z]{2,}", re.IGNORECASE)
SECRET_WORD_RE = re.compile(r"(?i)(password|passwd|authorization|auth[-_ ]?code|token|secret|api[-_ ]?key)")
APPROVED_MUTATIONS = {
    ("/api/manual-actions", "POST"),
    ("/api/manual-actions/{request_id}/review", "PATCH"),
}


class CheckFailure(Exception):
    pass


def _url(base_url: str, path: str) -> str:
    return f"{base_url.rstrip('/')}{path}"


def _get_json(base_url: str, path: str, expected_status: int = 200) -> dict[str, Any]:
    try:
        with urllib.request.urlopen(_url(base_url, path), timeout=20) as response:
            body = response.read().decode("utf-8")
            if response.status != expected_status:
                raise CheckFailure(f"{path} returned {response.status}, expected {expected_status}")
            return json.loads(body)
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8")
        if exc.code != expected_status:
            raise CheckFailure(f"{path} returned {exc.code}, expected {expected_status}: {body[:200]}") from exc
        return json.loads(body)


def _json_request(base_url: str, method: str, path: str, payload: dict[str, Any], expected_status: int) -> dict[str, Any]:
    request = urllib.request.Request(
        _url(base_url, path),
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method=method,
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            body = response.read().decode("utf-8")
            if response.status != expected_status:
                raise CheckFailure(f"{method} {path} returned {response.status}, expected {expected_status}")
            return json.loads(body)
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8")
        if exc.code != expected_status:
            raise CheckFailure(f"{method} {path} returned {exc.code}, expected {expected_status}: {body[:200]}") from exc
        return json.loads(body)


def _protected_paths() -> list[Path]:
    paths = list(BUSINESS_PATHS)
    for pattern in BUSINESS_GLOBS:
        paths.extend(PROJECT_ROOT.glob(pattern))
    return sorted(set(paths))


def _snapshot(paths: list[Path]) -> dict[str, tuple[int | None, int | None]]:
    snap: dict[str, tuple[int | None, int | None]] = {}
    for path in paths:
        if path.exists():
            stat = path.stat()
            snap[str(path)] = (stat.st_mtime_ns, stat.st_size if path.is_file() else None)
        else:
            snap[str(path)] = (None, None)
    return snap


def _assert(condition: bool, message: str) -> None:
    if not condition:
        raise CheckFailure(message)


def _require_keys(obj: dict[str, Any], keys: list[str], label: str) -> None:
    missing = [key for key in keys if key not in obj]
    _assert(not missing, f"{label} missing keys: {', '.join(missing)}")


def _assert_collection_shape(obj: dict[str, Any], label: str) -> None:
    _require_keys(obj, ["items", "total", "limit", "offset", "source_evidence", "low_confidence_fields"], label)
    _assert(isinstance(obj["items"], list), f"{label}.items is not a list")
    _assert(isinstance(obj["low_confidence_fields"], list), f"{label}.low_confidence_fields is not a list")
    _assert(obj["limit"] <= 200, f"{label}.limit exceeds safety max")


def _assert_evidence(obj: dict[str, Any], label: str) -> None:
    _assert("source_evidence" in obj or "derived_from" in obj, f"{label} has no source evidence")
    _assert("low_confidence_fields" in obj, f"{label} has no low_confidence_fields")


def _assert_masked_text(payload: Any, label: str) -> None:
    text = json.dumps(payload, ensure_ascii=False)
    unmasked = [match.group(0) for match in EMAIL_RE.finditer(text) if not MASKED_EMAIL_RE.search(match.group(0))]
    dangerous = [email for email in unmasked if "127.0.0.1" not in email]
    _assert(not dangerous, f"{label} contains unmasked email-like values: {dangerous[:3]}")
    _assert(".env" not in text, f"{label} exposes .env text")
    secret_hits = SECRET_WORD_RE.findall(text)
    _assert(not secret_hits, f"{label} contains secret-like words: {secret_hits[:3]}")


def _check_openapi(base_url: str) -> dict[str, Any]:
    openapi = _get_json(base_url, "/openapi.json")
    methods: list[str] = []
    for details in openapi.get("paths", {}).values():
        for method in details:
            if method.lower() in {"get", "post", "put", "delete", "patch"}:
                methods.append(method.upper())
    non_get: list[tuple[str, str]] = []
    for path, details in openapi.get("paths", {}).items():
        for method in details:
            upper = method.upper()
            if upper in {"POST", "PUT", "DELETE", "PATCH"}:
                non_get.append((path, upper))
    unapproved = [item for item in non_get if item not in APPROVED_MUTATIONS]
    _assert(not unapproved, f"OpenAPI exposes unapproved non-GET methods: {unapproved}")
    schemas = openapi.get("components", {}).get("schemas", {})
    required_schemas = [
        "HealthResponse",
        "MailListResponse",
        "MailMessage",
        "TaskListResponse",
        "ShipmentListResponse",
        "ShipmentDetail",
        "MonitorSummaryResponse",
        "ScheduleTodayResponse",
        "DashboardMailMetricResponse",
    ]
    missing = [name for name in required_schemas if name not in schemas]
    _assert(not missing, f"OpenAPI missing response schemas: {missing}")
    return {"method_count": len(methods), "schema_count": len(schemas), "approved_mutation_count": len(non_get)}


def _check_manual_actions(base_url: str) -> dict[str, Any]:
    meta = _get_json(base_url, "/api/manual-actions/meta")
    _require_keys(meta, ["queue_enabled", "queue_path", "journal_mode", "enums", "request_is_execution"], "manual actions meta")
    _assert(meta["queue_path"] == "control_panel/data/manual_action_queue.sqlite3", "queue path drifted")
    _assert(meta["journal_mode"] == "DELETE", "journal mode drifted")
    _assert(meta["request_is_execution"] is False, "request_is_execution drifted")
    created = _json_request(
        base_url,
        "POST",
        "/api/manual-actions",
        {
            "request_type": "evidence_review",
            "target_block": "Workflow Creation",
            "invoice_no": "DEMO26335",
            "priority": "normal",
            "proposed_action_summary": "Regression request. Request only; this does not execute any action.",
            "evidence_refs": [{"source_label": "control_panel/docs/STAGE_3_MANUAL_ACTION_REVIEW_DRAFT.md"}],
            "source_page": "api_regression",
        },
        201,
    )
    _require_keys(created, ["request_id", "approval_status", "redaction_status", "request_is_execution", "source_evidence"], "created manual action")
    _require_keys(
        created,
        ["is_stale", "stale_reasons", "is_duplicate_candidate", "duplicate_count", "weekly_review_reason", "is_test_record", "archive_candidate_reason"],
        "created manual action derived fields",
    )
    _assert(created["approval_status"] == "submitted", "created request status drifted")
    _assert(created["request_is_execution"] is False, "created request execution flag drifted")
    list_payload = _get_json(base_url, "/api/manual-actions?limit=5")
    _assert_collection_shape(list_payload, "manual actions")
    detail = _get_json(base_url, f"/api/manual-actions/{created['request_id']}")
    _assert(detail["request_id"] == created["request_id"], "manual action detail id mismatch")
    updated = _json_request(
        base_url,
        "PATCH",
        f"/api/manual-actions/{created['request_id']}/review",
        {
            "approval_status": "reviewing",
            "reviewer_note": "Regression status transition only.",
            "actor_role": "Workflow Creation / Master Control",
        },
        200,
    )
    _assert(updated["approval_status"] == "reviewing", "manual action review transition failed")
    invalid = _json_request(
        base_url,
        "PATCH",
        f"/api/manual-actions/{created['request_id']}/review",
        {
            "approval_status": "submitted",
            "reviewer_note": "Invalid transition should be rejected.",
            "actor_role": "Workflow Creation / Master Control",
        },
        422,
    )
    _assert(invalid.get("error", {}).get("code") == "invalid_status_transition", "invalid transition was not blocked")
    events = _get_json(base_url, f"/api/manual-actions/{created['request_id']}/events")
    _assert(events["total"] >= 2, "manual action events were not recorded")
    duplicate = _json_request(
        base_url,
        "POST",
        "/api/manual-actions",
        {
            "request_type": "evidence_review",
            "target_block": "Workflow Creation",
            "invoice_no": "DEMO26335",
            "priority": "normal",
            "proposed_action_summary": "Regression request. Request only; this does not execute any action.",
            "evidence_refs": [{"source_label": "control_panel/docs/STAGE_3_MANUAL_ACTION_REVIEW_DRAFT.md"}],
            "source_page": "api_regression",
        },
        201,
    )
    _assert(duplicate["duplicate_group_key"] == created["duplicate_group_key"], "duplicate group key was not stable")
    stale = _json_request(
        base_url,
        "POST",
        "/api/manual-actions",
        {
            "request_type": "status_recheck",
            "target_block": "Workflow Creation",
            "invoice_no": "DEMO26335",
            "priority": "normal",
            "proposed_action_summary": "Regression stale-date request. Request only; weekly cleanup can review expiry.",
            "expires_at": "2026-01-01",
            "evidence_refs": [{"source_label": "control_panel/docs/STAGE_3_MANUAL_ACTION_REVIEW_DRAFT.md"}],
            "source_page": "api_regression",
        },
        201,
    )
    _assert(stale["expires_at"] == "2026-01-01", "stale/expired evidence date was not preserved")
    weekly = _get_json(base_url, "/api/manual-actions/weekly-review?limit=20")
    _assert_collection_shape(weekly, "manual actions weekly review")
    _assert(any(item.get("weekly_review_reason") for item in weekly["items"]), "weekly review items lack reasons")
    test_filter = _get_json(base_url, "/api/manual-actions?is_test_record=true&limit=5")
    _assert_collection_shape(test_filter, "manual actions test filter")
    _assert(all(item.get("is_test_record") is True for item in test_filter["items"]), "is_test_record filter leaked non-test records")
    stale_filter = _get_json(base_url, "/api/manual-actions?is_stale=true&limit=10")
    _assert_collection_shape(stale_filter, "manual actions stale filter")
    _assert(any(item["request_id"] == stale["request_id"] for item in stale_filter["items"]), "is_stale filter did not include stale test request")
    duplicate_filter = _get_json(base_url, f"/api/manual-actions?duplicate_group_key={created['duplicate_group_key']}&limit=10")
    _assert_collection_shape(duplicate_filter, "manual actions duplicate filter")
    _assert(duplicate_filter["total"] >= 2, "duplicate group filter did not find duplicate requests")
    blocked_payloads = {
        "raw_email": "Please contact full.address@example.com about this.",
        "absolute_path": r"Review C:\\Users\\Administrator\\Desktop\\Thai\\file.pdf",
        "credential": "token: abc123",
        "raw_mail_body": "From: user@example.com\nSubject: Raw message\nBody text",
        "long_text": "x" * 1201,
        "attachment_content": "attachment content base64 AAAABBBB",
    }
    for label, text in blocked_payloads.items():
        blocked = _json_request(
            base_url,
            "POST",
            "/api/manual-actions",
            {"proposed_action_summary": text, "evidence_refs": [], "source_page": "api_regression"},
            422,
        )
        _assert(blocked.get("error", {}).get("code") == "redaction_blocked", f"redaction test failed for {label}")
    return {
        "queue_path": meta["queue_path"],
        "manual_action_total": list_payload["total"],
        "created_request_id": created["request_id"],
        "duplicate_group_key": created["duplicate_group_key"],
        "stale_request_id": stale["request_id"],
        "weekly_review_total": weekly["total"],
        "redaction_payload_tests": len(blocked_payloads),
        "status_transition": "submitted_to_reviewing",
        "invalid_transition_blocked": True,
    }


def run_checks(base_url: str) -> dict[str, Any]:
    protected = _protected_paths()
    before = _snapshot(protected)

    openapi_result = _check_openapi(base_url)

    health = _get_json(base_url, "/api/health")
    _require_keys(health, ["status", "write_capabilities_enabled", "source_status", "low_confidence_fields"], "health")
    _assert(health["status"] == "ok", "health.status is not ok")
    _assert(health["write_capabilities_enabled"] is False, "write_capabilities_enabled is not false")

    mails = _get_json(base_url, "/api/mails?limit=2&needs_attention=true")
    _assert_collection_shape(mails, "mails")
    _assert(mails["limit"] == 2, "mails limit was not honored")
    _assert(mails["total"] >= len(mails["items"]), "mails total is smaller than items")
    _assert("needs_attention_is_keyword_derived" in mails["low_confidence_fields"], "mails derived filter lacks low-confidence marker")
    if mails["items"]:
        mail = mails["items"][0]
        _require_keys(mail, ["id", "folder", "uid", "from_display_masked", "subject", "source_evidence", "low_confidence_fields"], "mail item")
        _assert_evidence(mail, "mail item")
        _assert_masked_text(mail, "mail item")
        detail = _get_json(base_url, f"/api/mails/{mail['folder']}/{mail['uid']}")
        _require_keys(detail, ["id", "folder", "uid", "source_evidence", "low_confidence_fields"], "mail detail")
        _assert_masked_text(detail, "mail detail")

    tasks = _get_json(base_url, "/api/tasks?invoice_no=DEMO26335&limit=2")
    _assert_collection_shape(tasks, "tasks")
    _assert(tasks["limit"] == 2, "tasks limit was not honored")
    for task in tasks["items"]:
        _require_keys(task, ["task_id", "current_status", "next_action", "derived_from", "low_confidence_fields"], "task item")
        _assert_evidence(task, "task item")

    shipments = _get_json(base_url, "/api/shipments?customer=CUSTOMER_A&limit=2")
    _assert_collection_shape(shipments, "shipments")
    _assert(shipments["limit"] == 2, "shipments limit was not honored")
    for shipment in shipments["items"]:
        _require_keys(shipment, ["invoice_no", "source_evidence", "low_confidence_fields"], "shipment item")
        _assert_evidence(shipment, "shipment item")
    if shipments["items"]:
        invoice = shipments["items"][0]["invoice_no"]
        detail = _get_json(base_url, f"/api/shipments/{invoice}")
        _require_keys(detail, ["invoice_no", "files", "source_evidence", "low_confidence_fields"], "shipment detail")
        _assert(isinstance(detail["files"], list), "shipment detail files is not a list")

    monitor = _get_json(base_url, "/api/monitor/summary")
    _require_keys(monitor, ["shipment_count", "items", "source_evidence", "low_confidence_fields"], "monitor")
    _assert_evidence(monitor, "monitor")

    schedule = _get_json(base_url, "/api/schedules/today")
    _require_keys(schedule, ["date", "content_masked", "invoice_numbers", "source_evidence", "low_confidence_fields"], "schedule")
    _assert_evidence(schedule, "schedule")

    mail_metric = _get_json(base_url, "/api/dashboard/important-mail-today?date=2026-06-30")
    _require_keys(
        mail_metric,
        ["date", "window_start", "window_end", "window_label", "key_mailboxes", "new_mail_count", "needs_attention_count", "source_evidence", "low_confidence_fields"],
        "dashboard important mail metric",
    )
    _assert(mail_metric["window_label"] == "17:00-17:00 TH", "important mail window label drifted")
    _assert(mail_metric["new_mail_count"] >= mail_metric["needs_attention_count"], "important mail attention count exceeds new mail count")
    _assert_evidence(mail_metric, "dashboard important mail metric")

    shipment_error = _get_json(base_url, "/api/shipments/DEMO99999", expected_status=404)
    _require_keys(shipment_error, ["error"], "shipment error")
    _assert(shipment_error["error"]["code"] == "shipment_not_found", "shipment 404 code drifted")

    validation_error = _get_json(base_url, "/api/mails?limit=9999", expected_status=422)
    _require_keys(validation_error, ["error"], "validation error")
    _assert(validation_error["error"]["code"] == "validation_error", "validation error code drifted")

    manual_actions = _check_manual_actions(base_url)

    after = _snapshot(protected)
    _assert(before == after, "protected business source mtimes/sizes changed during API regression check")

    return {
        "openapi": openapi_result,
        "mail_total": mails["total"],
        "task_total": tasks["total"],
        "shipment_total": shipments["total"],
        "manual_actions": manual_actions,
        "protected_path_count": len(protected),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Export Docs Control Panel API regression check")
    parser.add_argument("--base-url", default="http://127.0.0.1:8787")
    args = parser.parse_args()

    try:
        details = run_checks(args.base_url)
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False, indent=2))
        return 1

    print(json.dumps({"ok": True, "details": details}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
