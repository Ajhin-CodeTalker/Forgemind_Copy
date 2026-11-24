# November 13 acceptance gaps — targeted follow-up

Baseline: [four-core acceptance report](SESSION-2026-11-13-FOUR-CORE-ACCEPTANCE.md). Its passing results were reused. This follow-up tested the five outstanding gaps, repaired reproduced failures, and did not rerun deletion or broad acceptance suites.

## Outcome

| Gap | Result | Evidence and scope |
|---|---|---|
| Live image analysis | BLOCKED | One actual illustrated-reference upload, per-send consent and request. HTTP 502 `invalid_response`; backend records upstream HTTP 400 `json_validate_failed`. No retry or provider/model switch. No accuracy claim. |
| Dated scheduling | VERIFIED COMPLETE for tested local browser workflow | Six tasks received user-supplied synthetic effort estimates; explicit 10 hours/week and two buffer days produced dates December 14–18 before the December 20 deadline. Preview did not mutate tasks; approval saved dates; reload and PostgreSQL confirmed all six. A 0.1-hour/week preview exposed the impossible deadline. |
| Character ranking evidence | PARTIALLY IMPLEMENTED | Actual skill change altered scores from 62/47/32 to 62/57/52. A blue top appeared as a conditional substitute; changing the disposable item to yellow produced a category/color candidate and Naruto score 72. Existing preference/deadline and synthetic price/tool tests are reused. The three real catalog entries still lack verified cost/tool requirements: those factors remain unknown. |
| Selective replanning | VERIFIED COMPLETE for the listed synthetic cases | Reused passed material/approach tests. Newly verified separate deadline, brief budget, financial slot ceiling, inventory addition and item-version changes. Local review/acceptance preserves completed, locked, manual and unrelated tasks. Final signatures persisted to the authenticated server. |
| Server project recovery | VERIFIED COMPLETE for confirmed server context in the tested browser | Real owner-scoped recovery restored ten server projects, including the eight disposable acceptance projects. Duplicate recovery preserved existing bytes; an interrupted download preserved project/brief/component bytes; reload retained the list. Authenticated access and unauthenticated 401 were checked. Device-local images, original AI analysis/provenance and client character IDs not stored on the server cannot be fully reconstructed. Cross-device/native acceptance remains untested. |

**The complete four-core milestone remains unverified.** The remaining substantive blockers are live vision generation and missing curated ranking evidence. Recovery restores confirmed server information; it is not a backup of private local media or every local-only field.

## Root causes and corrections

Substantial corrections were explained in commentary before implementation.

1. **Missing recovery path:** the client uploaded contexts but had no owner-scoped list/download operation. Added authenticated listing of active projects with confirmed history, then reconstruction of missing projects, confirmed components, task/dependency/protection/history records, decision summaries, briefing resources, context revision and budget-plan links. Existing local projects win; unreadable data, conflicting orphan records, changed storage/session and foreign ownership stop recovery. Downloads validate before writes; write errors attempt rollback. The project list has one functional Restore saved projects action; no screen redesign. Recovered references explicitly lack private media. A short-lived recovery reference-key format from the first browser trial remains readable alongside the normal briefing image-key format.
2. **Unknown durations had no manual input:** added task effort input with finite positive-hour validation, an explicit schedule preview/approval and buffer input. Existing scheduling calculates dates from supplied estimates and availability. Approval changes generated task dates only; completed, locked, manual and superseded tasks remain unchanged. Stale revisions reject approval. Weekly availability is a current-view input; saved task dates persist, but the input itself is not restored after reload.
3. **Replanning reused superseded IDs:** a rule proposal after a provider plan attempted to replace superseded historical tasks. Preservation validation correctly rejected it. Generation now uses a fresh revision suffix for automatically superseded tasks, reuses the active revision on later replans, and continues protecting explicit deletions, locks and completions. The validator was retained.
4. **Inventory API/database category mismatch:** the form sent `top`; PostgreSQL allowed `clothing` but not `top` or `bottom`. Actual save failed with SQLSTATE `23514`, constraint `owned_attire_auto_categorized_type_check`. Migration 036 adds the two existing form categories while retaining every previous category and saved value. The real save then returned HTTP 201. No record was force-deleted or recategorized.
5. **Synchronization hit the default JSON limit:** retained task history grew beyond Express's 100 KB default, causing HTTP 413. Only exact project-context POST requests now receive a bounded 2 MB parser. Authentication, ownership, schema checks and transactions remain. A real expanded context then returned HTTP 200 and retained all 78 task-history rows. Other endpoint limits remain unchanged.
6. **Color words crossed garment categories:** a yellow top became a resource candidate for a yellow wig solely because of a shared word, causing unrelated replan warnings. Garment candidates now require compatible categories; raw fabric/material and explicit user-review history remain eligible. Retesting an actual item-version/color edit flagged only the tunic; the unrelated wig stayed current after reload.
7. **Live vision failure:** the provider rejected structured generation (`json_validate_failed`). This is not proof of a network outage or a specific recognition defect. The safe log contains code/status only; no accepted output or diagnostic field path establishes a narrower cause. No AI implementation changes or repeated requests were made in this follow-up.

## Actual evidence

New browser logs, under workspace `docs/reports/`:

- `gap-recovery-browser.txt`, `gap-recovery-reload.txt`, `gap-recovery-failure-reload.txt`: real restoration, duplicate no-overwrite and final successful reload. The earlier reload log ends with an incorrect locator timeout; the final log supplies the actual passing reload check.
- `gap-dated-schedule-browser-continued.txt`, `gap-schedule-conflict-browser.txt`: dated approval, nonmutation before approval, persistence and impossible deadline.
- `gap-ranking-skill-browser.txt`, `gap-ranking-inventory-edit.txt`: actual input/ranking changes.
- `gap-inventory-selective-continued.txt`, `gap-budget-deadline-browser.txt`, `gap-deadline-browser-continued.txt`, `gap-financial-inventory-version-browser.txt`, `gap-inventory-version-fixed-browser.txt`: separate change triggers, protection and scope. Exploratory failures remain recorded; their corrections are described above.
- `gap-live-image-single-attempt.txt`: the single external vision request and failure.
- `gap-final-server-browser.txt`, `gap-final-inventory-server.txt`: expanded context HTTP 200, task/actual preservation, recovery 401, final accepted signatures on server.

Owner-scoped snapshots, live responses and screenshots: `forgemind-mobile/docs/evidence/functional-acceptance/`. These contain project/account information and should remain local unless reviewed for sharing. No password or session token was recorded. Network interruption was injected only to test recovery failure; successful flows used the real application and backend.

New targeted automated checks:

- Mobile `scripts/test-acceptance-gaps.mjs`: five unique cases, run as introduced or with `--test-name-pattern` after the corresponding change: recovery reconstruction/foreign ownership, superseded-ID protection, cross-category resource exclusion, buffered/dependency scheduling, explicit schedule approval/protected tasks/stale revisions.
- Backend `tests/project-recovery-list.test.ts`: owner-scoped read-only listing; bounded context parser versus unchanged unrelated request limits.
- Targeted mobile semantic check: zero diagnostics in the changed files; 24 dependency diagnostics are reported separately in `gap-targeted-mobile-types.json`. This was not a repeat of the full 262-diagnostic baseline run and is not a claim that the app is type-clean.
- Backend typecheck passed (`forgemind-backend/docs/reports/gap-final-backend-types.txt`). No full regression suite, deletion test or native test was rerun.

## Database preservation

Before migration 036, `backup_acceptance_gap_1794551098368.dump` was created using local development credentials held in process environment only. Custom archive size: 413,947 bytes; archive listing checked. Hash/path: backend `docs/reports/gap-pre-migration-backup.json`. A fresh restore test of this archive was not performed. Migration evidence: `gap-migration-036.txt`.

Final read-only proof (`forgemind-backend/docs/reports/functional-acceptance-database-proof.json`):

- Eight disposable acceptance projects retained; main project has 78 task-history rows. This is not a count of active tasks.
- Twelve financial ledger versions. Ledger budget PHP 7,458.33; actual PHP 2,000; remaining PHP 5,458.33. The separate brief-budget test changed the stated budget to PHP 6,000; it did not silently replace the confirmed financial plan.
- Original projects/tasks/ledger hashes still match the baseline.
- Six scheduled Simple MAKE tasks persisted, first due December 14, last due December 18.
- One clearly named disposable inventory top was created through the UI; its final version is 4. No existing inventory item was edited.
- Catalog remains eleven DRAFT, zero approved, zero reviewers. No accounts or permissions changed.

Schedule/inventory/category proof: backend `docs/reports/gap-database-evidence.json`. Final accepted signature comparison: mobile evidence `gap-final-persistence-summary.json`.

## Files changed

Backend: `src/planning/connectedContext.ts`, `src/index.ts`, new `migrations/036_inventory_garment_categories.js`, new `tests/project-recovery-list.test.ts`.

Mobile: `src/contexts/ProjectsContext.tsx`, `src/screens/cosplayer/AllProjectsScreen.tsx`, `src/components/DynamicPlanPanel.tsx`, `src/utils/dynamicPlanning.ts`, `src/utils/componentResources.ts`, `src/utils/planningBriefs.ts`; new `src/services/ProjectRecoveryService.ts`, `src/utils/projectRecovery.ts`, `src/utils/reviewedSchedule.ts`, `scripts/test-acceptance-gaps.mjs`; browser action/helper scripts and evidence. Reports, handoff, progress and changelog updated. Earlier dirty files/branches were preserved; no commits or pushes.

## Remaining work

1. Investigate a future consented vision failure using bounded structural diagnostics when the provider is available; do not weaken validation or retry repeatedly. An upstream `json_validate_failed` response is not accepted visual output.
2. Obtain real, sourced catalog price ranges and required-tool evidence through an authorized catalog workflow. Do not fabricate verification or approve draft materials. Then verify those ranking factors in the actual browser; current unknown results are intentional.
3. Recovery cannot reconstruct server-absent media, AI provenance or exact legacy client character identities. Review those details before treating recovery as a complete device backup. Native/cross-device recovery and storage-failure rollback remain outside the verified browser scope.

No project deletion work, UI redesign, provider/model configuration change or unrelated feature rebuild was performed.
