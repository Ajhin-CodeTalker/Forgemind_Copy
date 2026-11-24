# UI-FIX-1 correction ? 16 November 2026

## slice ID and goal

REVIEWED: User clarified the navigation reference and authorized restoring ONLY its visual design, followed by the core response display corrections. Part 2 is not started. No live AI calls.

## baseline and git status

EXECUTED-VERIFIED: Previous Part 1 result: mobile 262 TypeScript diagnostics, backend 0; pure 183 pass/1 old failure; core 92 pass. Existing branches and uncommitted work retained. No commit, reset, push or branch switch.

## files changed and why

All source files are in forgemind-mobile.

- REVIEWED: src/screens/cosplayer/ProjectPlanningScreen.tsx ? restore two-column planning tiles, selected purple fill and wrapping labels. Preserve all existing tools and handlers. Project guide has its own full-width row so the six core tiles form three pairs. Bottom navigation untouched.
- REVIEWED: src/components/MaterialsPlanningPanel.tsx ? distinguish suggested tools from the user's available tools. Show saved linked AI suggestions and their existing explanations; explain missing recommendations. Quantity and Price remain Unknown with a next step.
- REVIEWED: src/components/BudgetGuidancePanel.tsx ? explain each saved allocation and spending status using existing values. Distinguish an unrecorded estimate/quote from actual zero spending. No financial calculation changes.
- REVIEWED: src/components/DynamicPlanPanel.tsx ? reuse the saved attire description for the current reference, label it as saved AI guidance, show a factual planning summary and explain missing material/tool/effort/date inputs. Move technical task IDs behind Advanced task details. Existing task IDs, dependencies and planning algorithms retained.
- REVIEWED: src/components/CharacterRecommendationsPanel.tsx ? explain missing delivered costs and invite comparison with the user's available time. Ranking unchanged.
- REVIEWED: Mobile CHANGELOG.md, workspace docs/changes/UI-FIX-1.md, this report and updated phone guide record the correction.

## DB/API changes

REVIEWED: None. No backend/AI files, environment files, migrations, schema, prices, inventory records, materials or provider configuration changed.

## behavior

REVIEWED: This is a response-display correction. It does not turn a rule summary into an AI answer. Saved AI information is displayed when it exists. Missing financial or construction evidence is not fabricated.

REVIEWED cause: the saved attire overview is a separate saved description. Its presence does not mean every confirmed piece has a linked costumeAI proposal. A piece from the extraction/manual path may have no saved material or tool advice. Budget estimates and confirmed prices are separate records. Task effort and requirements can also be missing. Some previous labels were unconditional Unknown strings; others correctly represented absent data. Tools previously displayed available project tools as if they were the piece's requirements.

REVIEWED: A useful AI description across all cores requires further functional work where saved responses do not exist. The provider/router and dynamic-planning changes were not silently added to this UI scope. No real-provider success is claimed.

## tests run (exact counts, mocked vs live)

EXECUTED-VERIFIED: npm.cmd run test:pure ? 183 pass, 1 fail. Same old assertion: ?the shipped category list has 8 entries (the prompt expected 9)?; expected 8, actual 7.

EXECUTED-VERIFIED: Existing guarded core script, with only its evidence destination redirected in memory ? 65 mobile + 27 backend stub checks = 92 pass, 0 fail. No external provider or DB traffic. Raw outputs: docs/evidence/UI-FIX-1/correction/local-tests.json.

EXECUTED-VERIFIED: Targeted Chromium fixture checks at localhost:8081, 320/360/390 widths. 45 pass, 0 fail; zero runtime errors. Exact results are in correction/screens/results.json. Includes restored wrapping navigation, saved AI material reason/tools, missing input descriptions, consent/retry, success/error, inventory and runtime checks. Synthetic browser data only; all service APIs intercepted. No live AI.

EXECUTED-VERIFIED: Mobile type check: 262 diagnostics, zero in changed source files; unchanged from baseline. Exact output: correction-types.txt. Backend type check rerun: 0 errors; output: correction/backend-types.txt.

UNVERIFIED: Expo Go versions of these checks; Android and iOS acceptance remain separate from web.

## new failures vs baseline

EXECUTED-VERIFIED: No new pure/core failures. Same category-count failure retained. Browser fixture final result recorded in evidence. Final mobile type comparison below.

## data preserved

REVIEWED: No stored data changed. Pre-correction copies exist in docs/evidence/UI-FIX-1/correction-backup/ with .before extensions. Existing Part 1 improvements to other screens retained. No worktrees removed.

## UI changes and screenshots (web and phone)

EXECUTED-VERIFIED: Web screenshots in docs/evidence/UI-FIX-1/correction/screens/, including character, attire, expanded materials, error/success, build, budget, characters and inventory at 320/360/390. Narrow viewport checks verify no document overflow. Synthetic saved tool/material proposals exercise the real rendering path.

UNVERIFIED: Original real-account saved data and full native appearance. The user's native screenshot is evidence of the desired navigation and an observed reference-image warning, not proof that this correction fixes private image recovery. No native screenshots were generated in this session.

## limits

UNVERIFIED: New real AI output, live provider reliability, original saved-image recovery and full four-core intelligence. Explicitly not claimed. Budget caps are not prices. Existing missing quantities, quotes and effort need evidence/inputs. No AI-generated quantity, price or effort was invented.

## test recommendation (TEST NOW / DEFER / RESERVE / DO NOT TEST YET)

REVIEWED: TEST NOW ? visual review on web and Expo Go using existing records; phone instructions below. RESERVE live AI for separate explicit approval. Part 2 remains gated on ?go?.

## next smallest slice

REVIEWED: Review the corrected navigation and saved-guidance displays. Continue Part 2 only after the owner's ?go? and its required plan approval. Functional AI work is not represented as complete by changing labels.

## undo steps

REVIEWED: Compare correction-backup/*.before copies with their original mobile files and reverse only this correction. Do not git reset: that would discard existing user work and Part 1 changes.

## Web and phone click steps

UNVERIFIED on phone; instructions only. Web: http://localhost:8081. Phone: same Wi-Fi, current Expo QR or exp://192.168.254.168:8081 (LAN address found earlier; may change).

1. Open an existing project and Planning on both WEB and PHONE. Expect Project guide above six core tiles in two columns. Tap each core; expect the selected tile to fill purple. Bottom navigation should remain the same.
2. Open Attire & materials and expand a piece. If it has a linked saved AI proposal, expect material reasons and Suggested tools. Available tools are labelled separately. If no proposal exists, expect a sentence explaining what is missing. Quantity/Price stay Unknown without evidence.
3. Open Budget and expand a component allocation. Expect a short explanation of its current ceiling and spending, plus clear labels for missing estimates and quotes. Do not change money for this visual check.
4. Open Build & tasks. Expect a summary of confirmed pieces/tasks/target date. If saved attire analysis matches the current reference, expect its description, labelled as saved AI guidance. Expand a piece/task to see missing requirement and effort explanations. Technical task IDs are inside Advanced task details.
5. Open Character match. Expect existing reasons/scores and an explanation when complete costs are unknown.
6. Decline any consent popup; do not send a live image or request. Record web and phone results separately, including device/OS and screenshots.
