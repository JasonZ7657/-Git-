# Prosvic Templates

## Registry Authority

This file is the single source of truth for Prosvic active template filenames and replacement status. Other SOP, customer-rule, dispatch, and checking files should refer to this registry instead of repeating active template filenames.

## Active Templates

Use these files as the current verified Prosvic document templates:

- `CIPL Template.xlsx`
- `SI Template.xlsx`
- `VGM Template.xlsx`
- `ISF Template.xlsx`

## Rule

- Copy the required template into the shipment `Output/待检查` staging folder before filling it.
- Do not fill or modify the master template directly.
- Do not create a self-made workbook when one of these verified templates applies.
- Archive old or replaced Prosvic templates under `Templates/Prosvic/Archive/` before placing replacements.

## Template-Specific Checklist

- CIPL: use active `CIPL Template.xlsx`. When extra PL sheets are needed, use the PL sheets already present in the active template or copy a PL sheet from the active `.xlsx` template while preserving formatting. Hide unused extra PL sheets in the customer-facing draft/final. Do not manually reconstruct PL sheets or copy from a modified draft.
- SI: follow the active template/customer/user display requirement for `Container / Seal No.`. For the current verified Prosvic SI handling, keep `Container / Seal No. :-` blank when that is the required display; do not auto-fill only because a container/seal file exists. Calculate CBM from confirmed container type/quantity or user basis; do not reuse old CBM values.
- VGM: rebuild from active `VGM Template.xlsx` only. The VGM draft/final must not be based on an old final or old comprehensive workbook and must preserve the active template formatting and sheet structure.
- ISF: do not create an ISF draft without source-backed MBL, HBL, SCAC, ETD, and ETA.

Detailed CIPL creation/checking guidance is in `Lessons Learned/PROSVIC_CIPL_VERIFIED_CHECKLIST.md` and `SOP Library/CIPL_PROCESS.md`.

Detailed SI/VGM creation/checking guidance is in `Lessons Learned/PROSVIC_SI_VGM_VERIFIED_CHECKLIST.md`, `SOP Library/SI_PROCESS.md`, and `SOP Library/VGM_PROCESS.md`.

## Replacement Note

The active Prosvic templates were replaced with separate document-specific `.xlsx` templates on 2026-06-26. Do not use old `.xls` templates or the old comprehensive Prosvic template as the active source unless Workflow Creation explicitly restores them.

The earlier Prosvic CIPL/VGM native `.xls` fidelity blocker is superseded for current work by the verified `.xlsx` template replacement. Document Creation may retry CIPL/VGM from the active `.xlsx` templates and send drafts to Document Checking.

`SOP Library/NATIVE_XLS_TEMPLATE_PROCESS.md` still applies only if a future task uses legacy `.xls` templates again.
