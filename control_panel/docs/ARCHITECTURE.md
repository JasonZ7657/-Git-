# Architecture

## Purpose

Export Docs Control Panel is a local visual control console for the existing Thai documentation project.

It must not replace Automation Monitoring, Mail Handling, Document Dispatch, Document Creation, Document Checking, Ledger Management, Origin Certificate Creation, or Workflow Creation.

The control panel reads their existing outputs and presents a flatter operating view for the user.

## High-Level Shape

```text
Existing Thai Docs data
  -> read-only backend adapters
  -> normalized API models
  -> React dashboard
  -> optional manual action request queue
```

## Modules

```text
control_panel/
  backend/
    app/
      main.py
      config.py
      security.py
      models/
      routers/
      services/
  frontend/
    src/
      api/
      components/
      pages/
  data/
    manual_actions.jsonl
  docs/
```

## Data Flow

1. Backend reads existing source files in read-only mode.
2. Backend normalizes source data into UI models.
3. Frontend displays summaries, tables, detail pages, and low-confidence markers.
4. If a user clicks an action button, the backend creates a manual action request in `control_panel/data/manual_actions.jsonl`.
5. The responsible workflow block or user reviews that request outside the control panel before any real workflow action happens.

## Non-Goals

- no automatic mail sending
- no direct mailbox mutation
- no direct pending update
- no direct monitoring workbook/script edits
- no direct formal Output placement
- no external system submission
- no replacement of existing workflow agents

## Stage Strategy

- Stage 0: design only
- Stage 1: read-only backend API
- Stage 2: read-only frontend UI
- Stage 3: manual action request queue
- Stage 4: optional block handoff integration after review
