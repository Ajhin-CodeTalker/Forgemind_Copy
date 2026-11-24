# Four-core completion audit and repairs — 12 November 2026, 13:28 Asia/Manila

The current request authorizes implementation across the four cores. Older report-only instructions and approval questions in historical documents describe earlier sessions; they are not this request. Existing uncommitted work was preserved. No branch switches, commits, pushes, migrations, or dataset/image uploads were performed.

## Current verdict

EXECUTED-AND-VERIFIED: 132 backend tests, 79 mobile logic/service tests and 47 isolated browser checks pass. Backend TypeScript passes. The app-source TypeScript check still reports the same 13 existing diagnostics, with none in the changed core files. This is a repaired local implementation, not full device, production or cross-device acceptance.

EXECUTED-AND-VERIFIED: A real Groq text request through `proposeBuild` returned `available`, one attempt and three validated tasks for a synthetic BUY component. No user reference, inventory or project was sent. The on-disk configuration originally selected Gemini; its live checks returned timeout and provider_unavailable. The local .env now selects Groq and enables Groq/planning; credentials were preserved and not printed. A running service may still hold earlier environment values.

## Remaining-task ledger

| Core | State found | Work completed this session | What remains |
| --- | --- | --- | --- |
| 1. Budget guidance and replanning | Calculations, ledger, three actionable overspend decisions; cheaper option was informational only. Provider readiness also depended on Gemini settings. | Added reviewable alternative quote workflow and authenticated, versioned ledger operation. Alternative must reduce confirmed total, preserve sunk spending and concern an unpurchased component. Source description is recorded in ledger history. Groq budget explanations no longer require a Gemini key. | Reviewed price observations are still needed for automatic catalog-priced alternatives. Quote acceptance is user-supplied evidence, not an automatic market-price claim. New quote UI and persistence need authenticated real-server acceptance after restart. |
| 2. Character suggestion and customization | Inventory/skill/deadline rule ranking existed. Create Character had no image workflow and used browser-incompatible alerts. | Added optional illustration selection, per-send provider-aware consent, existing validated vision service, explicit colors/tags proposal review and durable reference image in the saved character. Removed alerts from this form. Trade-reserved inventory is excluded from ranking. Missing target pieces use existing translucent viewer support. | Budget-aware ranking with sourced candidate costs is still incomplete: the existing catalog estimates are unverified, so ranking correctly reports unknown cost instead of using them as facts. Actual image selection/analysis/save and both native devices need acceptance. No live image inference was performed. |
| 3. Attire and materials | Existing local/hosted review, materials catalog and resource evidence were implemented. Hosted costume adapter still checked Gemini readiness even for Groq. | Provider-specific readiness now checks the selected provider's credentials and enable policy. Existing consent, independent response validation, provenance and human review remain. Regression checks passed. | Real-image quality, crafter approval of material suggestions, unsupported 3D pieces and measured accuracy remain unverified. Changes to materials/quantities correctly invalidate old price assumptions; no invented replacement prices are inserted. |
| 4. Build approach and task planning | Hosted generation could fail; circular import; OWN/ALTER/COMMISSION local fallback often produced no task; history screen depended on a separately written cache. | Removed circular import by extracting the revision contract. Completed local coverage of five approaches. Added OWN to client response type. History screen uses the decision record saved atomically with tasks. Increased build deadline to 55s/server and 60s/client. GPT-OSS requests use low reasoning effort and omit reasoning output. Invalid/truncated/timeout output has useful messages; response must cover every selected component. Local fallback dates are labeled typical offsets. | Reload current backend source; then verify the user's exact project generation, review, acceptance and reload. Complex plans can still hit provider limits. Costs require independently confirmed quotes; tasks never silently rewrite actual expenses. |

## Not started / not completed beyond these repairs

- REVIEWED: Cross-device synchronization of locally persisted project briefs, reviews, tasks and custom characters remains incomplete. Current `src/index.ts` mounts the planning ledger, not a complete project-sync API. Migration 031 is still a candidate file. No schema changes were applied.
- REVIEWED: Budget-sensitive ranking using verified prices for each candidate is not complete. There is no reviewed price basis to safely populate those costs. Character ranking is explicitly rules, not an LLM or trained recommendation model.
- UNVERIFIED: Android and iPhone acceptance, real image analysis for the new character form, material usefulness, 3D rendering/fit for unsupported garments and production deployment.
- REVIEWED: Existing mobile type errors remain in unrelated chat, listing, owned-item, share-card and import configuration paths. Historical backup/Jest files also prevent the broad repository typecheck from passing; the app-source check separately reports 13 diagnostics.

## Changed implementation

Backend: `src/ai/applicationProvider.ts`, `planningReasoning.ts`, `costumeAnalysis.ts`, `providerFactory.ts`, `providers/groqProvider.ts`; `src/planning/cheaperQuote.ts`, `router.ts`, `buildAdvice.ts`; new provider/quote regression tests. Local `.env` provider flags changed only; file remains ignored.

Mobile: `CharacterImageDraft.tsx`, `CreateCharacterScreen.tsx`, `BudgetGuidancePanel.tsx`, `DynamicPlanPanel.tsx`, `ProposalHistoryPanel.tsx`, `OwnedOutfitPanel.tsx`, `BudgetGuidanceService.ts`, project task types, character ranking, component planning, shared revision module and proposal utilities. Existing test harnesses updated for browser storage, response events, explicit provider health fixture and new local task behavior. Browser screenshots/results and task fixture evidence were regenerated.

The viewer footwear regression test caught an incorrect mapping introduced during this session; it was reverted. The final mapping is the existing `shoes` viewer slot. The actual viewer change is translucent missing targets, not a new footwear mapping.

## Reproducible checks

From forgemind-backend:

```powershell
node --import tsx --test tests/cheaper-quote.test.ts tests/four-core-provider-regression.test.ts tests/task06-build-provider.test.ts tests/task06-core1.test.ts tests/task07-costume.test.ts tests/task08b-providers.test.ts tests/task-g1-groq-vision.test.ts tests/planning-engine.test.ts
node node_modules/typescript/bin/tsc --noEmit --pretty false -p tsconfig.json
```

EXECUTED-AND-VERIFIED: 132 passed; backend typecheck passed.

From forgemind-mobile:

```powershell
node --test scripts/test-saved-looks.mjs scripts/test-four-core-planning.mjs scripts/test-component-planning.mjs scripts/test-budget-guidance.mjs scripts/test-costume-analysis.mjs scripts/test-proposal-history.mjs scripts/test-planning-popup.cjs scripts/test-reference-reviews.mjs scripts/test-task06-feasibility.mjs
node scripts/core-ui-typecheck.cjs
node scripts/core-ui-browser.cjs
```

EXECUTED-AND-VERIFIED: 79 passed; app-source typecheck 13 diagnostics, zero in changed core files; browser 47 passed, zero runtime errors. Browser checks use disposable storage and intercepted responses; they are not real authentication/database/provider acceptance. Evidence: `forgemind-mobile/docs/evidence/core-ui/browser-results.json` and `source-types.json`.

The initial history tests failed because the Node harness lacked browser storage. Fixed the harness. The initial browser run correctly blocked consent because its health fixture supplied no provider; updated the fixture to identify Groq. The existing feasibility test required response event stubs after cancellation support was added; fixed its response double. Final commands above pass except the documented mobile typecheck baseline.

## Runtime activation block

Automatic approval review rejected stopping/restarting the Node backend listening on port 3000, returning “blocked by policy.” The restart command did not execute. No subsequent attempt bypassed that rejection. Saved code/configuration is ready, but current backend activation is UNVERIFIED. A normal local backend restart from current source, without automatically running migrations, is required before checking the new quote endpoint and provider settings in the actual app.

## Next acceptance steps

1. Restart the local backend from current source without migrations, then reload the app and use the existing account.
2. Generate the user's actual project plan, accept/reject a proposal, reload and check history; compare one real alternative quote. Test character illustration pick/consent/review/save on Android and iPhone.
3. Supply reviewed candidate price data and finish budget-sensitive ranking; complete project-sync implementation separately with dev database checks and migration review. Do not claim all four cores are fully accepted until these remaining items are closed.
