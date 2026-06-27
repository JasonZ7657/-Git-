# CIPL Creation Process

Status: partially verified SOP.

Verified scope: Prosvic CIPL template-source, draft review, final Output authorization, PL layout cleanup, and current Prosvic CIPL checklist rules are active where stated.

Unverified scope: other customers' CIPL-specific formats, consignee/product-description wording, and customer-specific exceptions remain pending unless covered by their own customer rule files or explicit user/source confirmation.

Use this file to store the verified CIPL creation workflow.

## Template Source Rule

- Create CIPL from the verified customer template under `Templates/`, not from a self-made workbook.
- For Prosvic, use the active CIPL template registered in `Templates/Prosvic/README.md` unless Workflow Creation replaces it.
- Copy the verified template into the shipment `Output/待检查` staging folder before filling; do not fill or modify the master template directly.
- Keep the original template layout, fixed text, addresses, fonts, borders, print areas, and workbook structure unless the user explicitly instructs a change.

## Draft Review Gate

- Document Creation prepares draft CIPL files and sends them to Document Checking.
- Document Checking reviews the actual draft document files, not JPG preview images made for mobile viewing.
- Preview images can help the user inspect files on a phone, but they are not the control source for approval or rework.
- If the actual draft file data is correct, do not request rework only because a mobile preview image appears cropped or imperfect.
- Document Checking approval only means the CIPL draft is ready for user confirmation. Document Creation may place final CIPL files in the shipment `Output` folder only after explicit user confirmation or prior final-placement authorization for that CIPL task.

## Final Output Follow-Up Reminders

After a standalone CIPL file is user-confirmed/final-authorized and placed in the shipment `Output` folder, Document Creation should remind the user to send:

- CIPL to the truck/customs side for Draft Export Customs Declaration / draft customs declaration.
- CIPL plus booking confirmation (BC) to the warehouse.
- If a shipping mark file exists in the shipment `Input` folder, CIPL plus shipping mark (SM) to the Make Tagging Group.
- CIPL plus the shipping details file to Yang Shunjie.

This is a reminder to the user, not an automatic email-sending action unless the user explicitly requests mail handling.

## Shipping Details Source Rule

- When complete shipping details are available, use the complete shipping details file as the source of actual package, net weight, gross weight, PO, and shipment data.
- If the export product packing notice contains unrelated placeholder or unmaintained values such as `to be packed`, zero totals, missing amount totals, or formula errors, treat those as packing notice maintenance issues.
- Small differences that may be real discrepancies should still be flagged to the user before approval.

## PL Layout Cleanup

- For Prosvic, if a shipment needs more PL sheets than the visible base template, use PL sheets already present in the registered active CIPL template or copy a PL sheet from that active `.xlsx` template while preserving formatting.
- If fewer PL sheets are needed than the active template contains, hide unused extra PL sheets in the customer-facing draft/final.
- If the active `.xlsx` template cannot cover the required PL count or formatting cannot be preserved, stop and ask Workflow Creation or the user to extend or replace the active template. Do not manually reconstruct extra PL sheets or copy them from a modified draft.
- After filling each PL detail table, remove surplus blank detail rows between the last package line and `TOTAL IN ALL`.
- Check every visible PL sheet before review/output; the row immediately before `TOTAL IN ALL` should be the final package detail row.
- Keep template formatting, print settings, addresses, and fixed text otherwise unchanged.

## Prosvic CIPL Checklist

- CI should keep Final Destination and should not fill Port of Discharge unless the user or source explicitly requires it.
- When adding CI PO rows, preserve the matching template row's merged cells, alignment, wrapping, font, borders, row formatting, and fixed text such as `ORIGIN OF THE GOODS:THAILAND`.
- CI bottom summary gross weight must match the approved total gross weight.
- If displayed line amounts and raw unrounded totals differ by a small rounding amount, ask the user to confirm the accepted total basis before approval.
- For PL detail rows, delete surplus rows before filling when actual rows are fewer than the template; insert rows below the last package line when actual rows exceed the template. Preserve template formatting.
- `TOTAL IN ALL:`, `Container No.`, bottom `OUT [date] Fumigation stamp (ZHU)`, and Thai desiccant instruction text are template-controlled areas and must keep the active PL position, font, border, and alignment pattern.
- Keep the fixed `ALUMINIUM FOIL` cell merged and formatted according to the active template.
- Specification cells must align with their carton/case rows; adjacent same-specification blocks should keep the active template merged display pattern.
- Before handoff, check all customer-visible `CI` and required `PL` sheets open or render nonblank and that key fixed content remains visible.
- If the user confirms one local area, keep later rework scoped to unresolved areas unless the user asks for wider changes.

## Update History

- 2026-06-26: Replaced Prosvic active CIPL source with the template registered in `Templates/Prosvic/README.md`; earlier native `.xls` blocker is superseded for current Prosvic work.
- 2026-06-27: Corrected FOB external-use reminder: CIPL goes to the truck/customs side for draft export customs declaration, not to the forwarder for Draft B/L.
- 2026-06-26: Clarified that Document Checking approval is not enough for CIPL formal `Output`; user confirmation or prior final-placement authorization is required.
- 2026-06-26: Added Prosvic CIPL checklist for CI fixed fields, displayed total rounding, PL row handling, TOTAL/Container/bottom text placement, visible-sheet checks, and confirmed-area locking.
- 2026-06-26: Updated CIPL extra-PL rule: use native active-template whole-sheet copy when available and verifiable; use user-maintained extra PL sheets as fallback and hide unused extras.
- 2026-06-26: Linked CIPL extra-PL blockers to the native XLS template process.
- 2026-06-26: Added stop rule when the built-in PL fallback still drifts styles after non-native `.xls` save.
- 2026-06-26: Added rule for extra PL sheets: duplicate the active template PL sheet and fill data only.
- 2026-06-26: Added Prosvic document-specific CIPL template source; current active source is now maintained in `Templates/Prosvic/README.md`.
- 2026-06-25: Added final Output follow-up reminders for external/internal downstream recipients.
- 2026-06-25: Added PL layout cleanup rule after TDHLCC26329 manual correction.
