# Monthly Knowledge Consolidation And Context Optimization Policy

Master Control owns the knowledge system, work standards, and operating efficiency of the Thai documentation project.

## Goal

- Preserve important knowledge.
- Reduce token consumption.
- Keep context lean.
- Allow safe chat archiving.
- Ensure work quality does not degrade after historical chats are cleaned.

## Workspace Scope

Active workspaces:

- Workflow Creation / Master Control
- Shipment Tracker / Automation Monitoring
- Document Creator / Document Creation
- Mail Assistant / Mail Handling
- Audit Assistant / Document Checking
- Ledger Management
- Consulting

Shared resources:

- Knowledge Base
- SOP Library
- Customer Rules
- Templates
- Lessons Learned
- Special Cases

## Core Rule

The project follows Long-term Knowledge First.

Chat history is temporary cache. Knowledge libraries are the permanent database for reusable knowledge only.

Only knowledge that can be reused long term and will likely remain useful six months later may enter permanent libraries.

Do not promote one-time shipment data, temporary discussions, completed order information, temporary mail content, debugging logs, reasoning notes, or expired information into permanent rules.

## Weekly Consolidation

Perform once per week.

Collect from each workspace only if the content has long-term value:

- new rules, including customer, forwarder, carrier, and internal company requirements
- new workflows, including document creation, booking, cut-off management, ISF, export declaration, and mail handling
- lessons learned, including problems, corrections, customer feedback, and solutions
- best practices, including efficient working methods, successful cases, and recommended templates
- special cases, including urgent orders, special customer requests, abnormal shipments, and special charges

Weekly consolidation must also:

- review all new candidate rules
- delete or reject duplicate, conflicting, expired, or one-time content
- merge similar topics into existing rules
- keep rules concise, accurate, and easy to maintain
- ask whether each candidate rule will still be useful six months later
- update existing rules instead of creating new fragmented rules whenever possible
- verify uncertain block-specific rules, execution details, or capability assumptions with the responsible block before writing them as durable knowledge
- check durable rule files for encoding or Chinese display cleanliness issues, and repair only confirmed file-content corruption rather than terminal-display-only mojibake

## Monthly Archive

Perform on the 1st day of each month.

Before archiving or cleaning chats, check:

- SOP completeness
- Customer Rules completeness
- Templates completeness
- Lessons Learned completeness
- Special Cases completeness
- workflow completeness

If anything is missing, stop archiving and complete knowledge consolidation first.

## Customer Rules

Each customer must have an independent rule file under `Customer Rules/`.

Each file should contain:

- customer information
- consignee format
- product description requirements
- CIPL, SI, VGM, and ISF requirements
- historical change requests
- common errors
- special requirements

## SOP Management

All standard workflows must be stored in `SOP Library/`.

Examples:

- CIPL creation process
- SI creation process
- VGM process
- ISF process
- export declaration process
- mail communication process

## Template Management

All verified templates must be stored in `Templates/`.

Do not rely on chat history to find templates.

## Chat Optimization

After knowledge consolidation:

- archive old chats when safe
- remove low-value historical discussion when appropriate
- keep only active shipments, current tasks, and latest instructions in working context

## New Workspace Startup

Any new workspace must load these before starting work:

1. SOP Library
2. Customer Rules
3. Templates
4. Lessons Learned
5. Special Cases

Do not rely on historical chat records as the primary source of truth.

## Continuous Learning

Any new customer requirement, correction, workflow improvement, or error recovery must first pass the long-term value test. If it is reusable, consolidate it into the correct existing library or rule. If it is one-time history, keep it in working records or archive it instead of making it a permanent rule.
