# Mail Pool Process

## Purpose

Define the pool-level rule entry for Mail Handling and mail scanning/indexing automation.

Detailed mail communication rules remain in `SOP Library/MAIL_COMMUNICATION_PROCESS.md`. This file defines mail-pool ownership and shared evidence behavior.

## Rule Authority

Only Workflow Creation / Master Control and the Mail Pool may edit this file.

Other blocks may propose changes through Workflow Creation or Mail Handling, but they must not directly edit this pool rule.

## Pool Members

- Mail Handling thread.
- Mail scanning/indexing automation.

## Required Shared Sources

Before mail evidence or reminder-related work, the Mail Pool must read the relevant central records:

- `WORKFLOW_GUIDANCE.md`
- `SOP Library/WORK_POOL_PROCESS.md`
- `SOP Library/MAIL_COMMUNICATION_PROCESS.md`
- local mail index guidance and current index outputs when applicable
- `outputs/pending_updates.md` when active status may affect monitoring or reminders
- relevant shipment folder when attachment placement or file evidence is involved

## Mail Evidence Rule

Mail Pool must state what the mail proves and what it does not prove.

An email attachment proves receipt, not shipment-folder placement, checking approval, user confirmation, or final Output authority.

A sent email proves an external/internal action, not document validity unless the document also has final Output authority and placement evidence.

## Non-Authority

Mail Pool must not directly edit:

- `WORKFLOW_GUIDANCE.md`
- `outputs/pending_updates.md`, unless a separate explicit rule grants a specific automation that permission
- `Document Status 自动化监控` workbook files
- monitoring workbook generation scripts

Monitoring-impact evidence must be sent to Automation Monitoring as a Mail Evidence Sync Packet.

## Update History

- 2026-06-27: Created pool-level rule entry for Mail Pool.
