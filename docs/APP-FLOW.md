# Application Flow — CRM

**Status:** Initial source-backed map; exact route and permission inventory remains outstanding.  
**Reviewed:** 2026-12-17

## Identified product surfaces
Company, contact and deal records; dashboard; search, filters and saved views; activities; record Agent tabs/conversations; mailbox/email and calendar sync; settings/workspace, invitations, SSO and API keys; agent tasks, schedules, runs, actions and audit. Exact Next.js route paths and role guards must be inventoried from apps/app.

## FLOW-001 — Enter CRM workspace
1. User opens the web application.
2. Better Auth handles configured sign-in (README identifies Google, Microsoft or own IdP).
3. Authenticated user enters permitted workspace.
4. User navigates to records, dashboard or settings.
5. Server-side authorization enforces membership and resource access.
Unknown: exact onboarding, workspace selection, invitation acceptance, recovery and role-specific routing.

## FLOW-002 — Manage company/contact/deal
1. User opens list/search.
2. User filters, sorts and paginates; README says list state is URL-backed.
3. User opens a record and reviews related contacts/deals/activities.
4. User edits or performs an action.
5. API validates, authorizes and persists; activity/audit effects must be verified.
Domain models include Company, Contact, Deal, DealContact, Activity, FieldDefinition, FieldOption, FieldValue and SavedView.

## FLOW-003 — Agent research
1. Schedule/task or user action initiates work.
2. Agent claims due work from durable queue.
3. Agent uses bounded tools and configured providers.
4. Agent records observations and evidence.
5. Strong evidence may update CRM facts; weak/ambiguous evidence is presented for human review.
6. Agent schedules recheck or finishes within budget.
7. User reviews Agent tab, events, questions and changes.
Never invent facts or treat model confidence as evidence.

## FLOW-004 — C6 website lead intake
1. Visitor submits C6 website enquiry.
2. Website sends server-to-server lead.created event to POST /internal/c6-leads.
3. CRM checks shared event secret.
4. Unknown event types are ignored.
5. CRM resolves/creates supplied company and creates contact.
6. Duplicate contact conflict returns already_exists.
7. Record becomes available for follow-up.
Release caveat: controller uses basic TypeScript payload shape, not strict runtime schema. Transactional notification/outbox behaviour is not proven on release.

## Route/screen inventory to complete
| Surface | Purpose | Evidence | Status |
|---|---|---|---|
| Company list/detail | Account management | README, CompaniesModule, Company model | Source-backed |
| Contact list/detail | People/facts | README, ContactsModule, Contact model | Source-backed |
| Deal list/detail | Pipeline | DealsModule, Deal model | Source-backed |
| Dashboard | Workspace overview | DashboardModule | Route inspection needed |
| Agent tab/conversation | Durable agent work | README and AgentConversation models | Source-backed |
| Settings/workspace | Configuration and membership | Settings/Workspace/SSO/API-key modules | Route/role audit needed |
| Mailbox/calendar | Communications sync | Mailbox/Google/Microsoft/Sync modules | Route audit needed |
| C6 webhook | Server-to-server lead intake | C6LeadsController | Source-backed; hardening required |

## State and failure paths
Agent tasks move through due/leased/running/finished or outcome states; exact enum transitions need source tests. Contact facts carry evidence and decision metadata. Webhook invalid secret returns unauthorized; unknown event ignored; duplicate contact returns already_exists; external failures must not be reported as success. Worker crash recovery depends on lease expiry.

## Completion tasks
Enumerate actual app routes, navigation, form actions, API procedures, role guards, and loading/empty/error/success/retry/cancel states. Link each journey to PRD and TEST IDs.