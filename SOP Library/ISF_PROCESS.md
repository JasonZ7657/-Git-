# ISF Process

Status: partially verified SOP.

Verified scope: Prosvic ISF template-source, final Output authorization, and the source-authority blocker for MBL, HBL, SCAC, ETD, and ETA are active where stated.

Unverified scope: other customers' ISF-specific formats, party details, and filer/carrier-specific exceptions remain pending unless covered by their own customer rule files or explicit user/source confirmation.

Use this file to store the verified ISF workflow.

## Template Source Rule

- Create ISF from the verified customer template under `Templates/`, not from a self-made workbook.
- For Prosvic, use the active ISF template registered in `Templates/Prosvic/README.md` unless Workflow Creation replaces it.
- Copy the verified template into the shipment `Output/待检查` staging folder before filling; do not fill or modify the master template directly.
- Keep the original template layout, fixed text, addresses, fonts, borders, print areas, and workbook structure unless the user explicitly instructs a change.

## Final Output Gate

- Document Checking approval only means the ISF draft is ready for user confirmation.
- Keep check-approved ISF files in `Output/待检查` or pending-user-confirmation status until the user explicitly confirms or has already authorized final placement for that ISF task.
- Do not place ISF in formal `Output` only because checking found no blocking issue.

## Required Source Authority

- Do not create an ISF draft without source authority for MBL, HBL, SCAC, ETD, and ETA.
- If any of these key values are missing, conflicting, or unsupported by source files, mark ISF as blocked and request the missing source or user confirmation.

## Update History

- 2026-06-26: Added source-authority blocker for MBL, HBL, SCAC, ETD, and ETA.
- 2026-06-26: Added final Output gate requiring user confirmation or prior final-placement authorization.
- 2026-06-26: Added Prosvic document-specific ISF template source registered in `Templates/Prosvic/README.md`.
