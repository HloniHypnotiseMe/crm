# Backend Schema — CRM

**Source of truth:** packages/db/prisma/schema.prisma and ordered migrations on release.  
**Status:** Model inventory captured; field-level, access and lifecycle audits remain.  
**Reviewed:** 2026-12-17

## Data authority
CRM PostgreSQL is authoritative for CRM users/workspaces, companies, contacts, deals, activities, agent tasks/conversations/runs/actions, communication sync records and CRM settings. RemotePay owns payment state. C6 Mail Services owns mail transport. Better Auth persists CRM auth/session/account state.

## Release schema inventory
The inspected release Prisma schema contains 60 models.

**Identity/workspace/access:** User, Session, Account, Verification, RateLimit, Organization, Member, Invitation, SsoProvider, Apikey.

**CRM core:** Company, CompanyEnrichment, Contact, ContactFact, ContactBrief, Deal, DealContact, Activity, FieldDefinition, FieldOption, FieldValue, SavedView.

**Agent runtime/conversation/audit:** AgentTask, AgentEvent, AgentConversation, AgentConversationFeedback, AgentConversationShare, AgentConversationSubmission, AgentConversationAttachment, AgentDefinition, AgentVersion, AgentBuilderArtifact, AgentTrigger, AgentRun, AgentRunEvent, AgentAction, AgentAuditEvent.

**Communications/calendar:** MailboxSync, EmailThread, EmailMessage, CalendarEvent, CalendarAttendee, SlackMemberMatch, SlackChannel, SlackInstallation, SlackWorkspaceGrant.

**Settings/tracking/telemetry:** SuppressedDomain, SuppressedContact, AppSetting, TrackedDomain, TrackedVisitor, TrackedEvent, TrackingCounter, TrackedPageDaily, FormSubmission, Install, TelemetryMilestone, TelemetryCounter, WorkspaceProfile, ExchangeRate.

## Key relationships
- User owns companies, contacts, deals, activities, agent definitions/versions/triggers/runs and related records.
- Company relates to contacts, deals, activities, conversations and enrichment.
- Contact relates to company, owner, facts, brief, conversations, activities, deals, email threads and tracking/form data.
- Deal belongs to company and owner; contacts link through DealContact.
- AgentTask targets a contact/company/deal and stores kind, reason, payload, priority, budget, attempts, due time, lease and outcome.
- AgentRun stores agent/version/trigger, initiator, status, idempotency/correlation IDs, input/result, model/token/cost and lifecycle timestamps.
- AgentAction stores provider action, target, status, idempotency key, request hash and attempt/error metadata.
- AgentAuditEvent stores actor, type, summary and before/after state.

For exact field types, defaults, constraints, indexes, enum values and relation actions, consult Prisma schema and migrations at the target commit. This summary is not a replacement for schema source.

## Authorization and sensitive data
Organization membership role is stored on Member; invitation role/status and SSO configuration are persisted. API keys are persisted in Apikey. Ownership fields exist on several CRM records. Their presence does not prove all routes enforce correct access; maintain a route/service authorization matrix and tests.

Sensitive data includes emails, phone numbers, message bodies, OAuth tokens, API keys, conversation content and evidence payloads. Verify encryption, redaction, retention, deletion and access controls.

## C6 lead/outbox boundary
Release schema contains Company and Contact used by the C6 lead endpoint. LeadNotificationOutbox is not present in the inspected release schema. A separate staging implementation proposed an outbox table, but it is not released or approved by virtue of existing in staging. Review model, migration and tests separately. C6 Mail generated message/request IDs must not be represented as SMTP provider IDs without evidence.

## Required follow-up
Generate full ER diagram; document fields/enums/indexes/constraints; map API authorization; classify sensitive data and retention; verify migration/backup policy; review proposed outbox separately.