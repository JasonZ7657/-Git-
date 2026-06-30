# Stage 3 Manual Action Review Draft

Status: Stage 3.2 minimal durable queue approved and implemented only for the
control panel's own manual action request records. No business workflow
mutation is approved.

Stage 3.1 review outcome: approved only for UX-only, session-only prototyping.
No durable queue, local file, database, endpoint, or workflow mutation is
approved in Stage 3.1.

Stage 3.2 review outcome: approved for a minimal local SQLite manual action
request queue at `control_panel/data/manual_action_queue.sqlite3`. The queue is
not execution authority and must not write pending, monitor, Shipments, mail
index, Drafts, mailbox state, or external systems.

## Purpose

Stage 3 would evaluate whether the control panel should collect human-confirmed
manual action requests. The goal is not to automate document work. The goal is
to make explicit requests visible to Workflow Creation / Master Control before
any existing block decides whether to act.

## Hard Boundary

- Keep Stage 2.x read-only until Master Control approves a separate Stage 3 plan.
- Do not change pending, monitor workbooks, monitor scripts, shipment files,
  mail index, Drafts, mailbox state, or external systems.
- Do not treat a manual action request as permission to perform the action.
- Do not store credentials, raw mail secrets, tokens, passwords, or `.env`
  content.
- Do not store full mail bodies or full local absolute paths in a future queue.

## SWOT

Strengths:
- The current UI already shows masked evidence and low-confidence fields.
- A request form could prefill evidence context without granting write power.
- Master Control can remain the explicit approval authority.

Weaknesses:
- Any durable queue creates ownership, cleanup, expiry, and audit duties.
- Request text may become stale if evidence sources update after submission.
- Users may confuse a request with execution unless labels are extremely clear.

Opportunities:
- Reduce chat-only handoff loss by grouping requested next actions.
- Give Workflow Creation a repeatable review surface for deciding which block
  should receive a task.
- Create a future audit trail of requested actions without touching business
  sources.

Threats:
- Accidental mutation if request handling is later coupled to business writers.
- Sensitive data leakage if free text permits raw mail content or full paths.
- Duplicate or stale requests causing confusion with the active pending board.
- Dependency drift or backup clutter if storage is not scoped and ignored.

## Permission Model Candidate

- Viewer: can read dashboard data only.
- Requester: can create a proposed request only after human confirmation.
- Reviewer: can mark a request as reviewed, rejected, or routed.
- Executor: remains outside the control panel; existing blocks keep their
  established authority and SOP boundaries.

No role should be allowed to directly mutate pending, monitor files, shipments,
mailbox state, Drafts, or external systems from the control panel.

## Storage Candidates

Candidate A: local JSON file under `control_panel/data/`
- Pros: simple, readable, easy to back up.
- Cons: weak concurrency, easy to hand-edit, needs strict redaction.

Candidate B: local SQLite database under `control_panel/data/`
- Pros: structured schema, easier status history, safer incremental updates.
- Cons: adds migration and inspection work.

Candidate C: no durable storage, session-only prototype
- Pros: lowest risk for first UX test.
- Cons: not useful as a real handoff queue.

Recommendation for review:
- Start with a written schema and disabled UI.
- If approved later, prefer SQLite for reviewed queue records, with no raw
  secrets, no full mail bodies, no full absolute paths, and explicit retention.

## Minimal Request Schema Candidate

- request_id
- created_at
- created_by_role
- request_type
- invoice_no
- target_block
- proposed_action_summary
- evidence_refs
- low_confidence_fields
- redaction_status
- approval_status
- reviewer_note
- expires_at

Evidence references should use short source labels and folded relative paths
only. They should not copy raw body content or credentials.

## Approval Flow Candidate

1. User opens a disabled design surface and reviews the proposed fields.
2. User confirms that they want to create a request.
3. Control panel stores a request only in the approved Stage 3 storage layer.
4. Workflow Creation / Master Control reviews the request.
5. Master Control routes, rejects, or asks for clarification.
6. The responsible existing block acts under its own SOP, outside the control
   panel, and reports back through the normal workflow.

## Stage 3 Entry Criteria

- Master Control approves storage type and retention.
- Master Control approves schema fields and redaction rules.
- Safety tests are expanded to check queue writes do not touch protected paths.
- UI labels make clear that requests are not executions.
- No external submission or mailbox mutation is added.

## Stage 3.1 UX-Only Prototype

Allowed:
- Show a manual-action request preview in the frontend.
- Keep the preview in React memory only for the current browser session.
- Seed a preview from Mail, Task, Shipment, Agent Status, or Readiness views.
- Demonstrate redaction warnings for raw email-like text, absolute path-like
  text, credential-like text, and long summaries.
- Show lifecycle mock states: draft preview, Master Control review, route /
  reject / clarify.

Not allowed:
- No durable queue.
- No local JSON or SQLite request records.
- No backend write endpoint.
- No browser persistence.
- No clipboard write as a default action.
- No business source mutation.
- No execution authority.

The prototype must keep the visible wording: "Request only. This will not
execute the action."

## Stage 3.2 Gate

Before any real request queue is implemented, Workflow Creation / Master
Control must approve:
- storage type and path;
- schema and enum values;
- redaction rules;
- retention and archive policy;
- duplicate and stale evidence handling;
- safety tests that prove protected business paths are unchanged;
- routing authority and reviewer role boundaries.

Approved Stage 3.2 gate:
- Storage: local SQLite only.
- DB path: `control_panel/data/manual_action_queue.sqlite3`.
- Journal mode: SQLite default DELETE journal; WAL is not enabled.
- Git hygiene: SQLite DB, journal, WAL/SHM, archive, and backup runtime outputs
  are ignored. `control_panel/data/README.md` remains tracked.
- API: only manual-actions GET/POST/PATCH endpoints are approved.
- Redaction: raw email, absolute path, credential-like text, raw mail body,
  oversized free text, attachment content, and file content must be blocked or
  marked before persistence.
- UI: every queue screen must show request-only language. `request !=
  execution`, `route != done`, and `review != authorization to act` remain
  binding.
- Safety: protected business path mtime/size checks, queue path guard,
  redaction payload tests, duplicate/status transition tests, and browser
  persistence scans are required.

Stage 3.3 operational hardening approval:
- Add filters and derived fields for status, target block, invoice, priority,
  redaction status, source page, test records, stale records, duplicate groups,
  and weekly review.
- Add read-only `GET /api/manual-actions/weekly-review`.
- Improve Review Queue views for Active Requests, Weekly Review, Archive
  Candidates, and Test Records.
- Keep all execution actions disabled or absent.
- Do not implement physical purge, bulk archive, bulk status mutation, auto
  archive, weekly/monthly summary files, WAL, backup, or business writers.

## Open Questions

- Who is allowed to create requests: user only, Master Control only, or both?
- Should request records expire automatically or require manual archive review?
- Should request IDs be human-readable by invoice, or opaque IDs only?
- Should attachments be disallowed entirely in Stage 3?
- What exact data must be redacted before persistence?
