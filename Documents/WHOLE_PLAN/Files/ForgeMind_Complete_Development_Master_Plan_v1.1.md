# FORGEMIND — COMPLETE DEVELOPMENT MASTER PLAN
**Version 1.1 | 14 November 2026 | Functionality-first development and coding-agent handoff**

> **Official thesis title (preserve exactly):**  
> FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION  
> Cavite State University – Bacoor City Campus | Department of Computer Studies

**Purpose.** This is the working master plan for continuing ForgeMind development in a new ChatGPT session and with a coding agent. Version 1.1 preserves the original thesis-aligned system specification and Marketplace decisions while adding the approved functionality-first development strategy, C1-A implementation status, AI-credit preservation policy, staged functional/UI completion milestones, and the next Core 2 audit instruction. It consolidates the uploaded thesis framework, title-aligned framework v4, development report v2, Agent Framework v2, Master System Framework v2, Flowcharts v2, Marketplace Implementation Specification v1, and later Marketplace design selections.

**Evidence rule.** This document is a development plan, not proof that all listed functions are implemented. A feature is only **Verified** after it has been tested against acceptance criteria and evidence has been recorded.

---

## 0. How to use this handoff

1. Start a new ChatGPT session and upload this Markdown file first.
2. Upload the PDF companion if visual reading is useful.
3. Upload the source documents and current project files/repository when available.
4. Tell the coding agent: **Read this entire file first. Do not edit code until you complete the Baseline Audit and report findings.**
5. The agent must inspect the existing workspace, code, database, APIs, state management, real-time infrastructure, and current UI before proposing modifications.
6. Work in small, reviewable vertical slices. After each slice: run tests, show changed files, report actual results, and wait for approval before destructive or broad changes.

### Status vocabulary

- **Specified** — requirement or design decision exists.
- **Proposed** — intended design, not confirmed in code.
- **Implemented** — code exists.
- **Verified** — test was executed and passed with recorded evidence.
- **Blocked** — dependency, decision, or defect prevents progress.
- **Needs approval** — conflicts with the approved concept, policy, or thesis scope.

Never use “working,” “complete,” “secure,” or “production-ready” based only on a screen, mock response, design document, or code inspection.

---

## 1. Official product identity and research scope

ForgeMind is an **AI-assisted mobile application** and an educational research prototype. Its objective is traceable, human-governed decision support, not autonomous decision-making.

The four equally prominent title domains are:

1. **Cosplay Project Planning** — character/variant selection, attire visualization, component planning, build approach, task scheduling, and project progress.
2. **Resource Management** — owned and missing items, inventory, materials, tools, budget allocation, expenses, and resource utilization.
3. **Marketplace Trading** — cosplay-related listings, permitted-category screening, Holder verification, structured offers, trading, and approved Marketplace workflows.
4. **Event Coordination** — event logistics tracking, commitment coordination, and contest classification.

The four AI cores are internal capabilities supporting the domains. They do not replace the four title domains and do not mean that every domain must be AI-powered.

### Official user roles — exactly three primary roles

| Role | Main responsibility |
|---|---|
| **Cosplayer** | Manage cosplay projects, attire/reference inputs, resources, budget, tasks, and Marketplace participation. |
| **Event Organizer** | Manage event logistics, commitments, and contest classification. |
| **Holder** | ForgeMind's sole platform-level administrative role; manually verifies Marketplace participant identity and handles defined listing governance/appeals. |

Do not create a separate platform Admin role. If community-specific roles are required by Marketplace, they are scoped to their own community and do not grant platform-level Holder authority.

---

## 2. Governing documents and precedence

Use this precedence when documents conflict:

1. **Approved CvSU Concept Checklist / adviser- or panel-approved scope** — governing academic scope and limitations.
2. **Official title and title-aligned Master System Framework v4** — governs the four-domain thesis structure.
3. **ForgeMind Agent Framework v2 and Master System Framework v2** — detailed user flow and four-core behavior, subject to the approved concept.
4. **ForgeMind Flowcharts v2** — exact workflow labels and visual behavior where still consistent with approved scope.
5. **Marketplace Implementation Specification v1.0 and later user selections** — Marketplace requirements baseline; not proof of implementation and not automatic permission to override concept limitations.
6. **Current source code, schema, API contracts, runtime behavior, and test evidence** — authoritative for what is actually implemented.

### Mandatory conflicts to resolve before affected implementation

| Conflict | Earlier/approved boundary | Later design direction | Required treatment |
|---|---|---|---|
| Existing vs greenfield system | Some early handoff text described a greenfield build; later choices say reuse existing ForgeMind infrastructure. | Reuse existing state and real-time infrastructure. | Inspect repository and runtime. Reuse only what exists and passes audit. Do not invent infrastructure. |
| Marketplace scope | Concept limitations exclude payment processing, shipping arrangements, and dispute mediation. | Marketplace specification and later choices include shipping/fulfillment, cancellation/refund workflows, reconciliation, and extensive operations. | Obtain formal adviser/research-scope approval before enabling expanded commercial workflows. Until then, isolate them behind feature flags and label them out-of-scope/pending approval. |
| Holder authority vs community hierarchy | Holder is sole platform admin. | Communities have Owner/Admin/Moderator/Member/Restricted Member roles. | Community roles are community-scoped only; no platform privilege escalation. |
| Transaction chat and AI | Transaction-scoped private Marketplace chat is not analyzed by AI. | AI assistant and AI support are selected. | AI may use approved public/catalog/policy/project data; do not analyze private transaction chat without separately approved purpose, consent, access policy, and scope revision. |
| “Four AI cores are the system” phrasing | Official title has four equal system domains. | Older Agent Framework calls four cores “the system.” | Thesis and architecture must show four title domains first; cores are supporting internal services. |
| Web/mobile description | Official title says mobile application; current test screenshots show browser-based localhost UI and mobile viewport. | Web platform testing was discussed. | Preserve mobile-first thesis identity. Record actual client implementation (web, responsive web, native wrapper, or Expo app) only after repository audit. Web can be a test surface, not a silent title change. |

**No silent scope reconciliation.** Record the conflict, its source, affected requirements, decision owner, approval date, and implementation consequence.

---

## 3. Baseline facts currently available — verify before relying

### 3.1 Technical direction in Agent Framework v2
The supplied Agent Framework describes:
- React Native + Expo with TypeScript client.
- Node.js backend.
- PostgreSQL database.
- Python AI service.
- Existing application extension and reuse of working code.

These are **documented intended/claimed technologies**, not independently verified current workspace facts. Confirm package files, source structure, running processes, database engine/schema, API routes, and service configuration.

### 3.2 Current observed test context
The user previously reported ForgeMind Core 1 running in a web browser and supplied desktop/mobile screenshots of the Planning/Budget experience.

Observed UI facts from those screenshots:
- Planning workspace includes Budget, Character match, Attire & materials, Build & tasks, 3D preview, and Project information.
- Project example shown: “Kod igo” / “Kodigo” (verify actual project record and exact display).
- Budget screen displayed PHP 5,000 stated budget, PHP 0 planned items, PHP 0 spent, PHP 5,000 remaining.
- The UI displayed: **“A saved reference image could not be read.”**
- The Project Overview displayed a warning that guidance could not be read and that values shown were legacy local entries only.
- Guidance text said allocations were suggestions, not market-price quotes; owned means no new purchase, not verified inventory assignment.
- Planning showed Save to my project disabled in the screenshot and Reload guidance available.
- The mobile screenshot showed large typography, crowded content, floating settings gear overlapping module cards, long scrolling, and repeated guidance text.

These are observed screenshot findings, not a complete Core 1 test report. The subsequent C1-A implementation addressed the reference-image isolation defect; see the current implementation status below.

### 3.3 Current implementation status — C1-A (14 November 2026)

The owner reports that C1-A, **Reference Image Isolation and Independent Budget Recovery**, has been implemented and stopped for review. C1-B has not started.

Reported outcomes:
- Damaged reference records no longer block unrelated projects.
- Manual recovery requires explicit component review and confirmation.
- Existing financial data remains accessible without readable images.
- Existing financial infrastructure and pre-existing edits were preserved.

Reported verification:
- Focused tests: 44 passed.
- Authenticated browser checks: 19 passed.
- Backend tests: 188 passed; backend typecheck clean.
- Mobile suite: 198 passed, with the same 7 baseline failures.
- Mobile TypeScript: same 262 diagnostics; none reported as new.
- Database preservation: 62 public tables unchanged.
- Authenticated creation, expense saving, reload, duplicate prevention, and stale-version rejection passed against isolated PostgreSQL temporary tables.

Limitations:
- Native-device acceptance remains unverified.
- Original-owner account acceptance remains unverified.
- Temporary-table verification is not equivalent to durable acceptance against the owner's actual account and production-like records.
- These are owner-reported results from the C1-A implementation report; this master plan does not independently rerun those tests.

**Status:** C1-A is recorded as implemented with reported isolated verification. Do not describe Core 1 as fully accepted or production-ready. C1-B (Budget UI redesign) is deferred until the functionality-first roadmap reaches the UI/UX completion milestone or a usability blocker requires earlier action.

### 3.4 Development strategy and next target

The owner has approved a **functionality-first, polish-later** approach. The immediate next action is a focused Core 2 functional audit—not live AI testing and not immediate implementation. The audit must inspect existing code, data, API contracts, UI, and test coverage, then recommend the smallest safe implementation slice. No live AI credits should be consumed during this audit.

### 3.3 Marketplace design milestone
Marketplace Specification v1 reports **160/160 design decisions completed**, while explicitly stating implementation status is **Not verified**. The exact option-by-option wording for Questions 1–52 is missing from the retrievable decision record. Do not fabricate those rows. Recover the original decision log if exact 160-row traceability is required.

---

## 4. Product principles — apply to every module

1. **AI suggests; the user decides.** Except the specifically defined automatic listing-block action, outputs are suggestions and must be reviewable/overridable.
2. Preserve existing ForgeMind records and working functionality.
3. Inspect before modifying. No speculative rewrite or unnecessary framework replacement.
4. Mobile-first, accessible, responsive UI. Design for small screens first, then tablet/desktop.
5. Every screen has loading, empty, error, success, disabled, and permission-denied states where applicable.
6. Explain AI suggestions with a concise reason, input context, confidence/uncertainty where available, and a way to correct the result.
7. Never silently change confirmed budget amounts, ownership, listing status, accepted terms, tasks, or event commitments.
8. Use backend/domain logic for calculations and state transitions. AI-generated prose must not be the source of truth for money, inventory, permissions, or transaction states.
9. Use audit records for sensitive actions and preserve change history.
10. Do not expose private identity evidence, addresses, transaction records, or support data to unauthorized users.
11. Avoid fake buttons, mock success, hardcoded demo values, and UI-only persistence.
12. Keep proposed, implemented, and verified functionality visibly distinct in development reports.

---

## 5. Four AI cores — functional baseline and UI plan

### Core 1 — Budget Guidance and Adaptive Re-planning
**Purpose:** suggest spending ceilings per confirmed project component; when the user logs a cost above a ceiling, recalculate the plan and present four user choices:
- Rebalance.
- Raise total budget.
- Choose a cheaper option.
- Accept overspend.

**Rules**
- Backend code performs currency arithmetic.
- AI text never silently changes confirmed amounts.
- Keep estimated, confirmed, actual, and remaining values distinct.
- Unknown price must display **Unknown**, not zero.
- Budget changes update only affected allocations and recommendations.
- Save only after the user reviews and confirms.
- “Owned” means no new purchase is required; it is not proof of verified inventory assignment.

**UI redesign**
- Summary strip/cards: Total budget, Planned, Spent, Remaining.
- Clear progress bar with accessible text equivalent.
- Allocation list by component with ceiling, confirmed estimate, actual spend, and status.
- Add expense form: component, amount, date, vendor/note optional, evidence optional if approved.
- Over-ceiling alert with a comparison of the four alternatives; show impact on remaining funds and affected tasks.
- AI rationale panel: why the option is suggested, what changes, what remains unchanged.
- Review changes screen before Save.
- Persistent save state: Saving / Saved / Failed / Retry.
- Remove duplicated guidance paragraphs and prevent overlapping floating controls.
- Use a compact mobile layout, expandable component details, sticky primary action, and readable number formatting.

**Acceptance tests**
- Correct totals and rounding; unknown values remain unknown.
- Expense below/at/above ceiling handled correctly.
- Each of four choices changes only intended records.
- Cancel/reject causes no unintended persistence.
- Reload after save shows persisted values.
- Failed API/save does not display false success.
- Legacy local entries are identified and migrated/isolated safely.
- Reference image unavailable does not prevent manual budget use.

### Core 2 — Character Suggestion and Resource-Based Customization
**Purpose:** rank characters and named variants using confirmed owned items, budget, skill, deadline, and project context; provide a reason for each result.

**Rules**
- Support Canon, Fan-art-inspired, and User-original variants.
- Match ratings: Exact, Close, Loose.
- User can search by owned item, target character, or variant.
- User can select a known character directly.
- User-uploaded reference may produce proposed colors/tags, but user confirms them.
- 3D model displays owned pieces as worn and missing pieces as translucent targets.
- The approved concept calls for a continuous user-selected size slider across the full body-size range, including plus-size; do not use body scanning, measurements, or photographic likeness.

**UI redesign**
- Search/briefing screen with filters for variant type and owned-item matching.
- Recommendation cards with match tier, reason, missing/owned summary, and “View details.”
- Character detail with variant selector and reference/source labels.
- 3D preview with accessible size slider and clear approximation disclaimer.
- Toggle/legend for Owned / Missing / Approximated.
- User customization controls: wear owned, recolor, accept/reject approximated piece.
- Upload flow with consent, preview, processing, confirmation of proposed tags, and manual-entry fallback.
- Save-to-project confirmation.

**Acceptance tests**
- Matching tiers are consistent with defined rules and explainable.
- User-confirmed tags/variants persist.
- No image is sent without consent.
- No body scan/measurement/likeness feature exists.
- Size slider supports continuous values and extremes without UI clipping.
- Owned/missing visualization reflects actual project inventory state.

### Core 3 — Attire Analysis and Materials Recommendation
**Purpose:** analyze a user-provided reference image to identify costume pieces, plain-language colors, and confidence; user confirms each result; recommend materials from the maintained catalog.

**Rules**
- Photo, typed text, and English/Taglish voice input paths are supported where specified.
- Display transcription for confirmation before saving.
- Image analysis requires consent. If declined, offer manual entry and do not send the image.
- Detected pieces are suggestions, not authoritative facts.
- Material suggestions must come from the approved catalog.
- Unknown costs display Unknown.
- Do not invent suppliers, brands, or market prices.

**UI redesign**
- Input choice: Upload image / Describe manually / Voice input.
- Consent disclosure before external AI image processing.
- Image preview and processing status.
- Detected component cards: item, color, confidence, edit/confirm/remove.
- Exact match / Approximated / No match states.
- Materials per component with purpose, catalog source, estimated cost only when supported.
- “Save confirmed pieces” review step.
- Manual entry path remains fully usable.

**Acceptance tests**
- Consent accepted/declined paths.
- Voice transcript is editable and confirmed before save.
- Image failure does not lose manual work.
- Every saved component has user confirmation.
- Material recommendations reference catalog entries.
- Unknown price is not converted to zero.

### Core 4 — Build Approach and Dynamic Task Planning
**Purpose:** for each confirmed piece, propose Make / Buy / Alter / Commission with a one-line reason; after user confirmation, generate a phased plan working backward from the deadline.

**Required phases/contents**
- Research.
- Materials.
- Mock-up.
- Build.
- Finish.
- Test, including a test-wear task.
- Buffer time.

**Rules**
- Plan is generated per project, not a fixed template.
- User can confirm/change each approach.
- User can edit, reorder, add, reject tasks.
- AI regenerates only affected tasks, costs, dependencies, and readiness.
- Budget, inventory, deadline, or completed trade changes trigger targeted re-planning.
- Buy/Commission can link to Marketplace listings only when the relevant Marketplace scope is approved.
- Make links to catalog materials and safety notes.

**UI redesign**
- Per-piece approach cards with Make/Buy/Alter/Commission, reason, cost/time impact.
- “Confirm all” only when each choice is visible; allow per-piece confirmation.
- Timeline/calendar and grouped task list.
- Task details: due date, dependency, status, materials, estimate, notes.
- Drag/reorder with accessible alternative controls.
- Change-impact preview showing affected tasks only.
- Regeneration confirmation and undo/history.
- Project readiness summary with transparent calculation.

**Acceptance tests**
- Deadline-based plan generation includes mock-up and test-wear.
- Reordering/dependency validation.
- One component change does not rebuild unrelated tasks.
- Completed tasks remain completed after re-plan unless user explicitly changes them.
- Budget/inventory/deadline/trade triggers update affected pieces only.
- AI failure leaves existing plan intact.

---

## 6. Cross-domain functional plan

### A. Cosplay Project Planning
- Project creation and briefing.
- Character/reference selection.
- Variant selection and matching.
- Attire component analysis and confirmation.
- 3D preview and customization.
- Build approach selection.
- Dynamic tasks and progress.
- Project dashboard and change history.

### B. Resource Management
- Inventory of owned items, materials, and tools.
- Owned/missing status and quantities.
- Project-resource assignment.
- Budget and expense tracking.
- Materials catalog and recommendations.
- Resource updates after approved trades.
- Inventory history and ownership integrity.

### C. Marketplace Trading
Marketplace is a large, separately gated subsystem. Its specification includes listings, bundles, quantities, offers/counteroffers, reservations, sales/trades, shipping/meetups, evidence/timelines/receipts, search, profiles, communities, competitions, sponsors/partners, quotations/orders, production tracking, cancellations/refunds, support, analytics, Holder controls, and operations.

**Important:** these later design choices do not automatically override the concept checklist limitations. Keep any payment, shipping, refund, dispute-resolution, or other scope-expanding feature disabled/pending until formal thesis/adviser approval is recorded.

#### Marketplace feature groups and UI redesign
1. **Marketplace home/discovery:** search bar, category filters, sort, saved searches, alerts, clear empty/loading/error states.
2. **Listing creation:** inventory-linked item selection, photos, category, quantity, condition/details as approved, listing type, preview, duplicate prevention.
3. **Permitted-category screening:** clear result, reason, blocked state, Holder appeal route; do not imply authenticity/ownership/safety verification.
4. **Holder verification:** private evidence upload, status tracker, manual Holder review; protect documents and restrict access.
5. **Listing details:** image gallery, item facts, seller identity status, availability, structured offer entry.
6. **Offers/counteroffers:** itemized structured terms, expiration, review, accept/counter/decline, status timeline; idempotent acceptance.
7. **Trading and inventory swap:** both parties confirm; atomic all-or-nothing inventory transfer; rollback on failure; update affected project inventory.
8. **Bundles/quantity:** component checklist, quantity, duplicate prevention, pricing rules only after scope approval.
9. **Transaction workspace:** accepted terms, participants, structured events, allowed transaction-scoped chat, evidence and receipts only within approved scope.
10. **Profiles/showcases/social:** privacy controls, theme customization, portfolio showcase, interactions with visibility controls.
11. **Communities:** public/private/invite-only; community-scoped Owner/Admin/Moderator/Member/Restricted Member permissions; never grant platform Holder privileges.
12. **Community events/polls/competitions:** event creation, poll/voting, contest submissions, published judging/community-voting weights, rewards; anti-duplicate vote checks.
13. **Sponsorship/partners:** sponsor application, manual verification, verified directory, inquiry, proposals/quotations and commitments.
14. **Quotations/orders/production:** versioned quotation, accept/reject/revise, idempotent order creation, progress tracking, approved modification workflow.
15. **Cancellation/refund/reconciliation:** keep gated pending formal scope/policy approval; distinguish external payment evidence from payment processing by ForgeMind.
16. **Help/support:** in-app Help Center, multilingual Knowledge Base, live chat and tickets, AI first-line support with human escalation, labeled/editable ticket summaries, priority/SLA, satisfaction surveys, feedback and feature requests.
17. **Roadmap/updates/onboarding:** public roadmap, changelog, personalized notifications, What's New center, interactive walkthroughs, personalized onboarding, guided profile completion.
18. **Holder operations:** dashboards, moderation, reports, configuration, feature toggles, monitoring, incident handling, backups, audit archive, readiness gates.

#### Marketplace selections already captured from later user decisions
The available record confirms the user selected Option A for:
- Reuse existing ForgeMind state management.
- Reuse existing real-time infrastructure.
- Safe recovery and retry system.
- Automated backup and disaster recovery.
- Comprehensive automated testing.
- Full real-browser acceptance testing.
- Staged release.
- Granular feature toggles.
- Complete system health monitoring.
- Controlled automated incident response.
- Centralized Marketplace configuration.
- Full configuration versioning and rollback.
- Approval required for sensitive configuration changes.
- Complete centralized audit trail.
- Indefinite audit retention with controlled archival.
- Complete multilingual Knowledge Base.
- Complete in-app Help and Support Center.
- Live chat and support tickets.
- AI first-line support with human escalation.
- Automatic AI ticket summaries.
- Priority-based support with SLA management.
- Complete support satisfaction surveys.
- Complete feedback and feature-request portal.
- Public development roadmap.
- Complete release notes and changelog.
- Personalized update notifications.
- In-app What's New center.
- Interactive feature walkthroughs.
- Personalized onboarding.
- Guided profile completion.
- Customizable profile themes.
- Complete profile showcase system and social interactions.
- Complete Marketplace community system.
- Public, Private, and Invite-Only communities.
- Hierarchical community role system.
- Community event management, polls/voting, competitions.
- Combined judges' scores and community voting for competition winners.
- Complete competition rewards system.
- Sponsorship management and sponsor verification/approval.
- Verified partner directory and partner inquiry system.
- Complete quotation/proposal management.
- Automatic order creation from accepted quotations.
- Complete order/production tracking.
- Formal order modification and approval.
- Complete cancellation/refund management.
- Evidence-based refund verification.
- Financial/order reconciliation dashboard.
- Complete implementation readiness and acceptance system.

The user also recorded a partner quotation/proposal selection as “A. Complete quotation and proposal management” (Question 153 in the conversation context), followed by the above downstream decisions. The exact original Q1–Q52 selections are not fully present in the retrievable record. Do not invent the missing wording.

### D. Event Coordination — required title domain
Must be treated as a first-class module, not an optional future add-on.

**Approved functional scope**
- Event logistics tracking.
- Commitment coordination.
- Contest classification.

**UI redesign**
- Event Organizer dashboard: upcoming/current events, logistics status, outstanding commitments, contest classifications.
- Event workspace with event overview and tabs: Logistics / Commitments / Contests.
- Logistics list/board: item, owner, due date, status, notes, change history.
- Commitment tracker: commitment, responsible person, due date, response/confirmation, status.
- Contest classification form: category, criteria/reference, organizer review, status.
- Notifications for assignments, due dates, changes, and unresolved commitments within approved scope.
- Cosplayer-facing view only for relevant shared information and permitted responses.
- Permission-aware empty, loading, error, and restricted states.

**Do not add** general event discovery, live location tracking, or automated attendee-behavior judging. Confirm detailed fields and organizer workflows with the researcher/adviser before schema finalization.

**Acceptance tests**
- Organizer can create/update logistics records and see persisted status.
- Commitment assignments and responses are correctly scoped.
- Contest classification is recorded and visible to authorized roles.
- Cosplayer cannot access organizer-only controls.
- Notifications go only to intended recipients.
- No unsupported event discovery or live tracking appears.

---

## 7. Global UI/UX redesign specification — every function

Apply the following to every module, screen, dialog, form, and mobile workflow.

### 7.1 Navigation and information architecture
- Mobile-first bottom navigation should expose only the primary destinations needed by the signed-in role.
- Use consistent labels/icons and active states.
- Keep role-specific navigation and permissions explicit.
- Avoid duplicate navigation paths and hidden critical actions.
- Provide a clear back path and preserve draft state when navigating away.

### 7.2 Screen anatomy
Each functional screen should contain:
1. Clear title and one-sentence purpose.
2. Context indicator (project, event, listing, or transaction).
3. Primary action.
4. Relevant summary/status.
5. Main content in scannable cards/lists.
6. Secondary actions in menus or detail views.
7. Help/explanation where domain rules are complex.

### 7.3 Responsive behavior
- Design for a narrow mobile viewport first.
- Avoid desktop-width cards squeezed into a phone.
- Use single-column forms on phones; progressive disclosure for advanced options.
- Avoid floating buttons covering content.
- Use sticky bottom actions only when they do not obscure scrollable content.
- Test keyboard, safe areas, status bar, bottom navigation, and scrolling.
- Tablet/desktop may use two-column layouts when there is room.

### 7.4 Forms and interaction
- Label every input; do not rely on placeholder-only labels.
- Validate inline and explain how to fix errors.
- Mark required vs optional fields.
- Preserve user-entered values after recoverable errors.
- Confirm destructive actions and show consequences.
- Disable actions only with an explanation.
- Prevent duplicate submissions; use loading and idempotency safeguards.

### 7.5 State design
Every data-driven screen must have:
- Initial loading.
- Refreshing.
- Empty state with next action.
- Error state with retry and retained user input.
- Success state only after server confirmation.
- Offline/connection-lost state if applicable.
- Permission-denied state.
- Partial-data state where one service fails.
- Stale-data indication where appropriate.

### 7.6 Visual system
Use a consistent ForgeMind design system:
- Brand direction: deep navy, violet, teal, white/soft neutral surfaces.
- Semantic colors: success, warning, error, information; do not use color alone to communicate meaning.
- Consistent spacing, typography scale, card radius, button height, icon style, shadows, and border treatment.
- Accessible contrast, scalable text, large touch targets, clear focus/pressed/disabled states.
- Avoid over-decoration, excessive gradients, dense paragraphs, and oversized controls.

### 7.7 Required UI deliverables for each function
For every feature, the agent must deliver:
- Screen inventory and user flow.
- Wireframe or screen layout.
- Final UI implementation.
- Loading/empty/error/success/disabled/permission states.
- Responsive/mobile behavior.
- Form validation and accessibility notes.
- API/state/data integration.
- Automated test and browser acceptance evidence.
- Before/after screenshots for material redesigns.

---

## 8. Technical architecture and implementation rules

### 8.1 Target architecture (verify against repo)
The documented target is:
- Client: React Native + Expo + TypeScript.
- Backend: Node.js API.
- Database: PostgreSQL.
- AI service: Python.
- Shared ForgeMind state and real-time infrastructure: reuse only after audit.

Do not migrate frameworks or replace the database just because the agent prefers another stack. Record actual detected versions and dependencies.

### 8.2 Architecture layers
1. **Presentation:** role-aware mobile screens, components, navigation, design system.
2. **Application/domain modules:** Project Planning, Resource Management, Marketplace Trading, Event Coordination.
3. **AI orchestration:** Core 1–4, consent-aware inputs, bounded context, structured outputs.
4. **Business logic:** validation, calculations, state machines, authorization, idempotency, domain events.
5. **API/integration:** authenticated endpoints, schema validation, rate limits, error contracts.
6. **Persistence:** relational records, migrations, indexes, constraints, media references.
7. **Operations:** logging, metrics, feature flags, configuration, backup/restore, audit.

### 8.3 Non-negotiable engineering rules
- Inspect and reuse existing code before adding dependencies.
- No broad rewrite without explicit approval and migration plan.
- Keep secrets in environment configuration; never commit credentials.
- Use migrations; never manually mutate production schema.
- Validate inputs on both client and server.
- Enforce resource-level authorization server-side; hiding a button is not security.
- Use transactions for inventory swaps, accepted offers, order creation, and other multi-record changes.
- Use idempotency keys for retryable create/accept actions.
- Use optimistic concurrency/version checks where records can be edited by multiple users.
- Do not log passwords, tokens, identity documents, private addresses, or sensitive chat content.
- Keep AI outputs structured and schema-validated.
- AI cannot directly mutate money, inventory ownership, permissions, or accepted terms without a user-confirmed domain action.
- Use safe error contracts; no stack traces or secrets in user-visible messages.
- Maintain backward compatibility and regression coverage.
- Add feature flags for staged/limited rollout; disabling a flag must not corrupt in-progress records.

### 8.4 State and real-time
The selected direction is to reuse existing state management and real-time infrastructure. First identify:
- State library and store boundaries.
- Server-state/cache strategy.
- Event transport (if any).
- Existing subscription authorization.
- Reconnect, retry, ordering, deduplication, and stale-data behavior.

Do not introduce a second competing state store or real-time stack unless audit demonstrates the existing one is unsuitable and the owner approves.

---

## 9. Security, privacy, and governance

- Authentication and server-side role/resource authorization.
- Holder remains sole platform admin.
- Community permissions are community-scoped.
- Explicit consent before sending photos or voice to external AI services.
- Voice transcript is shown for user confirmation before saving.
- Private verification evidence and transaction addresses require restricted storage and access.
- Rate-limit login, listing, offer, upload, and support abuse paths.
- Audit sensitive changes with actor, action, resource, timestamp, outcome, and reason where appropriate.
- Protect against IDOR/BOLA, privilege escalation, CSRF/XSS where relevant, SQL injection, unsafe uploads, replay, duplicate submission, and unauthorized exports.
- Define retention/deletion policies for personal data and evidence; indefinite audit retention must be reviewed against applicable law and institutional policy.
- Do not treat a selected design choice as legal approval. Obtain privacy, consumer, e-commerce, tax, payment, and data-retention review where relevant.

---

## 10. Testing, acceptance, and release strategy

### 10.1 Test layers
1. Unit tests: calculations, validators, permissions, matching rules, state transitions.
2. Integration tests: API/database, migrations, AI service contracts, real-time events, storage.
3. Contract tests: request/response schemas, errors, authorization, idempotency.
4. UI tests: forms, navigation, role visibility, loading/error/empty states, responsive behavior.
5. Real-browser/device acceptance: actual interaction and persisted data verification.
6. Security tests: IDOR, unauthorized media access, role escalation, upload abuse, audit integrity.
7. Regression tests: all previously working cores and workflows.

### 10.2 Core acceptance gates
- Core 1: budget math, four re-plan options, persistence, legacy/reference-image error resolution.
- Core 2: variant matching, owned/missing states, slider range, user confirmation.
- Core 3: consent, image/manual/voice paths, transcript confirmation, catalog-only material suggestions.
- Core 4: per-piece approach, dynamic task plan, selective re-planning, task preservation.
- Resource Management: ownership/quantity accuracy, expense persistence, project-resource relationships.
- Marketplace: listing governance, Holder verification, offers, trade atomicity, privacy, and only approved commercial workflows.
- Event Coordination: logistics, commitments, contest classification, organizer permissions.
- Cross-domain: notifications, audit, recovery, authorization, responsive UI.

### 10.3 Browser acceptance protocol
- Use disposable test accounts and synthetic data.
- Test desktop browser and real mobile viewport/device.
- Verify the visible UI and actual persisted database state.
- Capture test ID, browser/device, steps, expected/actual result, screenshot, logs, and linked defect.
- Never run destructive tests against production or original user records.
- A screenshot alone does not prove backend persistence.

### 10.4 Release strategy
The user selected staged release:
1. Internal testing.
2. Controlled beta with selected users and explicit beta labeling.
3. General availability only after gates, monitoring, rollback, support, and owner approval.

No release with unresolved critical defects. High-severity issues block release unless formally risk-accepted with a safe workaround and owner approval.

---

## 11. Marketplace operations and resilience decisions

Selected Marketplace direction, subject to scope/policy gates:
- Granular feature toggles.
- Complete system health monitoring.
- Controlled automated incident response.
- Centralized configuration.
- Full configuration versioning and rollback.
- Sensitive changes require approval; proposer must not approve their own sensitive change.
- Complete centralized audit trail with controlled archival.
- Indefinite audit retention was selected, but legal/privacy compliance must be checked before implementation.
- Automated backups and disaster recovery.
- Safe recovery/retry; never retry non-idempotent operations without protection.
- Comprehensive automated tests and full real-browser acceptance.
- Staged release.

### Operational dashboard should show
- API and database health.
- AI service availability/latency/error rate.
- Real-time event delivery/reconnect status.
- Queue/job health.
- Storage/media failures.
- Notification provider status.
- Backup freshness and last restore drill.
- Error rates by module.
- Feature-flag state and configuration version.
- Incident status and audit events.

Automated incident response may restart eligible workers, retry safe idempotent jobs, switch to approved fallbacks, and alert/escalate. It must not automatically alter ownership, accepted transactions, refunds, user permissions, or sensitive configuration.

---

## 12. Implementation roadmap — build in controlled phases

### Phase 0 — Baseline audit and scope freeze
**Do not skip.**
- Inspect repository and branch status.
- Identify app entry points, routes/screens, components, styles, API client, backend services, AI service, DB schema/migrations, state store, real-time layer, tests, environment setup.
- Run the app and record exact commands/versions.
- Reproduce current Core 1 screens and errors.
- Map every existing feature to Implemented / Partially implemented / Proposed / Broken / Not found.
- Identify existing tests and run them before edits.
- Resolve or log scope conflicts; identify Marketplace features needing adviser approval.
- Deliver: Baseline Audit Report, architecture diagram as found, feature inventory, defect list, risk register, proposed work sequence.

**Exit gate:** owner reviews baseline findings and approves the first implementation slice.

### Phase 1 — Foundation and design system
- Establish shared tokens, typography, spacing, buttons, cards, forms, navigation, alerts, modal/sheet patterns.
- Create reusable loading/empty/error/success/permission states.
- Audit responsive layouts and bottom navigation.
- Confirm authentication, role guards, API error handling, logging, feature flags, and test setup.
- No visual-only fake functionality.

**Exit gate:** design-system components and role-aware shell pass component/UI tests.

### Phase 2 — Stabilize and complete the four AI cores
Recommended sequence:
1. Core 1 current defects and persistence.
2. Core 2 character matching/customization.
3. Core 3 attire analysis/material catalog/consent.
4. Core 4 dynamic approach and task planning.
5. Cross-core shared project context and selective re-planning.

Each core is delivered as a vertical slice: UI → API → domain logic → database → AI contract → tests → browser acceptance → evidence.

**Exit gate:** each core passes its own acceptance suite and cross-core regression.

### Phase 3 — Complete Resource Management
- Inventory and owned/missing state.
- Materials/tools catalog.
- Project resource assignments.
- Expense and budget history.
- Inventory change propagation.
- Ensure Core 1–4 use the same confirmed resource/project data.

**Exit gate:** data integrity and cross-core resource tests pass.

### Phase 4 — Event Coordination
- Event Organizer dashboard.
- Logistics tracking.
- Commitment coordination.
- Contest classification.
- Role-specific views, status changes, notifications, audit/history.
- Confirm detailed fields and workflows before database migration.

**Exit gate:** organizer and relevant Cosplayer workflows pass acceptance; no unsupported event discovery/tracking.

### Phase 5 — Marketplace foundation and core trading
**Proceed only after scope gate.**
- Marketplace route/navigation and feature flags.
- Holder verification and private evidence.
- Permitted-category listing screen and appeal.
- Inventory-linked listings and snapshots.
- Search and listing detail.
- Structured offers/counteroffers.
- Atomic trade and inventory swap.
- Transaction workspace within approved boundaries.

**Exit gate:** security, ownership integrity, offer state transitions, and real-browser acceptance pass.

### Phase 6 — Marketplace extended ecosystem
Subject to formal scope approval and policy review:
- Bundles/quantity.
- Profiles, themes, showcases, social interactions.
- Communities and scoped roles.
- Community events, polls, competitions, rewards.
- Sponsors, verification, partners, inquiries.
- Quotations, orders, production tracking, modifications.
- Cancellations/refunds/reconciliation only after commercial/payment/legal boundaries are approved.
- Help Center, multilingual Knowledge Base, live chat/tickets, AI support, SLA, surveys, feedback.
- Roadmap, changelog, What's New, onboarding, walkthroughs.

Build in vertical slices; do not activate every module at once.

### Phase 7 — Operations, hardening, and release
- Health monitoring and operational dashboards.
- Audit archive and retention policy.
- Backup/restore drills.
- Incident playbooks and safe automation.
- Central configuration and approval workflow.
- Automated and browser regression suites.
- Security/privacy review.
- Controlled beta, feedback, rollback, final acceptance.

---

## 13. Required UI inventory and deliverables

The agent must create and maintain a screen inventory table with at least:

| Domain | Screens / functional areas |
|---|---|
| Shared | Sign in, registration if in scope, role-aware home, profile, notifications, settings, help, privacy/consent, error handling. |
| Project Planning | Project brief, image/text/voice input, consent, character search, variant details, match results, attire components, 3D preview, build approach, task timeline, project dashboard. |
| Resource Management | Inventory, item detail, materials/tools catalog, owned/missing list, project assignment, budget overview, expense form/history, resource recommendations. |
| Marketplace | Home/search, listing create/edit/detail, category screening, verification, appeals, offers, counteroffers, trade confirmation, inventory transfer result, transaction workspace, bundles, profile/showcase, communities, events, polls, competitions, sponsor/partner, quotes/orders, support, Holder console. |
| Event Coordination | Organizer dashboard, event overview, logistics board/list, logistics detail, commitment tracker, commitment detail/response, contest classification, status/history, notifications. |
| Holder / Operations | Verification queue, listing review/appeals, moderation, users/roles, configuration, feature flags, audit, health, incidents, backup status, reports, readiness. |

For every screen, record:
- Screen ID and route.
- User role(s).
- Purpose.
- Inputs and outputs.
- Data/API dependencies.
- Primary/secondary actions.
- Permission rules.
- Loading/empty/error/success states.
- Mobile layout.
- Accessibility requirements.
- Tests and evidence links.
- Status.

---

## 14. Requirements traceability and progress reporting

Maintain one living register:

| Field | Required value |
|---|---|
| Requirement ID | Stable ID (FR/NFR/UI/API/SEC/OPS). |
| Source | Concept checklist, framework, flowchart, Marketplace decision, owner approval. |
| Domain | One of the four title domains or shared platform. |
| Role | Cosplayer / Event Organizer / Holder / community-scoped role. |
| Screen | Screen ID(s). |
| API/data | Endpoint, service, table/entity, migration. |
| Acceptance criteria | Observable pass/fail conditions. |
| Implementation status | Not started / In progress / Blocked / Implemented / Verified. |
| Evidence | Test ID, screenshot, log, query, run ID, reviewer. |
| Scope approval | Approved / Pending / Out of scope. |
| Notes | Conflict, dependency, defect, decision. |

### Weekly / milestone report format
1. What was inspected.
2. What was changed (files and reason).
3. What now works — only with test evidence.
4. Tests run and exact pass/fail counts.
5. Screenshots or recordings.
6. Known defects and blockers.
7. Database/API changes and migration status.
8. UI/UX changes by screen.
9. Scope or architecture decisions needed.
10. Next smallest safe step.

---

## 15. Research and thesis alignment

Use the five-chapter structure:
1. Chapter 1 — The Problem and Its Background.
2. Chapter 2 — Review of Related Literature and Studies.
3. Chapter 3 — Research Methodology.
4. Chapter 4 — Results and Discussion.
5. Chapter 5 — Summary, Conclusions, and Recommendations.

Maintain a traceability spine:
**Official title domain → approved research objective/SOP → functional requirement → module/screen → architecture/data flow → test case → measured result → conclusion/recommendation.**

Do not invent or silently rewrite the approved Statement of the Problem, objectives, methodology, respondents, instruments, statistical results, citations, or findings. The uploaded framework is a documentation scaffold; reconcile it with the approved proposal and adviser instructions.

Distinguish:
- Research methodology (how the study collects/analyzes evidence).
- Software development methodology/SDLC (how the application is engineered).

Chapter 4 and Chapter 5 results must be based on actual tests and evaluation data, not design decisions or planned features.

---

## 16. Definition of Done — feature-level

A feature is **Verified** only when:
- Requirements and scope approval are recorded.
- UI is implemented and responsive.
- All required states exist.
- Server-side authorization is enforced.
- API and database behavior are real, not mocked in the production path.
- Validation and error recovery work.
- Unit/integration/UI tests pass.
- Browser/device acceptance passes.
- Persisted data is checked.
- Security/privacy implications are reviewed.
- Regression tests pass.
- Documentation and screenshots are attached.
- Owner/reviewer accepts the result.

A Marketplace release additionally requires the relevant scope/policy approvals, transaction integrity tests, privacy review, audit evidence, backup/restore readiness, and staged-release sign-off.

---

## 17. First task for the next coding-agent session — Core 2 functional audit

**Do not begin by coding, redesigning screens, or making live AI requests.** C1-A is already implemented according to the owner's report. C1-B has not started. The next authorized activity is a focused, token-preserving Core 2 audit.

Perform this sequence:

1. Read this entire master plan and the governing concept/framework documents.
2. Inspect the current Git status in every relevant repository. Preserve all pre-existing modifications and untracked files.
3. Identify the actual frontend/mobile framework, backend, AI service, database, migrations, state management, and real-time infrastructure.
4. Map existing Core 2 routes, screens, components, APIs, tables, services, and tests.
5. Run only existing local/automated tests that do not call paid AI services.
6. Use mocks/stubs for AI-dependent paths. Confirm that mocks cannot accidentally reach live endpoints.
7. Inventory Core 2 capabilities against the approved requirements: character/variant search, Canon/Fan-art-inspired/User-original variants, Exact/Close/Loose matching, owned-resource matching, user confirmation, 3D preview/continuous size slider, and project persistence.
8. Identify implemented, incomplete, broken, missing, blocked, and scope-conflicting functions separately.
9. Inspect mobile UI usability and identify only blockers to completing workflows; do not perform a comprehensive visual redesign.
10. Produce a **Core 2 Functional Audit Report** containing:
   - confirmed stack and relevant files;
   - feature-by-feature status and evidence;
   - API/database dependencies;
   - permissions and consent requirements;
   - AI-credit exposure map;
   - automated test coverage and baseline failures;
   - UI blockers;
   - risks and unresolved scope questions;
   - smallest safe implementation slice and acceptance criteria.
11. Stop and request owner approval before implementation.

### After the Core 2 audit

Implement one small vertical slice at a time, only after approval. Each slice must connect the real UI, domain logic, API, and persistence where applicable; use synthetic data and mocked AI for automated testing; preserve existing records; and provide a report with changed files, test counts, known limitations, and rollback instructions.

Do not proceed to Core 3 until Core 2's approved functional workflows meet their acceptance criteria. Do not consume live AI credits for routine development verification.---

## 18. New-session instruction to ChatGPT and coding agent

You are the user's software engineer, technical supervisor, teacher, and thesis-alignment partner for ForgeMind.

- Explain complex work in beginner-friendly steps without sacrificing technical accuracy.
- Be direct and honest; challenge incorrect assumptions.
- Never claim code was run, a test passed, a file was changed, or a feature works unless you actually performed and verified that action.
- Maintain continuity using this handoff and the uploaded source documents.
- Preserve the exact official thesis title and four-domain structure.
- Treat the approved concept checklist as the governing scope until a formal revision is approved.
- Inspect existing infrastructure before making changes.
- Include UI/UX updates for every implemented function, not only backend functionality.
- Make no destructive changes without explicit approval and a backup.
- Work one testable vertical slice at a time.
- Report implementation status separately from design status.
- Ask only for information that cannot be discovered from the repository or supplied documents.

**Core principle: Build the real system, improve every user-facing workflow, verify every function, and keep every implementation decision traceable to the approved thesis.**

---

## 19. Source files consolidated into this handoff

- `ForgeMind Thesis Framework (1).pdf` — 37-page visual thesis/framework deck.
- `ForgeMind_Master_System_Framework_v4_Title_Aligned.pdf/.docx` — title-aligned master framework.
- `ForgeMind_Title_Alignment_and_Development_Report_v2.pdf/.docx` — scope, testing, and title-alignment report.
- `ForgeMind thesis framework.pdf` and `ForgeMind_Thesis_Framework.md` — expanded thesis framework and traceability.
- `FORGEMIND_AGENT_FRAMEWORK_v2.pdf/.md` — engineering role, four-core flows, technical direction, and constraints.
- `ForgeMind_Master_System_Framework_v2.pdf/.md` — detailed master flow and project behavior.
- `ForgeMind Flowcharts.pdf` and `ForgeMind_Flowcharts_v2.md` — ten workflow slide specifications.
- `ForgeMind_Marketplace_Implementation_Specification_v1.docx` — 160-decision Marketplace implementation baseline.

**Known source limitation:** Marketplace Specification v1 says exact option-by-option text for Questions 1–52 is not available in the retrievable decision record. This handoff preserves later confirmed selections and does not fabricate missing decisions.

---

## 20. Version 1.1 development policy — functionality first, polish later

This section is the current development-priority policy and takes precedence over any earlier sequencing in this document that implies comprehensive UI redesign before functional completion. It does not delete or weaken the UI requirements; it changes when the full redesign is performed.

### 20.1 Primary objective

**Make every approved, in-scope ForgeMind function genuinely usable and connected before spending time on comprehensive visual polish.**

A function may remain visually basic during the functionality phase, but it must not be fake, inert, UI-only, or misleading. Its inputs, processing, business rules, permissions, persistence, retrieval, and error handling must work.

### 20.2 Two separate completion milestones

| Milestone | Meaning | Required evidence |
|---|---|---|
| **Milestone 1 — Functional System Completion** | Approved in-scope workflows operate end-to-end, data persists, permissions are enforced, modules exchange the correct data, and automated/isolated verification passes. Basic but usable UI is acceptable. | Feature acceptance tests, API/database evidence, regression results, error-state checks, and workflow demonstrations using synthetic data where possible. |
| **Milestone 2 — UI/UX and Thesis Readiness** | Comprehensive visual redesign, responsive behavior, accessibility, consistent design system, live AI acceptance, native-device acceptance, and final thesis demonstration readiness. | Screen-by-screen UI evidence, accessibility/responsive checks, planned live AI test results, owner acceptance, and final demo script/data. |

Do not label the entire system “complete” after Milestone 1 if Milestone 2 or required academic evaluation remains outstanding.

### 20.3 Eight-phase functionality-first roadmap

The sequence is a planning order. The agent must still verify dependencies and actual implementation status before coding.

| Phase | Focus | Functional exit condition |
|---|---|---|
| 1 | Core 1 stabilization | Preserve C1-A; close only remaining functional gaps. Do not start comprehensive C1-B redesign now. |
| 2 | Core 2 — Character Suggestion and Resource-Based Customization | Character/variant selection, matching, owned/missing context, user confirmation, preview controls, and project persistence work within approved scope. |
| 3 | Core 3 — Attire Analysis and Materials Recommendation | Consent-aware image/manual/voice inputs, editable transcript, confirmed components, catalog-grounded material suggestions, and persistence work. |
| 4 | Core 4 — Build Approach and Dynamic Task Planning | Per-component Make/Buy/Alter/Commission decisions, deadline-based tasks, edits, dependencies, progress, and selective replanning work. |
| 5 | Resource Management | Inventory, owned/missing quantities, project assignment, materials/tools catalog, budget, expenses, and history use consistent persisted records. |
| 6 | Event Coordination | Event logistics, commitments, contest classification, Organizer permissions, and notifications use authorized backend persistence. |
| 7 | Marketplace Trading | Implement approved Marketplace releases in small slices, with scope gates, transaction integrity, Holder controls, and privacy safeguards. |
| 8 | Cross-domain integration and release verification | End-to-end domain connections, authorization, recovery, regression, backup/restore, staged release, and acceptance evidence are complete. |

### 20.4 Marketplace implementation remains scope-gated

The 160 Marketplace design decisions remain a specified design baseline, not proof of implementation and not automatic academic approval. Payment processing, shipping arrangements, refund handling, dispute mediation, and other features that conflict with the approved concept remain disabled or pending formal approval. Implement only the approved, in-scope Marketplace workflows. Preserve the existing Marketplace release strategy: staged release, granular feature toggles, controlled incident response, centralized configuration, versioning/rollback, approvals for sensitive changes, and centralized auditability.

### 20.5 UI/UX approach during functionality development

- Build a basic, consistent, mobile-usable interface for each workflow.
- Fix UI defects that prevent task completion, hide controls, lose user input, or misrepresent save/error state.
- Do not spend time on decorative polish, complex animations, elaborate theming, or broad screen redesign while core workflows are missing or broken.
- Keep labels, validation, loading/empty/error/success/disabled states, responsive behavior, accessibility basics, and permission messaging.
- Track UI polish separately from functional status.
- After Milestone 1, perform a comprehensive UI/UX pass across every function and role using the design system in Section 7.

---

## 21. AI-credit preservation and testing policy

The owner has limited AI/task credits and explicitly needs to reserve them for final acceptance, demonstration, and final output. This policy is mandatory for all development recommendations and coding-agent instructions.

### 21.1 Classify every proposed test

| Classification | Meaning | Default treatment |
|---|---|---|
| **TEST NOW** | Necessary verification that can be performed locally, automatically, with synthetic data, or with a safely mocked AI dependency. | Prefer during development. State why it is needed and confirm that no live AI request is made. |
| **DEFER** | Useful manual or acceptance check that is not needed to unblock the current development slice. | Schedule for the appropriate acceptance phase; do not repeat prematurely. |
| **RESERVE** | Live AI/API request, full AI integration journey, or final demonstration rehearsal likely to consume limited credits. | Save for a planned, minimal, high-value acceptance pass. |
| **DO NOT TEST YET** | Dependencies are incomplete, test data is unsafe, or the test would be misleading or wasteful. | Explain the blocker and the condition that must be met first. |

### 21.2 Distinguish test cost accurately

- Unit tests, deterministic business-logic tests, static checks, and local database tests do not consume ForgeMind AI credits when they do not call an AI provider.
- API tests may be token-free if they target ordinary backend endpoints or mocked AI services. Verify the test configuration rather than assuming.
- UI/browser tests are token-free only when AI-dependent calls are stubbed or intercepted and cannot reach a live provider.
- A real AI inference, transcription, image-analysis, or generation request may consume credits or incur provider cost.
- A test can consume credits even if the UI reports an error, if the request reached the provider.
- Do not equate all application usage with AI-token usage. Explain which provider/service call, if any, is expected to incur cost.

### 21.3 Required test discipline

Before recommending any test, report:
1. What exact behavior is being verified.
2. Whether it is local/automated, mocked, or live.
3. Whether it can consume ForgeMind AI/API credits.
4. Whether the test is necessary now.
5. Whether existing evidence already covers it.
6. The smallest test that gives reliable evidence.
7. What should be deferred to final acceptance.

Prefer one carefully designed live test per distinct AI capability during final acceptance, rather than repeated exploratory prompts. Maintain a live-AI test ledger recording date, feature, provider/operation, purpose, expected cost/credit impact if known, result, and whether a retest is justified. Never invent a token balance or provider pricing.

### 21.4 Current testing recommendation

- C1-A: do not repeat its full test suite without a new defect or a specific uncovered acceptance requirement. Native-device and original-owner acceptance remain pending and should be scheduled later.
- C1-B: defer comprehensive redesign until the UI/UX milestone, unless a usability blocker prevents a functional workflow.
- Core 2: perform a no-live-AI functional audit now. Use code inspection, local tests, synthetic records, and mocked inference.
- Core 3/Core 4: use the same automated-first approach when their audits begin.
- Final live AI testing: reserve for the integrated acceptance plan after all relevant dependencies are stable.

---

## 22. Feature completion and progress tracking — revised status model

Maintain separate status fields. Do not compress implementation, testing, and UI polish into one status.

### 22.1 Required status dimensions

| Dimension | Allowed statuses |
|---|---|
| Functional implementation | Not audited / Not started / In progress / Implemented / Blocked |
| Functional verification | Not tested / Automated passed / Isolated integration passed / Owner acceptance pending / Verified |
| UI/UX | Not audited / Basic usable / Usability blocker / Polish pending / Polished |
| AI-credit exposure | None identified / Mocked only / Live call required / Reserved for final acceptance |
| Scope approval | Approved / Pending adviser-owner approval / Out of scope |
| Data safety | Not assessed / Preserved in tests / Migration required / Blocked |

“Verified” requires evidence and the relevant acceptance scope. Isolated tests do not automatically equal original-owner or native-device acceptance.

### 22.2 Current project checkpoint — 14 November 2026

| Area | Functional status | Verification status | UI/UX status | Next action |
|---|---|---|---|---|
| Core 1 / C1-A | Implemented per owner report | 44 focused tests and 19 authenticated browser checks reported passed; backend 188 passed; mobile 198 passed with 7 baseline failures; 62 public tables reported unchanged | C1-B not started; redesign deferred | Preserve; no broad retest. Schedule original-owner/native acceptance later. |
| Core 1 / C1-B | Not started | Not applicable | Polish pending | Defer unless usability blocker. |
| Core 2 | Not yet audited under this strategy | No new verification claim | Needs focused UI review during audit | Perform no-live-AI functional audit. |
| Core 3 | Not yet audited under this strategy | Not established | Not established | Audit after Core 2 progression. |
| Core 4 | Not yet audited under this strategy | Not established | Not established | Audit after Core 3 progression. |
| Resource Management | Existing scope specified; implementation status not established here | Not established | Not established | Audit against actual code/data after core dependencies. |
| Event Coordination | Backend persistence gaps were reported in baseline audit | Not fully verified | Not fully audited | Prioritize real authenticated persistence in Phase 6. |
| Marketplace | 160 design decisions specified; implementation not verified | Not established | Screen inventory exists; polish not assessed | Audit and implement in approved, staged releases. |
| Cross-domain integration | Not established | Not established | Not established | Phase 8. |

This checkpoint records known information only. The coding agent must refresh it from the current repository and reports before each implementation slice.

### 22.3 Required progress tracker fields

For each feature, record:
- Stable requirement ID and source.
- Official title domain and module/core.
- User role(s).
- Current functional status.
- Verification status and test evidence.
- UI/UX status and screenshot/evidence.
- API, service, database entities, and migration dependency.
- AI-credit exposure and test classification.
- Scope approval.
- Data-preservation/rollback plan.
- Defects, blockers, and next smallest safe action.

---

## 23. Mandatory coding-agent workflow for every implementation slice

1. **Audit:** inspect existing code, current Git status, route, API, schema, permissions, UI, tests, and dependencies. Do not overwrite pre-existing edits.
2. **Classify:** state what already exists, what is broken, what is missing, what is out of scope, and what is only proposed.
3. **Plan:** propose the smallest vertical slice with explicit acceptance criteria and rollback approach.
4. **Credit check:** identify live AI/provider calls and classify tests using Section 21.
5. **Approval:** wait for owner approval before modifying code, schema, permissions, sensitive records, or scope-expanding workflows.
6. **Implement:** connect the real user interface, domain logic, backend/API, and persistence. Use mocks only in test paths, never as false production success.
7. **Verify:** run targeted automated tests, relevant regression tests, and safe integration checks. Record exact pass/fail counts and baseline comparisons.
8. **Review UI:** ensure the function remains usable on mobile and has validation, loading, empty, error, success, disabled, and permission states as applicable. Full polish can wait.
9. **Report:** provide changed files, actual behavior, test evidence, data impact, screenshots when relevant, remaining limitations, and rollback instructions.
10. **Stop:** do not begin the next slice until the owner reviews the report and approves continuation.

### Required implementation report

- Slice ID and approved objective.
- Baseline inspected and Git status.
- Files changed and reason for each.
- Database/API changes and migration details.
- Functional behavior implemented.
- Tests run, exact results, and whether AI calls were mocked or live.
- New failures versus known baseline failures.
- Data preservation evidence.
- UI changes and screenshots.
- Known limitations and outstanding acceptance checks.
- Test recommendation: TEST NOW / DEFER / RESERVE / DO NOT TEST YET.
- Recommended next smallest safe slice.
- Rollback procedure.

---

## 24. Immediate next action and authorization boundary

**Next action: Core 2 Functional Audit only.**

The owner has approved the functionality-first strategy. This authorizes the coding agent to inspect and report on Core 2, not to make unreviewed code changes.

The Core 2 audit must:
- use no live AI inference, image-analysis, transcription, or generation calls;
- preserve current source changes and user data;
- use synthetic test data and mocked AI service responses;
- distinguish code existence from verified behavior;
- recommend the smallest safe implementation slice;
- stop for owner approval before implementation.

After the Core 2 report is reviewed, the owner can approve its first implementation slice. C1-B remains deferred. The remaining cores, Resource Management, Event Coordination, and Marketplace proceed according to the phased roadmap, actual dependencies, and scope approvals.

**Version 1.1 governing principle:** Complete the real, approved workflows first; verify with low-cost automated evidence; preserve scarce AI credits for final acceptance; then polish every user-facing function and prepare the thesis demonstration.

