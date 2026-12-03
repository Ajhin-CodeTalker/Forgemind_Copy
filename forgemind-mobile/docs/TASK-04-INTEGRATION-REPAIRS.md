# Task 04 — schema preflight and proposed integration repairs

**Status: STOPPED AT THE USER'S MIGRATION REVIEW GATE. Implementation is not complete.**

Task 04 §3 says: “If the current schema cannot support this safely, stop and report the required migration plan before changing the schema.” The final rule also requires a stop before risky migration, conversion or architectural changes. A read-only check of the actual development database confirmed that this condition applies. This stop comes from the current user request, not an inferred repository approval rule.

The requested workflow requires a schema change: `projects.character_id` and `variant_id` are NOT NULL UUID foreign keys. A description-only, image-only or unselected original-costume project cannot be inserted honestly. No backend brief or project-review/proposal table exists. The existing catalog `components`/`variant_components` tables describe catalog definitions, not an account's reviewed project. `tasks` has no stable client mapping, component association, supersession or per-task history fields. Putting these records into budget-ledger JSON, learning-consent records or generic audit events would disguise the missing domain model rather than provide a reliable source of truth.

## A. What changed

Application source, schema, existing test data, previous evidence, dependencies, environment files and services are unchanged. No branch was switched and no Git state was reset. Verified branches: mobile `task/part1-wire-1`, backend `task/db-2`. Their existing Task 02/03 modified and untracked files were preserved.

Only Task 04 audit/report artifacts were added:

| File | Purpose |
|---|---|
| `forgemind-backend/scripts/task04-schema-audit.cjs` | Guarded read-only development schema/constraint audit and unauthenticated ordinary-backend route probes; prints no credentials or user records. |
| `scripts/task04-compare-types.cjs` | Compares fresh CLI diagnostics with Task 03 by file, line, TS code and complete whitespace-normalized message. |
| `docs/evidence/task04-schema-preflight.json` | Actual public table names, relevant columns/constraints and ordinary-backend HTTP statuses. |
| `docs/evidence/task04-baseline-focused.txt` | Fresh existing focused test output. |
| `docs/evidence/task04-baseline-pure.txt` | Existing compiled pure-runner baseline output. |
| `docs/evidence/task04-baseline-backend-types.txt` | Fresh backend no-emit output; empty on successful check. |
| `docs/evidence/task04-baseline-mobile-types.txt` | Fresh mobile no-emit output. |
| `docs/evidence/task04-typecheck-comparison.json` | 50 previous / 50 current diagnostics, added [] and removed []. |
| `docs/TASK-04-INTEGRATION-REPAIRS.md` | This report and concrete migration decision for review. |

The Task 02 and Task 03 reports, relevant source and their evidence were consulted. Their prior acceptance outcomes remain historical; they are not new Task 04 acceptance claims.

## B. Backend integration

REVIEWED — The current source **already registers** the existing router in `src/index.ts:86`:

`app.use('/planning', createPlanningRouter({ store: createPlanningRepository(withTransaction) }));`

It imports the existing `withTransaction`, repository and real session middleware. Mobile `BudgetGuidanceService` uses the shared `API_BASE_URL` plus `/planning` and the existing Bearer session token. There is no justification to add another router or a second database system.

EXECUTED-AND-VERIFIED — Ordinary port 3000 results this session:

| Probe, without a session | HTTP | Interpretation |
|---|---:|---|
| GET `/health` | 200 | Existing backend is reachable; not proof of current source deployment. |
| GET `/planning/linked/task04-readonly-probe` | 404 `not_found` | Required new correlation route unavailable. |
| GET `/planning/11111111-1111-4111-8111-111111111111` | 401 `invalid_session` | Some planning routes exist and retain authentication. |
| POST `/planning` with `{}` | 401 `invalid_session` | Create remains protected; no record was created. |

This narrows Task 03's finding: planning is not wholly unregistered, but the ordinary running service does not expose the current route contract. Current-tree `dist/index.js` predates `src/index.ts`; `dist/planning/router.js` is absent. This is evidence of stale build artifacts in this checkout, **not proof of the running process's exact checkout or command**. That process identity still needs verification before restarting it. No service was rebuilt/restarted during the migration stop.

Current source route inventory to preserve and test after approval:

- POST `/planning`
- GET `/planning/linked/:localId`
- GET `/planning/:id`, `/:id/history`, `/:id/rebalance`
- POST `/planning/:id/add_expense`, `/:id/set_actual_total`, `/:id/set_confirmed_price`, `/:id/set_ceiling`
- POST `/planning/:id/project_cost`, `/:id/components`
- Existing POST `/:id/spend`, `/:id/plan_edit`, `/:id/accept`, `/:id/undo` and DELETE `/:id`

REVIEWED — Existing update/rebalance semantics must remain explicit. A briefing's stated total and a ledger's accepted total cannot silently overwrite each other. After approval, trace the existing accept/rebalance request formats before changing any total-edit contract. No new parallel endpoint is proposed merely to rename a working operation.

Authenticated ordinary-backend CRUD, budget semantics, ownership, concurrency and restart acceptance: **BLOCKED by the requested stop**, not accepted through an isolated server.

## C. Proposed persistence architecture — for approval, not implemented

### Architecture decisions requested in Task 04 §3

| Question | Proposed decision |
|---|---|
| A. What belongs on the backend? | Existing project record, linked brief text/resources/preferences, current confirmed component review and corrections, existing task records with preservation metadata, accepted/rejected proposal decisions, and existing planning budget ledger. Inventory continues using its existing authenticated API/repository. |
| B. What may remain local? | Account-scoped cache, unsent drafts, retry identifiers, pending unapproved proposals, device consent preference, viewer/UI state and reference-image bytes under the current device-storage policy. Server caches are not an independent editable source of truth. |
| C. How do IDs connect? | Existing backend `projects.project_id` UUID becomes canonical. Preserve local project and brief IDs as immutable client aliases, with owner-scoped uniqueness. Server generates actual UUIDs; never cast `proj-*`, `brief-*`, catalog slugs or generated task IDs to UUIDs. Brief UUID stays distinct from project UUID. |
| D. Interrupted saves? | Stable owner/client ID plus operation idempotency key; atomic project/brief/task/decision transactions, reload by identity after unknown response, then compare versions. Publish success only after a committed server response. Keep local data until read-back verifies import; no blind replay or silent offline success. |
| E. Ownership? | Derive user UUID exclusively from existing session middleware. Every read/write resolves an owner-filtered project. Check referenced character/variant relationship, inventory ownership and budget owner/project link server-side. Child IDs alone never authorize access. |
| F. Synchronization? | Fetch server state on sign-in/focus/reload; expected project revision for project/brief/component/task decisions and existing expected ledger version for money. Reject stale updates with 409 and visible review/retry. No last-writer-wins overwrite of another device's work. |

### Proposed schema migration

Use the next available migration number only after approval; do not modify already-applied migration 006 or 030. One reviewed migration can contain these related additions; exact SQL is deferred until the shape is approved.

1. **Extend existing `projects`, reuse its UUID and ownership.** Make catalog character/variant links nullable for manual/original projects. Keep existing FKs and validate that a supplied variant belongs to its character. Add a positive optimistic revision and immutable legacy/client project alias, unique per owner when present. Preserve existing budget, dates, event links and all existing project rows. New free-text character name and description belong in the linked brief; do not invent catalog rows to satisfy old NOT NULL constraints.
2. **Add one `project_briefs` record per project.** Own UUID primary key, unique FK to existing project, client brief alias, character name, character description, tools/resources/preferences, reference metadata and versioned review JSONB containing stable component IDs, corrections and deleted-component history. Validate schema, size limits and types server-side. A brief without an image remains valid. Use the project's existing budget/skill/deadline columns as canonical for those values rather than adding independently editable duplicates to the brief.
3. **Extend existing `tasks`, not a second task store.** Keep task UUID PK and project FK. Add immutable client task alias unique within a project, stable reviewed component ID (text, not catalog component FK), generated/task-type metadata, due date, supersession fields and validated history/dependency/resource metadata. Backfill existing tasks as legacy/manual unless provenance proves otherwise. No regeneration, deletion or fabricated history during migration.
4. **Add project proposal-decision history.** A narrow `project_change_decisions` table, linked to the existing project and authenticated actor, stores unique client proposal ID per project, accepted/rejected status, affected component/task IDs, base revision, reviewed diff/reason and decision time. Accepted task updates and their decision commit together under the same project lock. Rejected decisions change history only. Pending proposals may stay local until submitted; replay cannot apply twice.
5. **Reuse `planning_plans` and `planning_ledger`.** Do not recreate or erase either. Validate owner before attaching an existing plan to the canonical project UUID. Preflight duplicate/non-null project links before proposing a unique partial project-plan constraint. If duplicates or ambiguous legacy correlations exist, preserve them and report for owner mapping; do not pick a plan by date or label. Keep ledger snapshots, expected versions, reasons, centavo amounts and advisory-lock protection.

Optional reference image does **not** authorize automatically uploading every old local image. Proposed initial scope retains image bytes locally, synchronizes reference metadata/reviewed components, and marks unavailable device-only images clearly on another device. Cross-device raw-image availability requires a separate explicit private asset-storage, access, deletion and retention decision before implementation. Do not reuse public marketplace photo storage or opt-in learning records for this purpose.

### Migration and rollout safety plan

1. Review this architecture and image boundary; inspect a database backup/restore path and migration dry-run on a disposable clone before any schema write.
2. Preflight catalog mappings, task aliases, project/brief one-to-one links and existing project-plan duplicates. Produce conflict counts/records for the owner; do not mutate production or invent missing links.
3. Apply additive/nullable development migration only after approval. Preserve all existing rows and foreign-key consumers. Validate constraints and permissions using the existing application role and migration workflow.
4. Implement authenticated project/brief/review/task/decision access through the existing Express app, session middleware and transaction helper. Reuse inventory and planning services.
5. Import a local project only after owner/link validation, as one idempotent transaction. Explicitly map catalog slug→UUID only through verified unique records. Ambiguous catalog links remain unresolved/manual; existing data is preserved for review. No automatic bulk legacy conversion.
6. Recover client→server aliases on retry, verify backend read-back, then transition the UI to server-authoritative cache. Keep old account-scoped snapshots as recovery evidence, not a second writable source. Device keys cannot establish ownership by themselves.
7. Attach the existing budget plan only if its owner and correlation match that exact imported project; preserve versioned history. If a historic relationship cannot be proven, stop that import and display a repair state.
8. Identify and update the ordinary backend process/build safely, retaining normal port 3000 and startup mechanism. Do not use Task 03 interception or the temporary server. Verify every protected route without and with real sessions.
9. Complete manual creation, component re-editing, task-proposal review, responsive layout, direct URLs/Back, typecheck and category fixes; run the full Task 04 matrix against the ordinary app.
10. Roll back code deployment if necessary while preserving added data. A destructive down migration must be refused if it would discard newly created manual projects, briefs or history. Review/export these records before any schema rollback; no automatic dropping of populated tables.

Risks requiring this gate: relaxing mandatory catalog relationships; converting multiple local identity formats; introducing server-authoritative synchronization/versioning; linking existing financial history; and deciding cross-device image storage. These cannot be solved by adding nullable fields in UI code alone.

## D. Component editing

REVIEWED / NOT IMPLEMENTED — After the migration decision, keep a permanent Components entry on every project, including `look_confirmed` and image-free records. Route manual editing independently of image analysis. Preserve component IDs/corrections and require confirmation before updating the reviewed list. Generate proposals only for affected components using the existing task reconciliation; completed/manual/unrelated work stays intact. The current missing re-entry route remains unresolved at this stop.

## E. Project creation

REVIEWED / NOT IMPLEMENTED — Proposed form retains project name, separate character name and description, optional image, budget, date, skill, tools, owned resources and preferences. Validate at least one character-name/description/image hint without forcing catalog selection. Persist text in the single linked brief and project fields in the existing project row within one transaction. No placeholder catalog character/variant UUID is acceptable.

## F. Responsive layout

NOT TESTED this session — No layout source changed. Task 03's 320px→345px Planning overflow remains an unresolved prior failure. The required fresh 320/360/390/768/desktop width matrix must run after implementation; no new width acceptance is claimed.

## G. Navigation

NOT TESTED this session — Browser Back, visible Back, direct project URL and refresh remain required. Proposed repair uses the existing React Navigation web linking/history configuration with owner-validated canonical project routes and legacy alias resolution; mobile behavior must remain unchanged. No custom competing navigation store is proposed.

## H. Typecheck

EXECUTED-AND-VERIFIED — Backend `tsc --noEmit --incremental false --pretty false`: exit 0.

EXECUTED-AND-VERIFIED — Fresh mobile no-emit check completed with exit 2 and 50 diagnostics, versus Task 03's 50. `node scripts/task04-compare-types.cjs` compared file, line, TS code and complete whitespace-normalized messages: added `[]`, removed `[]`. The comparison command exits 0 because the comparison succeeds; the TypeScript check itself still fails. No error correction, suppression, test exclusion or backup deletion was made at this stop.

REVIEWED — Production errors, test setup and obsolete scripts remain separate repair groups as documented in Task 03: missing test globals/schema literals; stale backup imports; AppState nullability; literal palette types; component-versus-instance refs; commission union; nullable string; saved diagnostic import. Each safe fix still needs implementation and verification after this review gate.

## I. Category test

REVIEWED — Task 03 evidence confirms seven active categories in both source lists and PostgreSQL; migration 015 deactivates Other. Proposed correction should assert the actual approved category names and mobile/backend agreement rather than just changing an unexplained numeric constant. No eighth category should be added. NOT IMPLEMENTED because Task 04 requires stopping at the schema gate. Existing pure failure is preserved.

## J. Libraries

None added, removed or upgraded. No new dependency is proposed for this architecture. Reuse Express, pg, existing transaction/session services, AsyncStorage cache, current navigation and UI components.

## K. Test results and evidence

Fresh commands, before application edits:

| Command | Result |
|---|---|
| mobile `node --test scripts/test-foundation.mjs scripts/test-foundation-ui.mjs scripts/test-budget-guidance.mjs scripts/test-planning-briefs.mjs scripts/test-reference-reviews.mjs scripts/test-local-ai-consent.mjs` | PASS — 84 passed, 0 failed. |
| mobile `node src/utils/__tests__/run-pure-logic-tests.mjs` | FAIL — existing compiled pure suite 183 passed, 1 category failure. No fresh pure compilation in this preflight. |
| backend `node scripts/task04-schema-audit.cjs` | PASS — BEGIN READ ONLY, metadata queries, ROLLBACK; schema blockers and route statuses captured. No user records or credentials exported. |
| backend `tsc --noEmit --incremental false --pretty false` | PASS — exit 0. |
| mobile `tsc --noEmit --incremental false --pretty false` | FAIL — exit 2, 50 diagnostics. |
| mobile `node scripts/task04-compare-types.cjs` | PASS — diagnostic comparison 50 previous / 50 current; added [], removed []. |
| Task 04 backend/persistence/component/creation/layout/navigation acceptance after repair | BLOCKED — no implementation under explicit migration stop. |

Evidence: [schema and route audit](evidence/task04-schema-preflight.json), [focused baseline](evidence/task04-baseline-focused.txt), [pure baseline](evidence/task04-baseline-pure.txt), [backend types](evidence/task04-baseline-backend-types.txt), [mobile types](evidence/task04-baseline-mobile-types.txt), [diagnostic comparison](evidence/task04-typecheck-comparison.json).

## L. Remaining problems

Task 04 repairs are not implemented or accepted. Original backend contract mismatch, local-only project records, confirmed-component re-entry, creation fields, Planning overflow, web history/direct URLs, diagnostic repairs and stale category test remain outstanding. No authenticated or browser acceptance result from Task 03 is relabelled as a Task 04 pass. No migration file has been created or applied, no data conversion attempted, and no service changed.

## M. Next recommendation

Review and approve or revise the proposed migration/source-of-truth plan in C, including the device-only reference-image boundary. Then implement Task 04 on the same branches and complete its ordinary-backend/application tests. ForgeMind is **not yet ready for AI Budget Guidance**, and no AI core implementation has started.
