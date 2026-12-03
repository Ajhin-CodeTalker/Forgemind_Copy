# FLOW-1 changes

2026-11-07 Asia/Manila. Branch task/flow-1; mobile base task/ui-work-2. No push.

## Navigation and saved state

Before: PlanningBriefScreen saved through PlanningBriefService into PlanningBriefRepository (account-scoped AsyncStorage), then ProjectStackNavigator called goBack. RootNavigator owns NavigationContainer; CosplayerTabNavigator labels its Projects stack Home. ProjectsScreen combines a home summary, PlanningBriefsCard and local projects; no separate saved destination or next-step list existed. ReferenceReviewScreen loads a brief and ReferenceReviewRepository by account/brief ID; confirmed is persisted, preview/model tab selection is transient. Legacy dashboard budgets refer to different project IDs, not brief IDs.

After: successful saves return the saved ID and reset the stack to ProjectsList -> MyProjects. The My Projects screen puts the saved brief first and highlights it; Home has a My Projects entry. Its primary button opens ReferenceReview for that brief. Failed saves stay in place with the existing inline reason. Focus reload fetches both saved brief and review state; stale-reference reviews do not count as confirmed. Empty/error states are explicit and use in-app text. Offline saved-state reads need no network.

What's next derives saved/confirmed status from records, never sample progress. Model-view history is not recorded, so its status is unknown. Budget planning is disabled by validated planningCapabilities config; no fake budget button or new planning/budget UI. Enabling it later requires an actual brief-linked route, onBudget handler, real saved-budget status and the capability flag; legacy dashboard budgets are not treated as brief budgets. Browser Back, hardware Back and visual layout remain UNVERIFIED.

## Display-data audit

| File(s) | What | User-visible | Existing source | Action |
| --- | --- | --- | --- | --- |
| src/components/projects/PlanningBriefsCard.tsx | No saved next step; stage placeholder copy | Yes | PlanningBriefRepository and ReferenceReviewRepository | Fixed: record-derived steps, focused saved ID, inline empty/error states |
| src/navigation/ProjectStackNavigator.tsx | Static project title lookup | Yes | ProjectsContext | Fixed: use current project records |
| src/contexts/ProjectsContext.tsx | Seeds projects/tasks/budgets on first account load; demo user fallback | Yes | Account-scoped saved state | Fixed: no first-load samples; require real user |
| src/contexts/EventsContext.tsx | First-load sample events | Yes | Locally saved user-created events | Fixed: starts empty; no invented remote API |
| src/contexts/LogisticsContext.tsx | Sample names, plate numbers and dates generated on first load/error | Yes | Saved logistics entries | Fixed: removed sample generator; empty on absent storage/error |
| src/data/index.ts | Sample project/task/budget/matching exports | Legacy consumers | ProjectsContext for actual projects | Fixed: removed four sample JSON imports, compatibility exports empty; no fake rows |
| OwnedItemDashboard.tsx, OwnedItemDetail.tsx, OwnedOutfitPanel.tsx | Null color/category fallback label | Yes | Inventory original input, exact migration title in notes | Fixed: shared null-safe display label; no fake name |
| ItemConfirmationScreen.tsx; backend inventoryService/Router/validation.ts | Photo/text could persist blank original input; whitespace category accepted | Yes | Explicit user name/category | Fixed: editable required name; validation in create/import/update, tests |
| OwnedAttireContext.tsx / InventoryService.ts | My Items rows and Free counts | Yes | /inventory plus account offline cache | Already dynamic; no seed import. Historical caches not cleared |
| MarketplaceService.ts; backend marketplace/listings.ts and router | Listing titles/prices/counts; stable shared-seed owner exclusions | Yes | Database/API | Already dynamic. Existing three-owner seed exclusion unchanged; no text-based hiding added. Six offer-linked test listings remain |
| src/data/characters.json, variants.json; legacy catalog consumers | Bundled character/variant catalog | Some legacy flows | No equivalent catalog service identified; current CharacterBrowse uses UserCharactersContext | OPEN: migrate legacy catalog consumers in a separate catalog change; do not invent an API |
| src/services/OrganizerService.ts | Staff identity synthesized from email | Staff flow | No authoritative staff lookup identified in this service | OPEN: needs real lookup; no invented user ID source |
| src/screens/dev, src/screens/testing, shared/ComponentShowcaseScreen.tsx | Developer preview names/images/fixtures | Developer routes | No production source appropriate | OPEN: isolate developer screens from production bundle in a dedicated change |
| Existing device storage seeded by older versions | Stored sample-looking events/projects/logistics | Potentially | Ambiguous persisted records may contain user edits | OPEN: cannot prove individual device rows disposable; no destructive cache reset |
| 3D manifests/contracts, asset catalogs, vocabularies, theme/config lists | Asset/config values and choices | Yes where appropriate | Intentional configuration | Excluded per task; untouched |
| Test fixtures | Legacy payload identity | Scripts/tests only | tests/fixtures/inventory-identity.cjs | Kept under tests; no src import |

Source import scan for test/fixture paths found zero imports/requires under either src tree. Text searches covered mock/sample/demo/placeholder/seed, fixed arrays/names/prices/counts, source imports, contexts/services/screens and backend scripts. This is a source audit, not a claim every app screen has been viewed.

## Database and script findings

See backend docs/TEST-DATA-CLEANUP.md for every candidate ID/date, unchanged owner counts, backup path and reference skips. Exact Varchar writer not found. Migration 028 explains null-name/color backfilled inventory. Blank-name creation bug confirmed and fixed. Eight test-account items plus eight attached histories deleted; six listings with seven offers and six linked items retained, as well as 17 ambiguous inventory rows. The feed-cleanup goal remains incomplete because deleting those offers is not supported by provenance.

Verification scripts now guard local development DB access. verify_m1_inventory and inventory helpers track IDs returned by this run and clean them in finally; new valid-name fixture payloads preserve existing assertions. Existing chat/offer/M1 smoke cleanup retained, guarded. PowerShell marketplace/shared scripts now finally-clean their existing unique-run resources; other PowerShell verifiers guarded. These service-dependent scripts were not executed; runtime behavior is UNVERIFIED. create_test_users remains an explicit guarded account-provisioning helper, not an inventory/listing generator.

## Executed verification

- Mobile baseline: 50 type errors. First after-change check: 50, identical diagnostics. Final: 50 errors, delta 0; diagnostics match baseline ignoring line movement.
- Mobile pure baseline runner: 149 pass / 1 fail. Updated runner: 183 pass / same 1 pre-existing category-count failure; 34 new assertions pass. Planning brief suite: 12/12.
- Backend typecheck: 0 errors. Offline suites: planning 50; moderation 7; moderation-data 8; rules 18; image 18; extractor 9; resolver 55; VLM 125; Gemini adapter 12; photo-route 55; photo-resolver 26; health 36; learning 18, all passed.
- New backend identity/guard suite: 21 passed. Cleanup failure/rollback scenarios: 2 passed with fake pools. Planning-ledger integration: 22 passed using temporary tables and outer ROLLBACK on guarded local DB.
- tsx initially blocked by sandbox Windows user-profile lookup (uv_os_get_passwd ENOMEM); approved outside-sandbox rerun passed all nine suites. PowerShell npm.ps1 policy required invoking npm.cmd; no policy changed.
- Guarded cleanup and final retained-row hash verification executed. Git diff --check and final commit/status checks recorded in progress.

UNVERIFIED: live app visuals/navigation, phone/web/browser Back behavior, 320px layout and service-dependent mutation-script execution. See FLOW-1-HAND-TEST.md. No push, dependency install, schema migration or budget/planning screen was added.
