# Export Declaration Process

Status: standard checking SOP.

Use this file to store the export declaration checking workflow for draft, revised draft, and final/original declaration files.

## Document Checking Scope

Export declaration PDFs, including files named like `QIQH200000154 <Invoice No>.pdf`, are part of the Document Checking scope.

Document Checking should compare the declaration against the current shipment baseline, not against old or superseded cargo data.

This SOP is a checking process. It does not authorize external sending, final `Output` placement, or monitoring workbook edits.

## Required Sources

Before checking, Document Checking should read the task packet and use the best available source files, such as:

- latest full shipping details
- CIPL when already user-confirmed or otherwise identified as the source for commercial values
- SI, VGM, and container/seal files when the declaration shows transport/container fields
- Booking Confirmation for booking, vessel/voyage, ports, and ETD when shown
- ISF or B/L only when they are the stated source authority for a displayed declaration field
- current shipment folder state and any active status from Document Dispatch or Automation Monitoring

If the task packet does not identify source authority by field, Document Checking should mark this as low confidence and ask Document Dispatch to clarify.

## Status First

Before checking data, identify the declaration status:

- `draft`: not final; may require user confirmation or broker correction.
- `revised draft`: a newer draft; compare against the immediately previous draft only if the task asks for change review.
- `original` or `final`: final declaration evidence; do not treat as draft.
- `unknown`: status is unclear; stop final-status conclusions and ask for clarification.

The active shipment filename should distinguish draft and final/original status when the status is known. If a declaration file has an unclear active filename, Document Checking should flag the naming issue to Document Dispatch or Automation Monitoring through a standard handoff package.

## Required Comparison Points

When checking an export declaration, compare the PDF against the latest central records and shipment files for:

- invoice number
- shipper/exporter
- consignee/importer when shown
- vessel/voyage when shown
- export/declaration dates, with date-basis uncertainty flagged when needed
- package quantity
- net weight
- gross weight
- invoice value, currency, and line/total amount basis when shown
- commodity/product description
- HS code when shown
- PO or item group data when shown
- country of origin/destination when shown
- booking, HBL, MBL, container, seal, and tare only if the declaration shows those fields

If the declaration does not show booking, HBL, MBL, container, seal, tare, consignee, notify, or PO fields, do not mark that as an error. Mark those fields as not present in the declaration and verify them from SI, VGM, ISF, booking confirmation, or container/seal files when those fields are required.

## Draft Declaration Specific Checks

For draft declaration review, the checking result should answer:

- Does the draft match the latest full shipping details or user-confirmed cargo baseline?
- Do package quantity, net weight, gross weight, value, currency, and product description match the stated source?
- Are vessel/voyage, ports, dates, booking, and container/seal fields consistent when shown?
- Are any old cargo-swap, short-shipment, or superseded values still present?
- Is this a newer revision that supersedes an older draft?

Draft declaration approval means `可提交用户确认`. It does not mean the declaration is final/original or may be treated as externally accepted.

## Final or Original Declaration Checks

For final/original declaration evidence, check both identity and status:

- document belongs to the correct shipment/invoice/booking
- declaration number or broker reference is visible when the document provides one
- final/original status is visible or supported by email evidence
- file status is not confused with an older draft
- active filename distinguishes `报关单正本` or `报关单草稿` when applicable

If final/original status is only stated in an email but the attachment is not clearly final/original, report the evidence split as low confidence instead of treating the declaration as final.

## Example: Cargo-Swap Declaration Check

This example is kept only to illustrate the checking method. Do not treat the shipment number, weights, PO groups, vessel/voyage, or dates below as universal rules.

In one cargo-swap case, the accepted declaration `QIQH200000154 TDHLCC26329.pdf` matched:

- invoice `TDHLCC26329`
- package quantity `116 Case`
- net weight `89,625.200 KGM`
- gross weight `103,638.400 KGM`
- commodity `ALUMINIUM FOIL`
- package groups `24/23/23/23/23`

The declaration showed `HMM GARNET / 010E`; the user confirmed the `010E` versus `0010E` voyage formatting difference and the declaration date basis were not blocking issues.

## Low-Confidence Handling

If an export declaration has a vessel/voyage, date, quantity, weight, commodity, or invoice value that conflicts with SI, VGM, ISF, booking confirmation, or the latest cargo-swap/short-shipment note, Document Checking must flag the exact field and ask the user to confirm before treating it as final.

Also stop and ask for clarification when:

- draft/final/original status is unclear
- source authority for value, HS code, weights, package quantity, or vessel/voyage is unclear
- the file appears to be an old revision but no newer/older comparison basis is provided
- the file name and document content point to different shipments or statuses
- OCR/image extraction is required for key fields and the result is not visually reliable

## Handoff

Document Checking must report the result using `SOP Library/DOCUMENT_TASK_HANDOFF_TEMPLATES.md`.

Use one of the standard conclusions:

- `需要返工`
- `可提交用户确认`
- `用户已确认可放 Output`

If the declaration status affects reminders, file placement, or monitoring workbook state, send the evidence/status correction through Document Dispatch or Automation Monitoring. Document Checking must not directly edit `outputs/pending_updates.md` or the monitoring workbook.

## Update History

- 2026-06-27: Strengthened draft/final status handling, source authority, high-frequency checking points, low-confidence stops, and standard handoff requirements.
- 2026-06-25: Added export declaration checking as a Document Checking responsibility after TDHLCC26329 `QIQH200000154` review.
