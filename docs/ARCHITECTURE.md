# Architecture

The project is organized as a role-based AI workflow harness.

## Layers

1. **Sources**: demo mail index, demo shipment metadata, demo monitoring summaries.
2. **Owner Blocks**: monitoring, mail, dispatch, creation, checking, consulting.
3. **Control Plane**: Master Control rules, information registry, handoff conventions.
4. **Northstar**: local web console for read-only visibility and manual request review.

## Key Boundary

Northstar can create or review a request in its local queue, but it does not execute business actions. Sending mail, moving files, submitting external systems, and final-output placement must happen in the responsible block.
