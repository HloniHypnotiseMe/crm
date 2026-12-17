# START HERE — C6 CRM

**Product:** Agentic-first CRM with C6 website lead-ingestion integration  
**Repository:** HloniHypnotiseMe/crm  
**Reviewed:** 2026-12-17  
**Evidence:** Root README, API module/bootstrap, C6 lead controller, ContactsService, package manifest and Prisma schema.

This is the mandatory entry point. Read it and the six build documents before material changes.

## 1. Product and repository boundary
The README describes an agentic-first CRM: a durable research agent uses evidence-backed tools, schedules follow-ups, works from its own queue and stores findings in CRM records.

This repository owns CRM application/API/agent implementation and CRM persistence. The C6 website is a lead producer. RemotePay owns payment truth. C6 Mail Services owns mail transport. C6-Os owns C6-wide capability/governance registries. Do not create duplicate identity, payment, mail or C6 control-plane authorities.

The README declares an MIT licence and describes the upstream CRM product. Confirm upstream provenance and C6 commercial ownership decisions before making legal/commercial claims.

## 2. Mandatory six-document build specification
1. [PRD](docs/PRD.md) — product intent, users, scope, requirements and success.
2. [TRD](docs/TRD.md) — stack, architecture, interfaces, security and deployment.
3. [App Flow](docs/APP-FLOW.md) — routes, journeys, actions and state transitions.
4. [UI Design Guide](docs/UI-DESIGN-GUIDE.md) — visual system, components and accessibility.
5. [Backend Schema](docs/BACKEND-SCHEMA.md) — data model, authority, access and lifecycle.
6. [Implementation Plan](docs/IMPLEMENTATION-PLAN.md) — dependencies, tests, gates and release.

Canonical governance: C6-Os docs/AI-BUILD-SPECIFICATION-STANDARD.md and templates/AI-BUILD/. The C6-Os standard is proposed until its PR is approved/merged; this local set is a working baseline pending review.

## 3. Recon and build procedure
1. Read this file, README, all six documents and repository instructions.
2. Verify branch, HEAD, working tree, recent commits and open PRs before edits.
3. Inspect source, tests, migrations, package scripts, CI, deployment definitions and relevant runtime.
4. Compare documented TARGET with actual EXISTS / WORKS / VERIFIED / LIVE evidence.
5. Check C6-Os for existing capability before adding a new system.
6. Record gaps and owner decisions; do not guess.
7. Implement one bounded task at a time and link it to requirement IDs.
8. Run focused tests, full regression and CI as appropriate.
9. Update documents when scope, architecture, schema, flows or delivery status changes.
10. Report exact files, commits, evidence, blockers and next action.

## 4. Verified source map
| Path | Responsibility |
|---|---|
| apps/app | Next.js frontend |
| apps/api | NestJS API, auth, tRPC and REST integration |
| apps/agent | Durable agent runtime, tools, skills and schedules |
| packages/db | Prisma schema, migrations and PostgreSQL client |
| packages/auth | Better Auth configuration |
| packages/ui | Shared shadcn/ui components and Tailwind theme |
| packages/env | Environment loading |
| apps/api/src/c6-leads | C6 website lead ingestion |
| apps/api/src/contacts | Contact domain service |
| apps/api/src/companies | Company domain services |

## 5. Non-negotiable safety and authority
- Preserve modified/untracked files. Never reset, clean, stash or overwrite unrelated work.
- Never use git add .; stage only reviewed, scoped files.
- Keep credentials out of source, logs, browser code and docs.
- Enforce authentication, authorization and tenant boundaries server-side.
- Never guess facts about people/companies; preserve evidence and human review.
- CRM is not payment authority; RemotePay owns payment truth.
- CRM is not mail transport authority; C6 Mail Services owns delivery.
- A webhook secret does not replace validation, rate limiting, replay protection or authorization.
- Staging-only implementation is not released capability.
- No production deploy, restart, migration, DNS change or destructive action without explicit approval.

## 6. Claim gate
Use EXISTS → WORKS → VERIFIED → LIVE. Source presence, successful execution, repeatable verification and production runtime/routing are distinct claims.

## 7. Current baseline and next win
- EXISTS: CRM monorepo, API modules, agent runtime, Prisma schema and C6 lead endpoint.
- VERIFIED: 60 Prisma models exist in the reviewed release schema.
- NOT VERIFIED: full route/role matrix, UI route inventory, current production topology and end-to-end lead delivery.
- IN PROGRESS: C6 lead hardening and notification outbox review in separate feature/staging work.
- NEXT WIN: finish CRM PR #6 reconciliation, strict webhook validation, company/contact acceptance, rate limiting, transactional notification design, isolated integration tests and CI.
