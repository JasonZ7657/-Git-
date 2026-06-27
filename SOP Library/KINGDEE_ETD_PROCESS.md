# Kingdee ETD Folder Process

## Purpose

Prepare monthly Kingdee ETD folders with only the file types required by Kingdee feedback.

## Trigger Condition

Use this SOP when the user asks Ledger Management to organize ETD files for Kingdee.

## Required Inputs

- Latest automation monitoring workbook.
- Matching shipment `Input` folders under `Shipments/`.
- If a shipment was canceled, check `Archive/` instead of `Shipments/`.

Ledger Management may read the automation monitoring workbook as evidence, but it must not directly edit the `Document Status 自动化监控` workbook or monitoring-workbook generation scripts. If ledger work reveals a stale status or missing evidence, send a status correction packet to Automation Monitoring.

## Output Location

Create the monthly ETD folder under:

```text
台账整理/金蝶ETD/
```

Folder name format:

```text
ZHU <MONTH IN ENGLISH UPPERCASE> <UPDATE NUMBER>
```

Example:

```text
ZHU JUNE 1
```

Shipment subfolder name format:

```text
<Invoice No.> <ETD date>
```

Example:

```text
TDHLCC26328 2026-06-25
```

## Required Files Per Shipment

Kingdee feedback confirms that each shipment folder should contain only these four file types:

- shipment file / shipping file
- CI or CIPL
- BL or BL draft
- 0409 / export declaration

Do not include extra support files unless the user specifically asks.

Examples of extra files that should not be included by default:

- packing data list files
- container and seal files
- ISF, SI, or VGM files
- QIQH400 transport/movement files
- duplicate CIPL versions when a clearer latest/final version exists
- details files that are only supplemental and not the main shipment file

## File Selection Rules

- For the shipment file, prefer the main `Export product packing notice <Invoice No.>.xlsx` or the user-confirmed shipping file.
- For CI/CIPL, prefer the latest or revised CIPL version if there are duplicates.
- For BL, use final BL if available; otherwise use BL draft.
- For 0409/export declaration, use the export declaration PDF. In current examples, `QIQH200...` PDFs are export declaration files, while `QIQH400...` PDFs are transport/movement files and should not be included as 0409.

## Low-Confidence Handling

If a file name conflicts with the invoice number, inspect file contents before using it.

If the contents support the target invoice, rename the copied file in the Kingdee ETD folder to the correct invoice number. Do not rename the source file unless the user asks.

If the contents are unclear, incomplete, OCR-dependent, or conflicting, mark the file as pending user review and do not treat it as final.

## Handoff Target

The prepared folder is the final handoff package for Kingdee ETD use.

## Update History

- 2026-06-25: Added Kingdee feedback rule: each shipment folder should contain only shipment file, CI/CIPL, BL or BL draft, and 0409/export declaration.
