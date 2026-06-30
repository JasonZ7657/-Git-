# Workflow Overview

## Principles

- Keep production data separate from workflow logic.
- Treat evidence as source-backed and confidence-scored.
- Keep request creation separate from execution.
- Keep draft, checked, approved, sent, and final-output states separate.
- Route missing information to the owner block instead of guessing.

## Typical Flow

1. Monitoring identifies shipment/task signals.
2. Mail Handling reads mail evidence and attachments read-only.
3. Document Dispatch creates task packets.
4. Document Creation creates draft artifacts.
5. Document Checking reviews drafts and produces error cards.
6. Master Control reviews blockers and rule changes.
7. Northstar displays read-only status and request queues.
