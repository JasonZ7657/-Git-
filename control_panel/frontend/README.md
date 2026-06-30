# Frontend

Stage 3.2 local manual action queue for Export Docs Control Panel.

The frontend is a local React + Vite + Tailwind app. It uses the backend API at
`http://127.0.0.1:8787`. Business data remains read-only. Stage 3.2 adds only a
local manual-action request queue stored by the backend at
`control_panel/data/manual_action_queue.sqlite3`.

## Workspace Path

Use `<workspace_root>` for the Thai Docs workspace path to avoid command-line
encoding issues with Chinese characters.

Current normal-office workspace is defined by the project location authority
file. Use `<workspace_root>` in commands instead of pasting the Chinese path.

```text
<workspace_root> = see PROJECT_LOCATION.md
```

## Boundaries

- Business data uses GET requests only.
- Queue creation/review uses only approved manual-actions POST/PATCH endpoints.
- No mail sending, Drafts writing, mailbox mutation, external submission, or file movement.
- No pending edits, monitor workbook/script edits, or shipment file movement.
- Manual action queue records are requests only; they are not execution approval.
- Route/review/reject/clarify/archive changes only the queue record.
- Browser persistence is not used: no localStorage, sessionStorage, or cookie.
- Do not read or display `.env`, tokens, passwords, authorization codes, or raw mailbox credentials.
- Use masked email fields returned by the backend.

## UI Language Readiness

Northstar is i18n-ready, not fully multilingual. The default UI language remains
English.

Fixed UI labels are centralized in:

```text
<workspace_root>\control_panel\frontend\src\i18n\labels.js
```

Use the labels map only for static UI copy such as navigation, page titles,
buttons, disabled-action text, form labels, help text, empty states, and
readiness/review-queue guidance.

Do not pass backend response values through the UI label helper. The following
must stay in their original form:

- API enum values and DB status values.
- `request_type`, `target_block`, `approval_status`, `redaction_status`,
  `priority`, and redaction reason codes.
- Source evidence, mail subjects, masked body previews, file names, relative
  paths, invoice numbers, booking numbers, customer codes, vessel/voyage text,
  and low-confidence field names.
- Any customer, mail, shipment, schedule, monitor, or file metadata returned by
  the backend.

No external translation service is used. Do not add one without Workflow
Creation / Master Control review, because business evidence, mail text, paths,
and customer data must not be sent outside the local workflow.

## Setup

```powershell
cd <workspace_root>\control_panel\frontend
& "pnpm" install
```

If the shell cannot find `node` while running pnpm scripts, use a command-local
PATH update:

```powershell
$env:PATH="<node-bin-path>;$env:PATH"
```

## Start

```powershell
cd <workspace_root>\control_panel\frontend
& "pnpm" dev --host 127.0.0.1 --port 5173
```

Local URL:

```text
http://127.0.0.1:5173
```

Stop the local frontend by closing the terminal that runs Vite, or by stopping
the process that owns port `5173`.

## Build

```powershell
cd <workspace_root>\control_panel\frontend
$env:PATH="<node-bin-path>;$env:PATH"
& "pnpm" build
```

## Acceptance

- Dashboard, Mail Center, Task Center, and Shipments load from the backend.
- A shared invoice filter can narrow Mail, Tasks, and Shipments without writing state.
- Dashboard monitor and schedule entries can drill into read-only Shipment views.
- Readiness shows a local acceptance checklist, boundary matrix, and example error/empty states.
- Readiness shows the Stage 3 review draft status as proposal-only.
- Readiness shows the Stage 3.2 queue draft and confirmation boundary.
- Mail, Task, Shipment, and Agent pages can seed a request preview.
- Request preview displays: request type, invoice, target block, action summary, evidence refs, low-confidence fields, expiry, and redaction status.
- Redaction warnings appear for raw email-like text, absolute path-like text, credential-like text, and long summaries.
- Creating a queue request requires confirming `request != execution`.
- The Review Queue page supports local status changes only.
- Review Queue defaults to Active Requests and hides test/demo records.
- Weekly Review, Archive Candidates, and Test Records are queue-only views.
- Agent Status is a disabled/evidence-derived placeholder, not live runtime status.
- Mail addresses are masked.
- Paths are relative and visually folded.
- Source evidence is folded by default and can be expanded.
- Low-confidence fields are visible.
- Shipment files show metadata and role labels only; file contents are not opened.
- Field help describes status, action, source evidence, and low-confidence meaning.
- Execution controls remain disabled.
- Browser checks cover desktop and narrow mobile viewports.

## Stage 3 Review Draft

The manual-action request queue is implemented only as a local control panel
queue. It does not execute the requested action. The review draft is kept at:

```text
<workspace_root>\control_panel\docs\STAGE_3_MANUAL_ACTION_REVIEW_DRAFT.md
```

Any future expansion beyond the approved local queue, including execution,
mail/Drafts/pending/monitor/Shipments writers, automated archive exports,
backup jobs, or external submission, must be reviewed and approved by Workflow
Creation / Master Control before coding.

Stage 3.3 operational hardening does not approve physical purge, bulk archive,
auto archive, summary files, WAL, backup, or business execution. Weekly Review
is read-only and must not write pending, monitor, Shipments, mail index, Drafts,
or external systems.
