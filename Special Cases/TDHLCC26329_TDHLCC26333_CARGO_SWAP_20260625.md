# TDHLCC26329 / TDHLCC26333 Cargo Swap

Date: 2026-06-25

## Situation

TDHLCC26329 and TDHLCC26333 cargo were swapped shortly before cut-off.

The user confirmed the correct mapping and later clarified the final case counts.

## Confirmed Mapping

### TDHLCC26329

- Uses PO `4501439341` to `4501439345`.
- Net weight: `89.6252 MT`.
- Gross weight: `103638.40 KG`.
- Cases: `116`.
- Case-count note: user confirmed this is the original TDHLCC26333 data.

### TDHLCC26333

- Uses PO `4501454043`, `4501454045`, `4501454046`, `4501454047`, `4501454048`.
- Net weight: `90.6520 MT`.
- Gross weight: `103234.60 KG`.
- Cases: `84`.
- Case-count note: user confirmed this is the original TDHLCC26329 data.

## File Handling

Workflow Creation placed normalized details files in both shipment `Input` folders and added `CARGO_SWAP_NOTE.txt` to each.

- `Shipments/LCC/Prosvic/TDHLCC26329 PROSVIC 5x20GP/Input/TDHLCC26329 details 齐.xlsx`
- `Shipments/LCC/Prosvic/TDHLCC26333 PROSVIC 5x20ST/Input/TDHLCC26333 details 齐.xlsx`

Some source file cells may still show old invoice text. Use the user-confirmed mapping above for document creation. Do not use the earlier provisional `287/137 cases` interpretation.

## Urgency

- Cut-off: 15:00 on 2026-06-25.
- Priority: SI and VGM first, then CIPL and ISF.
- Special exception: Document Creation 1 and 2 may work in parallel if available.
- If Document Creation 1 and 2 are unavailable, use emergency creation entry.

## Lesson

When shipment cargo is swapped, do not trust only the invoice text inside source spreadsheets. Use the latest user-confirmed mapping and write a local note into each affected shipment `Input` folder.
