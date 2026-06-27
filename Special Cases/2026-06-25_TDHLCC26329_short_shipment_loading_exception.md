# TDHLCC26329 Short Shipment Loading Exception

## Shipment

- Shipment number: TDHLCC26329
- Customer: Prosvic
- Booking no.: BKKM74722800
- Original booking: 5x20GP
- Loading plan: 2026-06-25 13:00-17:00

## Issue Date

2026-06-25

## Case Type

Loading exception / short shipment / post-document amendment

## Facts

- Warehouse replied that this invoice cannot be fully loaded under the current plan.
- Warehouse stated that one 20GP can load 14 cases.
- Current details show the shipment was planned with 84 cases under a 5x20GP booking.
- Based on the warehouse loading limit, 5x20GP can load 70 cases, so a short shipment is expected.
- The exact short quantity, excluded case numbers, final loaded case list, per-container allocation, and per-container gross weights are not yet finally confirmed.
- Existing SI, VGM, CIPL, and ISF had already been completed before this loading exception.

## Decision

- Do not treat the existing SI/VGM/CIPL as final after the loading exception.
- Do not treat 14 cases as a final short quantity until warehouse confirms the final loaded details.
- Automation Monitoring should mark TDHLCC26329 as an urgent exception until final loading details are confirmed and documents are amended.

## Required Follow-Up

- Confirm final short quantity and excluded case numbers with warehouse.
- Confirm final loaded cases per container and per-container gross weights.
- Update and resend SI and VGM to the forwarder as urgent.
- Recheck and amend CIPL/ISF and downstream documents after the final loaded cargo is confirmed.

## Lesson Learned

When a loading exception occurs after SI/VGM/CIPL/ISF are completed, the monitor must reopen the shipment as an exception instead of leaving completed document statuses untouched. Record uncertain quantities as pending confirmation and require final warehouse loading details before using them in documents.

## Related Files

- outputs/pending_updates.md
- outputs/Document Status 自动化监控 V1.3.xlsx
- Shipments/LCC/Prosvic/TDHLCC26329 PROSVIC 5x20GP/
