# WORK-2 changes

Baseline: task/ui-work-1 at 59405d9. Only the two authorized WORK-1 leftover files were untracked; committed unchanged as 51c3577. Historical WORK-1 notes are retained as written, not treated as verified evidence.

STEP 0: project tsc reports 50 errors, zero in WORK-1 changed source files. Pure tests: 71 pass, one existing failure: `the shipped category list has 8 entries (the prompt expected 9)`, expected 8, actual 7. Planning brief tests: 9 pass. No baseline checkout, stash or worktree used.

## Change 00

Committed docs/WORK-1-changes.md and src/utils/__tests__/colorNames.test.mjs unchanged. Repeated tests: 71 pass / same one failure; planning briefs 9 pass. No runtime change. Web and phone: no interaction change to test.

## Change 0

Removed only the duplicate daysBetween assertion from src/utils/__tests__/run-pure-logic-tests.mjs. Original assertion remains. All other WORK-1 runner edits load modules or add new tests. Verified pure count: 70 pass / same existing one failure. Project tsc: 50 errors, zero touched-file errors. Web and phone: no runtime change; rerun pure tests. Not run on device.

## Change 1

Display names now use nearest hex in Lab via existing CIE76 deltaE, regardless of palette_id. A separate label list leaves the AI contract palette unchanged. One swatch per display name; higher known share wins, otherwise first. Shares are matched by hex so edited/reordered colors do not inherit another color's share.

The 43 labels are DRAFT for user review: White, Off-white, Cream, Beige, Light Gray, Silver, Gray, Dark Gray, Charcoal, Black, Red, Dark Red, Maroon, Burgundy, Orange, Peach, Yellow, Gold, Mustard, Light Green, Green, Dark Green, Olive, Mint, Teal, Cyan, Sky Blue, Blue, Navy, Dark Blue, Blue-gray, Lavender, Light Purple, Purple, Dark Purple, Violet, Pink, Light Pink, Hot Pink, Magenta, Brown, Light Brown, Tan.

Expected mappings: #6E5B90 and #6C5D87 -> Purple; #C0B8CF -> Lavender; #1E1E21 and #09080A -> Black. Tests cover each label mapping to itself, palette-ID override, deduplication, share preference and empty colors. Empty card retains "No target colors".

Web hand test: open a reference containing the sample purples and two black shoe colors; confirm "about Purple", "about Lavender", and one black swatch. Edit a color and verify the label follows the hex. Clear colors and confirm "No target colors".
Phone hand test: repeat on phone; check swatch visibility and wrapping. Not run on device. No browser hand test run.

Change 1 verification: pure 121 passed / same baseline failure; project tsc 50 errors (delta 0), zero touched-file errors. git diff --check passed.

## Change 2

warningMessages normalizes trim/case/whitespace then matches includes against nine ordered key phrases. Missing/small mask is checked before no mask. Unknown text is preserved exactly; deduplication happens after mapping, including two style warnings mapping to one message. Both review cards and OwnedOutfitPanel collect result and component warnings through this mapper.

Both views share confidence words: Not sure, please check / Probably right / Looks right. Empty glove reference row says "Gloves: not detected". Unsupported reference items now appear once near unsupported owned items; all "other" entries are counted in one summary, while named items remain visible. This avoids listing the same reference accessories through both review and extracted-outfit paths.

Tests: nine tolerant phrase cases, exact AI glove string, three equivalent warnings deduplicated, unknown passthrough, confidence words, counted other items and empty list.

Web hand test: load a reference with the exact AI glove warning, repeated style warnings and three other accessories; check each mapped warning once in cards and preview, plain confidence words, one Other items count (3), and an empty glove row reading "Gloves: not detected". Confirm named accessories still appear. Phone: repeat and check wrapping and scrolling. Not run on device; browser hand test not run.

Change 2 verification: pure 136 passed / same baseline failure; project tsc 50 errors (delta 0), zero touched-file errors.

## Change 3

PlanningBriefRepository.delete(accountId, briefId) shares the save queue, removes the selected index record and its separately stored reference image, and treats missing IDs as a no-op. It removes only the exact account/brief review key and exact brief-scoped outfit entry (including saved looks/history). Existing data is snapshotted and restored if cleanup or index writing fails; storage must support removeItem. Storage-wide failure during restoration can still require recovery; no multi-key transaction exists in AsyncStorage.

Search findings: planningBriefs.ts stores an account index plus reference_key images. referenceReviews.ts:65 stores `@forgemind:reference:v1:<encoded account>:<encoded briefId>`. outfitStore.ts:60 stores `@forgemind:outfit:v3:<encoded account>:project:<briefId>` when the review preview passes briefId as projectId (ReferenceReviewScreen.tsx). savedLooks.ts has no separate storage; looks live inside that outfit record. These exact entries are deleted. Actual project outfits, wardrobe, inventory, other briefs and accounts are retained.

Open item: ProjectsContext permits separate projects to link through reference_brief_id. Those projects, links, and their outfits are not owned solely by the brief and are retained. Their deleted reference is unavailable after reload; select another reference. Existing open views may retain loaded review data until reloaded; no cross-screen cache invalidation added. Framework learning data is separately consented server data; it is not a local per-brief entry and is not deleted.

PlanningBriefsCard has a sibling Delete button (not nested in the row's edit touch target), then "Delete this brief? This cannot be undone.", "Yes, delete", and "Cancel". Writes disable controls, failures show "Could not delete. Try again.", and success removes the row, refreshes and shows "Brief deleted.". Messages are account-scoped.

Tests: index/image/review/looks deletion, preservation of every unrelated entry and account, missing/repeated delete, list after delete, concurrent save/delete, last brief removal, failure restoration and retry.

Web hand test: save two briefs; open each; tap Delete on one, Cancel and check both remain. Delete again, confirm Yes, delete; check success text and one row remains. Open and edit the remaining brief, then reload and verify it still opens. Verify deleted brief's review/looks are gone and actual project/wardrobe looks remain. Simulate storage failure and check failure text/retry. Phone: repeat these steps, including cancel and reopen after app restart. Not run on device; browser hand test not run.

Change 3 verification: planning briefs 12 passed / 0 failed; pure 136 passed / same baseline failure; project tsc 50 errors (delta 0), zero errors in all WORK-1/WORK-2 touched source files.

## Final source locations

These are final file line numbers, not historical WORK-1 note estimates.

| File | Line | Purpose |
| --- | ---: | --- |
| src/data/colorLabels.json | 1 | 43 draft display labels |
| src/utils/colorNames.ts | 5 | Hex-only nearest Lab name |
| src/utils/colorNames.ts | 21 | Deduplicate display swatches |
| src/screens/cosplayer/ReferenceReviewScreen.tsx | 99 | Combined, deduplicated warnings |
| src/screens/cosplayer/ReferenceReviewScreen.tsx | 108 | Swatch rendering with matched shares |
| src/screens/cosplayer/ReferenceReviewScreen.tsx | 114 | Empty-color text |
| src/screens/cosplayer/ReferenceReviewScreen.tsx | 116 | Shared confidence words |
| src/utils/warningMessages.ts | 3 | Nine phrase mapping table |
| src/utils/warningMessages.ts | 21 | Normalize then includes matching |
| src/utils/warningMessages.ts | 26 | Deduplicate mapped warnings |
| src/utils/warningMessages.ts | 31 | Shared confidence words |
| src/utils/warningMessages.ts | 36 | Count other items |
| src/components/OwnedOutfitPanel.tsx | 136 | Plain low confidence text |
| src/components/OwnedOutfitPanel.tsx | 138 | Combined mapped preview warnings |
| src/components/OwnedOutfitPanel.tsx | 215 | Glove reference row and confidence words |
| src/components/OwnedOutfitPanel.tsx | 231 | One unsupported-item list |
| src/utils/planningBriefs.ts | 101 | Serialized delete and scoped cleanup |
| src/components/projects/PlanningBriefsCard.tsx | 24 | Delete action and result messages |
| src/components/projects/PlanningBriefsCard.tsx | 80 | Two-step confirmation |
| src/utils/__tests__/run-pure-logic-tests.mjs | 305 | Color regression tests |
| src/utils/__tests__/run-pure-logic-tests.mjs | 354 | Warning/band/count regression tests |
| src/utils/__tests__/tsconfig.pure.json | 1 | Compile labels into pure-test build |
| scripts/test-planning-briefs.mjs | 21 | Deletion/preservation tests |
| scripts/test-planning-briefs.mjs | 62 | Delete failure and retry tests |
| docs/WORK-1-changes.md | 1 | Authorized leftover committed unchanged |
| src/utils/__tests__/colorNames.test.mjs | 1 | Authorized leftover committed unchanged; exported historical test helper, not the active pure runner |

## Completion and limits

Change 00 FINISHED: leftovers committed and tests repeated.
Change 0 FINISHED: duplicate assertion removed, tested, documented.
Changes 1, 2, 3 FINISHED for requested implementation, passing new regression tests and written web/phone hand-test steps. The full repository suite is NOT green: the unchanged baseline category assertion still fails. Full project tsc is NOT clean: 50 baseline errors remain, unchanged from STEP 0. No new touched-file type errors.

Not tested: browser rendering or interactive confirmation flow, device rendering/touch, Expo/Metro bundle and runtime, real AsyncStorage failure handling. Not run on device. No push. No Alert.alert, theme, AI code, costumePieces.json or outfitPalette.json edits. Project reference links and loaded review cache behavior remain the open item described above.
