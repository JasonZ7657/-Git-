# Export Docs Control Panel

Status: Stage 0 design started.

This folder is for the Export Docs Control Panel, a visual control entry for the existing Thai documentation workflow.

The control panel is not a replacement for the existing workflow blocks. It reads existing files and indexes, presents them in a flatter UI, and may create human-review action requests in its own control-panel area only.

## Stage 0 Goal

Stage 0 defines:

- architecture
- data sources
- API design
- data model
- security and permission boundaries
- Stage 1 implementation plan

Stage 0 does not:

- install dependencies
- start services
- rewrite existing agents
- edit `outputs/pending_updates.md`
- edit monitoring workbooks or scripts
- send email
- submit external systems
- move shipment files
- place formal Output files

## First-Phase Product Scope

1. Dashboard overview
2. Mail Center
3. Task Center
4. Shipment detail pages
5. Agent Status pages
6. Manual action request queue, not direct execution

## Source Data

The control panel should prioritize existing data sources:

- `outputs/mail/index/mail_index.sqlite3`
- `outputs/mail/index/latest_new_mail_report.md`
- `outputs/pending_updates.md`
- `outputs/daily_schedules/`
- `outputs/booking_data.json`
- latest `outputs/Document Status 自动化监控 V*.xlsx.inspect.ndjson`
- `Shipments/`
- block Read Index files under `SOP Library/Block Read Index/`
- block backpacks under `区块背包/`

## Security Boundary

- Do not expose `.env`, authorization codes, passwords, tokens, or machine-specific secrets.
- Keep `.env` ignored by Git.
- Display email content in masked or preview form by default.
- All write operations must first become manual action requests.
- Never send email, submit external platforms, edit monitoring/pending files, or move shipment files directly from the UI in Stage 1.

## Planned Technology

- Backend: FastAPI
- Frontend: React + Vite + Tailwind
- Data: read-only adapters over existing SQLite, JSON, Markdown, inspect NDJSON, and filesystem data

Dependencies must be added only after Workflow Creation / Master Control approves the Stage 1 implementation plan.
