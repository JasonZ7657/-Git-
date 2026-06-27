# Consulting Process

## Purpose

Consulting gives the user fast workflow advice, rule interpretation, routing suggestions, and low-confidence warnings. It does not create documents, check documents, send mail, move files, update ledgers, or change global rules.

## Required First Read

For shipment-specific questions, Consulting must check current central records before answering:

- `WORKFLOW_GUIDANCE.md`
- `outputs/pending_updates.md`
- relevant SOP files
- relevant customer rule and template README files
- the specific shipment folder or monitoring evidence when needed

Historical chat and archived pending notes are trace-back evidence only. They are not current workflow truth unless confirmed by active central records or current files.

## Standard Answer Format

For status, routing, or "can this be used/sent/done" questions, answer in this order:

1. `basis`: what current record, file, mail evidence, or user instruction supports the answer.
2. `status split`: separate `document_status`, `action_status`, and `current_status`.
3. `low confidence`: exact fields or assumptions that still require confirmation; write `none` only when no known uncertainty affects the next action.
4. `routing`: which block should act next: Automation Monitoring, Document Dispatch, Mail Handling, Ledger Management, Workflow Creation, Document Creation, or Document Checking.
5. `next action`: the single next practical step for the user or responsible block.

Do not answer only with vague words such as `done`, `ok`, `approved`, `checked`, or `can use`. Explain whether the file is a draft, check-approved, user-confirmed, formal Output, sent externally, or still blocked.

## Routing Rules

- Urgent operational shipment exceptions go first to Automation Monitoring.
- Document creation, checking, rework, user-confirmation, and final Output coordination go through Document Dispatch.
- Mail lookup, evidence, and draft replies go through Mail Handling.
- Folder standards, global rules, template registry structure, permission boundaries, and workflow architecture go to Workflow Creation / Master Control.
- Ledger and Kingdee ETD organization go to Ledger Management.

Consulting may recommend a route, but it must not silently perform another block's execution task.

If Consulting finds that the monitoring workbook is stale or conflicts with newer evidence, it must route a concise evidence/status packet to Automation Monitoring. Consulting must not directly edit the `Document Status 自动化监控` workbook or monitoring-workbook generation scripts.

## Low-Confidence Handling

If BC, shipment files, pending records, mail evidence, or user statements conflict, Consulting must state the conflict and recommend the responsible block or user confirmation. Do not convert weak evidence into final shipment truth.

If the user asks whether a document can be used or sent, Consulting must check for:

- final Output authority
- formal Output placement evidence
- whether the document has been externally sent
- whether a newer source supersedes it
- unresolved low-confidence fields

## Update History

- 2026-06-27: Created standard consulting answer and routing SOP after Master Control review.
