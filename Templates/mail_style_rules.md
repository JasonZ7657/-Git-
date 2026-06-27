# Mail Style Rules

Purpose: reusable subject and body style rules for Mail Handling drafts.

Use this file before scanning Sent mail for formatting. Sent mail should be scanned only as part of the normal index/update process or when a new reusable style pattern needs to be confirmed.

## General Style

- Keep emails short and directly actionable.
- Preserve the original thread subject when replying. Use `Re:` thread replies whenever possible.
- For new subjects, include the business action, invoice number, booking number when available, container quantity/type when relevant, and loading date when relevant.
- Use `Dear <name>,` when the recipient is known; otherwise use `Dear Sir/Madam,`.
- Use simple business wording. Avoid long explanations unless needed for an exception or conflict.
- Use `Thank you.` or `Thank you` before signature.
- Signature name may be `Jianong` in drafts unless the existing thread uses a fuller signature.

## Confirmation Wording

For document confirmation, use explicit confirmation wording:

```text
We confirm the draft from our side.
Please proceed from your side.
```

or:

```text
Confirmed from our side. Please proceed.
```

Avoid using only `checked` when the business meaning is approval or confirmation.

## Common Subject Patterns

Cancellation request:

```text
Re: <existing booking thread subject>
Cancellation Request - <Invoice> / <Booking No.> / <Volume>
```

Truck booking:

```text
Book Truck - <Invoice> / <Container Qty-Type> / Loading on <date>
```

Truck cancellation:

```text
Cancel Truck Booking - <Invoice> / <Container Qty-Type> / Loading on <date>
```

Document sending in an existing thread:

```text
Re: <existing thread subject>
```

Original or surrendered B/L request:

```text
Original B/L Request - <Invoice> / <Booking No.>
```

## Common Body Patterns

### Cancel Booking And Ask Fee

```text
Dear <Name>,

Please help cancel the below booking.

Booking No.: <booking no.>
Invoice No.: <invoice no.>
Volume: <volume>
ETD: <date>
Vessel/Voyage: <vessel/voyage>
Destination: <destination>

Also, please help confirm whether any cancellation fee or cancellation charge applies.

Thank you.

Best regards,
Jianong
```

### Cancel Truck

```text
Dear <team/name>,

Please help cancel book truck for <invoice>, <container qty/type>, loading on <date/time>.

As the shipment has been canceled.

Best regards,
Jianong
```

### Send SI/VGM Or CIPL/SI/VGM

```text
Dear <Name>,

Please kindly check <documents> in attached.

Best regards,
Jianong
```

Use this only when the files are actually attached or will be attached in the mail draft.

### Send Temporary Pictures Before Originals

```text
Dear <Name>,

SI and VGM pictures in attached.
I will send the original SI and VGM tomorrow as soon as I get to my workplace, before the VGM cut off <date/time>.

Thank you.

Best regards,
Jianong
```

### Confirm Draft Export Declaration Or B/L

```text
Dear <Name>,

Confirmed from our side. Please proceed.

Best regards,
Jianong
```

If details need to be named:

```text
Dear <Name>,

We confirm the draft from our side.
Please proceed.

Best regards,
Jianong
```

### Request Original Or Surrendered B/L

```text
Dear <Name>,

For <invoice> / booking <booking no.>, ETD has passed.

If the original B/L or surrendered B/L is ready, please kindly send it to us.

Thank you.

Best regards,
Jianong
```

## WeChat Style

- Start with invoice number.
- Include loading time, VGM cut off, truck status, and missing item.
- Keep it one short paragraph unless several invoices share one reminder.

Example:

```text
TDHLCC26336 / TDHLCC26337 / TDHLCC26338：VGM cut off 都是 2026-07-03 17:00，目前拖车未联系，货好时间也还没确认。麻烦尽快确认这三票货好日期，确认后才能安排拖车。
```

## Updating This File

When newly indexed Sent mail shows a reusable subject/body pattern, update this file with the generalized pattern only. Do not add one-off shipment facts, completed-order details, temporary debugging notes, or full email history.
