# Product Requirements Document — CRM

**Repository:** HloniHypnotiseMe/crm  
**Status:** Evidence-based working baseline; owner approval of positioning and numerical success targets is outstanding.  
**Reviewed:** 2026-12-17

## Product summary
The repository README describes an agentic-first CRM: a durable research agent works from its own schedule and queue, records observed evidence, schedules follow-ups and stops when its budget is exhausted. The CRM is where the agent keeps its notes. Its governing product principle is that facts about people must not be guessed; strong evidence may update records, while weak or ambiguous evidence is surfaced for human review.

This repository is a C6-maintained CRM codebase with a C6 website lead-ingestion integration. The README declares an MIT licence and describes the upstream CRM product. Confirm C6's commercial ownership/positioning and upstream maintenance agreement before making legal or commercial claims.

## Users and jobs
| User | Job | Need |
|---|---|---|
| Sales/relationship operator | Maintain accounts, people, deals and follow-ups | Accurate records and useful evidence |
| CRM workspace user | Search and manage records | Lists, filters, saved views and activity history |
| Administrator | Configure access and integrations | Auth, workspace, SSO, API keys and settings |
| AI agent | Research and maintain CRM context | Bounded tools, evidence provenance, durable queue and budget |
| C6 website lead | Submit a business enquiry | Secure, duplicate-safe ingestion into CRM |

## Scope
**In scope:** companies, contacts, deals, activities, search, saved views, custom fields, dashboard, durable agent conversations/tasks/runs/actions/audit, mailbox/calendar integration surfaces, authentication/workspace modules, and C6 website lead ingestion at POST /internal/c6-leads.

**Not in scope without separate approval:** CRM as payment authority (RemotePay owns payment truth); CRM as mail transport authority (C6 Mail Services owns mail delivery); guessing personal/company facts; treating agent presence as authority; claiming production deployment or customer outcomes without evidence.

## Functional requirements
| ID | Requirement | Acceptance evidence | Current state |
|---|---|---|---|
| PR-001 | Manage companies | Company service/model tests | Company model/module exist |
| PR-002 | Manage contacts | Contact service/model tests | Contact model/module exist |
| PR-003 | Manage deals and pipeline | Deal transition and permission tests | Deal and DealContact models exist |
| PR-004 | Record activities and communications | Activity/email/calendar integration tests | Models/modules exist |
| PR-005 | Support evidence-based agent work | Task/run/action/audit tests | Agent models and README contract exist |
| PR-006 | Enforce authenticated workspace access | Route/service authorization matrix | Auth/workspace modules exist; full matrix unverified |
| PR-007 | Ingest C6 website leads | Valid/invalid payload, auth, duplicate and company tests | Controller exists on release; strict validation needs hardening |
| PR-008 | Deliver notifications reliably | Transaction rollback, retries and concurrency tests | Outbox not present in release schema |
| PR-009 | Preserve durable agent work | Queue recovery and session persistence tests | Source describes durable agent runtime |

## Non-functional requirements
Accuracy and provenance; server-side authorization; privacy and data minimisation; bounded retries and idempotency; auditability; accessible responsive UI; recoverable deployments. Numerical SLOs and accessibility conformance targets require owner approval.

## Success measures — decision required
Agree baselines and targets for lead delivery success/latency, duplicate rate, notification delivery/recovery, time to human follow-up, data correction rate, agent completion/cost and user adoption. Do not invent numbers or claim a baseline without instrumentation.

## Decisions required
1. Confirm accountable product owner/operator and commercial positioning.
2. Approve supported personas and core workflows.
3. Approve success metrics, targets and measurement windows.
4. Confirm canonical production deployment/domain and database authority.
5. Approve C6 lead event and notification policy.
6. Approve retention/privacy rules for contact, email, conversation and evidence data.

**Evidence:** README, API module/bootstrap, C6 lead controller, ContactsService, package manifest and Prisma schema on release. Unmerged feature/staging code is not release evidence.