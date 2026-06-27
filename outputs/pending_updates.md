# Pending Updates

This file is the active temporary status board. It should contain only records that can still affect the next action.

Historical June 2026 pending content was archived to `outputs/pending_archive/2026-06.md` during the P0 cleanup on 2026-06-26. Monthly archives preserve history, but daily workflow execution should use this file plus the central source-of-truth files.

## Status Values

Use `current_status` instead of inferring state from older narrative history.

Use status fields by layer. New active items and any item touched, refreshed, normalized, or used as a reminder/dispatch basis must include all six standard fields.

- `current_status`: active blocker, waiting state, or next-action state that still needs workflow attention.
- `document_status`: document/file lifecycle, such as draft, checked, final Output placed, source blocked, or not applicable.
- `action_status`: operational closure, such as sent, not sent, pending reply, needs resend, or not applicable.

Standard active item fields:

- `current_status`: active blocker, waiting state, or next-action state.
- `document_status`: file/document lifecycle.
- `action_status`: external/internal action closure.
- `evidence_source`: user confirmation, monitoring workbook, shipment folder path, email mailbox/UID, file path, document-dispatch callback, or other supporting evidence.
- `next_action`: the next required action, blocker, or explicit stop-reminding instruction.
- `low_confidence_fields`: exact fields still uncertain and why; use `none` only when no known uncertainty affects the next action.

Document-flow active items must also include `final_output_authority`: `none`, `user_confirmed`, or `pre-authorized`. If this value is missing or unclear, treat it as `none`. Checking approval alone must be recorded as `checking_approved_pending_user`, not `final_output_placed`.

Document-flow active items created from a creation/checking/dispatch handoff should preserve the standard handoff package fields when they affect the next action:

- `handoff_type`
- `file_paths`
- `self_check_note_path`
- `key_values`
- `blocker_or_error_card`
- `formal_output_touched`

Do not use vague active records such as only `done`, `approved`, `checked`, or `completed`. If the item affects next action, record the specific status, evidence, blocker, and next step.

Legacy `source` can be treated as `evidence_source`, and legacy `confidence` can be treated as supporting context for `low_confidence_fields` only while reading untouched legacy items. As soon as an item is edited, refreshed by new evidence, used for reminders, or used for dispatch, normalize it into the six standard fields before relying on it.

Before daily reminders, manual reminder refreshes, user-facing monitor refreshes, daily schedule generation, or dispatch decisions, clean the active basis first:

- Superseded records should not drive reminders.
- Newer user confirmation, mail evidence, document-dispatch callback, file replacement, cancellation, or archive movement overrides older active wording.
- Items that no longer affect the next action should be removed from active reminders and, when editing this file, moved to or left only in the monthly archive.
- Daily schedules and reminder lists must be generated only from this cleaned active basis, not raw pending history or archived pending notes.

Allowed document-flow statuses:

- `draft_created`
- `checking_requested`
- `checking_approved_pending_user`
- `user_rework_requested`
- `user_confirmed_pending_final_placement`
- `final_output_placed`
- `misplaced_withdrawn_not_final`
- `blocked`
- `no_active_blocker`

## Active Items

- 2026-06-27 | Company loading plan active reminder basis
  owner: Automation Monitoring
  current_status: active_follow_up
  document_status: company loading plan evidence retained for remaining shipments
  action_status: loading plan times need reminder follow-up
  evidence_source: Company loading plan image provided earlier and retained in archived schedule basis; active remaining ZHU shipments include TDHLCC26052, TDHLCC26055, TDHLCC26057, TDHLCC26340, and TDHLCC26341.
  next_action: Use these loading plan times in reminders until superseded: TDHLCC26052 2026-07-01 11:00-12:00; TDHLCC26055 2026-07-01 13:00-14:00; TDHLCC26057 2026-07-01 14:00-15:00; TDHLCC26340 2026-07-02 13:30-15:00; TDHLCC26341 2026-07-02 11:00-12:30. This item supersedes omission from the 2026-06-27 schedule.
  low_confidence_fields: none for loading plan times as reminders; exact changes should be updated if the user provides a newer company loading plan.

- 2026-06-27 | TDHLCC26340 | SUN OCEAN truck email sent
  owner: Automation Monitoring / Mail Handling
  current_status: no_active_blocker
  document_status: not applicable
  action_status: truck booking email sent to SUN OCEAN/Fang
  evidence_source: Prior Mail Handling evidence retained from 2026-06-25; user sent SUN OCEAN truck booking email to Fang for 3*20GP, loading 2026-07-02 13:30-15:00, VGM cut-off 2026-07-02 15:00, closing 2026-07-03 21:00.
  next_action: Treat TDHLCC26340 truck booking as completed; do not ask user to book truck again. Continue reminders for missing shipping details and later container/seal/VGM actions.
  low_confidence_fields: none for truck email sent status

- 2026-06-27 | TDHLCC26341 | Loading time update mail evidence only
  owner: Automation Monitoring / Mail Handling
  current_status: active_follow_up
  document_status: revised BC/vessel delay and loading-time email evidence found; no shipping details document evidence found
  action_status: truck booking status should rely on monitoring/WeChat basis, not mail evidence; no separate TDHLCC26341 truck booking email found in mail index
  evidence_source: Mail Handling full active-shipment review on 2026-06-27; LCC UID 1776305854 revised BC/vessel delay new ETD 2026-07-08; LCC UID 1776304223 revised loading time 2026-07-02 11:00-12:30.
  next_action: Keep TDHLCC26341 loading time as 2026-07-02 11:00-12:30 and continue missing shipping-details reminder. Do not use mail evidence alone to newly claim a separate truck booking email was sent.
  low_confidence_fields: explicit truck booking email for TDHLCC26341 not found in mail index; truck status depends on monitoring/WeChat basis.

- 2026-06-27 | TDHLCC26336/TDHLCC26337/TDHLCC26338 | Salesperson cargo-ready/loading reply
  owner: Automation Monitoring
  current_status: active_follow_up
  document_status: not applicable
  action_status: cargo-ready/loading reply received from salesperson; truck booking not yet completed for these three shipments
  evidence_source: User-provided WeChat conversation on 2026-06-27: Elaine/LCC said `336/337可以3号装`; `338可以5号或者6号吗？或者明天我再核算一下`; user replied that return cutoff `2026-07-07 before 07:00` is theoretically possible, but package quantity/net weight/gross weight still need to be estimated before VGM cut off, so TDHLCC26338 waits for Elaine's recalculation tomorrow before scheduling.
  next_action: For TDHLCC26336 and TDHLCC26337, record cargo-ready/loading basis as 2026-07-03 and proceed to truck-booking workflow according to the complete FOB process. For TDHLCC26338, do not book truck yet; wait for Elaine's recalculation tomorrow and remind for estimated package quantity, net weight, and gross weight before VGM cut off if final details are not ready.
  low_confidence_fields: TDHLCC26336/TDHLCC26337 exact loading time on 2026-07-03 is not yet specified; TDHLCC26338 loading date is not confirmed and remains pending Elaine's recalculation.

- 2026-06-27 | TDHLCC26052 | SI rework draft sent to checking; CIPL VGM ISF source blocked
  owner: Document Dispatch
  current_status: SI_rework_draft_sent_to_document_checking_1; CIPL_VGM_ISF_waiting_source_or_user_confirmation
  document_status: SI template compliance rework draft created and dispatched to Document Checking 1; CIPL source blocked; VGM source blocked; ISF source blocked; no formal Output placement
  action_status: no external sending action
  evidence_source: Document Creation 1 rework handoff on 2026-06-27; new SI rework draft `Shipments\LCC\Amcor\TDHLCC26052 AMCOR 2x20GP\Output\待检查\SI TDHLCC26052 template compliance rework draft check.xlsx`; rework self-check note `Shipments\LCC\Amcor\TDHLCC26052 AMCOR 2x20GP\Output\待检查\TDHLCC26052 SI template compliance rework self-check note.md`; checking task sent to Document Checking 1 thread `019ef77c-8a08-76b2-9cbd-30c70f51a7b2`.
  next_action: Wait for Document Checking 1 SI rework Checking Handoff Package. If SI passes, submit to user confirmation because final_output_authority remains none and Amcor is provisional_first_use. Ask user/source owner for CIPL final price/LME/MJP/FAB/amount authority, VGM container/seal/tare source, and ISF HBL/House SCAC authority before assigning those documents again.
  low_confidence_fields: Amcor SI template suitability is provisional_first_use; SI Notify Party blank; SI Final Destination OSHKOSH vs BC place of delivery CHICAGO; SI CBM 36 vs packing notice cell 18; CIPL price/LME/amount source incomplete; VGM container/seal/tare missing; ISF HBL/House SCAC missing.
  final_output_authority: none
  formal_output_touched: no

- 2026-06-27 | TDHLCC26052/TDHLCC26055/TDHLCC26057 | Truck booking mail acknowledged
  owner: Automation Monitoring / Mail Handling
  current_status: no_active_blocker
  document_status: not applicable for shipping details or final documents
  action_status: truck booking emails sent and acknowledged by K-Apex for TDHLCC26052, TDHLCC26055, and TDHLCC26057
  evidence_source: Mail Handling full active-shipment review on 2026-06-27; TDHLCC26052 LCC UID 1776304208 truck booking sent and LCC UID 1776305837 K-Apex `Well noted`; TDHLCC26055 LCC UID 1776304206 truck booking sent and LCC UID 1776305846 K-Apex `Well noted`; TDHLCC26057 LCC UID 1776304207 truck booking sent and LCC UID 1776305845 K-Apex `Well noted`.
  next_action: Stop/remediate any reminder that says these three shipments still need truck booking. Continue document/source reminders: TDHLCC26052 SI draft checking and CIPL/VGM/ISF blockers; TDHLCC26055 Amcor first-use/price/container-seal blockers; TDHLCC26057 missing shipping details.
  low_confidence_fields: no new mail evidence for TDHLCC26057 shipping details; no final price/LME/container-seal/tare evidence for TDHLCC26055.

- 2026-06-27 | TDHLCC26326 | Vessel delay ETD confirmed by email evidence
  owner: Automation Monitoring / Mail Handling
  current_status: out_of_scope_not_user_shipment
  document_status: not applicable
  action_status: no action for Automation Monitoring / ZHU line
  evidence_source: User clarified on 2026-06-27 that this shipment is not hers and is addressed to Puff; prior Mail Handling evidence only confirmed the vessel-delay email, not ZHU ownership.
  next_action: Exclude TDHLCC26326 from user-facing reminders and active monitoring for ZHU/LCC unless the user later explicitly says it is her shipment.
  low_confidence_fields: none for out-of-scope ownership after user clarification

- 2026-06-27 | TDHLCC26329 | Draft B/L confirmed by sent email
  owner: Automation Monitoring / Mail Handling
  current_status: no_active_blocker
  document_status: Draft B/L checked and user/forwarder-confirmed by sent-mail evidence
  action_status: Draft B/L confirmation sent to forwarder
  next_action: Stop asking the user to confirm the Draft B/L overall or the `BANGKOK / laden on board date 2026-06-30` as a blocker. Sent-mail evidence confirms the revised Draft B/L as a whole. Keep only a note that the date/place field was accepted by inference from whole-draft confirmation, not repeated word-for-word in the reply body.
  evidence_source: Mail Handling evidence sync; Sent UID 1776306029, 2026-06-26T10:11:57+08:00, From Jianong Zhu to FANG, same thread, body summary `Dear Fang, Draft BL confirmed. Thank you!`
  low_confidence_fields: none for revised Draft B/L whole-document confirmation; BANGKOK / laden-on-board date 2026-06-30 was accepted by inference from whole-draft confirmation rather than word-for-word field restatement.

- 2026-06-27 | TDHLCC26331 | Booking cancellation request sent
  owner: Automation Monitoring / Mail Handling
  current_status: blocked
  document_status: not applicable
  action_status: booking cancellation requested; truck cancellation completed
  next_action: Wait for M+R/Chanidda to confirm booking cancellation completion and whether any cancellation fee/charge applies. Do not remind VGM/SI/CIPL/ISF/loading/truck. Truck booking cancellation is already confirmed completed by CIMC.
  evidence_source: Mail Handling evidence sync; Sent UID 1776306205 cancellation request to M+R/Chanidda; Sent UID 1776306204 truck cancellation to CIMC; LCC UID 1776306207 CIMC replied "Noted, Already cancelled TDHLCC26331."
  low_confidence_fields: M+R/Chanidda booking cancellation completion and cancellation fee/charge reply not yet received.

- 2026-06-27 | TDHLCC26332 | Booking cancellation request sent
  owner: Automation Monitoring / Mail Handling
  current_status: blocked
  document_status: not applicable
  action_status: booking cancellation requested
  next_action: Wait for M+R/Chanidda to confirm booking cancellation completion and whether any cancellation fee/charge applies. Do not remind VGM/SI/CIPL/ISF/loading/truck.
  evidence_source: Mail Handling evidence sync; Sent UID 1776306206 cancellation request to M+R/Chanidda.
  low_confidence_fields: M+R/Chanidda booking cancellation completion and cancellation fee/charge reply not yet received.

- 2026-06-27 | TDHLCC26328 | Mail evidence action closure
  owner: Automation Monitoring / Mail Handling
  current_status: no_active_mail_evidence_blocker
  document_status: surrendered B/L received by email and appears landed in Input as `TDHLCC26328 SURRENDER BL BKKM30717000 TH26E0661.pdf`; sent-mail evidence does not prove document validity or final Output authority
  action_status: SI+CIPL sent to SUN OCEAN/export03 historically; VGM sent to Fang; Draft B/L confirmed; ISF sent; surrendered B/L received
  evidence_source: Mail Handling full active-shipment review on 2026-06-27; LCC UID 1776304193 SI+CIPL sent; LCC UID 1776304199 VGM sent; LCC UID 1776304202 Draft B/L confirmed; LCC UID 1776304203 ISF sent; LCC UID 1776306155 Fang sent surrendered B/L; shipment Input contains `TDHLCC26328 SURRENDER BL BKKM30717000 TH26E0661.pdf`.
  next_action: Normalize any remaining SI/VGM/ISF/Draft B/L/B/L external action gaps for TDHLCC26328 from this evidence. Continue CO/origin-certificate flow as applicable. Do not infer after-loading salesperson package completion from these emails.
  low_confidence_fields: Older SI+CIPL email to SUN OCEAN/export03 is historical sent action only; under current process CIPL is truck/customs-side basis and SI+VGM are Draft B/L basis, so do not use this older routing as a new rule.

- 2026-06-27 | TDHLCC26335 | SI VGM sent and acknowledged
  owner: Automation Monitoring / Mail Handling
  current_status: no_active_blocker
  document_status: SI/VGM final Output already placed and user-confirmed per central Output Status; these emails do not prove any CIPL or container-seal action
  action_status: SI/VGM sent to forwarder and acknowledged received; truck booking email sent to customs/truck side
  evidence_source: Mail Handling full active-shipment review on 2026-06-27; Sent UID 1776306149, 2026-06-26T17:25:38+08:00, To M+R/Chanidda, SI/VGM attached; LCC UID 1776306165, M+R/Chanidda replied `Well, rcvd.`; Sent UID 1776304290, 2026-06-24T12:49:33+08:00, truck booking email to csyeethai/Rosie.
  next_action: Stop/remediate any reminder that SI/VGM still need to be sent for TDHLCC26335. Continue reminders for CIPL truck/customs, CIPL+BC warehouse, and container-seal group unless user/file evidence closes them.
  low_confidence_fields: no mail evidence found for CIPL sent, CIPL+BC warehouse sent, container-seal group sent, Draft B/L, or original/surrendered B/L.

- 2026-06-27 | TDHLCC26333 | Container-seal source available
  owner: Automation Monitoring
  current_status: no_active_blocker
  document_status: container/seal source placed in Input
  action_status: container-seal group sent/notified
  evidence_source: Self-verification before reminder confirmed `Shipments/LCC/Prosvic/TDHLCC26333 PROSVIC 5x20ST/Input/BKKGJ7704900 CONTAINER AND SEAL.xlsx` exists in shipment Input; user confirmed on 2026-06-27 that TDHLCC26333 container-seal group has been sent.
  next_action: Stop reminding to send TDHLCC26333 container/seal information to the container-seal group. Continue ISF reminder before ETD because ISF source remains blocked until MBL/HBL/SCAC/ETD/ETA authority is available.
  low_confidence_fields: none for container-seal group sent status

- 2026-06-27 | TDHLCC26334 | SI VGM sent to forwarder
  owner: Automation Monitoring
  current_status: no_active_blocker
  document_status: SI/VGM final Output already placed and user-confirmed per central Output Status
  action_status: SI/VGM sent to forwarder
  evidence_source: Mail Handling evidence sync; Sent UID 1776306202 and LCC UID 1776306203, 2026-06-27T08:45:26+08:00, To M+R/Chanidda, summary "Please kindly check SI and VGM in attached."
  next_action: Stop reminding that SI/VGM need to be sent to the forwarder. Container-seal group closure is handled by the separate `TDHLCC26334 | Container-seal group sent` active item.
  low_confidence_fields: none for SI/VGM sent status

- 2026-06-27 | TDHLCC26334 | Container-seal group sent
  owner: Automation Monitoring / User
  current_status: no_active_blocker
  document_status: not applicable
  action_status: container-seal group sent/notified
  evidence_source: User confirmed on 2026-06-27 that the container-seal group has been sent.
  next_action: Stop reminding to send container/seal information to the container-seal group. Continue ISF reminder before ETD because ISF source remains blocked until MBL/HBL/SCAC/ETD/ETA authority is available.
  low_confidence_fields: none for container-seal group sent status

- 2026-06-27 | TDHLCC26334 | CIPL sent to truck/customs
  owner: Automation Monitoring / Mail Handling
  current_status: no_active_blocker
  document_status: CIPL final exists per monitoring/output records
  action_status: CIPL sent to truck/customs/declaration side
  evidence_source: Mail index self-verification; Sent UID 1776306179, 2026-06-26T18:59:08+08:00, To csyeethai/Rosie, subject `BOOK TRUCK 5X20ST LOAD 26/6/2026 TDHLCC26334 ETD02-July-2026 BKKGJ7703800`, body summary `Please check CIPL attached.`
  next_action: Stop reminding CIPL truck/customs action for TDHLCC26334. SI to forwarder, VGM to forwarder, CIPL+BC warehouse, CIPL+details Kingdee, and salesperson package remain separate action statuses unless confirmed by evidence. CIPL is not the Draft B/L basis; it is the truck/customs-side draft customs declaration support document.
  low_confidence_fields: none for CIPL sent to truck/customs/declaration side

- 2026-06-27 | TDHLCC26333 | CIPL SI VGM sent to forwarder
  owner: Automation Monitoring
  current_status: no_active_blocker
  document_status: CIPL/SI/VGM final Output already placed or previously completed per central records
  action_status: CIPL/SI/VGM sent to forwarder
  next_action: Stop reminding that CIPL/SI/VGM need to be sent to the forwarder. Continue using central records for other file placement/checking/ISF blocker status.
  evidence_source: Mail Handling evidence sync; Sent UID 1776306103, 2026-06-26T15:25:47+08:00, To SUN OCEAN/Fang, summary "Please check CIPL/SI/VGM in attached files."; LCC UID 1776306167, 2026-06-26T17:26:36+07:00, SUN OCEAN sent export entry and goods control.
  low_confidence_fields: no Draft B/L, ISF source authority, original/surrendered B/L, or newer forwarder reply found beyond existing CIPL/SI/VGM sent and export entry/goods control evidence.

- 2026-06-27 | TDHLCC26339 | Surrendered BL placed in Input
  owner: Automation Monitoring / File Management
  current_status: no_active_blocker
  document_status: surrendered B/L received by email and placed in shipment Input as `TDHLCC26339 提单正本 BKKM51484000 TH26E1162.pdf`
  action_status: B/L original/surrendered received and Input placement completed
  evidence_source: Mail Handling evidence sync; LCC UID 1776306159, 2026-06-26T16:56:01+07:00, From FANG, subject Loading on 18/6 BC:BKKM51484000 INV:TDHLCC26339, summary "Please find surrendered bl as per attached file."; downloaded attachment `outputs\mail\attachments\TDHLCC26339_surrendered_bl_uid1776306159\SURRENDER BL(TH)_HBL BKKM51484000 TH26E1162.pdf`; placed file `Shipments\LCC\Prosvic\TDHLCC26339 PROSVIC 1x20GP\Input\TDHLCC26339 提单正本 BKKM51484000 TH26E1162.pdf`
  next_action: Stop reminding for TDHLCC26339 BL original/surrendered BL placement. Proceed to CO/origin-certificate follow-up when applicable.
  low_confidence_fields: none for surrendered B/L received and Input placement

- 2026-06-27 | TDHLCC26322 | BL original/surrendered BL unresolved
  owner: Automation Monitoring / Mail Handling
  current_status: blocked
  document_status: original/surrendered B/L not found; Input file `BL BKLGB2606A28 (DING).pdf` self-verified as Draft Sea Waybill, not final/original/surrendered B/L
  action_status: unresolved; continue reminder
  next_action: Continue reminder for BL original/surrendered BL unless new email evidence, attachment, or user confirmation is received.
  evidence_source: Mail Handling evidence sync found only Draft B/L thread and draft confirmation; Automation Monitoring self-verification rendered `Shipments/LCC/Prosvic/TDHLCC26322 PROSVIC 4x20ST/Input/BL BKLGB2606A28 (DING).pdf` on 2026-06-27 and visual text shows `**DRAFT** SEA WAYBILL` plus `DRAFT COPY / PENDING FINAL APPROVAL`.
  low_confidence_fields: none for this Input file classification as draft; original/surrendered B/L remains missing.

- 2026-06-26 | TDHLCC26055 | Amcor CIPL/SI/VGM creation blocker
  owner: Document Dispatch / Workflow Creation
  current_status: blocked
  document_status: Amcor provisional templates copied from Prosvic and pending first-use verification
  action_status: not applicable
  next_action: On 2026-07-01, ask salesperson for the updated export product packing notice / 发货单 because the price update is written there. After the updated notice is received, use it to confirm final price/LME basis before releasing CIPL/SI creation. Also provide container/seal/tare source if VGM is needed; then reassign Document Creation.
  evidence_source: `Shipments/LCC/Amcor/TDHLCC26055 AMCOR 2x20GP/Input`; active blocker from Workflow Creation P0 cleanup; user clarified on 2026-06-27 that TDHLCC26055 price needs 2026-07-01 update and the price is written in the export product packing notice.
  low_confidence_fields: Amcor provisional template acceptance, final price/LME basis pending 2026-07-01 updated export product packing notice, and container/seal/tare source still need verification.

- 2026-06-26 | TDHLCC26334 | Draft export customs declaration confirmed
  owner: Automation Monitoring / Mail Handling
  current_status: no_active_blocker
  document_status: draft export customs declaration / revised draft export entry received and confirmed by reply; this is not proof of original/final export customs declaration
  action_status: revised draft export entry confirmed to customs/truck side
  evidence_source: Mail Handling full active-shipment review on 2026-06-27; Sent UID 1776306179 CIPL sent to csyeethai/Rosie; LCC UID 1776306181 Ratchanee sent draft export entry; Sent UID 1776306187 user corrected HS code and confirmed other fields; LCC UID 1776306189 revised draft export entry received; Sent UID 1776306190 user replied `confirmed`.
  next_action: Stop/remediate any active reminder that TDHLCC26334 draft export entry/declaration is still awaiting user confirmation. Keep original/final export customs declaration and ISF source authority separate.
  low_confidence_fields: original/final export customs declaration not proven; one-word `confirmed` reply is tied to revised draft export entry thread but does not restate every field.

- 2026-06-26 | TDHLCC26334 | ISF source blocker
  owner: Document Dispatch / Document Creation
  current_status: blocked
  document_status: ISF source blocked
  action_status: not applicable
  next_action: Do not create ISF until source-authoritative MBL, HBL, SCAC, ETD, and ETA are available or the user confirms them.
  source: current TDHLCC26334 sources provide final CIPL/SI/VGM basis but lack ISF authority fields.
  confidence: high

- 2026-06-26 | TDHLCC26333 | ISF source blocker
  owner: Document Dispatch / Document Creation
  current_status: blocked
  document_status: ISF source blocked
  action_status: not applicable
  next_action: Do not create ISF until source-authoritative MBL, HBL, SCAC, ETD, and ETA are available or the user confirms them.
  source: archived TDHLCC26333 full-remake notes and current active shipment Output state
  confidence: high

## Current Output Status

- 2026-06-26 | TDHLCC26329 | SI/VGM
  current_status: final_output_placed
  formal_output_allowed: yes
  user_confirmed: yes
  output_files:
    - `Shipments/LCC/Prosvic/TDHLCC26329 PROSVIC 5x20GP/Output/SI TDHLCC26329 template rework final.xls`
    - `Shipments/LCC/Prosvic/TDHLCC26329 PROSVIC 5x20GP/Output/VGM TDHLCC26329 template rework final.xls`
  note: Earlier self-built SI/VGM outputs were archived during template rework. CIPL/ISF were not changed by that rework.

- 2026-06-26 | TDHLCC26333 | CIPL
  current_status: final_output_placed
  formal_output_allowed: yes
  user_confirmed: yes
  output_file: `Shipments/LCC/Prosvic/TDHLCC26333 PROSVIC 5x20ST/Output/CIPL TDHLCC26333 full remake final.xlsx`
  note: SI/VGM files currently exist in Output from earlier approved corrections; the latest CIPL full remake did not change SI/VGM. ISF remains source-blocked.

- 2026-06-26 | TDHLCC26334 | CIPL/SI/VGM
  current_status: final_output_placed
  formal_output_allowed: yes
  user_confirmed: yes
  output_files:
    - `Shipments/LCC/Prosvic/TDHLCC26334 PROSVIC 5x20ST/Output/CIPL TDHLCC26334 final.xlsx`
    - `Shipments/LCC/Prosvic/TDHLCC26334 PROSVIC 5x20ST/Output/SI TDHLCC26334 final.xlsx`
    - `Shipments/LCC/Prosvic/TDHLCC26334 PROSVIC 5x20ST/Output/VGM TDHLCC26334 final.xlsx`
  note: Earlier VGM pause and draft records are superseded by user-confirmed final Output placement. ISF remains source-blocked.

- 2026-06-26 | TDHLCC26335 | SI/VGM
  current_status: final_output_placed
  formal_output_allowed: yes
  user_confirmed: yes
  output_files:
    - `Shipments/LCC/Prosvic/TDHLCC26335 PROSVIC 5x20ST/Output/SI TDHLCC26335.xlsx`
    - `Shipments/LCC/Prosvic/TDHLCC26335 PROSVIC 5x20ST/Output/VGM TDHLCC26335.xlsx`
  note: The earlier VGM misplaced-before-user-confirmation history is archived and is not the current status. If container/seal data later changes, VGM must be rechecked and replaced before use.
