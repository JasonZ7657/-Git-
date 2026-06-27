# Prosvic CIPL Verified Checklist

## Purpose

Use this checklist for future Prosvic CIPL creation and checking. It records reusable patterns confirmed through user review and should not be treated as a shipment history record.

## Active Template

- Use the active CIPL template registered in `Templates/Prosvic/README.md`.
- The earlier native `.xls` fidelity blocker is superseded for current Prosvic work by the verified `.xlsx` template replacement.
- Template compliance still matters after moving to `.xlsx`; do not rebuild sheets manually or copy from modified drafts.

## CI Rules

- Do not fill Port of Discharge unless the user or source explicitly requires it.
- Keep Final Destination.
- When adding PO rows, preserve the previous matching PO row's merged cells, centering, wrapping, font, borders, and formatting.
- Fixed text such as `ORIGIN OF THE GOODS:THAILAND` must remain visible.
- Bottom summary gross weight must equal the approved total gross weight.
- Amount totals may follow displayed customer-visible line amounts. If displayed line sum and raw unrounded total differ by a small rounding amount, ask the user to confirm the accepted basis.
- After the user confirms CI, later rework should not change CI unless the user asks.

## PL Rules

- If actual rows are fewer than the template detail area, delete surplus rows before filling so `TOTAL IN ALL:` sits in the correct place.
- If actual rows exceed the template detail area, insert rows below the last package line and keep active template formatting.
- `TOTAL IN ALL:` row position, borders, font, weight, alignment, merged cells, and row formatting are part of template compliance.
- Keep the fixed `ALUMINIUM FOIL` cell merged and formatted according to the active template.
- Specification cells must correspond to the carton/case rows they describe; adjacent same-specification areas should keep the active template merged display pattern.
- `Container No.` must remain in the active template position below `TOTAL IN ALL:`.
- Bottom fixed text, including `OUT [date] Fumigation stamp (ZHU)` and `ใส่สารกันชื้นภายในตู้คอนเทนเนอร์ด้วยครับ`, must remain visible with the active template font size, weight, and position pattern.
- For extra PL sheets, use the last same-type active PL sheet as formatting baseline if the target sheet name does not already exist. Checking must include customer-visible font size, borders, weight, row height, fixed text, print area, and merged ranges.

## Handoff Check

- Document Creation must verify customer-visible `CI` and required `PL` sheets open or render nonblank before handoff.
- The self-check should confirm key fixed content is still present, not only that the workbook can be loaded by a library.
- Document Checking should compare the actual workbook against the active template and should not rely only on previews.
