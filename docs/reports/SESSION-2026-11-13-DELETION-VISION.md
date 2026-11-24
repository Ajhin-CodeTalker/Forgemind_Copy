# ForgeMind: Project deletion and image-analysis investigation — November 13, 2026

Continues the November 12 four-core implementation. Read the November 12 21:45 report and changelogs before work. Backend remains on `task/db-2`; mobile remains on `task/planning-generation`. No commits, pushes, branch changes, project restart, account creation, reviewer grants, or deletion of an existing user's project. Pre-existing work was retained.

## 1. Deletion behavior

My Projects, the legacy project list, and the project dashboard expose Delete project using the existing ConfirmationModal. The dialog identifies the project and explains cleanup and retained private audit history. Cancel sends no DELETE. Confirmation requires a signed-in owner, server confirmation, and successful local persistence. Server failure preserves the local project and offers retry. Dashboard success returns to My Projects.

The selected local project, tasks, milestones, budget items, project budget/context links, proposal decisions, reference review and image copies are removed. A brief shared by another project is preserved. Shared catalogs, custom characters, owned inventory and other projects are preserved. Failed individual removals leave a cleanup journal retried on hydration. Persistent owner-scoped tombstones filter queued autosaves and block delayed synchronization/recreation. Reload queries server tombstones; account identity mismatch is rejected.

## 2. Server records and migration

Migration `035_project_deletion.js` adds project/plan deletion timestamps and immutable owner-scoped alias tombstones. Deletion runs in one transaction under the same advisory lock as context synchronization. It archives the project and associated plans; it retains completed tasks, confirmed components, expense/ledger snapshots and immutable context history for audit, hidden from ordinary project/plan access. Unreserved inventory committed to the deleted project is released to the same owner. Legacy canonical project IDs are accepted only when owned and lacking another client alias. Repeated deletion is idempotent.

Applied only to the local development database after a private backup outside Git. The guarded migration check verified original projects, tasks and budget ledger digests were unchanged. All 11 materials remain DRAFT. Reviewer permissions were not changed. PostgreSQL deletion tests create synthetic records inside an outer transaction and roll back every fixture write.

## 3. Main implementation files

Backend: migration 035; `src/planning/projectDeletion.ts`, `connectedContext.ts`, `repository.ts`, `src/index.ts`; `src/ai/geminiAdapter.ts`, `providers/groqProvider.ts`, `costumeAnalysis.ts`, `photoRouter.ts`, `costumeRouter.ts`, `src/types/costumeAnalysis.ts`; health response and tests.

Mobile: `src/components/DeleteProjectAction.tsx`, `src/contexts/ProjectsContext.tsx`, `src/utils/projectDeletion.ts`, `src/services/ProjectDeletionService.ts`, `ConnectedContextService.ts`; project list/dashboard screens and navigators; `src/services/AiProviderService.ts`, PhotoOutfitCard, `src/utils/costumeAnalysis.ts`, `costumeReview.ts`.

Evidence tooling: backend `scripts/nov13-vision-diagnostic.ts`, `nov13-vision-evaluation.ts`, tests `nov13-vision-regression.test.ts`, `project-deletion.test.ts`; mobile `scripts/test-project-deletion.mjs`, `test-nov13-vision.mjs`, `nov13-deletion-browser.cjs`, `nov13-four-core-browser.cjs`. Existing four-core work remains separate from these additions.

## 4. Investigation before AI changes

Baseline backend typecheck passed and 51 existing costume/provider/expense tests passed. Inspected historical routes, prompts, schemas, provider wiring, image handling and review transfer before changing AI behavior. Ran the configured provider with an original synthetic illustration and the historical Gemini photo prompt against that same image.

The configured Groq vision request returned HTTP 200, finish reason `stop`, and four accepted pieces in about 4.6 seconds. The historical Gemini image request returned HTTP 503 twice before timeout. Earlier session reports also recorded Gemini image unavailability. Thus there is no evidence that Gemini currently produces better breakdowns, and no valid before/after model-accuracy comparison.

## 5. Confirmed defects and contributing limitations

* **Process-lifetime exhaustion:** both provider counters stopped after ten attempts without recovery. Sharing them across the four cores made that cap easier to exhaust. Reproduced with an exhausted counter before repair.
* **Information lost after successful recognition:** review transfer dropped the model's colors and uncertainty when constructing editable draft components. Reproduced before repair.
* **Overrestrictive contract:** every piece required nonempty suggested materials and observations. Valid visible pieces with unknown construction, and uncertain partially obscured observations, could invalidate the entire result. Reproduced before repair.
* **Provider disclosure mismatch:** legacy `/api/outfit/fromphoto` always used Gemini, while its client consent lookup consulted the global provider, which could say Groq.
* **Resolution gate:** the shared 256-pixel minimum rejected low-resolution illustrations before any model call.
* **Live provider limits:** subsequent evaluation requests returned `rate_limited` with fresh counters below ten. A later bounded resume accepted one fixture then again returned provider rate limiting. This is separate from the repaired local counter.
* **Recognition remains inconsistent:** the later layered illustration produced only one wig component despite plainly visible clothing. Schema-valid output is not proof of complete visual coverage. This remains unresolved; no accuracy improvement is claimed.

## 6. Old and current flow

Historical photo flow: image gate → fixed Gemini photo-clothing prompt → small clothing schema → existing resolver/catalog matching. Rich costume flow: image gate → configured vision provider → detailed component/material/construction schema → validation → editable manual review. The rich schema carries far more fields, and its review transfer differed from the old flow. This explains specific information loss and rejection paths; it does not prove the provider switch alone caused a model-quality regression.

No provider/model replacement, key change or environment change was made. Current development configuration remains Groq vision `qwen/qwen3.8-27b`, text `openai/gpt-oss-120b`. Gemini remains the legacy photo destination and configured rich-flow alternative. No automatic cross-provider fallback was added.

## 7. Repairs and safeguards

Counters now reset after a bounded 60-second call window, preserving the ten-attempt limit and busy lock. Empty materials are allowed instead of requiring invented construction. Empty observed details require low confidence plus explicit uncertainty. Required fields, enumerations, finite values and null cost rules remain enforced. The prompt explains those unknown/partial cases.

Review retains recognized palette/hex colors and uncertainty in editable fields and notes. Material choices remain blank pending review; AI suggestions do not become approved catalog records. The draft remains unconfirmed. Legacy photo consent explicitly names Gemini, and health reports its separate photo destination. The rich costume endpoint accepts decoded illustrations down to 64 pixels; legacy photo matching retains its 256-pixel threshold. JPEG/PNG signature, size, decode and maximum-dimension guards remain.

Per-send consent, fictional-artwork restriction, manual fallback, user confirmation, draft-only materials, approved-catalog filtering, deterministic financial calculations and immutable decision history were preserved.

## 8. Eight-image evaluation

Original synthetic fixtures cover simple attire, layering, armor, dress/accessories, small details, occlusion, full body with staff and low resolution. Contact sheet and labels: `forgemind-backend/docs/evidence/nov13-vision/`. The owner subsequently accepted all eight high-level feature sets on November 13, subject to the visibility rules in `expected-labels.json`. Only clearly visible components count as confirmed; separate layered garments and image 5 accessories only when distinguishable; image 6 lower garments remain uncertain/not visible; unresolvable image 8 fine details are not penalized. This human review supplies the comparative reference and does not establish accuracy.

Initial repaired run: simple illustration returned four components in 4,968 ms; seven others returned provider rate limiting. A bounded later resume retained all earlier outcomes: layered illustration returned only one component in 1,830 ms, then armor hit rate limiting (5,000 ms retry metadata). The script now stops on rate limiting and supports resuming without erasing attempts. No further rapid retry loop was run.

The layered response would fail the old materials-required contract (`old_contract_accepts: false`), establishing a concrete contract difference on real provider output. It still missed visible pieces. Six fixture types lack successful live output, and comparative scoring remains incomplete. Accuracy, recall and provider superiority are deliberately unreported. No private user reference image was sent.

## 9. Verification

| Check | Result |
|---|---|
| Backend typecheck | Pass |
| Costume/provider/expense + new AI regression batch | 55 pass |
| Deletion PostgreSQL + HTTP, rollback fixtures | 9 pass |
| Connected context PostgreSQL | 9 pass |
| Material catalog PostgreSQL/HTTP | 8 pass; drafts excluded |
| Planning engine | 50 pass |
| Planning ledger | 23 pass |
| Learning/privacy retention | 18 pass |
| Four-core/provider feasibility batch | 21 pass |
| Health | 36 pass |
| Mobile completion regressions | 8 pass |
| Local deletion cleanup/isolation | 4 pass |
| Color/uncertainty draft transfer | 1 pass |
| Browser four-core regressions | 47 pass; no runtime errors |
| Browser deletion | 9 pass; no runtime errors |
| Expo web export | Pass |

Browser tests use isolated synthetic localStorage and intercepted APIs, with no real login or backend writes. They cover responsive widths 320/390/802/1366 and core tool navigation. Deletion browser checks cover named confirmation, cancellation, dashboard deletion, return navigation, one server request, disappearance, reference cleanup and reload. Initial browser checks exposed a nested card-action click conflict; moving the main list delete control outside the card fixed it before the passing runs.

Full mobile typecheck retains the known November 12 baseline of 262 diagnostics (13 application-source diagnostics); it is not clean. See `docs/reports/nov13-mobile-typecheck.txt` and `nov13-typecheck-comparison.json` for the final comparison. Logs are in root/backend `docs/reports/nov13-*`; browser evidence is under mobile `docs/evidence/nov13-*`.

## 10. Limits and remaining acceptance

Deletion is an archive plus local cleanup, not a permanent purge of immutable server records. It requires server confirmation; offline deletion is deferred. A failure while rewriting a corrupt or inaccessible shared briefing store can leave a hidden local copy requiring recovery; tombstones still prevent ordinary project resurrection. Native Android/iOS deletion, actual-owner acceptance, full cloud conflict resolution, and real-world artwork accuracy remain unverified.

Image analysis is **partially repaired, investigation incomplete**. Deterministic transport/validation/review defects are fixed; provider quotas and visual under-segmentation remain. Use the owner-reviewed visibility-aware labels and obtain sufficient provider allowance, then resume the eight-fixture run and assess coverage before any model/prompt redesign. The supplied synthetic drawings are not representative evidence for real cosplay performance.

## 11. Run instructions

Backend: `npm run typecheck`; `npx tsx tests/project-deletion.test.ts`; `npx tsx --test tests/nov13-vision-regression.test.ts tests/task07-costume.test.ts tests/task08b-providers.test.ts tests/expenses.test.ts`; normal `npm run dev` for the existing application. Apply migration 035 in other environments only with their established backup/migration process. Do not seed or reset databases.

Mobile: `node scripts/test-project-deletion.mjs`; `node scripts/test-nov13-vision.mjs`; `npx expo export --platform web --output-dir .verification-web`. Serve that export with `node scripts/serve-completion-web.cjs`, then run the two `nov13-*-browser.cjs` scripts. Browser tests are isolated fixtures.

Optional live evaluation: backend `npx tsx scripts/nov13-vision-evaluation.ts --live --resume`, subject to explicit provider budget/availability. It sends only the generated synthetic fixtures, preserves previous attempts and stops at rate limiting. Do not describe it as a completed accuracy benchmark.

## 12. Source checks

Confirmed current model capabilities against primary [Groq vision documentation](https://console.groq.com/docs/vision), [Groq structured-output documentation](https://console.groq.com/docs/structured-outputs), and [Gemini image-understanding documentation](https://ai.google.dev/gemini-api/docs/image-understanding). Actual request traces, rather than model-name assumptions, establish observed availability. Expo export uses the existing project dependencies; [Expo SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/) was consulted.
