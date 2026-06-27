# Amcor Templates

This folder is the active template registry for Amcor document work.

## Current Status

Amcor templates are provisional. They were copied from the verified Prosvic `.xlsx` templates on 2026-06-27 because the user instructed Amcor to start from Prosvic templates.

These templates may be used as the first Amcor working baseline, but they are not yet customer-verified Amcor templates. The first Amcor shipment using them must go through strict Document Checking and user confirmation before any final Output placement or reusable Amcor rule is treated as verified.

## Active Templates

- `CIPL Template.xlsx`
- `SI Template.xlsx`
- `VGM Template.xlsx`
- `ISF Template.xlsx`

## Operating Rules

- Document Creation must copy the relevant active template into the shipment staging/check folder before filling data.
- Do not edit these master templates during shipment work.
- Document Checking must compare the draft against the active Amcor template before checking shipment data.
- If the Prosvic-derived wording, layout, consignee, product description, or fixed field does not fit Amcor, stop and ask the user before finalizing.
- Any replaced Amcor template must be archived under `Templates/Amcor/Archive/` before the replacement is placed.

## First-Use Gate

Until the user confirms an Amcor document type as acceptable, every Amcor task packet for that document type must state:

```text
template_verification_status: provisional_first_use
```

Document Creation and Document Checking must follow `Customer Rules/Amcor.md` First-Use Verification Gate. First-use approval of one document type does not automatically verify the other document types.

## Update History

- 2026-06-27: Created provisional Amcor template registry from current Prosvic active templates per user instruction. First-use verification still required.
- 2026-06-27: Added explicit first-use gate requiring `template_verification_status: provisional_first_use`.
