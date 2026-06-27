# Prosvic SI/VGM Verified Checklist

## Purpose

Use this checklist for reusable Prosvic SI and VGM creation/checking lessons. Do not store one-time shipment data here.

## SI

- Use the active SI template registered in `Templates/Prosvic/README.md` unless Workflow Creation replaces it.
- Keep the active template layout, fixed text, fonts, borders, merged cells, print settings, and visible sheet scope unchanged unless the user explicitly approves a change.
- `Container / Seal No.` is not automatically filled only because a container/seal file exists. Follow the active template, customer rule, and user-confirmed display requirement.
- Current verified Prosvic SI handling: keep `Container / Seal No. :-` blank when the user/template requirement says it should remain blank.
- If the user/customer/task explicitly requires SI container/seal data, fill all container/seal pairs in source order.
- Calculate CBM from confirmed container type and quantity, or from the user's confirmed basis. Do not reuse old shipment/default CBM values.
- Current Prosvic 20GP basis: `18 CBM` per 20GP unless the user or source gives a different basis.

## VGM

- Use the active VGM template registered in `Templates/Prosvic/README.md` unless Workflow Creation replaces it.
- Rebuild from the active VGM template itself; do not start from an old final, old comprehensive workbook, or modified draft.
- Fill container number, seal number, and tare weight from the current container/seal source file.
- Fill cargo gross weight and cases from the approved CIPL/PL or confirmed shipment details in container order.
- VGM total equals cargo gross weight plus tare weight.
- Use `LAEM CHABANG, THAILAND` when Laem Chabang is confirmed as the port of loading.
- If the source indicates container/seal numbers may change, mark the VGM as subject to recheck. If those values change later, recheck and replace VGM before use.

## Final Output

- Document Checking approval means the draft is ready for user confirmation; it does not authorize formal `Output` placement.
- Formal `Output` placement requires explicit user confirmation or prior final-placement authorization.
- If a file was mistakenly placed in formal `Output` and withdrawn to Archive, later final placement should use the latest user-confirmed draft/check file, not the withdrawn archived copy, unless the user explicitly accepts that archived copy.
