# Shipments Folder Rules

## Primary Structure

All shipment folders should be organized in this order:

```text
Shipments/
  <Salesperson>/
    <Customer>/
      <Shipment Folder>/
        Input/
        Output/
        Archive/
```

## Current Rule

- First level under `Shipments`: salesperson name, such as `LCC`.
- Second level: customer name, such as `Amcor` or `Prosvic`.
- Third level: individual shipment folder.
- Use the global invoice number guidance in `WORKFLOW_GUIDANCE.md` to identify salesperson and customer.

Examples:

```text
Shipments/LCC/Amcor/TDHLCC26052 AMCOR 2x20GP/
Shipments/LCC/Prosvic/TDHLCC26322 PROSVIC 4x20ST/
```

## Shipment Folder Rule

Each shipment folder keeps the existing internal structure:

- `Input`: source files, booking confirmations, customer documents, supplier documents, and received materials.
- `Output`: documents generated or finalized by the workflow.
- `Archive`: replaced, old, duplicate, or superseded files.

## File Replacement Rule

When a newer or corrected file replaces an existing file in an active shipment, move the old file to that shipment's own `Archive` folder before placing the new file.

- Do not silently overwrite or delete old files.
- Do not use the root-level `Archive` for old versions inside active shipments.
- Use an archive subfolder or filename that preserves the replacement date and reason, such as `20260626_BC_replaced` or `old_<original filename>`.
- Keep only the current working version in `Input` or `Output` when the replacement is complete.

## Booking Confirmation Naming Rule

The latest booking confirmation file in each shipment should be named with:

```text
<Invoice No> <Booking No or B/L No> <ETD>.pdf
```

Example:

```text
TDHLCC26342 272496319 2026-07-01.pdf
```

If a later revised booking confirmation arrives, move the older version to `Archive` and keep only the latest version in `Input` using this naming rule.

## Final/Draft File Naming Rule

For documents that may exist in both draft and final/original versions, the active filename must clearly include the document type and status.

Examples:

```text
<Invoice No> 提单正本 <Key No>.pdf
<Invoice No> 提单草稿 <Key No>.pdf
<Invoice No> 报关单正本 <Key No>.pdf
<Invoice No> 报关单草稿 <Key No>.pdf
```

Do not leave ambiguous names such as only `QIQH...pdf` or `DRAFT BL...pdf` in active shipment folders when the shipment and document status are known. If replacing or renaming a file would conflict with another active file, archive the old or ambiguous version first according to the shipment-local Archive rule.

## Management Ownership

- `WORKFLOW_GUIDANCE.md` is the higher-level rule if ownership wording conflicts.
- `Workflow Creation` owns folder structure standards, file-management rules, naming rules, archive policy, handoff standards, and workflow infrastructure.
- `Workflow Creation`, `Automation Monitoring`, and `Document Dispatch` share file-management execution authority when the action is within the acting block's workflow scope.
- Shared execution authority includes shipment file placement, folder organization, Output cleanup, shipment-local Archive movement, root Archive movement for canceled shipments, and file-management status records.
- The acting block must read current central records and folder state first, avoid duplicate movement, and ensure an authorized pending writer records material changes when needed.

