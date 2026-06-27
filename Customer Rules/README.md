# Customer Rules

Each customer must have an independent rule file.

## Active Customers

Current active verified customers in this workflow:

- `Amcor.md`
- `Prosvic.md`

Do not treat prompt-generated placeholder customers as active customers. Add a customer rule file only when the user confirms that customer is actually used in the Thai documentation workflow.

## Required Sections

Each customer rule file should include:

- customer information
- consignee format
- product description requirements
- CIPL requirements
- SI requirements
- VGM requirements
- ISF requirements
- historical change requests
- common errors
- special requirements
- update history

## Customer Fixed Template Fields

If an active customer template already contains fixed customer fields, Document Creation should preserve the template text as written unless the user explicitly instructs a change or an official current source clearly requires a different value.

This applies to fixed fields such as:

- consignee / receiver / address text
- product description headers or fixed product names
- fixed template statements, addresses, and labels

Do not overwrite fixed template fields with shipment-specific data only because a shipping details file, packing notice, email, old shipment, or default value contains more detailed wording.

Shipment-specific data such as PO, specification, quantity, net weight, gross weight, amount, container, seal, and dates should be filled only in the corresponding shipment-detail areas.

If a current source appears to conflict with a fixed template field, treat it as a low-confidence conflict and ask the user or route through Document Checking before changing the template.

## Other Customers

Use `Other Customers.md` only as a temporary intake note for a customer that has not yet been confirmed as active. Once the user confirms a new active customer, create a dedicated customer rule file.
