# Implementation Plan — CRM

**Outcome:** Secure, reliable C6 website lead ingestion and follow-up without compromising the agentic CRM core.  
**Status:** Documentation baseline created; implementation gates remain open.  
**Reviewed:** 2026-12-17

## Definition of done
Strict runtime webhook validation; correct company/contact matching; bounded rate limiting with verified proxy identity; explicit idempotency; transactional notification intent; atomic worker claims and recoverable leases; bounded retries; isolated integration tests; full regression/build/typecheck/lint and CI on exact commit; verified deployment, backup/restore and routing. No deployment until separately authorised.

## Phases and tasks
| Task | Phase | Work | Requirement | Verification | Status |
|---|---:|---|---|---|---|
| TASK-001 | 0 | Approve six build documents | All | Product/technical review | Draft |
| TASK-002 | 1 | Strict lead schema and bounded payload | PR-007 | Valid/invalid payload matrix | Outstanding |
| TASK-003 | 1 | Verify exact company match/create and industry persistence | PR-001/007 | Integration tests | Outstanding |
| TASK-004 | 1 | Implement rate limit and trusted proxy handling | PR-006 | Spoofed header and threshold tests | Outstanding |
| TASK-005 | 2 | Review transactional contact callback/outbox | PR-008 | Rollback test | Staging only |
| TASK-006 | 2 | Correct worker lease and delivery-reference naming | PR-008 | Lease/retry/recovery tests | Outstanding |
| TASK-007 | 2 | Isolate concurrent-worker integration tests | PR-008 | Dedicated isolated _test DB | Outstanding |
| TASK-008 | 3 | Verify C6 Mail contract/config/failure semantics | PR-008 | Stubbed/controlled tests | Outstanding |
| TASK-009 | 4 | Focused/full tests, build, typecheck and lint | All | Exact commit reports | Outstanding |
| TASK-010 | 4 | Green CI on final PR head | All | GitHub Actions exact SHA | Outstanding |
| TASK-011 | 5 | Verify deployment, secrets, DB recovery, routing and monitoring | TRD | Runtime evidence | Outstanding |
| TASK-012 | 5 | Release-readiness review | All | Evidence checklist | Not started |

## Dependencies
Strict schema and company behaviour precede webhook acceptance. Outbox depends on stable contact creation and migration review. Worker lease correctness precedes concurrency acceptance. Rate limiting depends on verified ingress/proxy topology. Production readiness depends on CI, migration review, database recovery and routing evidence.

## Verification matrix
- TEST-001: valid/invalid/malformed/oversized payload, invalid secret, ignored event, duplicate.
- TEST-002: exact company match, new company with industry, contact association.
- TEST-003: contact, CRM event and outbox rollback together.
- TEST-004: retries, max attempts, expired lease, shutdown.
- TEST-005: two workers claim disjoint jobs in isolated _test database.
- TEST-006: rate threshold, client identity, trusted proxy and spoofed forwarding header.
- TEST-007: full suite, build, typecheck, lint and CI on exact SHA.
- EVIDENCE-001: production topology, secret presence (names/status only), migration state, backups and routing.

## Change control
Use scoped branches and pull requests. Preserve modified/untracked files; no reset, clean, stash or broad staging. Never use git add . . Do not deploy, restart, run production migrations, change DNS or perform destructive actions without explicit approval. Keep CRM separate from the C6 website backend, RemotePay and C6 Mail authorities.

## Current evidence
**EXISTS:** monorepo, API modules, agent runtime, Prisma schema, C6 lead endpoint.  
**VERIFIED:** 60 Prisma models are present in reviewed release schema.  
**NOT VERIFIED:** complete route/role matrix, full UI route inventory, current production topology and end-to-end lead delivery.  
**IN PROGRESS:** lead integration hardening and outbox review in separate feature/staging work.  
**NEXT WIN:** reconcile CRM PR #6, harden webhook and notification path, then run acceptance matrix.