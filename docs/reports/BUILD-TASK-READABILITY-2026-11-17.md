# Build and task readability ? 2026-11-17

Scope: Planning > Build only. Source paths below are relative to forgemind-mobile. This report is saved in the workspace docs/reports and copied into the mobile repo docs/reports.

## Find: before-edit locations (REVIEWED)

These line numbers refer to the preserved before files in docs/reports/build-readability-backup.

| UI | File and line |
|---|---|
| Decision History card | src/components/ProposalHistoryPanel.tsx:84; entry header:89; duplicate decision:95 |
| Piece cards | src/components/DynamicPlanPanel.tsx:75; approach buttons:78 |
| Task workspace list | src/components/DynamicPlanPanel.tsx:94 |
| Task card | src/components/DynamicPlanPanel.tsx:97; text:98?100 |
| Advanced task details and ID input | src/components/DynamicPlanPanel.tsx:101?105 |

Every potentially disabled Build button was found in DynamicPlanPanel.tsx:

| Before line | Button | Explanation added when off |
|---|---|---|
| 78 | Five approach choices | Saving; wait for this change to finish |
| 82 | Generate recommendations | Wait for planning, or confirm a piece |
| 85 | Review dated schedule | Add weekly hours, task hours and a target date |
| 87 | Review initial plan | Wait for planning |
| 88 | Prepare local proposal | Wait for planning, or confirm pieces |
| 92 | Review proposed changes | Wait for planning |
| 96 | Add manual task | Enter a task name |
| 107 | Delete task | Unlock it first |
| 109 | Move earlier | It is already first; move another task |
| 111 | Complete task | It is done; reopen it to work again |

## Files changed and before/after

- src/utils/buildLabels.ts: ONE display helper. Status, phase, priority and approach codes become words. Unknown values use safe fallback text. Missing piece names never fall back to IDs. Storage values remain unchanged.
- src/components/DynamicPlanPanel.tsx: title before status badge; friendly task text; dependency titles; labeled advanced boxes; tick list of other active tasks, with IDs retained underneath; existing save/delete behavior retained. Five tasks initially, then Show more (remaining count). All / To do / In progress / Done in a fixed 52 px outer View with overflow hidden and a horizontal row ScrollView. Piece names appear only when matched to a saved piece. Each disabled action keeps its button and gets a reason plus a next step.
- src/components/ProposalHistoryPanel.tsx: resolve piece IDs against the current saved pieces, count repeated names, use Plan for N pieces: Rejected/Accepted once, Manila date such as Nov 17, 10:20 AM, and a short note: Schedule unknown. Costs unknown until priced. Budget not changed. Three newest entries and See all (N). Unavailable names use Unnamed piece rather than an ID.
- src/components/reference/Collapsible.tsx: optional status badge, used by Build task rows. Other callers keep their existing appearance.
- scripts/test-build-labels.mjs: three helper tests covering stored values, choices and safe fallbacks.
- scripts/build-readability-browser.cjs: isolated localhost:8081 saved-project fixture, blocked backend/AI requests, viewport checks, dependency ticks, delete confirmation cancellation, filters, more/fewer controls and reopening checks.
- docs/reports/build-readability-* and readability-*.txt: evidence, screenshots, source search, TypeScript comparison and exact before-file copies for undo. This report is also added.

Examples: sourcing ? Find and buy; pending ? Not started; in_progress ? In progress; normal ? Normal priority; wig ? BUY ? Wig: Buy; BUY choice ? I will buy it. Raw dependency ID box ? tick list of task titles. Empty hours ? Time needed: not set yet. No dependencies ? Can start any time.

## Verification

| Check | Web / local result | Phone result |
|---|---|---|
| Existing non-AI planning/history tests | RAN: 19 passed, 0 failed in baseline; 19 passed, 0 failed after | phone: NOT RUN |
| Helper tests | RAN: 3 passed, 0 failed; combined after total 22/22 | phone: NOT RUN |
| npx tsc --noEmit | RAN: exit 1 before and after; 262 existing diagnostics in each, identical output; zero diagnostics in changed source files | phone: NOT RUN; static check only |
| Browser at 320 / 360 / 390 px | RAN: all 3 viewport runs passed; 6 requested sections each, 18 captures; zero page errors and no document overflow | phone: NOT RUN |
| Interactive browser checks | RAN at each width: four filters, show more/fewer, history see all/fewer, five approach labels, dependency ticks, delete ConfirmationModal then Cancel | phone: NOT RUN |
| Older saved data shape | RAN: version-1 fixture opens and reopens with seven tasks; serialized project/tasks data unchanged after UI actions and reload | phone: NOT RUN |
| Actual personal saved projects | NOT RUN; personal storage and real backend were not accessed | phone: NOT RUN |

Commands: node --test scripts/test-proposal-history.mjs scripts/test-four-core-planning.mjs (baseline); same command plus scripts/test-build-labels.mjs (after); node scripts/build-readability-browser.cjs; npx tsc --noEmit.

The selected existing tests load unchanged planning/history logic and use fixtures, without live AI. The baseline command was started before edits. Tests are a focused set, not the entire repository suite. No dependency save or actual deletion was performed in browser acceptance: ticks stayed in local UI state and deletion was cancelled.

REVIEWED: source boundaries and screenshots at 320, 360 and 390 px, including task wrapping, advanced details, history, filter bar, disabled-button text and piece cards. Not every busy/disabled combination was exercised; the other conditions were reviewed in source.

Evidence in forgemind-mobile/docs/reports: readability-tests-before.txt, readability-tests-after.txt, readability-tsc-before.txt, readability-tsc-final.txt, build-readability-typescript.json, build-readability-browser.json, build-readability-code-search.txt, and build-readability-{320,360,390}-{history,task,advanced,filters,grey,piece}.png.

## Code search (RAN)

rg -n "[A-Za-z]+-[0-9]+-[A-Za-z0-9]+|sourcing|in_progress|pending" src/screens/cosplayer/ProjectPlanningScreen.tsx src/components/DynamicPlanPanel.tsx src/components/ProposalHistoryPanel.tsx

Result: no matching literal IDs; two source matches remain at DynamicPlanPanel.tsx:106 and :136. These are internal filter state values and the existing reopen action saving pending. They are required stored codes, not displayed labels. Full output is in build-readability-code-search.txt. Browser-visible text at every width passed a separate search for the ID pattern, piece-ui, sourcing, in_progress, pending and duplicate Decision: Rejected.

## Phone acceptance steps ? NOT RUN

No Expo Go device was operated. Browser width checks do not prove Android or iPhone acceptance.

1. Use your normal ForgeMind launcher, then open the project in Expo Go on the same network. Keep your existing server configuration. Repeat on Android and iPhone separately when available.
2. Open an existing project, then Planning > Build. Do not generate an AI plan.
3. Check Decision History: names, repeated-name count, one decision label, Manila date, short note, three newest and See all.
4. Open a task: title then badge, Find and buy, Normal priority, empty hours/due/materials/tools wording, dependency titles or Can start any time.
5. Open Advanced task details: visible labels above boxes, hours help, and other task titles with ticks. Toggle a tick without saving. Open Delete this task and press Cancel.
6. Swipe the fixed-height chip bar through All / To do / In progress / Done. Check five initial tasks and Show more. Check disabled button explanations and piece choices.
7. Leave and reopen the old project. Check that its original tasks, pieces and budget remain. Record Android and iPhone results separately. Avoid saving or deleting during this display check.

## Undo and unchanged scope

Git status was attempted first at the workspace root (not a repo), then run inside forgemind-mobile before editing. Existing user changes were retained. Do not use git reset or git checkout to undo this slice: those would also remove prior work.

To undo only the production UI changes, copy docs/reports/build-readability-backup/DynamicPlanPanel.tsx.before to src/components/DynamicPlanPanel.tsx, ProposalHistoryPanel.tsx.before to src/components/ProposalHistoryPanel.tsx, and Collapsible.tsx.before to src/components/reference/Collapsible.tsx. These are exact pre-slice copies, including your earlier edits. The new unused helper and two new test scripts can then be removed if desired. Keep the evidence/report as needed.

No changes to saved user data, IDs, schemas, database, API, AI prompts, providers, budget math, 3D, marketplace or events. No live AI calls or API-key output. No new hooks inside map/render helpers, Alert.alert, or conditional x && Text rendering. No commit, publish, or other slice started.
