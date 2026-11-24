# C1-A implementation report — 14 November 2026

**Status: IMPLEMENTED; EXECUTED-AND-VERIFIED within the test boundaries below. Awaiting owner review. C1-B has not started.**

The reference-image isolation defect is fixed. Loading the active project's briefing no longer reads other projects' images. Missing, unreadable, malformed and undecodable references produce identifiable recovery states without deleting their records. Valid manual briefings and explicitly reviewed manual recovery components can create and use Budget guidance. Existing saved financial plans remain independent of image availability.

No financial-engine, backend or Python source was changed. No migration, reseed, storage clear, permission change, commit, push, or external AI request was performed.

## 1. What changed

All application changes are in `forgemind-mobile`. Pre-existing dirty files and untracked work were preserved. See [the task-only patch](../evidence/c1a-2026-11-14/c1a-only.patch), which compares this task against the exact pre-task working files, **not Git HEAD**.

| File | Reason |
|---|---|
| `src/utils/planningBriefs.ts` | Project-specific `get`; per-reference recovery state in list/get; signature checks and optional decode validation; reads no longer rewrite legacy status metadata; replacement retains old image entries and their keys. |
| `src/services/PlanningBriefService.ts` | Use React Native's image decoder with a bounded five-second timeout. Works through the shared Android/iOS/web image API; native acceptance still pending. |
| `src/types/planningBrief.ts` | Transient reference-issue metadata: reason, brief ID, project ID, original storage key. |
| `src/types/referenceExtraction.ts` | Optional explicit manual-review marker tied to the unavailable reference's storage key. |
| **New** `src/utils/referenceRecovery.ts` | Shared validity check and manual-review draft conversion. Missing pixels never validate stale confirmations. |
| `src/utils/referenceReviews.ts` | Validate the manual-review marker while preserving existing component/provenance/history validation. |
| `src/utils/sharedProjectContext.ts` | Exclude stale components and mark only the derived review unconfirmed. Original saved review remains untouched. |
| `src/hooks/useProjectContext.ts` | Read the selected brief directly; isolate brief/review/consent read errors so they cannot prevent financial context from loading. |
| `src/contexts/ProjectsContext.tsx` | Confirm only the selected project's current reviewed components; avoid whole-account image loading. |
| `src/components/BudgetGuidancePanel.tsx` | Recovery notice/actions and shared reference-validity check, including the empty-manual-reference case. Existing financial controller/engine unchanged. |
| `src/screens/cosplayer/ProjectPlanningScreen.tsx` | Wire existing navigation to replace-reference and component-review recovery actions. |
| `src/screens/cosplayer/PlanningBriefScreen.tsx` | Open damaged brief metadata for replacement/manual repair using project-specific retrieval. |
| `src/screens/cosplayer/ReferenceReviewScreen.tsx` | Explicit Continue manually, Retry image loading and reviewed confirmation flow. Preserve old components and original-reference provenance. |
| `scripts/test-planning-briefs.mjs` | Update two intentional changed contracts: reads do not persist legacy normalization, and replaced image data is retained. Use a PNG-signature fixture for replacement reads. |
| **New** `scripts/test-c1a-reference.mjs` | Twelve focused recovery/financial regression cases. |
| **New** `scripts/c1a-authenticated-server.cjs` | Isolated PostgreSQL acceptance server using real production authentication/session/planning handlers with temporary tables and outer rollback. |
| **New** `scripts/c1a-browser.cjs` | Nineteen real browser checks, authenticated SQL proof, recovery-state screenshots and failure evidence. |

The original baseline report is unchanged. This report and the [audit addendum](BASELINE-AUDIT-2026-11-14-C1A-ADDENDUM.md) update the audit record without replacing baseline evidence.

## 2. Reference behavior and recovery

### Independent reads

`PlanningBriefRepository.get(account, briefId)` validates and reads only the selected index entry and its image. The account list returns recoverable image issues for individual damaged references instead of rejecting the entire list. Unknown/corrupt index formats still fail explicitly; they are never silently replaced with an empty index.

Read failures preserve image bytes, index entries and financial records. Issue metadata identifies the original reference key, brief and linked project. It is a transient read result, not a persisted replacement image. Existing legacy status normalization occurs in the returned view without rewriting the index during reads.

Replacing a reference through the normal explicit save flow retains the old image entry and archives its key in `previous_reference_keys`. Failed new-reference/index commits retain the existing brief. No existing image or damaged reference was deleted by this task. Archival cleanup/retention remains a later policy decision.

### Valid confirmations only

An available reference must match the review's source image. An unavailable reference cannot use old confirmations automatically. Continue manually produces an **unconfirmed draft**, preserving previous components, corrections and source-image provenance. The user reviews and confirms it; the resulting manual marker is tied to that reference's exact storage key. A different reference key or a newly available different image invalidates that match.

A deliberate normal manual brief uses its empty image consistently. This also fixes the previous Budget comparison of empty string against null. Component confirmation, not AI analysis success, authorizes allocation input. No component, catalog price or financial amount is invented.

While reference/component reads refresh, new allocation creation is paused without blocking existing financial records. Allocation confirmation rechecks the current confirmed component payload; changing components while the dialog is open cancels that stale proposal without a financial write. The browser suite includes this race regression.

### Recovery controls

Budget exposes Reference image unavailable, Replace reference image, Continue manually, Review changed project components and Retry image loading. The existing Reload guidance control remains the financial recovery action. The replacement form opens even when its old reference cannot load. Storage/index/component errors remain explicit and block new allocations where the required confirmed information cannot be established; they do not certify stale data.

These are recovery additions only. Layout, typography, module navigation design and C1-B visual redesign remain unchanged.

## 3. Before and after

| Scenario | Before, baseline audit | After, this implementation |
|---|---|---|
| Another project's image is missing | Whole-account list rejects; selected project loses shared context and Budget creation fails. | Selected read succeeds; account list returns the damaged record with an issue; healthy manual Budget saves normally. |
| Active reference is missing | Context is null; legacy financial fallback/disabled Save. | Recovery notice identifies project/brief; saved financial data loads; stale components cannot create allocations. |
| User continues manually | No bounded recovery tied to missing reference. | Explicit manual draft, component review and confirmation; Budget creation succeeds without image bytes. |
| Image has valid PNG signature but cannot decode | Read/analysis failure can block the planning context. | Real web decoder reports `decode_failed`; confirmed manual Budget and its recorded expense remain accessible. |
| Reference changes | Risk of reusing mismatched confirmation. | Shared validity check excludes the stale confirmation and requires review. |
| Financial API fails | Existing financial failure handling. | Preserved: error and reload, no false saved message or blind replay. |

Before evidence is retained in `docs/evidence/baseline-audit-2026-11-14/reference-reproduction.json` and the baseline Budget error screenshots. After evidence is in [the C1-A evidence directory](../evidence/c1a-2026-11-14/).

## 4. Verification results

| Check | Exact final result |
|---|---|
| Focused mobile repositories/controller/review tests | **44 passed, 0 failed**; includes the 12 new C1-A cases. |
| Broader selected mobile MJS suite | **205 total: 198 passed, 7 failed**. Same seven failing test names as the original baseline; 12 added tests pass. |
| Backend TypeScript test group | **188 passed, 0 failed**. |
| Backend typecheck | **Passed**, exit 0. |
| Full mobile TypeScript check | Exit 2, **262 diagnostics**, unchanged from baseline; **0 new normalized diagnostics**. |
| Authenticated browser acceptance | **19 checks passed**, 0 page runtime errors. |
| Public database preservation | **62/62 public-table content fingerprints unchanged** after the acceptance transaction rolled back. |
| Backend/Python source preservation | No changed or new source files in either repository. |

The 44 focused results are a subset of the broader mobile suite, not additional unique tests to sum with 205. The backend runner's 188 includes existing custom-harness file outcomes; the count retains the baseline convention.

### Required regression coverage

1. Unrelated missing reference: selected read and account list succeed; bytes/index unchanged.
2. Active missing reference: exact issue identity; stale confirmation excluded.
3. Valid manual brief: no image required; confirmed pieces usable.
4. Changed reference: old confirmation excluded; manual decision is bound to its reference key.
5. Image decoding failure: focused injected decoder plus the actual RN-web decoder in browser.
6. Local storage failure: image read isolated; index failure explicit; saved records unchanged. Existing controller tests also cover failed link writes.
7. Backend API failure: controller test and rendered browser failure; no false success.
8. Manual Budget creation: reviewed components only, exact centavos, actual authenticated browser/SQL check.
9. Save/reload: reopened controller, empty-client link recovery, browser page reload and SQL proof.
10. Duplicate confirmation: repeated real button events dispatch one creation/expense; actual idempotent creation retry returns the existing plan.
11. Stale versions: focused controller test and real authenticated HTTP 409 with no ledger change.
12. Unintended changes: isolated storage comparisons, source hashes and 62-table database fingerprints.

### Existing failures retained

The same seven baseline mobile failures remain: resource-candidate fixture metadata, Budget UI recording-hook dependency fixture, repository fake SQL/tombstone fixture, router response mock lacking `res.on`, and three web-linking expectations. None were hidden or changed to produce a green global suite. See `mobile-tests.txt` for the exact failures.

Mobile TypeScript remains 13 source diagnostics, 90 test diagnostics, 155 archive/evidence diagnostics and 4 other diagnostics. The comparison normalizes source line numbers before comparing messages; no new diagnostics were found. The application is not claimed globally type-clean.

Commands, in the corresponding repository:

```powershell
# forgemind-mobile
node --test scripts/test-c1a-reference.mjs scripts/test-planning-briefs.mjs scripts/test-budget-guidance.mjs scripts/test-reference-reviews.mjs
node --test <scripts/test-*.mjs excluding test-four-core-planning.mjs and test-task07-batch02.mjs>
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
node scripts/c1a-browser.cjs

# forgemind-backend
npm.cmd run typecheck
node --import tsx --test tests/*.test.ts
```

The two excluded legacy scripts overwrite retained historical evidence; the same exclusions were used in the baseline audit. No package installation or dependency change was needed. The required [Expo 58 documentation](https://docs.expo.dev/versions/v58.0.0/) was consulted before editing.

## 5. Authenticated database acceptance boundary

This is **real authentication and PostgreSQL-backed integration**, using synthetic users. It is not an actual-owner session test or a committed production-data test.

The acceptance server mounts the existing production `/auth/login`, session resolution, planning router and planning repository. A generated synthetic password is bcrypt-verified by the real login route. A real opaque session token is issued into a temporary SQL sessions table and checked by the real bearer-session guard. Synthetic password/token values stay in memory; they are not printed, written to evidence, or requested from the owner.

A test-only database adapter redirects these production handlers to one local `forgemind_dev` PostgreSQL connection with temporary shadow tables. Writes use the existing repository, SQL BIGINT/JSONB data and version checks. Real public tables are neither reset nor populated with test accounts. Unrelated services are blocked in the browser fixture; no AI request is sent.

Observed SQL outcome before rollback:

- Healthy manual project: one plan, version 1, PHP 5,000 total.
- Recovered missing-reference project: one plan, versions 1 and 2, PHP 5,000 total and **12,345 centavos actual spending**.
- Repeated confirmation produced no duplicate expense/version.
- A stale write returned 409 and changed no financial row.
- An idempotent creation retry returned the existing plan with no extra ledger entry.
- Missing bearer authentication returned 401.
- Browser reload retrieved the saved financial state and expense.

The outer transaction was then rolled back and the temporary server closed. All 62 public-table fingerprints matched. No durable synthetic account or financial record remains. This verifies authenticated save/read/page-reload behavior inside the isolated database transaction; it does **not** establish durability across a database/server restart or acceptance on the owner's original account.

Evidence:

- [Authenticated browser proof](../evidence/c1a-2026-11-14/authenticated-browser-proof.json)
- [Database preservation and synthetic ledger proof](../evidence/c1a-2026-11-14/database-preservation.json)
- [TypeScript comparison](../evidence/c1a-2026-11-14/typecheck-comparison.json)
- [Source preservation](../evidence/c1a-2026-11-14/source-preservation.json)

Early exploratory harness runs exposed an omitted mandatory synthetic `base_body_selection` field and stale/ambiguous browser selectors. These were test-harness issues, corrected without altering application validation. Final counts above are from the complete passing final run. A test-added TypeScript parameter-property incompatibility and an unrelated legacy manual-button label change were corrected before final verification. No outstanding new failure is concealed by the final counts.

## 6. Screenshots

- [Unavailable reference — mobile](../evidence/c1a-2026-11-14/reference-unavailable-mobile.png)
- [Manual Budget saved — mobile](../evidence/c1a-2026-11-14/manual-budget-saved-mobile.png)
- [Manual components explicitly confirmed](../evidence/c1a-2026-11-14/manual-components-confirmed.png)
- [Recovered Budget and persisted expense — desktop](../evidence/c1a-2026-11-14/recovered-budget-desktop.png)
- [Replacement form with original metadata retained](../evidence/c1a-2026-11-14/replace-reference-form.png)
- [Decoder failure with financial data available](../evidence/c1a-2026-11-14/decode-failure-budget.png)
- [Financial reload failure](../evidence/c1a-2026-11-14/financial-reload-failure.png)

Screenshots are synthetic responsive-web evidence at 390×900 and 1366×900, not Android/iPhone acceptance. Mobile screens remain scrollable; C1-A does not rearrange the large header/navigation or move recovery controls above the fold.

## 7. Preserved safeguards and restrictions

The financial controller, budget adapter, backend integer-centavo engine, authenticated ledger, expense history, revision checks, idempotency, four overrun alternatives, actual-versus-confirmed distinctions and legacy local separation were not replaced or simplified. Their existing tests were rerun. Backend/AI source preservation is recorded separately from the mobile task-only patch.

No original records were repaired automatically. No storage was cleared. No account permissions changed. No new migration was introduced. Character ranking, vision/provider logic, materials recommendations, task planning, Marketplace and Event Coordination implementations were not developed in this task. Shared reference-validity changes and component-review recovery are limited to the approved C1-A dependency path.

`docs/HANDOFF.md` was updated by prepending a C1-A summary; its previous contents were preserved byte-for-byte and copied to `handoff-before.md` in the evidence directory.

## 8. Remaining limitations

- Android and iOS decoder, navigation, permission, storage-quota and real-device recovery acceptance remain unverified.
- Original-owner account and corrupted original-reference metadata were not accessed or modified. Use the provided recovery flow after owner review; do not infer why an original image disappeared.
- Unknown/corrupt whole-account index JSON and invalid component records remain explicit repair errors. Existing saved financial plans can load separately; new allocations cannot be created from information that cannot be validated.
- A wholly unavailable AsyncStorage implementation can also make authentication/link storage unavailable. No offline authentication bypass was added; writes remain blocked safely.
- Retained replacement references consume storage. Cleanup requires a separately approved retention/recovery policy; no automatic deletion was added.
- The five-second image decoder timeout can report temporary unavailability. Retry is available and does not create a financial record.
- Existing cross-device conflict-resolution UI, global type/test failures and C1-B mobile layout issues remain unchanged.

## 9. Rollback

There is no database rollback migration: this task applied no migration and left public table content unchanged.

1. Preserve any edits made after this report before rolling back. Do not use `git reset`, checkout whole files from HEAD, or clear AsyncStorage.
2. Review [c1a-only.patch](../evidence/c1a-2026-11-14/c1a-only.patch) against current files and reverse only the C1-A hunks. It is based on the pre-task dirty working files.
3. Exact pre-task copies are retained under `docs/evidence/c1a-2026-11-14/pre-task-files/`, with checksums in `before-files.json`. Restore a whole copy only after confirming no later user edits would be overwritten.
4. The added `referenceRecovery.ts` and three C1-A test scripts can be retired after removing their C1-A imports. Keep reports/evidence for traceability.
5. Leave stored `manualReferenceKey` and `previous_reference_keys` metadata and image bytes intact. They add no database schema and must not be removed by a storage reset. Older code ignores those extra fields; old missing-image behavior may return after rollback.
6. Refresh Expo after rollback and rerun the focused tests/typecheck, reporting the known baseline failures separately.

**Next action:** owner reviews C1-A implementation and evidence. Stop here; C1-B requires separate approval.
