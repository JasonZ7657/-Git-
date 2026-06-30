# Backend

Stage 3.2 local manual action queue API for Export Docs Control Panel.

The backend is a local FastAPI service. It reads existing Thai Docs workflow
data and returns masked, evidence-backed JSON for the control panel. Stage 3.2
adds only the control panel's own local manual action request queue at
`control_panel/data/manual_action_queue.sqlite3`.

## Boundaries

- Business-data endpoints remain GET-only.
- The only approved mutations are manual-actions queue `POST` and `PATCH`
  endpoints.
- Manual action requests are not execution authority.
- No email sending, Drafts writing, mailbox mutation, external submission, or
  file movement.
- No writes to `outputs/pending_updates.md`, monitoring workbooks/scripts,
  `Shipments/`, or the mail index.
- No `.env` reads or secret exposure.
- No fallback JSON queue files, no WAL mode, and no automatic backup/archive
  jobs in Stage 3.2.

## Local Setup

Use `<workspace_root>` for the Thai Docs workspace path to avoid command-line
encoding issues.

```powershell
cd <workspace_root>
& "python" -m venv control_panel\backend\.venv
& .\control_panel\backend\.venv\Scripts\python.exe -m pip install -r control_panel\backend\requirements.txt
```

## Start

```powershell
cd <workspace_root>
& .\control_panel\backend\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir control_panel\backend --host 127.0.0.1 --port 8787
```

Local URL:

```text
http://127.0.0.1:8787
```

Health check:

```text
GET http://127.0.0.1:8787/api/health
```

## Stop

Find and stop the local process that owns port `8787`:

```powershell
$conn = Get-NetTCPConnection -LocalPort 8787 -ErrorAction SilentlyContinue
if ($conn) { Stop-Process -Id $conn.OwningProcess }
```

## Acceptance Checks

Verify the API:

```powershell
Invoke-RestMethod http://127.0.0.1:8787/api/health
Invoke-RestMethod "http://127.0.0.1:8787/api/mails?limit=1"
Invoke-RestMethod "http://127.0.0.1:8787/api/tasks?limit=1"
Invoke-RestMethod "http://127.0.0.1:8787/api/shipments?limit=1"
Invoke-RestMethod http://127.0.0.1:8787/api/monitor/summary
Invoke-RestMethod http://127.0.0.1:8787/api/schedules/today
Invoke-RestMethod http://127.0.0.1:8787/api/manual-actions/meta
Invoke-RestMethod "http://127.0.0.1:8787/api/manual-actions?limit=1"
```

Run the safety check:

```powershell
& .\control_panel\backend\.venv\Scripts\python.exe control_panel\backend\scripts\safety_check.py --base-url http://127.0.0.1:8787
```

The safety check verifies:

- OpenAPI exposes only approved methods: business GET routes plus
  manual-actions queue POST/PATCH.
- App code does not reference `.env` or dotenv.
- App code does not contain obvious business write operations.
- Queue path resolves under `control_panel/data`.
- Redaction tests block raw email, absolute paths, credential text, raw mail
  bodies, oversized text, and attachment/file content.
- Protected business source mtimes/sizes do not change while API endpoints are
  called.

Run the API regression check:

```powershell
& .\control_panel\backend\.venv\Scripts\python.exe control_panel\backend\scripts\api_regression_check.py --base-url http://127.0.0.1:8787
```

The regression check verifies:

- OpenAPI still exposes only approved methods.
- Core response schemas remain present.
- Mail, task, and shipment pagination/filtering behave consistently.
- Manual action queue creation, duplicate grouping, event history, and status
  transitions behave consistently.
- Manual action queue filters, derived fields, weekly-review read-only endpoint,
  and invalid transition blocking behave consistently.
- Error responses use the structured `error.code` envelope.
- Mail payloads do not expose unmasked email-like values or secret-like text.
- Protected business source mtimes/sizes do not change while endpoints are
  called.

## Port Occupied

If port `8787` is already occupied, inspect the owner before stopping it:

```powershell
Get-NetTCPConnection -LocalPort 8787 -ErrorAction SilentlyContinue |
  Select-Object LocalAddress,LocalPort,State,OwningProcess
```

Use another local-only port only after reporting the change to Workflow Creation /
Master Control.

## Current Endpoints

- `GET /`
- `GET /api/health`
- `GET /api/mails`
- `GET /api/mails/{folder}/{uid}`
- `GET /api/tasks`
- `GET /api/shipments`
- `GET /api/shipments/{shipment}`
- `GET /api/monitor/summary`
- `GET /api/schedules/today`
- `GET /api/manual-actions/meta`
- `GET /api/manual-actions`
- `GET /api/manual-actions/weekly-review`
- `GET /api/manual-actions/{request_id}`
- `GET /api/manual-actions/{request_id}/events`
- `POST /api/manual-actions`
- `PATCH /api/manual-actions/{request_id}/review`

The manual-actions `POST` and `PATCH` endpoints only write the local queue DB.
They must not call mail, Drafts, pending, monitor, Shipments, mail index, or
external-system writers.

## Stage 3.3 Operational Views

Stage 3.3 adds queue-only operational hardening:

- `Active Requests`: default frontend view; hides test/demo records.
- `Needs Weekly Review`: read-only stale, duplicate, test, redaction-review,
  and archive-candidate surface.
- `Archive Candidates`: shows candidates only; no automatic archive or bulk
  archive.
- `Test Records`: isolates `api_regression` and `safety_check` records.

No physical purge, bulk mutation, auto archive, summary export, WAL, backup, or
business execution capability is approved.
