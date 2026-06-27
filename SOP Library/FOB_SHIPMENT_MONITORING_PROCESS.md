# FOB Shipment Monitoring Process

## Purpose

Define the durable cross-block SOP for FOB shipment monitoring, document-action closure, and downstream rework/resend control.

Detailed reminder thresholds, state names, truck branches, and executable monitoring logic are maintained in `outputs/monitoring_guidance.md`. This SOP records the stable workflow principles that other blocks must understand.

## Trigger Condition

Use this SOP when a FOB shipment has a booking confirmation, revised booking confirmation, shipping details, container/seal/tare source, loading-time update, document output, draft B/L, B/L, CO, or any external sending status that affects shipment progress.

## Responsible Workspaces

- Automation Monitoring: owns the detailed FOB state machine, reminders, monitoring workbook files, monitoring workbook generation scripts, workbook refresh/replacement, and action-closure visibility.
- Document Dispatch: routes document creation/checking tasks and reports final document states back to Automation Monitoring.
- Document Creation: creates documents only through the approved document workflow and reports drafts, blockers, final placement, and source dependencies back to Document Dispatch.
- Document Checking: checks drafts and source consistency; approval is not final Output permission.
- Mail Handling: provides read-only email evidence, draft replies, and sending-status evidence when requested or when monitoring-impact mail is found.
- Workflow Creation / Master Control: owns global rules, SOP structure, folder standards, and conflict cleanup.

## Monitoring Workbook Ownership

Automation Monitoring is the only block that may directly edit, refresh, replace, or version the `Document Status 自动化监控` workbook and its generation scripts.

Other blocks, including Workflow Creation / Master Control, may define global principles, review structure requirements, or report evidence. They must not directly patch workbook cells or generation-script logic. When they find a stale status, new evidence, or a correction, they should send Automation Monitoring a standard evidence/status packet with:

- shipment identity
- `current_status`
- `document_status`
- `action_status`
- `evidence_source`
- `next_action`
- `low_confidence_fields`

Automation Monitoring then reconciles the evidence and refreshes or replaces the workbook as needed. If the active workbook is locked, Automation Monitoring may create a versioned replacement workbook and report the new path.

## Core Principles

1. File completion is not action completion.

   A file existing in `Input`, formal `Output`, or a pending-check staging folder does not prove that the required party has received it. Monitoring must track document/file status separately from sent/notified action status.

2. Document final usability requires final authority.

   CIPL, SI, VGM, and ISF are formally usable only after user confirmation or prior final-placement authorization plus final `Output` placement. Document Checking approval alone means the draft is ready for user confirmation.

3. Complete shipping details trigger CIPL and SI.

   Complete shipping details route to Document Dispatch for CIPL and SI. Files or notes marked as pending, incomplete, estimated, packaging not final, or container number changing must not trigger normal CIPL/SI production unless the user explicitly authorizes a temporary action.

4. Container/seal availability creates two separate actions.

   Container/seal/tare information triggers VGM production and a separate reminder to send container/seal information to the container-seal group. VGM completion does not prove the container-seal group was notified.

5. SI/VGM forwarder sending and CIPL truck/customs sending are separate closures.

   SI and VGM are sent to the forwarder as the Draft B/L basis. CIPL is not a Draft B/L basis. CIPL is sent to the truck/customs side for Draft Export Customs Declaration / draft customs declaration. VGM may be sent separately after container/seal/tare information is available and the VGM is formally usable.

6. After-loading salesperson package has a fixed document set.

   The standard after-loading salesperson package is ISF + CIPL + original/final export customs declaration. VGM is not part of this package. A draft export customs declaration does not close the action unless the user explicitly authorizes it.

7. Draft B/L and draft export customs declarations require checking.

   When a draft B/L or draft export customs declaration arrives, route it to Document Dispatch / Document Checking with the correct document type. Do not check it as if it were CIPL, SI, VGM, or ISF.

8. Upstream changes reset dependent downstream confidence.

   Revised BC, revised shipping details, changed container/seal/tare, changed loading time, or changed vessel/cut-off data must trigger review of dependent documents and sent actions. Affected items should be marked or treated as needs rework, needs resend, or needs confirmation until resolved.

## External Action Closure Examples

Track these as separate action states when they apply:

- SI sent to forwarder
- VGM sent to forwarder
- CIPL sent to truck/customs side for draft export customs declaration
- CIPL + BC sent to warehouse group
- CIPL + shipping mark sent to tagging group
- CIPL + shipping details sent to Kingdee downstream processing
- container/seal information sent to container-seal group
- ISF + CIPL + original/final export customs declaration sent to salesperson
- Draft B/L confirmed to forwarder

The monitoring workbook should expose or map these action states as separate fields, not only as remarks. A completed document file does not close any of these actions unless there is user, mail, WeChat, or other reliable sending evidence.

## Standard Status Fields

When reporting, recording, syncing, or using FOB shipment status for reminders or schedule generation, use these six fields:

- `current_status`: active blocker, waiting state, or next-action state.
- `document_status`: file/document lifecycle, such as source received, draft created, checked, final Output placed, source blocked, or not applicable.
- `action_status`: external/internal action closure, such as sent to forwarder, sent to warehouse, container-seal group notified, pending reply, needs resend, or not applicable.
- `evidence_source`: user confirmation, monitoring workbook, shipment folder path, email mailbox/UID, file path, Document Dispatch callback, or other supporting evidence.
- `next_action`: next required action, blocker, or explicit stop-reminding instruction.
- `low_confidence_fields`: exact fields still uncertain and why; use `none` only when no known uncertainty affects the next action.

Before daily reminders, manual reminder refreshes, monitor refreshes that generate user-facing next actions, or daily schedule generation, Automation Monitoring must clean the active basis. Newer user confirmation, mail evidence, Document Dispatch callback, file replacement, cancellation, or archive movement overrides older active wording. Superseded records must not trigger reminders or schedule items.

## Pre-Reminder Self-Verification

Before sending a user-facing reminder, Automation Monitoring must actively verify facts it can check itself. This applies to the daily 08:00 reminder, manual reminder requests, schedule-table generation, and any monitor refresh that produces user-facing next actions.

Automation Monitoring should check available local evidence before asking the user:

- shipment `Input`, `Output`, and shipment-local `Archive`
- root `Archive` for canceled shipments
- `outputs/pending_updates.md` and cleaned active pending basis
- current monitoring workbook and current daily schedule files
- local mail index evidence and already accessible mail attachments
- document-dispatch callbacks, final-output notices, and file replacement records

If a file was received by email but file placement is the unresolved question, Automation Monitoring should check the matching shipment folder first. If the attachment can be safely placed under existing file-management rules, Automation Monitoring should place/name/archive-before-replace as appropriate, update the active basis and monitoring output, and remove the obsolete reminder. Do not ask the user whether Automation Monitoring should perform a routine file-placement check that it is authorized and able to perform.

Self-verification must not override the low-confidence gate. Ask the user when the evidence is missing, conflicting, OCR-dependent, shipment identity is unclear, the source authority is unsupported, the action requires external sending approval, or formal `Output` placement/final document authority is involved.

After self-verification, update the six status fields before generating reminders: `current_status`, `document_status`, `action_status`, `evidence_source`, `next_action`, and `low_confidence_fields`. Superseded reminders should be removed from user-facing output and kept only as archive/history when needed.

## Low-Confidence Handling

If the shipment identity, document type, source completeness, sent-status evidence, revised-source authority, or dependent rework impact is unclear, treat the field as low confidence and ask the user or the responsible block to confirm before closing the state.

## Handoff Targets

- Source file arrives or changes: Automation Monitoring refreshes status and routes document triggers to Document Dispatch.
- Document draft created: Document Creation reports to Document Dispatch with file path, source basis, self-check, blockers, and low-confidence fields.
- Draft checked: Document Checking reports to Document Dispatch; user confirmation is still required unless already authorized.
- Final document placed in Output: Document Creation or Document Dispatch notifies Automation Monitoring for monitoring/status update and pool sync.
- Sending evidence found in mail: Mail Handling reports monitoring-impact evidence to Automation Monitoring.

## Update History

- 2026-06-27: Added pre-reminder self-verification rule so Automation Monitoring checks self-verifiable local evidence before asking the user.
- 2026-06-27: Added standard status fields and pre-reminder cleanup rule for FOB monitoring handoffs.
- 2026-06-27: Created from the user-approved FOB shipment state-machine review. Detailed execution logic remains in `outputs/monitoring_guidance.md`; this SOP keeps the reusable cross-block rules.
