# ForgeMind four-core functional acceptance — November 13, 2026

**Baseline retained.** The later [targeted acceptance-gap follow-up](SESSION-2026-11-13-ACCEPTANCE-GAPS.md) supersedes the scheduling, selective-replanning and confirmed-context recovery findings below. It reuses passing baseline tests and records the remaining live-vision and ranking-evidence blockers.

## 1. Overall result and demonstration readiness

**PARTIALLY IMPLEMENTED / acceptance incomplete.** Real authenticated browser testing exercised Cores 1, 2 and 4, followed by Core 3 regression and a connected project workflow. Eight disposable projects were created through the application. This is evidence of working flows, not certification of every requirement.

ForgeMind can demonstrate budget/expense management, reviewed component entry, explainable character matching and reviewed task proposals with a manual image fallback. It is **not ready for an unqualified complete four-core demonstration**: the current live image request failed, the live task proposals left effort unknown, several ranking inputs lack catalog evidence, and an empty browser project store does not recover projects from the server. Android and iOS acceptance was not performed.

The previously verified deletion implementation was preserved. No deletion menu, modal, endpoint or transaction was changed during this acceptance task. No accounts, permissions, approved materials, migrations, resets, seeds, commits or pushes were introduced.

## 2. Final acceptance matrix

Statuses apply to the complete named feature, not merely its passing subcases.

| Core | Feature | Implementation | Automated Tests | Real Browser Test | Final Status |
|---|---|---|---|---|---|
| Core 1 | Budget Guidance | Confirmed-piece allocations, owned-piece allocation, reserve, confirmed prices and remaining balance | 50 engine checks; shared-context tests | PHP 5,000 plan created with five pieces; owned boots receive zero purchasing allocation | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 1 | Expense Management | Itemized CRUD, separate actuals and immutable ledger | 23 ledger checks, expense cases | Add 250, edit 175, delete, then add 2,000; history and database agree | VERIFIED COMPLETE |
| Core 1 | Adaptive Re-planning | Four reviewed options, cancellation and separate actuals | Engine and ledger checks | Rebalance, cheaper test quote, accept overspend and raise total confirmed; cancellations preserved state | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 2 | Character Suggestions | Existing three-variant catalog, search and confirmed selection | 15 planning checks include catalog/input variation | Search, honest no-match, cancel and confirm Naruto; selection retained | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 2 | Ranking | Explicit rule factors; confirmed-piece compatibility added | Two new matching regressions; existing ranking checks | Deadline/preferences and confirmed-piece explanations observed | PARTIALLY IMPLEMENTED |
| Core 2 | Resource Matching | Candidate inventory, missing pieces and conditional substitutes; user-reviewed pieces remain distinct from inventory | Ownership/availability/color/substitute cases pass | Missing inventory and declared OWN were exercised; real inventory changes were not | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 3 | Attire Analysis | Existing consent/provider route, error handling and manual fallback retained | Existing provider/consent regression evidence; current provider suite | Synthetic upload and per-send consent reached real endpoint; HTTP 503 unsupported_capability; no accepted current image output | PARTIALLY IMPLEMENTED |
| Core 3 | Piece Confirmation | Manual additions, names, plans, material/color corrections and explicit confirmation | Review and connected-context checks | Five-piece main review saved; color/material changed and reconfirmed; extra incorrect test piece removed in later editor | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 3 | Materials | Approved-only recommendation query and authorized review restrictions | 8 local PostgreSQL/HTTP catalog checks | Empty approved recommendation result explained; supplied material labeled user input; no draft approval | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 4 | Build Approaches | All five approaches; keyed AI contract, explanation and explicit approval | Build/provider contract checks | OWN/MAKE/BUY/ALTER/COMMISSION; OWN verification tasks; approach change reviewed | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 4 | Dynamic Tasks | Seven different local scenario plans and accepted live AI proposals | Planning graph, unknown duration, backward schedule and conflict checks | Seven scenarios differ; live main proposal covers all five pieces; dated schedule not verified | IMPLEMENTED BUT NOT FULLY TESTED |
| Core 4 | Selective Re-planning | Signatures, protected tasks and proposal decisions | Protection, dependency, rejection and stale-context checks | MAKE→ALTER and Cotton→Linen preserve completed, locked, manual and unrelated tasks | IMPLEMENTED BUT NOT FULLY TESTED |
| All | Shared Project Context | Account-scoped local context plus authenticated normalized server snapshots/history | 9 PostgreSQL context checks | Eight projects synchronized; main tasks/decisions/budget survived earlier reload; resumed authenticated server read succeeds | PARTIALLY IMPLEMENTED |
| All | End-to-End Integration | Brief→reference/manual review→ranking/materials→budget→tasks→expenses→reviewed changes | 25 mobile planning checks and relevant backend suites | Connected main project completed using manual image fallback; full image/schedule/recovery path remains incomplete | PARTIALLY IMPLEMENTED |

## 3. Actual browser acceptance

Used the owner's existing account and actual frontend `http://localhost:8081` / backend `http://localhost:3000`. No mocked responses were used as authenticated acceptance evidence. The owner signed in again after the earlier test tabs closed. No password or session token was written to the report or evidence.

Main project alias: `proj-1794547142494-tszmetug20a`; server UUID: `c445de23-7601-40a9-9107-9d886e4a63af`. Its name begins `DISPOSABLE Four-Core Acceptance`. Initial inputs: PHP 5,000, beginner, December 20 deadline, declared owned resources and limited tools, synthetic full-body reference. The five reviewed pieces are a MAKE blue tunic (subsequently ALTER), OWN black boots, BUY yellow wig, ALTER black trousers and COMMISSION decorative staff.

Actual image analysis returned HTTP 503 with `unsupported_capability`; manual component entry was used and explicitly confirmed. This is a fallback success, not image-recognition success. No accuracy improvement is claimed.

Budget operations: create after confirmation; add/edit/delete expense with immutable versions; enter PHP 2,000 actual expenditure; present all four overrun choices; cancel proposals; confirm rebalance; enter an explicitly synthetic alternative quote and confirm cheaper option; accept overspend; raise total. Actual spending remained PHP 2,000 throughout the latter changes. Final ledger total: PHP 7,458.33; remaining PHP 5,458.33. These figures are ledger results, not sourced market estimates.

Character flow: search and no-match fallback; cancel then confirm Naruto; selected character retained without replacing reference/components or expenses. Preferences supplied on separate lines and tighter deadline affected explanations. Existing entries have no verified cost ranges or declared required-tools lists, so budget and tools suitability remain unknown. Do not claim those inputs were fully demonstrated merely because unit fixtures cover them.

Task flow: 33 initial local tasks for five approaches; one manual task; complete a research task and lock its preparation task. Change only the tunic approach and accept a reviewed proposal: completed, locked, manual and unrelated tasks remain identical. Change supplied material to Linen and reconfirm: unlocked affected requirements update while locked historical task material remains protected and identified as stale. Change deadline to November 15. Request real AI advice, inspect and accept a valid 13-task proposal covering all five pieces. It does not auto-apply before acceptance. Protected tasks and PHP 2,000 actual expenditure survived acceptance and reload.

Seven additional projects, all named `DISPOSABLE Acceptance ...`, were created using actual forms and reviewed manual components:

| Scenario | Initial local generated tasks | Observed distinction |
|---|---:|---|
| Simple MAKE | 9 | One tunic construction plan |
| Layered MAKE ALTER | 18 | Separate visible garment plans |
| Armor MAKE | 9 | Armor-panel component context |
| Mixed BUY MAKE | 14 | Purchase and construction phases |
| Mostly OWN | 8 | Verification; no unnecessary purchase |
| Tight MAKE | 9 | Tight deadline supplied; no invented availability |
| Long COMMISSION | 6 | Commission workflow; later accepted 8-task live proposal |

These tests prove contextual rule plans differ. They do not prove every local rule phase is creative AI output. Live Simple MAKE also returned a valid six-task proposal. Several live responses supplied null hours; their dates remained unknown. The later equipped-Simple editor attempt removed an extra piece but stopped at a confirmation modal after automation locator/overlay failures; it is not counted as a completed material edit or successful dated schedule.

On resumption, the signed-in browser's local project store was empty. The reason it became empty was not established. Authenticated GET of the main server context returned HTTP 200 with five components and 47 stored task rows. Existing code uploads confirmed context but provides no project-list download/recovery path. Do not infer server data loss, successful fresh-client recovery, or preservation of missing local-only content from this read. No saved fixture was injected into the browser to manufacture another end-to-end pass.

## 4. Database verification

Read-only proof script: `forgemind-backend/scripts/functional-acceptance-proof.cjs`; output: `forgemind-backend/docs/reports/functional-acceptance-database-proof.json`. It checks local development database identity and uses read-only transaction settings.

- Eight synchronized disposable projects remain active.
- Main budget has eleven ledger versions and PHP 2,000 actual spending.
- Main server snapshot contains five confirmed components and 47 total task records, including superseded/protected history; this is not a claim of 47 active new tasks.
- Original projects, tasks and financial-ledger checksums match the baseline captured before the earlier deletion tests. Existing important records are unchanged.
- Catalog remains eleven DRAFT, zero approved; reviewer count zero.
- Eight test projects were retained for review. None was deleted for cleanup.

## 5. Automated and integration evidence

Final runs:

- Backend `npx tsx --test tests/build-piece-contract.test.ts tests/task06-build-provider.test.ts tests/task08b-providers.test.ts tests/four-core-provider-regression.test.ts tests/connected-context.test.ts tests/material-catalog.test.ts tests/expenses.test.ts`: 59 Node test cases passed; the context/catalog scripts additionally report 9 and 8 PostgreSQL/HTTP checks under outer rollback. Log: `forgemind-backend/docs/reports/acceptance-final-regressions.txt`.
- `npm run test:planning`: 50 passed. `npm run test:planning-ledger`: 23 passed; temporary migration up/down verified and rolled back. Logs in backend `docs/reports/acceptance-final-budget-engine.txt` and `acceptance-final-ledger.txt`.
- Mobile `node scripts/test-four-core-planning.mjs`: 15 passed; `node scripts/test-completion-regressions.mjs`: 10 passed. Logs: workspace `docs/reports/acceptance-final-four-core.txt` and `acceptance-final-mobile-regressions.txt`.
- Backend typecheck passes. Full mobile typecheck still fails with exactly the previous 262 diagnostics, including 13 application-source diagnostics; zero added/removed diagnostic lines. Comparison: `docs/reports/acceptance-typecheck-comparison.json`. Do not describe mobile as type-clean.

Browser logs: workspace `docs/reports/acceptance-budget-overrun.txt`, `acceptance-four-budget-options.txt`, `acceptance-accept-raise-options.txt`, `acceptance-selective-verified.txt`, `acceptance-provider-apply-reload.txt`, `acceptance-seven-scenarios.txt`, `acceptance-resumed-authenticated-read.txt`. Some exploratory logs contain failed assertions or locator errors; they are retained and are not counted as passes.

Owner-scoped evidence is in `forgemind-mobile/docs/evidence/functional-acceptance/`: project manifest, seven scenario records, task snapshots, financial history, safe HTTP status traces, live provider results and resumed server read. These snapshots contain account/project information; keep them local and review before sharing.

## 6–7. Bugs, root causes and repairs

1. **Character recommendations ignored confirmed components.** Ranking consumed inventory/specifications but did not connect reviewed project pieces. Added separate explained compatibility points for confirmed categories and exact canonical palette colors, with distinct piece matching. A declared OWN piece is still not a verified inventory assignment. Different-color inventory is a possible substitute requiring material/fit/condition review, never an exact match. Real UI explanations and two new regression tests verified the correction.
2. **Live build proposals failed valid component-reference checks.** The provider schema accepted arbitrary piece strings, while the validator required the submitted `p0`, `p1`, etc. Diagnostic counts found unknown references in all thirteen returned tasks. A later one-piece response also returned five approach records. Bound task references to the submitted key enum and changed the provider-only approaches representation to an object keyed by exactly those pieces. Normalize to the existing public array, then retain strict coverage, task-key, duplicate, dependency/cycle and duration validation. Subsequent actual five-piece, commission and simple requests returned accepted proposals.
3. **Upstream generation rejection was misclassified.** Groq HTTP 400 `json_validate_failed` was mapped to unsupported capability, hiding schema-generation failures. Map the safe error code to `invalid_response`; context overflow maps to `request_too_large`. Log only whitelisted error code/status and structural failure counts. No raw model output, image, prompt or token is logged. The earlier vision failure is not retrospectively proven to be this cause: its original upstream body was not captured.
4. **Recovery gap discovered, not repaired:** an empty client project store is not restored from the server. Source inspection shows upload synchronization and per-alias server reads, without a client project listing/rehydration path. The cause of the empty store itself remains unknown. Existing server records were preserved; a recovery implementation needs careful mapping/review of media references, confirmed decisions and local-only content.

## 8. Files changed for this acceptance task

Application source:

- `forgemind-mobile/src/utils/characterRecommendations.ts`
- `forgemind-mobile/src/components/CharacterRecommendationsPanel.tsx`
- `forgemind-backend/src/planning/buildAdvice.ts`
- `forgemind-backend/src/ai/providers/groqProvider.ts`

Tests/tools:

- `forgemind-mobile/scripts/test-completion-regressions.mjs`
- `forgemind-backend/tests/build-piece-contract.test.ts`
- `forgemind-backend/scripts/functional-acceptance-proof.cjs`
- `forgemind-mobile/scripts/acceptance-step.cjs` and exploratory `acceptance-action.js` (helper reads the current action; it is not a complete repeatable acceptance suite).

Report, progress, handoff, changelog, logs and evidence were added/updated. The working trees contain many earlier uncommitted files; this list identifies this task's changes and does not attribute the whole dirty tree to this session. Model/provider configuration, authentication, review permissions and deletion code were not changed.

## 9. Database changes

No migration or reseed. Browser workflows inserted eight disposable project contexts, components, tasks, context revisions and a disposable budget/ledger. Expense edits and removals remain represented in immutable ledger history. Backend integration tests used rollback/temporary fixtures; no existing account permissions or important financial/project records were modified. No approved catalog entries were fabricated.

## 10. Remaining limits and acceptance blockers

- Current live image recognition is unavailable/inconsistent; layered and eight-case comparative success was not established. All eight reviewed fixtures remain retained with visibility/uncertainty rules; no accuracy claim.
- Null live effort estimates prevent dated schedule proof. Backward scheduling/conflicts/dependency logic passes automated tests, but browser start/due dates, buffer behavior and constrained scheduling remain unverified. No actual user availability was inferred.
- Three catalog variants lack verified prices and required-tool evidence. Full budget/tools-responsive ranking cannot be demonstrated with those records; do not invent verified data to fill the gap.
- Real inventory edits/recolor/customization and selective inventory-triggered replanning were not exercised. Deadline/budget changes were supplied and reflected in context, but a complete separate selective task regeneration acceptance for each is still outstanding.
- Approved-material positive recommendations/reviewer approval cannot be exercised under the present zero-approved/zero-reviewer configuration. Restrictions and honest empty handling pass.
- Empty-client recovery is missing; cross-device/conflict recovery and local-only media restoration are unverified. Earlier same-browser reload persistence passed, which is a narrower result.
- Mobile baseline type errors remain; native Android/iOS and real-device network behavior were not tested.

## 11. Exact manual acceptance continuation

1. Keep frontend 8081/backend 3000. Sign in using an existing account; verify `/health` and authenticated context access. Do not reset storage or overwrite server contexts to recover the empty project list. Use the database proof and saved aliases to review retained records.
2. Address project-list recovery separately with owner-isolated listing, explicit conflict handling, tombstone exclusion, confirmed-review reconstruction and local media limitations; test recovery without replacing newer local data. Do not restore test snapshots and count that as an application recovery pass.
3. With a disposable project visible through the normal application, open Planning → Build & tasks. Supply synthetic weekly availability explicitly and request a reviewed proposal. If effort remains unknown, report unknown dates. Verify actual dated start/due/order/dependency/conflict/buffer behavior only after genuine effort estimates or supported user estimates exist.
4. Mark a task completed, lock another, create a manual task and snapshot them. Separately change material, approach, deadline, budget and a disposable inventory item. Review/reject once, then accept; compare protected/unrelated tasks and actual spending after each and after reload/sync.
5. In Character match vary skill, preference and deadline. Supply curated required-tool/verified-price evidence through an authorized catalog workflow before testing those factors. Verify a real disposable inventory candidate and a different-color substitute with explicit compatibility review. Confirm selection and reload.
6. Retry synthetic image upload with per-send consent when the provider is available. Retain all eight reviewed cases, do not penalize invisible or indistinguishable details, compare actual outputs, correct/add/remove components, and confirm them. No approved-material recommendation is expected until the owner later verifies an account and grants review permission.
7. Repeat the full connected workflow with a successful image result and dated schedule, then run the read-only database proof. Verify financial actuals, immutable history, account isolation and all protected task records. Record Android and iOS acceptance separately.

## 12. Decision

Expense management has authenticated browser and database proof. Other rows retain the narrower statuses above. **Do not mark the complete four-core milestone VERIFIED COMPLETE.** Its acceptance remains open until the live image, scheduling, ranking-input, selective-replanning and recovery gaps are resolved and actually tested.
