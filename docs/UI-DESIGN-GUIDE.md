# UI Design Guide — CRM

**Status:** Source-backed baseline; visual token extraction and screen audit outstanding.  
**Reviewed:** 2026-12-17

## Design intent
The CRM presents dense business records and agent activity while keeping people in control of decisions. Evidence, provenance, relationships, progress and uncertainty should be understandable. A model suggestion must not look like a verified fact.

## Verified design technology
- Next.js App Router frontend.
- Shared shadcn/ui components in packages/ui.
- Tailwind theme in packages/ui.
- nuqs for URL-backed list state.
- README includes screenshots of company list, record Agent tab and product landing surfaces.

## Design token sources
Do not invent hex values, font families, breakpoints or spacing. Extract actual values from packages/ui, Tailwind configuration, CSS variables and components.
| Token family | Source | Current status |
|---|---|---|
| Colours/semantic roles | UI theme and CSS variables | Exact values to extract |
| Typography | UI styles/font config | Exact values to verify |
| Spacing/sizing | Tailwind config/components | Scale to verify |
| Borders/radius/shadows | UI styles | Inventory required |
| Responsive breakpoints | Tailwind config/layouts | Rules to verify |
| Motion | Existing components | Inventory required |

## Screen/component families
Company/contact/deal lists; record detail and Agent tabs; agent conversation/event timeline/task progress/human questions; dashboard/activity; settings/workspace; mailbox and integration configuration; forms and feedback states.

## Interaction requirements
- Distinguish observed facts, suggestions and accepted values.
- Display evidence/provenance for agent-written facts.
- Confirm consequential/destructive actions.
- Show queued, running, retrying, failed, completed and disabled states accurately.
- Preserve URL-backed list filters/sort/page.
- Show missing integrations honestly; never simulate success.

## Accessibility
Audit keyboard navigation, focus visibility, semantic structure, contrast, screen-reader labels, reduced motion, text scaling and responsive behaviour. No conformance level is claimed until tested.

## Next design audit
Inspect UI tokens/components; enumerate app routes; capture desktop/tablet/mobile and interaction states; map screens to FLOW and PR IDs; record approvals.