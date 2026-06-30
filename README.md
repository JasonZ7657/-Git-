# Thailand Documentation AI Workflow

An open-source reference architecture for coordinating AI-assisted export-document workflows with role-based agents, evidence-backed status handling, and a local operations console.

This repository is a public-safe mirror. It contains no production shipment files, mailboxes, customer data, credentials, or private business records.

## Motivation

Export-document operations often involve emails, booking confirmations, invoices, packing lists, SI/VGM submissions, draft document checks, ledger updates, and multiple human review points. The project demonstrates how to organize these workflows as a set of cooperating AI blocks instead of a single monolithic assistant.

## Features

- Role-based workflow blocks for monitoring, mail handling, document dispatch, creation, checking, consulting, and control-panel development.
- Evidence-first status handling with low-confidence fields.
- Handoff package conventions for agent-to-agent coordination.
- Read-only dashboard architecture called Northstar.
- Manual action request queue design where `request != execution`.
- Information-sharing registry pattern for routing missing data to the correct owner block.
- Public demo data and examples only.

## Architecture

```mermaid
flowchart LR
  User["Operator"] --> Northstar["Northstar Control Panel"]
  Northstar --> API["Read-only / queue API"]
  API --> Sources["Readable data sources"]
  Sources --> Blocks["AI workflow blocks"]
  Blocks --> Dispatch["Document Dispatch"]
  Dispatch --> Creation["Document Creation"]
  Dispatch --> Checking["Document Checking"]
  Blocks --> Mail["Mail Handling"]
  Blocks --> Monitor["Automation Monitoring"]
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for details.

## Agent Design

The workflow is split into blocks:

- **Workflow Creation / Master Control**: governance, rule ownership, information registry, approval gates.
- **Automation Monitoring**: shipment status summaries and calendar-readable data.
- **Mail Handling**: read-only mail indexing, thread evidence, draft boundaries.
- **Document Dispatch**: task routing, handoff delivery, final-output authority.
- **Document Creation**: draft generation, self-check notes, blockers.
- **Document Checking**: independent review, error cards, low-confidence points.
- **Consulting**: read-only status explanation and routing advice.
- **Northstar Control Panel**: visual read-only console and request queue.

## Installation

The Northstar demo uses a FastAPI backend and a React/Vite frontend.

```powershell
cd control_panel/backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

cd ..\frontend
pnpm install
```

## Quick Start

```powershell
# Backend
cd control_panel/backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8787

# Frontend
cd control_panel/frontend
pnpm dev --host 127.0.0.1 --port 5173
```

Open `http://127.0.0.1:5173`.

## Folder Structure

```text
control_panel/       Northstar demo backend/frontend
docs/                Public contributor documentation
examples/            Fictional demo emails, documents, and workflow records
SOP Library/         Sanitized public workflow/process examples
.github/            Issue and PR templates
```

## Public Data Policy

This public mirror intentionally excludes:

- real shipment files
- real mail content
- credentials and environment files
- customer contacts
- invoices, BLs, CIPL/packing lists, SI/VGM files
- production monitoring workbooks

Use `examples/` for fictional data only.

## Roadmap

- Replace all adapters with mock-data fixtures for a fully runnable demo.
- Add Docker Compose for the Northstar demo.
- Add pytest and Playwright smoke tests.
- Add a public plugin/skill packaging guide.
- Expand the manual action queue into a reusable reference pattern.

## License

MIT. See [LICENSE](LICENSE).
