# Prosvic

## Customer Information

- Customer name: Prosvic
- Invoice range: `TDHLCC26300` to `TDHLCC26499`

## Consignee Format

No customer-specific override verified. If the active template already contains fixed consignee / receiver / address text, preserve the template content unless the user explicitly instructs a change or an official current source clearly requires a different value. Follow `Customer Rules/README.md` Customer Fixed Template Fields.

## Product Description Requirements

No customer-specific override verified. If the active template already contains fixed product description text, product name, or description header, preserve the template content unless the user explicitly instructs a change or an official current source clearly requires a different value. Fill shipment-specific specifications only in the corresponding detail areas. Follow `Customer Rules/README.md` Customer Fixed Template Fields.

## Document Requirements

### General Production Rules

- Use the verified Prosvic template as the formatting source. Do not change original template addresses, fonts, borders, print areas, layout, or fixed template text unless the user explicitly instructs a change.
- When filling a verified template, only input or replace shipment data. Do not change any non-data template attributes, including font family, font size, bold/regular style, fill color, borders, merged cells, row height, column width, print area, page setup, fixed text, addresses, or layout.
- Never fill data directly into the master template. Copy the template to the shipment Output staging/check folder first, create the draft there, and only move/copy the final file to the shipment `Output` after Document Checking confirms it is ready and the user has explicitly confirmed or otherwise authorized final placement.
- Do not create CIPL, SI, VGM, or ISF from a self-made workbook or manually reconstructed template. Use the active document-specific templates registered in `Templates/Prosvic/README.md`.
- Document Checking must use the same document-specific template as the template-compliance baseline before approving any Prosvic draft.
- Keep the final customer-facing workbook scoped to the requested document type. Remove or hide unrelated sheets with old shipment data before final delivery.
- Internal helper sheets may be hidden if needed, but customer-facing visible sheets must not include unrelated old shipment data.
- If a field is unclear, conflicting, missing, or unsupported by source files, ask the user or route through Document Checking before treating it as final.
- Do not generate or send preview images/PDFs unless the user explicitly requests a preview.
- The earlier Prosvic CIPL/VGM native `.xls` fidelity blocker is superseded by the verified `.xlsx` template replacement. Current Prosvic document creation should use the active `.xlsx` templates.

### CIPL

- For Prosvic CIPL, use the registered active CIPL template as the formatting source and keep `PI Order No.` as `ANNUAL CONTRACT` unless the user gives a different instruction.
- For Prosvic CIPL CI pricing, the displayed/used `LME` value is the shipping notice/order data `LME + MJP`, not the raw `LME` alone. Calculate unit price and PO amounts from this combined LME basis plus FAB unless the user gives a different pricing basis.
- For Prosvic CIPL CI, do not fill Port of Discharge unless the user or source explicitly requires it. Keep Final Destination.
- When adding CI PO rows, preserve the prior matching PO row's merged cells, alignment, wrap, font, borders, and row formatting. Do not use rough copy/paste that breaks fixed text or layout.
- CI fixed text such as `ORIGIN OF THE GOODS:THAILAND` must remain visible and in the template position.
- CI bottom summary gross weight must equal the total gross weight from the approved shipment details; do not leave old summary values.
- CI amount totals may follow customer-visible displayed line amounts. If displayed line total and raw unrounded total differ by a small rounding amount, such as `0.01`, ask the user to confirm the accepted basis before approval.
- For PL, treat the first `ALUMINIUM FOIL` cell under `Description of Goods` as fixed template content. Do not edit it unless the user explicitly instructs a change.
- The fixed `ALUMINIUM FOIL` template cell must keep the active template merge/layout.
- For PL item detail rows, fill the metric specification and inch specification according to the shipment. The inch specification should be taken from the contract/PI when the specification changes; do not invent it from memory.
- PL specification cells must correspond to the carton/case rows they describe. When adjacent rows have the same specification and the active template uses merged specification areas, keep the merged display pattern.
- If no container number or seal number has been provided, leave the PL container number area blank rather than filling placeholder values such as `0`.
- CI line item amounts for each PO must display 2 decimal places, not rounded to whole-number display. The total amount should also display 2 decimal places.
- If the task is CIPL only, final customer-facing visible sheets should be `CI` and the required `PL` sheets only. Hide necessary internal helper sheets such as `Sheet1`, and remove or hide unrelated sheets such as `SI`, `VGM`, or `ISF` if they contain old shipment data.
- Create one PL sheet per container/group according to the details file sequence. When details groups are separated by blank rows, treat each group as the next PL in order.
- If more PL sheets are needed, use PL sheets already present in the registered active CIPL template or copy a PL sheet from that active `.xlsx` template while preserving formatting. Fill shipment data only.
- If fewer PL sheets are needed than the active template contains, hide unused extra PL sheets in the customer-facing draft/final.
- If the active `.xlsx` template cannot cover the required PL count, stop and ask Workflow Creation or the user to extend or replace the active template. Document Creation must not manually reconstruct extra PL sheets or copy them from a modified draft.
- If actual carton/case rows are fewer than the template detail rows, delete surplus rows before filling so `TOTAL IN ALL:` stays directly after the last package detail block. If actual rows exceed the template detail rows, insert rows below the last package line and preserve active template formatting.
- `TOTAL IN ALL:` row position, borders, font, weight, alignment, merged cells, and row formatting are part of template compliance.
- `Container No.` must remain in the active template position below `TOTAL IN ALL:`.
- PL bottom fixed text, including `OUT [date] Fumigation stamp (ZHU)` and `ใส่สารกันชื้นภายในตู้คอนเทนเนอร์ด้วยครับ`, must remain visible with the same font size, weight, and position pattern as the active PL template.
- After filling each PL detail area, delete surplus blank detail rows between the last package line and `TOTAL IN ALL`; do not leave empty rows in the visible PL item table.
- If an extra PL sheet is needed and the active template does not already contain that sheet name, use the last same-type PL sheet in the active template as the formatting baseline. Checking must verify customer-visible font size, borders, weight, row height, fixed text, print area, and merged ranges, not only data.
- For TDHLCC26333, user confirmed that complete shipping details are the authoritative source for actual packed data. Ignore clearly unmaintained packing notice fields such as `to be packed`, zero totals, missing amount totals, or formula errors when the complete details file is available.
- JPG previews are for user mobile viewing only. Document Checking should approve or request rework based on the actual document file, not the JPG preview.
- Before CIPL handoff, Document Creation must perform a customer-visible sheet check for `CI` and required `PL` sheets. The check must confirm the workbook opens or renders nonblank and that key fixed content remains visible.
- Once the user confirms a local part, such as CI, lock that confirmed area for later rework unless the user explicitly asks to change it. Later fixes should stay scoped to the problem area.
- After standalone CIPL is placed in final `Output`, remind the user to send CIPL to the freight forwarder, CIPL plus BC to the warehouse, CIPL plus the shipping details file to Yang Shunjie, and, if a shipping mark file exists in `Input`, CIPL plus SM to the Make Tagging Group.

### SI

- Apply the general production rules above: copy the registered active SI template to the shipment Output staging/check folder before filling, keep only SI-related customer-facing content visible, and remove or hide unrelated old shipment sheets before final delivery.
- Do not fill SI `Container / Seal No.` only because a container/seal source file exists. Follow the active template, customer rule, and user-confirmed SI display requirement.
- Current verified Prosvic SI handling: keep the `Container / Seal No. :-` area blank when the template/user requirement says it should remain blank.
- If the user or a specific customer instruction requires SI container/seal pairs, fill all pairs in source order from the container/seal source file.
- SI CBM must be calculated from the confirmed container type and quantity or the user's confirmed basis. Do not reuse CBM values from an old shipment, old final, or default template value.
- For Prosvic 20GP SI, use `18 CBM` per 20GP unless the user or source gives a different basis.

### VGM

- For Prosvic VGM, use the registered active VGM template as the formatting source, copied into the shipment `Output/待检查` folder before filling.
- Prosvic VGM must be rebuilt from the registered active VGM workbook itself. It is not acceptable to start from an old final workbook or old comprehensive workbook and only remove red fill, hide sheets, or restyle cells.
- When triggered by a container and seal file, fill container number, seal number, and tare weight from the container/seal file.
- Fill each container's cargo gross weight and cases from the approved CIPL/PL sheets in container order. VGM equals cargo gross weight plus container tare weight.
- If the source details or filename indicates that container numbers may change, mark the VGM as pending that risk. If container/seal data changes later, VGM must be rechecked and replaced before use.
- For the current verified template, the workbook structure must match the active VGM template. Do not leave old `CI`, `PL`, `SI`, or `ISF` sheets inherited from another workbook, even if they are hidden. Keep only the active template sheets and the required customer-facing VGM content.
- The VGM draft must preserve the active document-specific VGM template formatting. Do not retain red fills, headers, or table formatting from old comprehensive templates, previous finals, or modified drafts unless the registered active VGM template contains the same formatting.
- Use `LAEM CHABANG, THAILAND` for the Port of Loading spelling when the source confirms Laem Chabang.

### ISF

- Do not create an ISF draft without source authority for MBL, HBL, SCAC, ETD, and ETA. If any of these key values are missing or unsupported, mark ISF as blocked and request the missing source or user confirmation.
- For Prosvic ISF, use the registered active ISF template as the formatting source, copied into the shipment `Output/待检查` folder before filling.

## Historical Change Requests

- 2026-06-24: User confirmed that for complete shipping details workflows, packing notice placeholders or unrelated unmaintained totals should not block CIPL creation when the details file is complete.
- 2026-06-24: User clarified that JPG previews are for mobile viewing only; Document Checking should check the actual file.
- 2026-06-25: User confirmed Prosvic CIPL final delivery should not expose unrelated old SI/VGM/ISF sheets when only CIPL is requested.
- 2026-06-25: User clarified that the first `ALUMINIUM FOIL` cell under PL `Description of Goods` is fixed template content; item specifications below it should be filled from shipment/contract data.
- 2026-06-25: User corrected CI PO amount display: each PO amount must keep 2 decimal places.
- 2026-06-25: User added final CIPL sending reminders after final Output placement: freight forwarder, warehouse, Yang Shunjie, and Make Tagging Group when SM exists.
- 2026-06-25: User instructed Document Creation not to generate or send previews unless explicitly requested.
- 2026-06-25: TDHLCC26333 VGM verified: container/seal/tare from container-seal file, cargo gross weights and cases from approved CIPL/PL in order, VGM as cargo gross weight plus tare, and Port of Loading spelling `LAEM CHABANG, THAILAND`.
- 2026-06-25: User manually corrected TDHLCC26329 CIPL PL sheets because surplus blank rows had been left before `TOTAL IN ALL`; future Prosvic PL sheets should remove those blank rows before review/output.
- 2026-06-26: User confirmed Prosvic SI should keep `Container / Seal No. :-` blank when that is the required SI display, even if a container/seal source file exists.
- 2026-06-26: User confirmed Prosvic SI CBM should be calculated from container type and count; do not reuse old CBM values. Current 20GP basis is `18 CBM` per 20GP unless changed by user/source.

## Common Errors

- Treating mobile preview JPG cropping as a document rework issue. Rework should be based on the actual file content.
- Blocking CIPL creation because the packing notice still shows unmaintained `to be packed`, zero total, or formula error fields even though the complete shipping details file is available.
- Accidentally leaving unrelated old `SI`, `VGM`, or `ISF` sheets visible in a CIPL-only final workbook.
- Changing fixed template text, addresses, layout, or formatting while filling shipment data.
- Creating CIPL, SI, VGM, or ISF from a self-made workbook instead of copying the verified Prosvic document-specific template registered in `Templates/Prosvic/README.md`.
- Displaying PO line amounts as whole numbers instead of 2-decimal amounts.
- Leaving CI Port of Discharge filled when Prosvic does not require it.
- Breaking CI fixed text, row formatting, merge, centering, wrapping, or `ORIGIN OF THE GOODS:THAILAND` while adding PO rows.
- Leaving old gross weight in the CI bottom summary.
- Silently approving a small rounding difference between displayed line amount total and raw unrounded total.
- Clearing the PL detail specification area because the fixed `ALUMINIUM FOIL` template cell should stay unchanged. The fixed template cell and the shipment-specific detail specification area are separate.
- Misspelling Port of Loading as `LEAM CHABANG`; use `LAEM CHABANG, THAILAND` when confirmed by the source.
- Leaving surplus blank rows in the PL visible detail table before `TOTAL IN ALL`.
- Moving or restyling the `TOTAL IN ALL:` row, `Container No.`, bottom `OUT [date] Fumigation stamp (ZHU)`, or Thai desiccant instruction text outside the active PL template pattern.
- Checking only data, print area, or merge ranges for extra PL sheets while missing customer-visible font, border, row-height, and fixed-text differences.
- Creating extra PL sheets by manual reconstruction or by copying a modified draft sheet instead of using the registered active CIPL template.
- Auto-filling SI Container / Seal No. only because a container/seal source file exists, when the template/user display requirement is to keep it blank.
- Reusing old SI CBM values instead of recalculating from confirmed container type/quantity or user basis.
- Treating a VGM as stable after the source indicates container/seal numbers may change; if they change later, recheck and replace VGM.
- Leaving red fill or formatting from an old comprehensive template or previous final in a VGM draft when the registered active VGM template does not contain that formatting.
- Creating VGM from an old final or old comprehensive workbook and hiding unrelated sheets instead of rebuilding from the registered active VGM template.
- Using archived legacy `.xls` Prosvic templates after the active `.xlsx` replacement.
- Creating ISF without source-backed MBL, HBL, SCAC, ETD, or ETA.

## Special Requirements

No verified entries yet.

## Update History

- 2026-06-24: Created customer rule file.
- 2026-06-24: Added Prosvic CIPL review rules from TDHLCC26333.
- 2026-06-25: Added Prosvic general production rules, CIPL delivery scope, PL description/specification handling, CI amount decimal rule, and SI placeholder handling.
- 2026-06-25: Added final CIPL sending reminder rule.
- 2026-06-25: Added preview-default rule and verified Prosvic VGM production rules from TDHLCC26333.
- 2026-06-25: Added Prosvic CIPL PL rule to remove surplus blank detail rows before `TOTAL IN ALL`.
- 2026-06-26: Clarified SI/VGM must not be self-built. This old comprehensive-template rule was later replaced by document-specific Prosvic templates.
- 2026-06-26: Replaced the old Prosvic comprehensive template source with document-specific active templates now registered in `Templates/Prosvic/README.md`.
- 2026-06-26: Added Document Checking requirement to compare Prosvic drafts against the corresponding document-specific template before data approval.
- 2026-06-26: Added reusable full-remake defects: create extra PL sheets from the active template sheet, reject VGM extra red fill outside the active template, and block ISF without source-backed MBL/HBL/SCAC/ETD/ETA. The earlier unconditional SI container/seal fill idea was later superseded by the user/template-driven SI display rule.
- 2026-06-26: User replaced Prosvic CIPL/VGM active templates with `.xlsx`; the earlier native `.xls` fidelity blocker is superseded for current Prosvic work and Document Creation may retry CIPL/VGM from active `.xlsx` templates.
- 2026-06-26: Added Prosvic CIPL success checklist: CI no Port of Discharge, preserve Final Destination/fixed text, protect confirmed CI, check displayed amount rounding with user, preserve PL row/total/container/bottom-text formatting, and verify customer-visible sheets before handoff.
- 2026-06-26: Added Prosvic SI/VGM success rules: SI Container/Seal may remain blank by user/template requirement, SI CBM must be recalculated from container type/quantity, and VGM must be rechecked if container/seal data later changes.
