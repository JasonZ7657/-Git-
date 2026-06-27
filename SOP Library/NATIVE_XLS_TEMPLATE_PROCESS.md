# Native XLS Template Process

Status: active SOP.

This SOP is the single source of truth for legacy `.xls` formatting-fidelity blockers. Other files should reference this SOP instead of repeating detailed `.xls` failure-handling rules.

## Purpose

Some verified customer templates are legacy `.xls` workbooks. When a task depends on exact workbook fidelity, normal non-native spreadsheet tooling may not preserve styles, fills, merged cells, sheet structure, print areas, or page setup. In that case, the task is an infrastructure/template blocker, not a normal Document Creation rework.

## Trigger

Use this process when any `.xls` document task requires:

- native whole-sheet copy
- preservation of merged cells, row heights, column widths, print areas, or page setup
- exact fill, border, font, or style fidelity against an active `.xls` template
- a Document Checking failure caused by template formatting drift after data is already correct
- repeated template-compliance failure after one active-template rework attempt

## Allowed Production Paths

Use one of these paths:

1. Native Excel or LibreOffice production: copy the active template and edit it with software that can preserve `.xls` workbook fidelity.
2. Native whole-sheet copy during production: when extra sheets are needed and Excel/LibreOffice can preserve the active `.xls` template, copy the active template sheet directly and verify the result.
3. User-maintained active template: the user or Workflow Creation updates the active template itself, such as adding extra PL sheets, then production threads fill only shipment data.
4. Verified template replacement: Workflow Creation replaces the active `.xls` template with a verified template variant after archiving the previous active template.

Do not use a non-native script or a previous final workbook if template fidelity has already failed or cannot be verified.

## Stop Rule

Document Creation must stop and return a blocker to Document Dispatch when:

- the active `.xls` template cannot be copied or edited with required fidelity
- whole-sheet copy is required but not available
- visible or hidden workbook structure does not match the active template
- fills/styles drift after an active-template rework
- the same `.xls` template-compliance defect appears twice

After this stop rule is reached, do not keep generating risk drafts. Document Dispatch should route the issue to Workflow Creation for template/environment handling.

If a user-maintained active-template fallback is tried and non-native `.xls` saving still causes style or fill drift, close the non-native path for that document type and shipment. The next allowed path is native Excel/LibreOffice production, a user/manual Excel step with checking handoff, or a verified template/workflow replacement. Do not ask Document Creation to make another non-native draft just to test again.

## Checking Rule

Document Checking must treat template fidelity as a gate before data approval. If data is correct but `.xls` template style, fill, sheet structure, merged ranges, or print settings fail, the document is not ready for final `Output`.

## Current Prosvic Status

The earlier Prosvic CIPL/VGM native `.xls` blocker was superseded on 2026-06-26 when the user replaced the active Prosvic templates with verified `.xlsx` templates. See `Templates/Prosvic/README.md` for the current active Prosvic template filenames.

Document Creation may retry CIPL/VGM using the active `.xlsx` templates listed in that registry. This SOP should be used for Prosvic only if Workflow Creation later restores a legacy `.xls` template.

## Update History

- 2026-06-26: Created after TDHLCC26333 Prosvic CIPL and VGM both hit native `.xls` formatting fidelity blockers.
- 2026-06-26: Clarified that native live PL sheet copy is allowed when available and verifiable; user-maintained extra PL sheets are the fallback, not the only allowed method.
- 2026-06-26: Added rule that if the user-maintained fallback template still drifts after non-native `.xls` save, the non-native path is closed and the task must move to native/manual/replacement path.
- 2026-06-26: Marked Prosvic CIPL/VGM `.xls` blocker as superseded by verified `.xlsx` template replacement.
