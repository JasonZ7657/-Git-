# SI Process

Status: partially verified SOP.

Use this file to store the verified SI workflow.

## Template Source Rule

- Create SI from the verified customer template under `Templates/`, not from a self-made workbook.
- For Prosvic, use the active SI template registered in `Templates/Prosvic/README.md` unless Workflow Creation replaces it.
- Copy the verified template into the shipment `Output/待检查` staging folder before filling; do not fill or modify the master template directly.
- Keep the original template layout, fixed text, addresses, fonts, borders, print areas, and workbook structure unless the user explicitly instructs a change.
- If a prior SI was made from a self-built workbook instead of the verified template, treat that as a template-provenance issue for future rework/checking. Do not repeat the pattern.

## Final Output Gate

- Document Checking approval only means the SI draft is ready for user confirmation.
- Keep check-approved SI files in `Output/待检查` or pending-user-confirmation status until the user explicitly confirms or has already authorized final placement for that SI task.
- Do not place SI in formal `Output` only because checking found no blocking issue.

## Container And Seal Rule

- Do not fill SI `Container / Seal No.` only because a container/seal source file exists. Follow the active template, customer rule, and user-confirmed SI display requirement.
- For Prosvic SI, the current verified handling is to keep the `Container / Seal No. :-` area blank when the template/user requirement says it should remain blank.
- If a customer/task explicitly requires container/seal pairs in SI, fill all pairs in source order from the container/seal source file.
- A blank SI Container/Seal field is a defect only when the active template/customer rule or user instruction requires it to be filled.

## CBM Rule

- Do not carry old CBM values from a previous shipment, old final, or default template value.
- Calculate SI CBM from the confirmed container type and quantity, or use the user's confirmed CBM basis.
- For Prosvic 20GP SI, use `18 CBM` per 20GP unless the user or source gives a different basis.

## Update History

- 2026-06-26: Replaced the unconditional SI container/seal fill rule with a user/template-driven rule; Prosvic SI may keep Container/Seal blank when confirmed.
- 2026-06-26: Added SI CBM rule: calculate from confirmed container type/quantity or user basis; do not reuse old CBM values.
- 2026-06-26: Added final Output gate requiring user confirmation or prior final-placement authorization.
- 2026-06-26: Replaced Prosvic SI source with the document-specific template registered in `Templates/Prosvic/README.md`.
- 2026-06-26: Added verified-template source rule after user noted TDHLCC26329 SI was self-built instead of copied from the official template.
