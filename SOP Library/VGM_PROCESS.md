# VGM Process

Status: partially verified SOP.

Use this file to store the verified VGM workflow.

## Trigger

- Create `VGM` when a container and seal number file is available for a shipment.
- If the shipment number, customer, booking number, container/seal data, tare weight, or cargo weight source is unclear or conflicting, stop and ask the user or Document Checking to confirm before finalizing.

## Draft Workflow

1. Identify the customer by invoice guidance and use that customer's verified template folder.
2. Copy the template into the shipment `Output/待检查` folder. Do not fill the master template directly.
3. Fill only the VGM-related sheet or sheets required for the task.
4. Remove or hide unrelated visible sheets that contain old shipment data.
5. Submit the draft workbook to Document Checking when review is required.
6. After Document Checking confirms no issue, keep the file in `Output/待检查` or pending-user-confirmation status unless user confirmation/final placement authorization already exists.
7. After user confirmation or prior final-placement authorization, copy the approved file into the shipment `Output`.
8. Notify Automation Monitoring after the final file is placed in `Output`.

## Verified Prosvic Rule

- Use the Prosvic document-specific VGM template registered in `Templates/Prosvic/README.md`.
- Build Prosvic VGM by copying the registered active VGM workbook itself. Do not start from a previous final, old comprehensive workbook, or modified draft.
- Do not create a self-made VGM workbook or reconstruct the template manually. If an older VGM was self-built, treat that as a template-provenance issue for future rework/checking.
- Fill container number, seal number, and tare weight from the container/seal file.
- Fill cargo gross weight and cases from the approved CIPL/PL sheets in the same container order.
- Calculate VGM as cargo gross weight plus tare weight.
- If the source details or filename indicate that container numbers may change, mark the VGM as pending that risk. If container/seal data changes later, VGM must be rechecked and replaced before use.
- The workbook sheet structure must match the active VGM template. A VGM draft/final must not contain old `CI`, `PL`, `SI`, or `ISF` sheets inherited from a comprehensive workbook or previous final, even if those sheets are hidden.
- Keep only the required customer-facing VGM content visible.
- Preserve the registered active VGM template formatting. Do not keep red fills, headers, table styles, or other formatting from old comprehensive templates, previous finals, or modified drafts unless the registered active VGM template contains the same formatting.
- Removing red fill or hiding unrelated sheets is not enough to pass the template gate if the workbook was not rebuilt from the active VGM template.
- The earlier native `.xls` style drift blocker is superseded for current Prosvic work by the active `.xlsx` template replacement listed in `Templates/Prosvic/README.md`.
- Use `LAEM CHABANG, THAILAND` for Port of Loading when Laem Chabang is confirmed by the source.

## Preview Rule

- Do not generate or send preview images/PDFs unless the user explicitly requests a preview.

## Port Name Spelling

- Use `LAEM CHABANG, THAILAND` for Laem Chabang port names.
- Do not use the misspelling `LEAM CHABANG`.
- If a source document clearly uses `LAEM CHABANG`, VGM drafts should match that spelling before approval.

## Update History

- 2026-06-26: Replaced Prosvic active VGM source with the template registered in `Templates/Prosvic/README.md`; earlier native `.xls` blocker is superseded for current Prosvic work.
- 2026-06-26: Added VGM recheck/replacement rule when the source indicates container/seal numbers may change later.
- 2026-06-26: Clarified that VGM cannot enter formal `Output` based only on Document Checking approval; user confirmation or prior final-placement authorization is required.
- 2026-06-26: Strengthened Prosvic VGM active-template rule after repeated compliance failure: rebuild from active VGM template, match sheet structure, and reject old comprehensive/final workbook bases.
- 2026-06-26: Linked repeated VGM `.xls` style drift to the native XLS template process.
- 2026-06-26: Replaced Prosvic VGM source with the document-specific template; current active source is now maintained in `Templates/Prosvic/README.md`.
- 2026-06-26: Added rule that VGM must not retain red fills or formatting not present in the active VGM template.
- 2026-06-26: Clarified Prosvic VGM must use a verified template and must not be self-built.
- 2026-06-25: Added Laem Chabang spelling check after TDHLCC26333 VGM review.
