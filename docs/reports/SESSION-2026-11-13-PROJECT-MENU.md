# ForgeMind project actions, deletion hardening and image regression follow-up

November 13, 2026. Continues the November 12 four-core implementation and the November 13 deletion/vision investigation. Latest handoff, tracker, changelogs, November 12 completion report, current source, branch history and relevant baseline tests were reviewed before edits. No branches switched, commits, pushes, database resets, production operations, new accounts, catalog approvals or permission grants.

## Status

| Scope | Status | Evidence and limits |
|---|---|---|
| Three-dot project menus | IMPLEMENTED BUT NOT FULLY TESTED | Web acceptance passes in light/dark at four widths; native devices not tested |
| Menu web acceptance | VERIFIED COMPLETE | Isolated fixture tests, with scope below |
| Project deletion | IMPLEMENTED BUT NOT FULLY TESTED | PostgreSQL authorization/transaction checks and isolated browser checks pass; actual owner session/native acceptance not performed |
| Cleanup recovery hardening | VERIFIED COMPLETE | Six local-storage regression tests, including failed brief writes and legacy review IDs |
| Actual provider/model visibility | VERIFIED COMPLETE | Hosted-client and isolated browser tests; backend already returned model metadata |
| AI recognition quality restoration | PARTIALLY IMPLEMENTED | Earlier deterministic defects repaired; current layered output remains incomplete |
| Full eight-case live comparison | BLOCKED | Provider failures/rate limits; no successful historical Gemini baseline |
| Native Android/iOS acceptance | NOT IMPLEMENTED | No devices tested this session |

## 1. Project deletion implementation

Retained the existing authenticated DELETE, transaction, owner-filtered archive, immutable alias tombstone and local cleanup architecture. No new backend deletion implementation or schema was needed. Confirmation still precedes server mutation; server failure preserves the project and permits retry. Dashboard deletion returns to My Projects. Both locations now use the same contextual menu and confirmation.

Added an immediate ref lock against repeated confirmation events, an accessible success notice on My Projects, and an in-modal failure message. A duplicate-click browser check confirms one request per confirmed attempt. Per-project brief, component/material review, local budget link, itemized budget data, tasks, milestones, approach decisions, worn-state/context and reference copies are scoped to the selected project. Other projects, shared reference briefs, catalogs, settings, inventory and unrelated learning/financial data are retained.

## 2. Project action menu UI

Removed the standalone red Delete project links. Each card has a 44-by-44 three-dot trigger in its upper-right corner, beside the status area. The dashboard uses the same trigger in its header. Open Project is available on cards; Edit Project is offered on the dashboard where its existing edit callback is supported; Delete Project is separated by a divider and uses red Lucide trash artwork/text.

The menu is a compact themed modal popover anchored with `measureInWindow`, clamped to window/safe-area bounds and opened above the trigger when needed. Rendering outside the ScrollView/card hierarchy prevents parent clipping. Outside tap and modal dismissal close it; resizing dismisses it. Trigger/action events stop propagation and remain separate from the card's Open touch target. No new package was installed: four Lucide SVG geometries use the existing react-native-svg dependency, with the upstream license retained.

Confirmation uses ForgeMind ConfirmationModal, a trash icon, exact heading `Delete Project?`, actual project name, Cancel and a destructive Delete Project action. It explains active-data removal, irreversible app behavior, and retained private server audits. No browser alert/confirm or Alert.alert is used.

## 3. Files changed or added this follow-up

Mobile source:

- `src/components/DeleteProjectAction.tsx`: shared contextual menu and existing confirmation integration.
- `src/components/ProjectActionIcon.tsx`, `docs/licenses/lucide.txt`: Lucide icons using existing SVG support.
- `src/screens/cosplayer/AllProjectsScreen.tsx`, `ProjectsScreen.tsx`, `ProjectDashboardScreen.tsx`: menu placement and existing Open/Edit/Delete callbacks.
- `src/contexts/ProjectsContext.tsx`: account-scoped deletion success notice.
- `src/utils/projectDeletion.ts`: legacy project-ID reference cleanup and durable cleanup jobs.
- `src/services/CostumeAnalysisService.ts`, `src/components/CostumeIntelligencePanel.tsx`: retain and display the returned provider/model, with bounded model-name validation.

Tests/evidence: mobile `scripts/project-menu-browser.cjs`, `menu-session-image-browser.cjs`; added local-deletion and model-metadata assertions; root/backend `docs/reports/menu-session-*`; menu/image screenshots under mobile `docs/evidence/project-menu-session-*` and `menu-session-image-flow`. Backend `docs/evidence/nov13-vision/comparative-review.json` records all eight cases and descriptive outcomes. The human-reviewed reference now includes explicit visual-ambiguity notes.

Pre-existing dirty/untracked files shown by Git are not automatically attributed to this session.

## 4. Database changes and safety

No new migration or database configuration change. The previously applied local migration 035 is retained: nullable deletion timestamps on projects/plans and immutable owner/alias tombstones. Foreign-key and transaction behavior were inspected; tombstones reference users/projects with RESTRICT, while original component/task/ledger/history rows remain attached to archived records. Ordinary project/plan APIs hide archived records. Context writes and plan creation check tombstones before idempotent retry/create.

All deletion tests use synthetic records inside an outer PostgreSQL transaction and roll them back. No actual existing project was selected for deletion. The final read-only development preflight verifies catalog counts and schema state. All 11 materials remain DRAFT; zero approved entries and zero reviewers. No production database access occurred.

## 5. Authorization and ownership

Authentication is required. DELETE verifies the submitted expected owner against the authenticated account and selects projects by that owner. Optional legacy canonical IDs cannot target a project with another client alias or another owner. Nonexistent synchronized projects return 404. A local-only owner alias can be tombstoned to stop delayed first uploads. Repeated deletion is idempotent. Transaction failure rolls back every archive/tombstone effect.

Client deletion serializes existing saves, checks the active account, waits for server confirmation, then persists a local tombstone and removes selected data. Autosaves and context synchronization honor tombstones. Server tombstone refresh includes expected-account validation to prevent cross-account response mixing.

## 6. Associated-data cleanup and tests

Two additional gaps were repaired without redesigning storage:

1. Older reviews may use the project ID when no reference brief is linked. Cleanup now removes that fallback review too.
2. A failed shared briefing-store rewrite could previously leave an untracked private copy after primary project removal. A durable minimal-ID cleanup job now precedes removal, survives failure and retries on hydration. It contains no image contents. Failed individual removals still use the existing key journal. Shared briefs referenced by other active projects are preserved.

Six storage tests cover selected data removal, foreign ownership, retry after copy failure, shared-reference preservation, legacy fallback IDs and recovery after a failed briefing write. Nine backend PostgreSQL/HTTP checks cover authorization/cancel, account switch/legacy ownership, nonexistent projects, completed tasks/confirmed pieces/expenses, audit retention, idempotence/sync rejection, unrelated projects/catalogs, local-only aliases and rollback.

Stored app copies are verified removed in synthetic tests. Original files in the user's gallery, browser backups, external caches and immutable server audit records are not claimed erased. Persistent storage corruption can keep cleanup pending; the retry job preserves recovery intent.

## 7. AI regression causes: findings retained, no speculative replacement

Prior investigation established three reproducible regressions: process-lifetime ten-attempt exhaustion, lost colors/uncertainty during draft transfer, and a contract requiring invented materials/nonempty observations for every component. Those repairs remain. It also corrected legacy Gemini consent disclosure and allowed decoded rich-flow artwork down to 64 pixels while retaining the legacy photo threshold. See the earlier November 13 report for before-failure/after-pass evidence.

This follow-up inspected Git history and saved line-by-line historical diffs. The committed legacy backend reference is `31cb7b9` (live photo route); mobile references include `8fd3c76` and current saved baseline `f8ca435`. The rich costume-analysis/provider additions are uncommitted in this workspace, so Git cannot establish a last successful committed rich-analysis version. No historical evidence proves that the old Gemini model currently gives better component recognition.

The rich provider can return schema-valid but visually incomplete output: the layered fixture returned only a wig. That is a remaining recognition failure, distinct from transport availability and downstream information loss. The exact model-internal reason is not established. No provider, model, prompt, schema, confidence cutoff or component filtering was changed in this follow-up.

## 8. Old versus new behavior

| Dimension | Historical photo flow | Current rich costume flow |
|---|---|---|
| Destination | Fixed Gemini | Configured image-capable provider |
| Prompt/output | Clothing attributes and existing resolver | Detailed component, material/construction proposal fields |
| Model routing | geminiConfig active candidate | Separate text/vision config; current image requests use Qwen vision |
| Image processing | Decoded JPEG/PNG, bounded dimensions/bytes | Same decoding and byte/max-dimension checks; 64-pixel minimum for artwork |
| Categories | Broad resolver/review mapping | Free component name/category plus broad compatibility review_type |
| Multiple/layered pieces | Limited broad attributes | Repeated categories retained; no one-piece-per-category filter |
| Unknown construction | Older small contract | Empty materials allowed; low confidence requires explicit uncertainty when observations absent |
| Transfer to review | Existing resolver proposal | Colors/uncertainty preserved; editable, unconfirmed draft |
| Failure | Bounded service fallback/manual entry | Bounded deadline, safe failure/manual entry, no silent provider switch |

Earlier original-image diagnostic: current Groq returned HTTP 200 and four pieces; the exact older Gemini photo prompt returned two HTTP 503 responses. A working text request is not used as evidence of image support. Historical line-by-line diffs are in `menu-session-historical-diff.txt` and `menu-session-client-historical-diff.txt`.

## 9. Provider/model findings

Actual recorded image responses identify Groq `qwen/qwen3.8-27b`; configured text model remains `openai/gpt-oss-120b`. Legacy photo analysis still uses Gemini `gemini-3.5-flash` with the existing candidate configuration. No key or environment changes.

Application image policy remains one JPEG/PNG image up to 1 MB, decoded maximum side 4096; rich minimum side 64 and legacy minimum 256. Rich requests have a 60-second provider/route deadline, explicit per-send consent and server authentication. No image resizing/compression was introduced. Groq performs one bounded request; existing Gemini transport has bounded retry handling. User review/explicit confirmation and draft catalog separation remain enforced.

Backend already returned actual provider/model on successful rich requests. The client previously discarded `model`; it now preserves a bounded identifier and displays it with the returned provider on the proposal. Failed/unknown metadata is not presented as a verified successful model.

## 10. Quality-related changes this session

No speculative AI recognition change was made. Preserved earlier verified transport/contract/review repairs, added actual model provenance to the review UI, retained all eight owner-reviewed reference cases, documented ambiguous visual features and recorded real request outcomes. These changes improve observability and regression testing; they do not establish improved recognition accuracy.

## 11. Component comparison results

`comparative-review.json` contains expected labels, all recorded attempt outcomes, accepted component names/confidence, descriptive matches/misses, ambiguities and old-baseline limitations. Five cases still lack an accepted output. No aggregate accuracy/recall score is reported.

| Case | Actual accepted/current outcome | Interpretation |
|---|---|---|
| Simple | Four pieces: wig/hair, blue tunic, trousers, dark boots | Broad expected features present; specific boot/tunic style unverified |
| Layered | One wig | Visible outerwear, upper clothing, trousers and footwear missed |
| Armor | Previously rate limited; follow-up `unsupported_capability` | No accepted output; adapter maps HTTP 400 to that code, so this does not establish that the model lacks vision |
| Dress/accessories | Follow-up success, six pieces, 6,409 ms | Hair, earrings, chest ornament, red tunic/dress, blue sleeve detail, shoes; necklace/brooch identity is ambiguous |
| Small details | Follow-up provider rate limit | No accepted output |
| Obstructed | Earlier provider rate limit | Lower garments remain not visible/uncertain; no accepted output |
| Full body/staff | Earlier provider rate limit | No accepted output |
| Low resolution | Earlier provider rate limit | Do not score unresolvable fine details; no accepted output |

All successful current responses passed structural validation. That is separate from recognition coverage. Model confidence is uncalibrated; current accepted pieces reported high confidence, including the incomplete layered response. Chest-disc necklace versus brooch and green layered strips are documented ambiguities, not forced components. No private user image was used. The bounded resume stopped at the first new rate limit. The old Gemini implementation could not produce a successful comparative image result; none is fabricated.

## 12. Four-core and browser regression evidence

Backend checks this session: 54 costume/provider/expense/AI regression tests; 9 deletion PostgreSQL/HTTP checks; 9 context checks; 8 catalog checks; 23 planning ledger checks; 21 four-core/provider/feasibility checks; backend typecheck passes. Catalog tests confirm unapproved materials cannot become verified recommendations.

Mobile checks: 6 local deletion tests; 1 color/uncertainty transfer; 8 completion regressions; 10 costume-client/validation/review tests; 24 consent tests; 12 component/planning tests; 15 four-core planning tests. Android/iOS branches here are mocked platform logic, not device acceptance.

Browser evidence: My Projects and dashboard runs exercise menu placement, outside dismissal, named confirmation, cancel, failure/retry, explicit confirmation with duplicate-event suppression, success notice, reload/no resurrection and reference cleanup. Final runs pass 30 dashboard checks and 29 list checks. Both run light/dark at 320/390/802/1366 widths and verify popover bounds, Escape dismissal and a short scrolling viewport. The existing 47-check four-core browser suite passes. The 8-check image flow uses intercepted synthetic inference to verify provider-named consent, required art-only acknowledgment, decline/no-send, returned provider/model, separate review and no automatic mutation of confirmed pieces. These fixtures do not prove actual-owner authenticated browser/database/provider acceptance.

## 13. TypeScript comparison

Backend typecheck passes. Mobile whole-app typecheck retains the historical baseline and is not claimed clean. The first menu check identified a React Native View ref mismatch; it was corrected using installed `ViewInstance` types. Final comparison: baseline 262, final 262, zero added or removed diagnostic signatures, 13 application-source diagnostics. Evidence: `menu-session-typecheck-comparison.json` and `menu-session-mobile-verified-typecheck.txt`. Known unrelated baseline diagnostics remain in test/dependency/archive files and 13 app-source locations.

## 14. Remaining limits

AI visual completeness is PARTIALLY IMPLEMENTED; full comparative evaluation is BLOCKED by provider availability/limits and the absent successful old-model baseline. Native acceptance and actual-owner end-to-end acceptance remain untested. Server records are archived with private immutable audit retention, not permanently purged. Corrupt/unavailable local storage can leave cleanup pending; durable jobs permit retry after recovery. Full cloud restore/conflict-resolution UI remains outside this follow-up and incomplete from the earlier handoff.

## 15. Exact test/run instructions

From backend: `npm run typecheck`; `npx tsx tests/project-deletion.test.ts`; `npx tsx tests/connected-context.test.ts`; `npx tsx tests/material-catalog.test.ts`; `npm run test:planning-ledger`; `npx tsx --test tests/nov13-vision-regression.test.ts tests/task07-costume.test.ts tests/task08b-providers.test.ts tests/expenses.test.ts`. Database tests require the existing local development configuration and roll back fixtures; do not seed/reset.

From mobile: `node scripts/test-project-deletion.mjs`; `node scripts/test-costume-analysis.mjs`; `node scripts/test-local-ai-consent.mjs`; `npx tsc --noEmit`; `npx expo export --platform web --output-dir .verification-web`; `node scripts/serve-completion-web.cjs`. With that local export serving on 8891: `node scripts/project-menu-browser.cjs`; `node scripts/project-menu-browser.cjs --from-list`; `node scripts/menu-session-image-browser.cjs`; `node scripts/nov13-four-core-browser.cjs`. Tests intercept external APIs and use synthetic localStorage fixtures.

For ordinary manual development, use the existing backend `npm run dev` and mobile Expo start workflow. Open My Projects, choose the three dots, inspect Open/Delete; open the dashboard for Edit/Delete. Cancel must preserve the project. Use a disposable synthetic project for confirmation testing. Never delete an existing owner project as a test.

Further live regression evaluation, when provider allowance permits: backend `npx tsx scripts/nov13-vision-evaluation.ts --live --resume`. It sends only the generated synthetic references, retains previous attempts and stops at rate limits. Apply the owner-reviewed visibility rules and recorded ambiguity notes before scoring. No accuracy improvement is established by the current evidence.


Final checks: Expo web export passes; both repositories pass `git diff --check`; branches remain backend `task/db-2`, mobile `task/planning-generation`. Temporary verification server stopped after testing. All source changes remain uncommitted.

Lucide SVG source: https://github.com/lucide-icons/lucide/tree/main/icons (ellipsis, folder-open, square-pen, trash); bundled upstream license in mobile docs/licenses/lucide.txt. Installed Expo version documentation reviewed: https://docs.expo.dev/versions/v58.0.0/.
