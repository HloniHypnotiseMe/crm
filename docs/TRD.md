# Technical Requirements Document — CRM

**Repository:** HloniHypnotiseMe/crm  
**Status:** Current-source baseline; deployment/security decisions outstanding  
**Reviewed:** 2026-12-17

## Architecture
The README describes a Turborepo/Bun monorepo:
- apps/app: Next.js App Router frontend.
- apps/api: NestJS API, auth, tRPC and REST bridge.
- apps/agent: durable agent runtime, tools, skills, schedules and sandbox.
- packages/db: Prisma schema, migrations and PostgreSQL client.
- packages/auth: Better Auth configuration.
- packages/ui: shadcn/ui and Tailwind theme.
- packages/env: environment loading.

The README documents Vercel, Neon and optional Upstash as the upstream/default deployment stack. C6 has separately operated CRM containers on its self-hosted VPS. The canonical production topology, database, routing, secrets and backup state must be re-verified; do not conflate README defaults with VPS evidence.

## Technology inventory
| Layer | Evidence-backed technology |
|---|---|
| Runtime/monorepo | Bun, Turborepo |
| Frontend | Next.js App Router, React, shadcn/ui, Tailwind, nuqs |
| API | NestJS, Express adapter, nestjs-trpc, tRPC, OpenAPI bridge |
| Validation | Zod and Nest validation |
| Data | PostgreSQL, Prisma |
| Auth | Better Auth and Nest integration |
| Cache | Nest cache manager; optional Redis |
| Agent | eve durable runtime, tools, skills, schedules, sandbox |
| Files | Vercel Blob in README configuration |
| Tests/lint | Bun test, TypeScript, Biome |

Use exact package/lockfile versions at the target commit.

## Systems of record
- CRM PostgreSQL is authoritative for CRM users/workspaces, companies, contacts, deals, activities, agent work and CRM configuration.
- Better Auth is the authentication implementation; authorization must be verified per route/service.
- RemotePay owns payment state.
- C6 Mail Services owns outbound mail transport.
- C6-Os owns C6-wide capability/governance registries.
- C6 website produces the lead event; CRM receives the agreed contract.

## C6 lead integration
Release source exposes POST /internal/c6-leads with HTTP 202. It checks x-c6-event-secret against C6_MAIL_WEBHOOK_SECRET using length check plus timing-safe comparison; handles lead.created; uses CompaniesService and ContactsService; maps duplicate contact conflicts to already_exists. The JSON parser is path-scoped with a 256 KB limit.

The inspected release controller uses a TypeScript interface rather than a strict runtime schema. Rate limiting and trusted proxy/client-IP handling were not present in inspected create-app.ts. Strict payload validation, rate limiting, replay/idempotency policy and full authorization review are required before public exposure.

## Mail contract and reliability
C6 Mail Services contract is POST /api/v1/mail/send with X-C6-Mail-Key and recipient/subject/text payload. Verify the deployed version and response semantics before activation. SMTP acceptance followed by CRM status-update failure can cause duplicate sends; semantics are at-least-once unless provider idempotency is proven.

## Security and operations
- Server-side authZ and tenant boundary tests.
- Strict bounded webhook schema, payload-size limit, secret rotation and rate limiting.
- Trust only the verified proxy chain; never trust arbitrary forwarded headers.
- Keep secrets out of source, browser code and logs.
- Agent sandbox must not receive DB credentials or unrestricted egress; README describes deny-all egress and no DATABASE_URL in sandbox.
- Verify hosting, networking, deployment, readiness, backups, restore, migrations and monitoring against the actual environment.
- No deployment, production migration, restart or DNS change is authorised by this document.

## Decisions/unknowns
Hosting and database authority; current public ingress/proxy topology; webhook limiter design; tenant authorization matrix; approved outbox schema; retention/deletion policy; production backup/restore evidence.