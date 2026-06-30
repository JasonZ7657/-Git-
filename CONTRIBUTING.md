# Contributing

Thanks for your interest in contributing.

## Ground Rules

- Do not add real customer, shipment, mailbox, credential, or company data.
- Keep examples fictional.
- Keep workflow behavior separate from demo data.
- Prefer small pull requests with clear purpose.
- Add documentation when introducing a new workflow block or data contract.

## Development Flow

1. Fork or branch from `main`.
2. Make a focused change.
3. Run formatting and tests where available.
4. Confirm no sensitive data appears in the diff.
5. Open a pull request using the template.

## Security Review Before PR

Search for:

- API keys, tokens, passwords, OAuth data
- email addresses and phone numbers
- real invoice, booking, container, BL, or shipment numbers
- real customer names and addresses
- local absolute paths

If unsure, replace the value with `Demo`, `Sample`, `Customer A`, or `Placeholder`.
