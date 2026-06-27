# BL Draft Checking Process

Status: standard checking SOP.

## Purpose

Use this SOP when Document Checking reviews Draft B/L, revised Draft B/L, original B/L, telex release B/L, or surrendered B/L evidence.

This SOP is a checking process. It does not authorize external sending, final `Output` placement, or monitoring workbook edits.

## Scope

Document Checking should use this SOP for files whose business role is B/L or Draft B/L, even when the filename is unclear.

If the file role is unclear, identify the role from the document content and report the low-confidence point. Do not treat a filename alone as final evidence.

## Required Sources

Before checking, Document Checking should read the task packet and use the best available source files, such as:

- Booking Confirmation
- SI draft/final and SI self-check note when available
- container/seal file
- VGM file for weight and container references when relevant
- final shipping details when the task packet identifies them as a source cross-check
- CIPL only as a secondary cross-check when the task packet or user explicitly identifies it as relevant; CIPL is not the Draft B/L issue basis
- carrier/forwarder email evidence when the B/L came from email
- current shipment folder state and any active status from Document Dispatch or Automation Monitoring

If the task packet does not identify source authority by field, Document Checking should mark this as low confidence and ask Document Dispatch to clarify.

For Draft B/L, SI + VGM are the forwarder-facing basis. CIPL is for the truck/customs side to support Draft Export Customs Declaration / draft customs declaration, not for issuing Draft B/L.

## Status First

Before checking data, identify the B/L status:

- `draft`: not final; may require user confirmation or carrier correction.
- `revised draft`: a newer draft; compare against the immediately previous draft only if the task asks for change review.
- `original`: final or original B/L evidence; do not treat as draft.
- `telex release` or `surrendered`: final release evidence; check the release status and document identity, not only cargo fields.
- `unknown`: status is unclear; stop final-status conclusions and ask for clarification.

The active shipment filename should distinguish draft and final status when the status is known. If a B/L file has an unclear active filename, Document Checking should flag the naming issue to Document Dispatch or Automation Monitoring through a standard handoff package.

## Required Comparison Points

When the B/L shows these fields, compare them against the current shipment baseline:

- invoice number or shipment reference when shown
- B/L number, booking number, and any carrier reference
- shipper
- consignee
- notify party
- vessel and voyage
- port of loading
- port of discharge
- place of delivery or final destination
- container number and seal number
- package quantity and package unit
- gross weight
- measurement or CBM when shown
- commodity/product description
- marks and numbers when shown
- freight term when shown
- on-board date, issue date, or release date when shown

If a field is not shown on the B/L, do not mark the missing field as an error unless the task packet, customer rule, carrier rule, or user instruction requires that field on this B/L.

## Draft B/L Specific Checks

For Draft B/L review, the checking result should answer:

- Does the draft match the latest SI + VGM shipment baseline?
- Are shipper, consignee, notify, ports, vessel/voyage, and destination consistent?
- Are container/seal pairs complete and in the correct source order when shown?
- Are packages, gross weight, and CBM consistent with the latest approved source?
- Is the description consistent with the customer/template/source wording?
- Are there any carrier-added fields that conflict with the shipment baseline?
- Is this a newer revision that supersedes an older draft?

Draft B/L approval means `可提交用户确认`. It does not mean the B/L is confirmed with the carrier or may be treated as original/final.

## Original, Telex Release, and Surrendered B/L Checks

For final or release-status B/L evidence, check both identity and status:

- document belongs to the correct shipment/invoice/booking
- B/L number and vessel/voyage match the shipment baseline or confirmed latest update
- release status is clearly visible or supported by email evidence
- file status is not confused with an older draft
- active filename distinguishes `提单正本`, `提单草稿`, `telex release`, or `surrendered` when applicable

If release status is only stated in an email but the attachment is not clearly final/released, report the evidence split as low confidence instead of treating the B/L as final.

## Error Card Focus

When returning a B/L for correction or user confirmation, include:

- field name
- B/L value
- source value
- source path or email evidence
- whether the issue is data mismatch, missing required field, unclear status, or superseded/old file risk
- whether the issue blocks user confirmation or only requires user attention

## Low-Confidence Handling

Stop and ask for clarification when:

- draft/final/release status is unclear
- source authority for consignee, notify, destination, weight, CBM, or container/seal is unclear
- B/L conflicts with the latest SI, BC, CIPL, VGM, or container/seal source
- the file appears to be an old revision but no newer/older comparison basis is provided
- the file name and document content point to different shipments or statuses
- OCR/image extraction is required for key fields and the result is not visually reliable

## Handoff

Document Checking must report the result using `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md`.

Use one of the standard conclusions:

- `需要返工`
- `可提交用户确认`
- `用户已确认可放 Output`

If the B/L status affects reminders, file placement, or monitoring workbook state, send the evidence/status correction through Document Dispatch or Automation Monitoring. Document Checking must not directly edit `outputs/pending_updates.md` or the monitoring workbook.

## Update History

- 2026-06-27: Created standard BL draft checking SOP to support frequent B/L draft, original, telex release, and surrendered B/L reviews.
