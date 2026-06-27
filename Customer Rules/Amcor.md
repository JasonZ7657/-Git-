# Amcor

## Customer Information

- Customer name: Amcor
- Invoice range: `TDHLCC26001` to `TDHLCC26299`

## Consignee Format

No customer-specific override verified. If the active template already contains fixed consignee / receiver / address text, preserve the template content unless the user explicitly instructs a change or an official current source clearly requires a different value. Follow `Customer Rules/README.md` Customer Fixed Template Fields.

## Product Description Requirements

No customer-specific override verified. If the active template already contains fixed product description text, product name, or description header, preserve the template content unless the user explicitly instructs a change or an official current source clearly requires a different value. Fill shipment-specific specifications only in the corresponding detail areas. Follow `Customer Rules/README.md` Customer Fixed Template Fields.

## Document Requirements

## First-Use Verification Gate

Amcor templates are currently provisional because they were copied from the verified Prosvic templates. The first Amcor shipment using each document type must pass this first-use verification gate before any Amcor template or fixed-field rule is treated as verified.

For the first Amcor use of CIPL, SI, VGM, or ISF:

- `template_verification_status` must be recorded as `provisional_first_use`.
- Document Dispatch must include this gate in the task packet.
- Document Creation must preserve all active template fixed fields unless the user explicitly instructs a change or an official current source clearly overrides them.
- Document Checking must check both template compliance and Amcor suitability before data approval.
- The user must confirm the draft before final Output placement unless a specific pre-authorization exists.

First-use verification items:

- consignee / receiver / address fields are suitable for Amcor
- product description / fixed product text is suitable for Amcor
- CIPL fixed text, summary area, PL fixed text, totals position, and visible sheet layout are suitable for Amcor
- SI fixed wording, parties, CBM basis, and any container/seal display rule are suitable for Amcor
- VGM fixed wording, port/destination formatting, tare/source handling, and visible sheet layout are suitable for Amcor
- ISF fixed wording and required source-authority fields are suitable for Amcor
- price, LME/MJP, amount, and any customer-specific commercial basis are source-supported or user-confirmed

After the user confirms a first-use Amcor document as acceptable, only the confirmed reusable points should be moved into this customer rule file. Do not store one-shipment values as permanent Amcor rules.

### CIPL

Provisional active template exists at `Templates/Amcor/README.md`. It is copied from the current Prosvic active template and is not yet customer-verified for Amcor. Use it only as the first Amcor working baseline; Document Checking and user confirmation are required before treating any Amcor CIPL format rule as verified.

### SI

Provisional active template exists at `Templates/Amcor/README.md`. It is copied from the current Prosvic active template and is not yet customer-verified for Amcor. Use it only as the first Amcor working baseline; Document Checking and user confirmation are required before treating any Amcor SI format rule as verified.

### VGM

Provisional active template exists at `Templates/Amcor/README.md`. It is copied from the current Prosvic active template and is not yet customer-verified for Amcor. Use it only as the first Amcor working baseline; Document Checking and user confirmation are required before treating any Amcor VGM format rule as verified.

### ISF

Provisional active template exists at `Templates/Amcor/README.md`. It is copied from the current Prosvic active template and is not yet customer-verified for Amcor. Use it only as the first Amcor working baseline; Document Checking and user confirmation are required before treating any Amcor ISF format rule as verified.

## Historical Change Requests

No verified entries yet.

## Common Errors

No verified entries yet.

## Special Requirements

No verified entries yet.

## Update History

- 2026-06-24: Created customer rule file.
- 2026-06-27: Added provisional Amcor document-template rule after user instructed Amcor to start from Prosvic templates. First-use verification remains required.
- 2026-06-27: Added Amcor first-use verification gate for provisional templates copied from Prosvic.
