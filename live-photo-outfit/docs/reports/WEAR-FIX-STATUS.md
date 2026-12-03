# WEAR-FIX-3 status — partial

- Safety commit: dfb61da. Only test_09.jpg existed in the requested fixture folder. It depicts an olive long-sleeve overshirt, white tee and beige trousers, not the described sailor outfit. test_01 through test_08 are missing.
- Step 1: PARTIAL. Edit save now awaits the update and displays errors; a fixed bottom Save/Cancel bar and photo replacement entry were added. Manual set actions display feedback and empty sets are rejected. UNVERIFIED on screen. Confirm/Change persistence, picker, rescanning, title editing and camera retake remain undone.
- Steps 2–5: NOT DONE. Photo color, actual rendering, title matching, automatic set splitting and optional model work remain.
- Tests: requested new tests and screenshots NOT DONE. Pure suite ran once: 183 passed, 1 failed (existing category count). The single requested TypeScript run encountered a JSX error introduced during this work; that syntax was subsequently corrected and a TypeScript transpile syntax check returned zero diagnostics. The final full diagnostic count is unknown.
- Next: test and finish Step 1, then perform the remaining steps and full acceptance. Do not call this complete.

- WEAR-FIX-3 continuation: cataloged all 13 originals in WEAR-FIX-3-fixtures.md. Only one wig exists; the requested two-color wigs, standalone black cargo trousers and slate-blue tee are absent. Next: trace rendering and color.

- Continuation color/render part IN PROGRESS: border-connected foreground mask and Lab clustering added; a different item's saved user selection no longer blocks sampled color. Zone colors are read, with a single-color viewer limitation message. Needs tests and visual verification.

- New focused tests: 5 passed (synthetic black/gray and two-color pixels, actual light-blue wig, named wig matching, project-look chosen template/color on both bodies). These do not verify rendered 3D pixels. Light-blue sample was #96BECE and now names Light Blue.

## WEAR-FIX-3 continuation — partial
- Fixture catalog: all 13 inspected; see WEAR-FIX-3-fixtures.md. Two-color wigs absent; only one wig fixture exists.
- Implemented border-connected approximate foreground mask, Lab clustering and positional color extraction; single-color viewer limitation is surfaced. Sample guard now permits replacing another item's user selection. The selection and sample still require live verification.
- EXECUTED-VERIFIED: focused tests 5/5 pass: synthetic black on gray, synthetic two-color image, real test_02 light-blue wig, name-based wig choice and projectLook chosen color/template on both bodies. Actual viewer pixels and real inventory records not tested. Pure suite: 185 passed, 1 existing failure (category count).
- Full TypeScript run: 299 errors versus user baseline 293; six were from the new test in tests/. It was subsequently moved into the already excluded scripts/ directory. Final count after the move was not rerun, per once-only instruction; 293 is expected but unverified.
- Headless web at 360px reached the privacy/login screen only (WEAR-FIX-3-shots/web-entry.png); no model screenshots. Exact Wig5/Trouser/Color-Extracted Top match, saved values and displayed values unknown. No real photos for requested two-color wigs or standalone black cargo/slate-blue tee. No photo-based shape classifier added.
- Next: access actual inventory in a logged-in browser; trace and capture chosen values and rendered bodies; verify photo-derived colors and wig styles; address any remaining default/white garment paths. Verify two-color handling on real wig images. Step 2 is NOT complete.

## WEAR-FIX-3 catalog and checks — partial
- Added WEAR-FIX-3-wig-templates.md: both exported hair catalogs and other wig assets; tags are name-inferred and unverified.
- EXECUTED-VERIFIED: TypeScript reported 293 errors; pure suite reported 185 passes and one failure (category count). Logs are WEAR-FIX-3-tsc-current.txt and WEAR-FIX-3-pure-current.txt.
- No new browser verification, test-profile items, image analysis, matching, or confirmation implementation was completed in this continuation. Parts A, B, and C remain unfinished; no part commits were made.

## Wig photo matching continuation — partial
- Replaced the first-hair-candidate fallback with a name-tagged photo-feature ranking. No features returns No close match; existing automatic template is not reused when ranking fails. Manual selection remains available.
- EXECUTED-VERIFIED: focused tests 4/4; test_02 cutout sampled Light Blue and ranked medium_flip_layers, medium_shaggy_layers, medium_wolf_cut. This is a logic result, not a rendered-model check. TypeScript 293 errors; pure suite 185 passed and one category-count failure.
- The simple silhouette estimates are not sufficient to reliably detect wigs, braids, one ponytail, bangs or buns. Bun detection is not implemented and bun candidates are currently excluded. Test_14/15/16 were not found; their expected matches and colors are unverified. No 360px model screenshots or test-profile items were created in this continuation. Do not call this complete.

## Wig style model continuation — partial
- Existing SegFormer and CLIP models loaded locally. EXECUTED-VERIFIED on test_02: CLIP returned medium 30.94188, pigtails 30.44305, ponytail 30.31593, low certainty; SegFormer supplied a hair zone. Connected the existing local reference service to wig template ranking for web, with the old cutout fallback if unavailable.
- Focused tests: 5 passed before the final addition of four label mappings and the Wear-button gate fix. TypeScript: 293 errors and pure tests: 185 passed, 1 failed (category count), both run before those two final edits; final tree not rechecked per once-only request.
- One isolated 360px browser attempt reached ZZ-TEST-test_02, but Wear was disabled and no screenshots were captured. The gate was subsequently changed; that fix and male/female model output remain UNVERIFIED. The test item existed only in the isolated browser profile.
- test_14, test_15 and test_16 absent from fixture folder; no comparison or collision result. Model labels are broad and cannot distinguish twin tails from twin braids reliably, high/low/side ponytails, or braid placement; bun geometry is not detected and bun templates remain excluded. No success is claimed for wig detection from photos typed as other categories.

## Wig confirmation continuation — partial
- Backend GET /inventory returned 401 without a session; no real inventory or photos were changed. test_14/15/16 were unavailable. Browser test used a fresh isolated profile, fixture user and ZZ-TEST-test_02, blocked real backend traffic, and destroyed the profile afterward.
- EXECUTED-VERIFIED: 360px screenshots show test_02 with user-selected medium_flip_layers and light-blue color on female and male models. The picker screenshot shows Not sure, please check and template buttons. Its text says No 3D shape yet; wording was changed to No close match after the screenshot and is not screen-verified. Photo-match backend ordering was not established from this screen.
- Focused test: 6 passed including the rescan preservation guard. TypeScript: 293 errors. Pure tests: 185 passed, 1 failed (category count). Models on missing photos and a full browser rescan/persistence roundtrip remain unverified.
# Upload-time wig analysis: partial work, 2026-11-21

The wig ranking no longer invents score differences between templates mapped from the same AI style label. Confidence now compares the ranked templates, and the existing outfit panel can show the matching method. Upload-time analysis, item-level persistence and rescan are not implemented or browser verified. The requested screenshots and round trip were not run.

The pure test command was run before the final ranking adjustment: 185 passed and one existing category-count assertion failed. This result does not verify the final adjustment.

# Item photo analysis update, 2026-11-21

Web item creation, photo updates, and the item Rescan action now attempt analysis. Results and confirmed hair choices are stored in account-keyed device-local metadata, alongside the existing local set metadata; they are not synced to the inventory server or other devices. Type classification uses the existing categorization service only when photo-scan consent is allowed. If it is unavailable or consent is declined, type is unknown and no wig template is chosen. The local style service and outline ranking provide style candidates where a wig has been identified.

The item screen presents the stored result and picker. Project rendering reads the stored hair choice. No browser test was run, so these flows are not marked EXECUTED-VERIFIED. The pure suite reported 188 passes and one existing category-count failure, including three passing analysis-helper checks. One TypeScript run reported 294 errors; afterward the new nullable-selection error in OwnedOutfitPanel was corrected. The resulting count was not rerun.

# Worn wig visibility update, 2026-11-21

Worn wigs without saved analysis trigger one automatic rescan per panel session. The project preview uses a saved choice, otherwise the top ranked template even when uncertain, otherwise the body-specific cap. The cap is tinted with sampled or item color when available and marked for review. The hair chip opens the picker and item choices are saved in device-local metadata.

The pure suite reported 193 passes and one existing category-count failure. Checks covered both body-specific cap decisions, choice preservation, an uncertain top guess, and rejection of Bun_top without a bun. The TypeScript run reported 293 errors. Cap positioning was subsequently adjusted for the floor-origin bodies; that final placement change was not browser tested or rechecked by TypeScript. Neither body was visually checked, and no screenshot was taken.

# Worn wig regression, 2026-11-21

Code commit `c0ddd56` changes color priority, retries empty analysis once, prefers usable ranked shapes and adjusts cap geometry. Pure checks: 200 pass, one existing failure; one TypeScript run: 293 errors before a final retry-guard edit. No browser or visual verification. See `WEAR-FIX-3-wig-regression-changes.md` for the trace and limits.

