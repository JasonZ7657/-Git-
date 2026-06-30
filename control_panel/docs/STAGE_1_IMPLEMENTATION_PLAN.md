# Stage 1 Implementation Plan

## Goal

Build the first read-only backend API for Export Docs Control Panel.

## Scope

Implement read-only endpoints for:

- health
- dashboard summary
- mail list/detail
- task list/detail
- shipment list/detail
- agent list/detail

Do not implement frontend write operations yet.

## Backend Services

Planned services:

- `mail_index_reader.py`
- `pending_reader.py`
- `booking_reader.py`
- `monitor_reader.py`
- `schedule_reader.py`
- `shipment_reader.py`
- `agent_reader.py`
- `manual_action_queue.py`

## Runtime

Preferred backend stack:

- FastAPI
- Uvicorn
- Python standard library SQLite
- Pydantic

Current bundled runtime has Pydantic, SQLite, openpyxl, and pandas available, but FastAPI and Uvicorn are not currently installed in the bundled Python runtime. Dependency installation should be approved by Workflow Creation / Master Control before implementation.

## Acceptance Criteria

- API starts locally without touching existing workflow files.
- `/api/health` returns source availability.
- `/api/mails` reads from `outputs/mail/index/mail_index.sqlite3`.
- `/api/shipments` reads from `outputs/booking_data.json` and/or monitor inspect.
- `/api/tasks` derives active tasks from `outputs/pending_updates.md`.
- no endpoint writes outside `control_panel/data/`.
- sensitive data is masked by default.

## Blockers To Resolve Before Coding

- Decide dependency installation method for FastAPI/Uvicorn.
- Decide whether frontend package files should use npm, pnpm, or bundled Node only.
- Decide whether monitor data should be read from `.inspect.ndjson` first or from workbook directly.
