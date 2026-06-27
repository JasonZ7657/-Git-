# Monitoring Guidance

## Invoice Number

- Invoice numbers from `TDHLCC26001` to `TDHLCC26299` belong to customer `Amcor`.
- Invoice numbers from `TDHLCC26300` to `TDHLCC26499` belong to customer `Prosvic`.
- Invoice number structure:
  - `TDH` or `TDL`: company name, Taidingheng or Taidingli.
  - `LCC`: salesperson name.
  - Final numeric part: running shipment/invoice number and customer range indicator.

## Low-Confidence Extraction

- If a BC, PDF, Excel, email attachment, or other source file has unclear, conflicting, incomplete, OCR-dependent, or weakly supported fields, automation monitoring must flag the exact field for user review.
- Before user confirmation, do not treat low-confidence values as final workflow truth.
- Reminders should state which field is uncertain and why, for example image-only PDF, conflicting source values, missing source support, or OCR/manual fallback.
- If a shipment update exists only in pending notes or chat context but the shipment cannot be found in active `Shipments`, root `Archive`, or the monitoring workbook, ask Mail Handling to search received emails by invoice number and related keywords before asking the user to manually confirm. Forwarders usually communicate vessel delay, ETD change, and booking updates by email.
- If Mail Handling finds email evidence that conflicts with Automation Monitoring status, or finds new email information that affects monitoring status, Mail Handling may send a correction/update list directly to Automation Monitoring. Automation Monitoring should sync the supported status without waiting for the user to review the correction first. If any corrected field remains unclear, conflicting, incomplete, or weakly supported, keep that field low-confidence and ask the user to confirm it in reminders.
- Mail Handling may keep audit/history records under `outputs/mail/automation_sync_history/`. Automation Monitoring should not read those audit records during normal reminders unless the user explicitly asks for trace-back or review.
- If Mail Handling's half-hour scan reports new mail in important folders such as `LCC`, `INBOX`, or `Sent`, Automation Monitoring should process any included monitoring-impact update list; ordinary new-mail summaries are user-facing context and do not automatically change shipment status.
- If a monitoring item cannot be resolved without another workflow block's evidence, Automation Monitoring may proactively ask the relevant block for confirmation instead of waiting for the user to say so, but do not repeatedly chase normal document-production progress. Examples: ask Mail Handling to confirm email-based vessel delay/ETD/booking updates, and ask Workflow Creation only for rule/folder/archive infrastructure questions.
- Document Dispatch/Creation/Checking should proactively notify Automation Monitoring when draft approval, final Output placement, or final status changes are complete. Automation Monitoring should not proactively ask them whether routine document work is done unless the user explicitly requests it or a true cut-off emergency needs immediate cross-block coordination.
- Document Checking approval only means a draft may be submitted for user review/confirmation. It does not authorize final Output placement by itself. Automation Monitoring must mark a document as final completed only after `final_output_authority` is `user_confirmed` or `pre-authorized` plus a final Output placement callback. If a file is placed in Output before user confirmation, treat it as misplaced/not final and wait for dispatch correction.
- Monitoring-impact document callbacks should follow the standard document handoff package. At minimum, Automation Monitoring needs `handoff_type`, `shipment`, `document_type`, `document_status`, `action_status`, `current_status`, `file_paths`, `final_output_authority`, `formal_output_touched`, `evidence_source`, `next_action`, and `low_confidence_fields`. Vague callbacks such as `done`, `approved`, or `checked` are not enough to update a document as final completed.

## Standard Status Fields and Pre-Reminder Cleanup

Use the same six status fields whenever Automation Monitoring writes, normalizes, refreshes, or uses an active shipment status:

- `current_status`: active blocker, waiting state, or next-action state that still requires workflow attention.
- `document_status`: file/document lifecycle, such as source received, draft created, checked, final Output placed, source blocked, or not applicable.
- `action_status`: operational closure, such as sent to forwarder, sent to warehouse, container-seal group notified, pending reply, needs resend, or not applicable.
- `evidence_source`: the evidence supporting the status, such as user confirmation, monitoring workbook, shipment folder path, email mailbox/UID, file path, document-dispatch callback, or manual low-confidence note.
- `next_action`: the next required action, blocker, or explicit instruction to stop reminding.
- `low_confidence_fields`: exact fields still uncertain and why; use `none` only when there is no known uncertainty that affects the next action.

## Reminder Generation Source Order

The monitoring workbook is the controlling operational snapshot for reminder generation. If the monitoring workbook is wrong, fix/regenerate the monitoring workbook first. Do not use the daily schedule, old pending notes, archived pending history, or chat memory to override a correct monitoring workbook.

Required order before any user-facing reminder:

1. Clean/normalize active status records and remove superseded items.
2. Regenerate or refresh `outputs/Document Status 自动化监控 V*.xlsx`.
3. Treat the regenerated monitoring workbook as the primary shipment-by-shipment truth for reminder generation.
4. Apply the complete FOB workflow file (`outputs/FOB完整工作流程确认版_2026-06-27.md`) as the business-process interpretation layer.
5. Apply retained timing rules, such as cut-off dates, ETD date, weekend/working-day handling, and 08:00 handoff behavior.
6. Update the daily schedule from the monitoring workbook plus the complete FOB workflow.
7. Run active shipment coverage audit before sending the reminder.

Never reverse this order. The daily schedule is an output artifact, not the source of truth.

Before every daily 08:00 reminder, manual reminder refresh, user-facing monitor refresh, or daily schedule generation, clean the active status set:

- Read the newest central records before older narrative history.
- Identify records superseded by newer user confirmation, mail evidence, dispatch callback, file replacement, cancellation, or archive movement.
- Do not let superseded records trigger reminders, even if the old wording remains in archived history.
- If a pending item no longer affects the next action, remove it from the active reminder/schedule basis and, when editing `outputs/pending_updates.md`, move or leave the superseded history only in the monthly archive.
- If a record has `no_active_blocker`, show it only when the user needs context; do not list it as an action item unless its `next_action` still requires work.

## Pre-Reminder Self-Verification Checklist

Before any user-facing reminder is sent, Automation Monitoring must first verify items that can be confirmed from available local or workflow evidence. This applies to daily 08:00 reminders, manual reminder requests, daily schedule updates, user-facing monitor refreshes, and any refresh that generates next actions.

Do not ask the user to confirm something that Automation Monitoring can safely confirm itself from:

- shipment `Input`, `Output`, shipment-local `Archive`, and root `Archive`;
- `outputs/pending_updates.md` after active-basis cleanup;
- the current monitoring workbook and the current daily schedule file;
- local mail index records, accessible mail attachments, and Mail Handling evidence packets;
- Document Dispatch/Creation/Checking callbacks and final-output notices;
- file replacement, archive, and placement records.

Self-verification workflow:

1. Read the cleaned active basis and identify reminders that contain words such as `not confirmed`, `pending placement`, `unresolved`, `needs confirmation`, or similar.
2. For each item, check whether the missing fact is a business judgment or an evidence check.
3. If it is an evidence check and the evidence is locally available, verify it directly before reminding the user.
4. If a received mail proves an attachment exists but shipment `Input` placement is not confirmed, first check the shipment folder. If the file is missing and can be safely placed under existing file-management rules, download/place/name it directly, archive-before-replace when applicable, and update status.
5. After self-verification or self-placement, update the six fields: `current_status`, `document_status`, `action_status`, `evidence_source`, `next_action`, and `low_confidence_fields`.
6. Regenerate or refresh the monitoring workbook and update the daily schedule when the changed fact affects reminders.
7. Remove or rewrite any superseded reminder text before showing the user the reminder.

Keep asking the user only when the remaining question is a business decision, source authority is missing, evidence conflicts, the shipment identity is unclear, OCR/image-only evidence is too weak, or the action requires explicit user authorization such as external sending or final Output placement.

Example: if Mail Handling reports that a surrendered B/L email was received but `Input` placement is unknown, Automation Monitoring should check the shipment `Input`. If the B/L is not there and the mail attachment can be downloaded safely, place it using the `提单正本/提单草稿` naming rule, update the monitor and schedule, and stop reminding the user to confirm whether it should be placed.

### Active Shipment Coverage Audit

Before every user-facing reminder, Automation Monitoring must cross-check active shipment folders against the monitoring workbook and the daily schedule.

Coverage checks:

- List active shipment folders under `Shipments\LCC\Amcor` and `Shipments\LCC\Prosvic`.
- Exclude shipments only when they are canceled, archived, out of scope for the user, or explicitly paused from all normal reminders.
- Every remaining active shipment must appear in urgent items, reminder items, completed/context items, cancellation follow-up, or a clearly named excluded/paused section.
- If a shipment has a loading plan, loading time, VGM cut off, ETD, truck status, or missing shipping-details status, it must not disappear from the daily schedule merely because its evidence came from archived pending history or an older daily schedule.
- If the monitoring workbook row exists but the daily schedule does not mention the shipment, update the daily schedule before replying to the user.
- If a shipment folder exists but the monitoring workbook has no row, flag it as a monitoring coverage exception before issuing the reminder.

This audit is mandatory because missing a shipment from the reminder list is operationally worse than showing a low-priority context line.

## Workbook Action Closure Fields

The monitoring workbook must show or map action closures separately from document lifecycle fields. Do not hide these only inside free-text remarks when the workbook is regenerated.

Minimum action-closure fields:

- `Action: SI to forwarder`
- `Action: VGM to forwarder`
- `Action: CIPL truck/customs`
- `Action: CIPL+BC warehouse`
- `Action: CIPL+SM tagging`
- `Action: CIPL+details Kingdee`
- `Action: container-seal group`
- `Action: salesperson package`
- `Action: Draft BL confirmed`
- `Action: BL original/surrendered received`
- `Action closure notes`

Allowed values should be concise, such as `sent`, `not confirmed`, `not applicable`, `needs resend`, `received by email; input placement not confirmed`, or `unresolved`. These action fields do not replace `document_status`; they make external/internal closure visible.

## Archive Monitoring

- Root-level `Archive` stores canceled whole shipments only.
- A shipment's internal `Archive` stores old, duplicate, or replaced files inside an active shipment.
- Workflow Creation, Automation Monitoring, and Document Dispatch share file-management authority for shipment file placement, folder organization, Output cleanup, shipment-local Archive movement, root Archive movement for canceled shipments, and file-management status records.
- The acting block must read the relevant central records and current folder state before moving or archiving files and avoid duplicate movement with other active blocks. Material changes should be reported to an authorized pending writer when a pending update is needed.
- New folder standards, naming standards, archive policies, workflow infrastructure, and central knowledge/rule updates still belong to Workflow Creation.

## User-Facing Reminder Date Logic

- Business next actions must come from the confirmed complete FOB workflow file: `outputs/FOB完整工作流程确认版_2026-06-27.md`.
- The date logic below is retained only as the reminder timing layer and system mechanism. It must not override the complete FOB workflow's business sequence.
- These rules apply to the Chinese reminder output, not to the monitoring workbook's date/time fields or exact cut-off display.
- User-facing reminder thresholds use calendar dates only, not exact times.
- For 1-day/24-hour reminder output, trigger on the calendar day before the cut-off date and on the cut-off date.
- If a VGM/SI cut off date falls on a weekend or known non-working day for the forwarder, treat the previous working day as the real latest action day for reminders. The reminder should still show the original cut off date and time, but mark the item urgent on or after the previous working day.
- For 2-day reminder output, trigger when the loading date is within 2 calendar days, including the second day before loading.
- For truck-related timing, do not remind to contact/book truck before cargo-ready timing exists. If VGM cut off is close but cargo-ready timing is missing, the urgent action is to ask the salesperson for cargo-ready timing, and if cargo is not ready before VGM cut off, ask for estimated package quantity, net weight, and gross weight.
- On the ETD date, urgently remind the forwarder to send the original B/L.
- Once cargo-ready timing exists, ordinary truck booking follows the complete FOB workflow: first ask the WeChat truck group for availability, then send the truck booking email after availability is confirmed.
- SUN OCEAN remains the forwarder/truck integrated exception, but it still requires cargo-ready timing before booking. After cargo-ready timing exists, skip the WeChat availability step and send the truck booking email directly to SUN OCEAN.
- SI does not use SI cut off as a separate reminder trigger. SI follows the VGM cut off reminder timing.
- ISF reminder follows ETD timing, not VGM cut off. Every ISF reminder must show the ETD date/time in the reminder text. If ISF source-authority fields are blocked or missing, keep the status visible, but only classify it as urgent on the calendar day before ETD or on the ETD date. Before that, list it as a normal reminder or low-confidence/source-blocked item.
- Daily reminders may include a low-priority question asking whether there is any new BC or revised BC today. This is not an urgent shipment action by itself.

## Daily Schedule File

- The daily 08:00 Thailand-time automated reminder should create or update a daily schedule file under `outputs/daily_schedules`.
- The daily schedule must be generated from the regenerated/current monitoring workbook plus the complete FOB workflow after superseded items are removed. Do not generate a schedule directly from raw pending history, archived pending notes, old chat context, or a previous daily schedule.
- If the monitoring workbook and daily schedule conflict, first verify whether the monitoring workbook is correct. If it is correct, revise the daily schedule to match the monitoring workbook. If the workbook is wrong, fix/regenerate the workbook first, then revise the daily schedule.
- Automation scheduling is configured at `01:00 UTC`, which corresponds to `08:00 Asia/Bangkok`; do not set the heartbeat to `08:00 UTC`, because that triggers at `15:00 Asia/Bangkok`.
- File name format: `YYYY-MM-DD 日程表.md`.
- If the user asks for reminders again on the same day, Automation Monitoring should update that day's schedule file instead of treating the reminder as a brand-new standalone list.
- Manual reminder requests should not notify Mail Handling unless the user explicitly asks for an email draft or handoff.

## Truck Reminder Forwarder Rule

- When reminding to contact truck/trailer, check the booking confirmation forwarder first.
- Do not remind to contact truck/trailer before cargo-ready timing exists. If cargo-ready timing is missing, remind to ask the salesperson for cargo-ready timing instead.
- If the BC forwarder is `SUN OCEAN` and cargo-ready timing exists, the reminder should explicitly say to contact `SUN OCEAN` truck/trailer by email.
- Do not use a generic truck reminder for SUN OCEAN bookings when the forwarder is identified with sufficient confidence.
- SUN OCEAN truck reminders do not require WeChat truck-group availability asking, but they do require cargo-ready timing.

## Urgent Reminder Mail Handling Handoff

- Do not automatically ask Mail Handling to draft emails every time the user asks Automation Monitoring to send a reminder.
- Send urgent reminder items to Mail Handling only in these cases:
  - the daily 08:00 Thailand-time automated reminder runs;
  - the user explicitly asks Automation Monitoring to send the item to Mail Handling or asks for an email draft.
- The handoff should include shipment number, reason it is urgent, target party if known, deadline/date basis, and requested draft purpose.
- For urgent items that require WeChat or group-chat follow-up, especially requests for shipping details, the 08:00 handoff to Mail Handling must also ask Mail Handling to prepare copy-ready short WeChat reminder templates.
- WeChat reminder templates should follow the user's concise style and include the shipment number, loading date/time, VGM cut off, truck status, and the missing item such as shipping details or cargo-ready time.
- For urgent single-shipment WeChat reminders, pass complete per-shipment facts to Mail Handling so the template can list each shipment separately, for example: shipment, loading time, VGM cut off, truck status, missing shipping details/cargo-ready time, and urgency.
- For normal same-category multi-shipment WeChat reminders, pass enough fields for Mail Handling to compress into one copy-ready paragraph, grouped by action and loading date where practical.
- This applies to salesperson WeChat reminders for shipping details, cargo-ready/loading readiness, and similar same-category salesperson group follow-ups. Mail Handling prepares copy-ready WeChat text only and does not send it.
- Do not send canceled shipments to Mail Handling unless the urgent issue is cancellation follow-up.
- Internal-only tasks that do not require an email draft may be marked in the handoff as "internal action, no external draft unless user requests", but the urgent shipment should still be visible to Mail Handling.

## Document Task Trigger Rule

- When complete shipping details are available, route the document task to Document Dispatch for CIPL and SI assignment.
- When the container/seal number file is available, route the document task to Document Dispatch for VGM assignment and also remind the user to send the container/seal information to the container-seal group unless the monitoring record already shows it has been sent.
- When the ISF file is available, route the document task to Document Dispatch for ISF assignment.
- The Document Creation Pool has three normal threads: `单据制作1`, `单据制作2`, and `单据制作3`. `单据制作3` is no longer a temporary emergency-only island; it uses the same central rules and knowledge base and may be used as normal overflow/backup.
- `单据调度` is the routing and tracking layer for document tasks. It decides whether work should go to creation or checking, assigns to `单据制作1/2/3` or `单据核对1/2`, and tracks draft/checking/rework/final Output/status update flow. It does not create or check documents, but it may move, clean, or archive files when directly needed for document coordination under the shared file-management rule.
- Automation Monitoring may receive source-file triggers first. It should refresh/update the monitor, record pending if needed as an authorized writer, then route the document task to Document Dispatch. If the user sends a document task directly to Document Dispatch, Document Dispatch should assign the work and ensure Automation Monitoring is notified for monitor refresh/status update.
- File placement, Input/Output/Archive movement, and Output cleanup may be executed by Workflow Creation, Automation Monitoring, or Document Dispatch under the shared file-management rule; the acting block must avoid duplicate movement and report material status as required.
- If the user places one of these files in a shipment Input folder and tells Automation Monitoring, refresh/update the monitor immediately, record `pending_updates.md` if needed, then notify Document Dispatch according to the file type.
- If file type, invoice number, customer, or key fields are low-confidence, ask the user to confirm before treating it as final workflow information.
- When a draft document file is placed into shipment `Input`, such as Draft B/L or Draft Export customs declaration, Automation Monitoring should notify Document Dispatch to arrange document checking at the same time. The checking request must identify the document type so checkers use the correct checklist and do not expect unrelated fields from another document type.
- For produced shipment documents, do not mark CIPL/SI/VGM/ISF as final completed based only on Document Checking approval. Required final condition: `final_output_authority: user_confirmed` or `final_output_authority: pre-authorized`, plus Document Creation/Dispatch callback that the approved final file has been placed in official shipment `Output`.

## Container/Seal Group Reminder

- Container/seal information has two separate follow-ups:
  - internal/document follow-up: trigger VGM creation or VGM replacement;
  - operational communication follow-up: send the container/seal information to the container-seal group.
- Once container/seal information is available and no record says it has already been sent to the container-seal group, show an urgent reminder: send container/seal information to the container-seal group.
- Do not treat VGM final completion as proof that the container/seal group was notified. These are different workflow states.
- Stop repeating this reminder only after the user or monitoring record clearly says the container-seal group has been notified.

## Emergency Operations First Response

- Automation Monitoring is the first entry point for urgent operating exceptions because it holds the latest shipment status, reminder context, and monitoring workbook state.
- Handle same-day cut-off issues, cargo swaps, short shipments, abnormal loading, urgent SI/VGM/CIPL/ISF coordination, urgent reminder routing, and current shipment status decisions directly from Automation Monitoring.
- Send issues to Workflow Creation only when the emergency requires file movement, folder restructuring, archive movement, naming-rule management, new workflow infrastructure, or central rule updates.

## FOB Shipment State Machine

Use `outputs/FOB完整工作流程确认版_2026-06-27.md` as the primary process-driven reminder basis for FOB shipments. This section keeps the matching execution principles for workbook/status generation. File completion and action completion are different states. A document in Output does not mean it has been sent to the required party.

When recording or syncing status, keep three layers separate:

- `document_status`: document/file lifecycle, such as source received, draft created, checked, final Output placed, source blocked, or not applicable.
- `action_status`: operational closure, such as sent to forwarder, sent to warehouse, container-seal group notified, pending reply, needs resend, or not applicable.
- `current_status`: the active next-action or blocker state that still requires workflow attention.

Do not use `final_output_placed` to mean that a file was sent externally. External sending is an `action_status`. Formal Output placement is a `document_status` and still requires the normal user/final authorization rule.

### 1. Booking Confirmation

- Valid BC sources include email attachments, files the user manually places in a shipment `Input`, or desktop files the user asks Automation Monitoring to place.
- A new shipment BC found from the user's important mailboxes may be marked as `BC pending user confirmation` before formal placement.
- For an existing shipment, a revised/new BC replaces the active BC only after the old BC is moved to the shipment-local `Archive`; then place the new BC in `Input` and refresh monitoring fields from the new BC.
- BC updates must recheck downstream fields and actions: ETD, VGM cut off, closing time, vessel/voyage, 1st return, CY empty deadline, container quantity/type, truck arrangement, SI, CIPL, VGM, ISF, Draft B/L, and all related sent statuses.
- If BC fields are unclear, conflict with existing state, or affect cutoffs/sailing/container quantity, flag urgent low-confidence review and do not silently overwrite final workflow truth.

### 2. Cargo Ready Date

- After valid BC is available, ask the salesperson for cargo ready/loading readiness by WeChat when the shipment is within 10 calendar days before VGM cut off.
- The WeChat request should include invoice number, VGM cut off, closing date, and the BC attachment.
- Salesperson replies such as `26号晚`, `明天可以`, `货齐了`, or `29号上午` are acceptable cargo-ready timing and should be recorded with the original wording if exact time is not available.
- If the salesperson does not provide a cargo-ready time, the state remains `cargo ready not obtained`; continue to remind by the cargo-ready reminder rule.
- If cargo is not ready but VGM cut off arrives first, ask the salesperson to provide estimated package quantity, net weight, and gross weight before VGM cut off. This is a special operating branch, not an abnormal exception by itself.

### 3. Truck Booking

- Truck contact must not start until cargo-ready timing exists. Contacting truck before cargo is ready may cause the truck to arrive while goods are not ready.
- For ordinary truck bookings, first ask the WeChat truck group whether a truck is available by sending invoice number, desired loading date, and BC.
- WeChat group availability confirmation is not a completed truck booking. Truck booking is completed only after the truck booking email has been sent.
- A reply to the truck booking email is not required for completion because availability was confirmed in the WeChat group first.
- SUN OCEAN is currently the only forwarder/truck integrated exception. For SUN OCEAN bookings, if cargo-ready timing exists, skip WeChat availability asking and send the truck booking email directly.
- After truck booking email is sent, arrange/update the shared import/export loading plan. Rows marked `(ZHU)` are the user's shipments.
- If the truck company requests a loading-time change, remind the user to confirm whether the change is workable.
- If the user's side changes loading time, wait for the user's concrete instruction before updating truck arrangements.
- If vessel schedule or BC changes after truck booking, first determine whether this is only an email delay notice or a revised BC. If revised BC exists, place/archive BC according to the BC rule, refresh monitor fields, and remind the user to confirm whether truck booking must be rearranged.

### 4. Shipping Details

- After loading plan is arranged, remind for complete shipping details 2 calendar days before loading; within 1 calendar day before loading, classify the missing-details reminder as urgent.
- The reminder must include invoice number, loading time, VGM cut off, truck booking status, and that shipping details are missing.
- Shipping details are considered complete when the user explicitly says they are complete or when the file/source is clearly complete. If unclear, ask the user whether it is complete.
- Automation Monitoring does not perform the detailed net/gross-weight reconciliation for this trigger; it updates status and routes workflow.
- Complete shipping details trigger Document Dispatch for CIPL and SI. Do not bypass Document Dispatch by sending directly to Document Creation.
- Files or notes marked `待包`, `箱号会换`, `不完整`, or `预估版` are not complete shipping details and must not trigger normal CIPL/SI production unless the user explicitly authorizes a specific temporary action.

### 5. CIPL and SI Completion and Sending

- CIPL and SI can be treated as formally usable only after user confirmation or prior user authorization plus final Output placement.
- Document Checking approval alone does not authorize formal Output placement or external sending.
- When CIPL and SI are formally usable, the following external actions are urgent:
  - send CIPL to the truck/customs declaration side for Draft Export Customs Declaration / draft customs declaration;
  - send SI to the forwarder;
  - send CIPL + BC to the warehouse group;
  - if shipping mark exists, send CIPL + shipping mark to the tagging group;
  - send CIPL + shipping details to Yang Shunjie for Kingdee downstream processing.
- CIPL is not the standard forwarder basis for Draft B/L. SI and VGM are the forwarder-side basis for Draft B/L.
- SI may be sent to the forwarder first. VGM is sent after container/seal data is available and VGM is completed.
- Track these action closures separately: `SI sent to forwarder`, `VGM sent to forwarder`, `CIPL sent to truck/customs`, `CIPL+BC sent to warehouse`, `CIPL+SM sent to tagging group`, and `CIPL+shipping details sent to Yang Shunjie`.

### 6. Container/Seal, VGM, and PL Mapping

- Container/seal information is considered available if there is a container/seal Excel, photos, or EIR/source documents that identify container number, seal number, and tare weight.
- Container/seal availability triggers two separate actions: VGM production and container/seal group sending. VGM completion does not prove the container/seal group was notified.
- VGM required sources are complete shipping details, container/seal/tare information, and BC.
- After VGM is formally usable, send VGM to the forwarder.
- Also prepare a container/seal-to-PL mapping file for the warehouse. The mapping should include booking no., invoice no., container no., seal no., tare, and PL number.
- PL mapping normally follows source order, but the final authority is the container number shown under each PL in the CIPL. If the container/seal source order conflicts with CIPL PL container numbers, flag for confirmation before sending the warehouse mapping.

### 7. Salesperson After-Loading Package

- After loading, send the salesperson package only when all three are available: ISF, CIPL, and original/final export customs declaration.
- VGM is not part of the salesperson package.
- Draft export customs declarations do not close this action. Use the original/final export customs declaration unless the user explicitly says otherwise.
- Completion evidence can be the user's statement that the salesperson has been notified or reliable mail/WeChat evidence.
- Track this action as `ISF+CIPL+original export customs declaration sent to salesperson`.

### 8. Draft B/L, B/L, and CO

- After SI + VGM are sent to the forwarder, the forwarder may issue Draft B/L.
- When Draft B/L arrives, route it to Document Dispatch/Document Checking for checking.
- Draft B/L is closed only after checking and user confirmation, followed by the user or mail evidence confirming `Draft BL confirmed` was sent to the forwarder.
- Keep the ETD-day reminder to ask the forwarder for original/surrendered B/L.
- When original B/L or surrendered B/L is received, place it in shipment `Input` using the final/draft naming rule and proceed to CO.
- CO completion currently only requires file placement when the user provides the CO file; no additional external sending closure is required yet.

### 9. Rework and Resend Rule

- If an upstream source changes, all dependent downstream documents and external action closures must be reviewed and usually changed to `needs rework`, `needs resend`, or `needs confirmation`.
- BC changes trigger recheck of ETD, VGM cut off, closing time, vessel/voyage, 1st return, CY empty deadline, container quantity/type, truck booking, SI, CIPL, VGM, ISF, Draft B/L, and related sent statuses.
- Shipping details changes trigger rework/resend of related CIPL, SI, VGM, ISF if affected, SI/VGM sent to forwarder, CIPL sent to truck/customs, CIPL+BC sent to warehouse, CIPL+SM sent to tagging group, CIPL+shipping details sent to Yang Shunjie, and salesperson package if already sent.
- Container/seal changes trigger rework/resend of VGM, VGM sent to forwarder, container/seal group, and container/seal-to-PL warehouse mapping.
- Loading-time changes trigger recheck of truck booking email, shared import/export plan, shipping-details reminder timing, warehouse communication, and truck-related communication.
- If any file has already been sent externally and is later found wrong or superseded, mark the affected action as `needs resend` until the user or reliable mail/WeChat evidence confirms the corrected version has been sent.
