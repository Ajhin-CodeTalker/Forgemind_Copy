# Task 02 — foundation repair, 9 November 2026

## A. What changed

Mobile branch at start: `task/part1-wire-1`. Backend: `task/db-2`. Both had no reported working-tree changes. No branch switching, commits, pushes, package changes, schema changes, service actions or image/model calls were performed. The later Task 02 instruction authorizes both repositories; the older backend-only P-LIVE instructions were not used to restrict this task to the backend.

Paths below are relative to their repository unless prefixed with the repository name.

| Mobile file | Change |
|---|---|
| `src/utils/projectBriefConnection.ts` | Coordinates the existing brief repository and project snapshot; owner/link validation, stable retry and preservation of unrelated data. |
| `src/utils/planningBriefs.ts` | Explicit manual briefs without an image, expert skill, resource/tool/preference validation and preservation; rejects cross-project relinking. |
| `src/types/planningBrief.ts` | Manual-reference and optional briefing resource fields; distinguishes local project link from backend identity. |
| `src/types/projects.ts` | Optional verified backend identity, task supersession/history/dependency/resource fields, project proposal-decision history. |
| `src/utils/projectUpdates.ts` | Adds a random suffix to new local project IDs; does not fabricate backend UUIDs. |
| `src/contexts/ProjectsContext.tsx` | Queued durable brief/project save, confirmed-review save and proposal decisions; publishes success after persistence; account guards and persistence-resume epoch. |
| `src/screens/cosplayer/NewBriefScreen.tsx` | Creates a linked briefing before navigation; stable draft ID and retry after failed save. |
| `src/screens/cosplayer/CreateProjectScreen.tsx` | Existing selected-character creation also saves a linked manual brief; budget/date are now required, with visible errors. Explicit event selection is preserved. |
| `src/screens/cosplayer/PlanningBriefScreen.tsx` | Edits the correct linked record without duplication; tools/resources/preferences inputs, retry UI and project-ID-aware callbacks. Never matches unrelated projects on an undefined brief ID. |
| `src/navigation/ProjectStackNavigator.tsx` | Brief header entry, valid saved-project destination, separate project/brief routing. |
| `src/screens/cosplayer/ReferenceReviewScreen.tsx` | Image-free manual brief enters manual component review without inference. Existing image consent gates remain. |
| `src/screens/cosplayer/ReferenceReviewProjectScreen.tsx` | Checks confirmed saved components and durable project persistence instead of declaring success after a timer. |
| `src/utils/componentPlanning.ts` | Component-scoped reconciliation, stable IDs, completed/manual/unrelated preservation and skipped superseded work with history. |
| `src/utils/readiness.ts` | Superseded work is excluded from active component readiness. |
| `src/utils/sharedProjectContext.ts` | Pure derived read model from existing sources, ownership/link checks, explicit unknowns and source warnings. |
| `src/hooks/useProjectContext.ts` | Refreshes the read model on focus and source changes; no new editable project store. |
| `src/utils/projectChangeProposals.ts` | Owner/project/component-scoped pending proposals, previous/proposed task values, revision validation and rejection/acceptance decisions. |
| `src/components/ProjectFoundationPanel.tsx` | Per-component proposal review, explicit acceptance/rejection, superseded history and source warnings. |
| `src/utils/budgetAdapter.ts` | Strict centavo conversion and actual confirmed component IDs, including repeated types. Uses a backend UUID only when explicitly supplied. |
| `src/utils/budgetGuidance.ts` | Confirmation state, save feedback, uncertain-write replay block and recovery of owner-scoped local project links. |
| `src/components/BudgetGuidancePanel.tsx` | Separate amount operations and cost fields; confirmed component updates, allocation edits and named tool/shipping costs. |
| `src/screens/cosplayer/ProjectPlanningScreen.tsx` | Connects the existing planning screen to the shared context and review panel. |
| `src/screens/cosplayer/ProjectDashboardScreen.tsx` | Reads the guidance ledger when available, labels separate legacy expenses and routes budget editing to Planning. |
| `scripts/load-production.cjs` | In-memory production TypeScript loader for isolated tests; no emitted application files. |
| `scripts/test-foundation.mjs` | New storage, tasks, proposals, context, engine, actual-router and actual-repository tests; SQL/auth doubles only. Includes the existing 11 component regressions. |
| `scripts/test-foundation-ui.mjs` | Five callback/hook-harness checks for monetary semantics, confirmation/double taps, brief retry/identity, editing and failed review confirmation. Not device tests. |
| `scripts/test-budget-guidance.mjs` | Updates fixtures for authenticated link recovery, strict fractional-cent rejection and reload-required failures. |
| `scripts/test-component-planning.mjs` | A missing/unconfirmed review must preserve existing work rather than erase generated work. |
| `scripts/test-planning-briefs.mjs` | Expert and explicit manual briefs are valid; invalid skill remains rejected. |
| `scripts/test-local-ai-consent.mjs` | Isolates wrapper and child hook state as real React does; existing consent assertions retained. |
| `scripts/check-foundation-types.cjs` | Compares complete diagnostics against HEAD through an in-memory compiler host; never checks out or overwrites source. |
| `CHANGELOG.md` | Foundation changes and verification limits. |
| `docs/TASK-02-FOUNDATION.md` | This report, file inventory and manual acceptance plan. |
| `docs/evidence/task02/` | `focused-tests.txt` preserves an intermediate regression; `focused-tests-final.txt` records its resolution; `backend-engine.txt` records engine results; `typecheck-comparison.json` records complete diagnostic comparison. |

| Backend file | Change |
|---|---|
| `src/planning/engine/index.ts` | Distinct actual-total replacement, component allocation, ceiling editing, project costs and safe component reconciliation; legacy snapshots still validate. |
| `src/planning/router.ts` | New explicit operations on the existing `/planning` router, validated requests and owner-scoped local-link lookup. |
| `src/planning/repository.ts` | Owner/local-project correlation recovery; advisory transaction lock prevents duplicate creation. Existing ledger kinds, version checks and before/after snapshots retained. |
| `CHANGELOG.md` | Backend source changes and verification limits. |

## B. Bugs fixed

- Old UI called an additive operation while describing a replacement total. Separate operations now produce 500 + 300 = 800, then replace with 1,000 (or 1,000.01), with no budget-total change.
- Project creation previously bypassed the saved-brief repository. The normal creation forms now use it and wait for linked project persistence before navigating. Edits reuse the brief ID.
- A new briefing could accidentally select an unrelated unlinked project through an `undefined === undefined` comparison. Both lookup paths now require a real ID.
- Completed MAKE tasks previously disappeared when BUY generated a new ID. Completed work now remains; affected unfinished work is skipped with supersession metadata.
- The outer review Save previously reported success before checking confirmed components/persistence. It now reports missing confirmation and save failures.
- Intermediate tests found that newly introduced undefined optional fields differed before/after JSON serialization. Optional fields are now added only when present; the five affected existing repository regressions pass again. The intermediate failure log is retained.

## C. Shared project context

`assembleProjectContext` combines the existing project, briefing, reference review, consent preference, owner-filtered inventory, event, tasks, local budget entries and authenticated guidance plan. `useProjectContext` supplies these sources and refreshes on focus/revisions. The result is a read model, not another editable store and not an AI upload payload. Quantities, missing-resource analysis, unknown prices and unrecorded durations remain unknown. Available tools/resources/preferences can be entered in Brief.

Local `project_id`, `reference_brief_id`, and optional `backend_project_id` remain distinct. A local project has no invented backend UUID. Its guidance plan is correlated to the authenticated owner and local ID inside existing ledger JSON. The context warns when there is no verified backend project record.

## D. Budget

New endpoints, all under the existing authenticated `/planning` mount:

- `POST /:id/add_expense`: additive, positive centavos; ledger kind `spend`.
- `POST /:id/set_actual_total`: nonnegative replacement; ledger kind `plan_edit` with operation in reason.
- `POST /:id/set_confirmed_price`: records a separate confirmed price, not actual spending.
- `POST /:id/set_ceiling`: transfers budget between the selected ceiling and unreserved contingency; total stays fixed.
- `POST /:id/project_cost`: adds a uniquely named tool or shipping row, initially unpriced and unallocated.
- `POST /:id/components`: explicitly reviewed component update. Recorded costs survive. Ambiguous legacy conversion is refused.
- `GET /linked/:localId`: authenticated owner-scoped recovery, without treating the local ID as a server project UUID.

Existing `/spend`, `/plan_edit`, rebalance, acceptance, history and undo remain compatible. No migration or new ledger kind was introduced. New plans use one row per confirmed component ID, so two bottoms are distinct. Estimates remain unknown when there is no sourced quantity/price information. The existing calculation/allocation helpers are reused; market prices are not invented.

All writes retain expected-version checks. A failed/uncertain response preserves the old displayed plan and blocks replay until reload. Owner/local correlation serializes duplicate creation in PostgreSQL source code; actual PostgreSQL locking remains unverified. Legacy local expenses are shown separately and never silently merged with ledger expenses.

## E. Task preservation

`generateTasks(..., affectedComponentIds)` reconciles only those components. Completed tasks keep their original records. Manual and unrelated tasks remain untouched. Replaced unfinished tasks become `skipped`, with a supersession date/reason and history. Existing IDs are reused, and duplicate task IDs are rejected. Repeated reconciliation does not append duplicate tasks. Superseded work is excluded from active readiness.

## F. Change proposals

Task proposals contain owner/project/component IDs, previous/proposed values, reason, affected task IDs, affected budget-entry references (empty for task-only changes), confirmation requirement, revision and decision status. No proposal applies itself. The UI shows a diff and Accept/Reject. Acceptance rechecks persisted project/review/task sources and recomputes the expected change rather than trusting arbitrary patches. Decision summaries live in the existing project snapshot. Pending proposals remain in memory and are discarded on screen disposal. Budget proposals use the existing confirmation controller and ledger version checks. This stage does not implement a generic AI patch executor or full build-approach AI.

## G. Libraries

None added, removed or changed. Manifests, lockfiles, AI configuration and models were not edited. Mobile repository guidance required reading [Expo SDK 57 documentation](https://docs.expo.dev/versions/v57.0.0/); no SDK upgrade was performed.

## H. Tests

Baseline: 56 focused mobile checks passed, backend planning engine 50 passed, backend no-emit check passed. Mobile retained 50 known diagnostics. Working-tree status was checked before edits.

Commands run from `forgemind-mobile`:

```powershell
node --test scripts/test-foundation.mjs scripts/test-foundation-ui.mjs scripts/test-budget-guidance.mjs scripts/test-planning-briefs.mjs scripts/test-reference-reviews.mjs scripts/test-local-ai-consent.mjs
.\node_modules\.bin\tsc.cmd -p src/utils/__tests__/tsconfig.pure.json --moduleResolution node --ignoreDeprecations 6.0 --resolveJsonModule
node src/utils/__tests__/run-pure-logic-tests.mjs
node scripts/test-flow2b.mjs
node scripts/test-event-link.mjs
node scripts/test-migration.mjs
node --expose-gc scripts/check-foundation-types.cjs
.\node_modules\.bin\tsc.cmd --noEmit --incremental false --pretty false
```

- Focused suite: **84 passed, 0 failed**. Includes 12 new foundation tests, 5 screen-callback checks, 11 component regressions and 56 existing budget/brief/review/consent tests.
- Pure compilation: exit 0, with explicit command-line options; no tsconfig changes.
- Pure runner: **183 passed, 1 known category-count failure** (expected 8, actual 7), exit 1. Not fixed or hidden.
- Freshly compiled FLOW-2b: 33 assertions passed; event-link: 7 passed; migration: 19 passed.
- Complete diagnostic comparison: **HEAD 50, current 50, added [], removed []**, exit 1 because the existing mobile errors still fail the check. This compares diagnostics, not only counts. The CLI no-emit check also failed; complete diagnostics are retained in the comparison JSON.

Commands run from `forgemind-backend`:

```powershell
.\node_modules\.bin\ts-node.cmd tests/planning-engine.test.ts
.\node_modules\.bin\tsc.cmd --noEmit --incremental false --pretty false
```

Engine: **50 passed, 0 failed**. Backend typecheck: exit 0. `git diff --check` passed in both repositories. No database integration suite was run. Repository/router tests invoke actual implementation with a recording SQL transaction double and injected authentication; they do not prove live PostgreSQL sessions, locking, or persistence.

## I. Remaining problems and acceptance

- Actual web, phone, restart/storage-failure behavior and 320px layout are UNVERIFIED. Callback harnesses do not prove pixels, navigation mounting or device persistence.
- Existing mobile type errors and the pure category-count failure remain.
- Backend project CRUD/ownership migration is outside this stage. Local projects are explicitly not asserted to have server project UUIDs.
- Legacy plans with recorded costs/locks cannot be converted automatically because matching those costs to repeated components would invent a relationship. Source rejects conversion and preserves history. Owner-reviewed mapping remains necessary.
- Old plans created before local correlation was introduced still rely on their original local plan link; lost legacy links cannot be reconstructed from missing metadata.
- Cross-key brief/project writes are not a database transaction. Failed project persistence leaves a recoverable brief associated with the same draft project ID; retry on the existing form reuses it. Interrupted/restarted recovery still needs device acceptance. A dangling/foreign brief link produces an error and retry/manual-review path, not an invented replacement.
- The task generator remains the existing small rule-based helper. ALTER/COMMISSION, detailed construction phases, live product search, sourced price estimation and full four-function AI are not implemented here.
- Unknown inventory quantities and missing-resource analysis stay explicit unknowns. No stock quantities, prices, products or AI claims were fabricated.
- Backend and mobile source must be deployed together before acceptance: an older running backend will not have the new routes. No service was rebuilt/restarted in this session.

Manual acceptance, using a disposable test account/project after reviewing the changes:

1. Create a project with budget/date and no image. Reopen Brief, add tools/resources/preferences, save and reopen. Confirm IDs stay distinct and the project is not duplicated.
2. Enter pieces manually, including two bottoms. Confirm them and Save to project. Open Planning.
3. Review one component's task proposal; reject it, then create another and accept. Complete a MAKE task, change that component to BUY in review, reconfirm, and approve the task update. Completed/manual/unrelated tasks must remain.
4. Create component budget guidance. Confirm the two bottoms have separate rows and unknown estimates/prices.
5. Set actual total to 500; add expense 300; set total 1,000.01. Confirm 500 → 800 → 1,000.01, and unchanged project total.
6. Set a confirmed price and ceiling separately. Add a tool/shipping cost. Reject a pending change and verify no save. Reload and confirm history.
7. Compare dashboard totals with Planning. Legacy local costs must remain separately labelled and not be summed again.
8. Exercise double taps, offline/uncertain saves, reload recovery, another account, browser Back, app restart and 320px layout. Record owner acceptance separately.

## J. Next recommendation

Validate the new routes and persistence with a disposable authenticated test project and the paired web/phone checks first. Then extend Part 1 budget guidance with owner-reviewed material quantities and sourced prices using the shared context. Character and full build-planning AI should remain separate later tasks.
