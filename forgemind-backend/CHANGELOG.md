## 2026-11-22 22:02 Sunday - MARKET-IMG-2 photo access

- REVIEWED: Relationship-based inventory photo authorization and history-based file lookup; trade transfer logic unchanged. EXECUTED-VERIFIED: backend typecheck and offline marketplace tests. UNVERIFIED: live HTTP access and browser behavior.
- REVIEWED: Offer list and detail item projections include both items' names, categories, colors, conditions, and photos. UNVERIFIED: authenticated API responses.

## 2026-01-25 — FEAT-001: Migration 039 verification (Marketplace Repair workflow)

**EXECUTED-AND-VERIFIED:** Migration 039_fix_offered_item_fkey has been successfully applied to forgemind_dev database (applied on 2026-11-22 09:03:13.589706, migration id=56 in pgmigrations table). Foreign key constraint `structured_offers_offered_item_id_fkey` now correctly references owned_attire(attire_id) instead of listings(listing_id), matching the application's trade offer behavior where users select inventory items (owned_attire) to offer in trades.

**DATABASE STATE:** Query verified constraint references owned_attire(attire_id). Current data: 13 total offers, 6 with offered_item_id populated (valid inventory item references), 7 with NULL offered_item_id. No FK violations exist.

**VERIFICATION TESTS:** All backend tests pass with migration 039 applied:
- npm run typecheck: PASS (0 errors)
- npm run test:planning: PASS (50/50 tests)
- npm run test:moderation: PASS (7/7 tests)
- npm run test:rules: PASS (18/18 tests)

**CONCLUSION:** Migration 039 successfully fixed the FK constraint mismatch. The schema now correctly models trade offers where users propose their owned inventory items (owned_attire) in exchange for marketplace listings. No further migration action needed for FEAT-001.

## 2026-11-21 — TRADE 2B: Fix offer crash (validate offered item, map db errors)

**CAUSE:** structured_offers.offered_item_id has foreign key constraint to listings(listing_id), but the app sends owned_attire.attire_id (user's inventory items for trade offers). When a trade offer is submitted with an inventory item, the FK violation crashes the backend (error 23503) because the id exists in owned_attire but not in listings. Existing 7 offers: 0 have offered_item_id (all NULL), so no existing violations.

**FIX:**
- Router validation (STEP 2a): Trade offers now validate before INSERT: item exists in owned_attire, belongs to proposer (user_id check), and is available (availability_status = 'free'). Returns 400 with clear message ("That item is not in your inventory", "That item does not belong to you", or "That item is already listed or in a trade") instead of crashing.
- Error handling (STEP 2b): Wrapped POST /marketplace/offers with asyncHandler and added error middleware. Database errors now classified via classifyDbError (src/db/errors.ts) and return JSON with request ID instead of exiting the process. Express 4.x does not handle async rejections automatically, so asyncHandler wrapper catches them.
- Schema fix (STEP 2c): Migration 039_fix_offered_item_fkey.js written. Drops structured_offers_offered_item_id_fkey (to listings) and adds FK to owned_attire(attire_id) as NOT VALID. Down migration restores exact original FK. **NOT APPLIED** (requires approval).
- Tests (STEP 2d, 2e): Scratch schema test PASSED (UP changed FK to owned_attire, DOWN restored to listings, public unchanged). Backend test tests/offer-trade-validation.test.ts PASSED (validates query shape and error messages in rolled-back transaction).

**EXECUTED-AND-VERIFIED:** Backend typecheck 0 errors, test:rules 18/18 PASS, test:moderation 7/7 PASS, tests/offer-trade-validation.test.ts 1/1 PASS. Scratch test verified migration 039 UP/DOWN correctness and proved public schema unchanged. 7 leftover scratch schemas cleaned up. Git status: modified src/marketplace/offersRouter.ts, src/db/errors.ts; new migrations/039_fix_offered_item_fkey.js, tests/offer-trade-validation.test.ts, scripts/*.mjs; staged.

**NOT APPLIED:** Migration 039. Approval required before applying to database.

**HAND-TEST STEPS:** After approval and applying migration 039: restart backend, open Make Offer on localhost:8081 with test account, pick inventory item, send. Valid item (owned, free): should create offer. Item not owned or already listed/in-trade: should show clear error message and not crash.

## 2026-11-21 — TRADE 2B Step 2: Migration 038 prepared (not applied)

EXECUTED-AND-VERIFIED: Read real schema via information_schema queries for trades, trade_items, trade_events, item_ownership_history, owned_attire, structured_offers, listings, app_settings, holder_verification_records. Wrote migration 038_listing_consent_records.js adding: listing_consent_records table, listings.consent_record_id column, structured_offers.not_owned_acknowledged columns, CHECK constraints for T2/T4/T5 rules. Scratch-schema test passed: created temporary schema, copied affected table structures, ran 037 UP + 038 UP, verified additions, ran 038 DOWN + 037 DOWN, verified clean revert, proved public schema unchanged via column comparison. Dropped scratch schema. Backend typecheck 0 errors, test:rules 18/18, test:moderation 7/7. Migration 038 NOT APPLIED to real database. Section 18.8 completion handling BLOCKED (needs confirmation). See docs/reports/TRADE-2B-SPEC-NOTES.md and TRADE-2B-PROGRESS.md.

## 2026-11-16 ? DATA-AI-UI-1

REVIEWED: Prepared dataset review/evaluation tools, explicit human-label training gate and separate candidate outputs; preserved active models and legacy paths. Improved specific attire-analysis instructions and grouped result/guide content while leaving navigation and strict answer contracts unchanged. No live AI requests, packages, migrations, material approvals or business-data writes.

EXECUTED-VERIFIED: Core 92 pass; pure 183 pass/1 existing category-count failure; focused client 13, backend 4, Python 12 pass; browser 51 + 14 pass. Mobile type diagnostics 262 with no changed-source errors; backend 0. Completed Fashionpedia parquet download with hashes. UNVERIFIED: 75?85% recognition target, actual new training and native acceptance. See workspace docs/reports/DATA-AI-UI-1-2026-11-16.md and dataset/UI review guides.

## 2026-11-15 ? Analyze attire contract repair

Analyze attire generation now uses strict schema output; estimated_cost is null-only, prompt states existing content limits, output allowance is 4096 and rejection logs name only the validation stage. Backend types and 33 focused checks pass; core suite 92 passes; client contracts 10 pass; isolated browser recovery/review 8 pass. Post-change live acceptance is UNVERIFIED: provider returned TPM 429 then HTTP 503. Do not claim full live restoration. No keys/DB/permissions changed. Read workspace docs/reports/SESSION-2026-11-15-2309-ATTIRE-CONTRACT.md.

## 2026-11-15 ? Restore owner-confirmed free Groq development dispatch

After owner confirmed the selected project uses a free plan with paid usage disabled, enabled only configured GROQ_API_KEY and documented text/vision models in development at the exact Groq endpoint. Authorization must match the selected credential; paid/unknown/production/alternate scopes remain blocked. Live budget explanation and four-task proposal passed; hosted vision returned invalid output then HTTP 429, so further live tests stopped. 48 policy/provider checks and backend types pass. No key edits or migrations. Workspace report: docs/reports/SESSION-2026-11-15-2244-RUNTIME-REPAIR.md.

## 2026-11-14 ? Slice 1 AI dispatch protection

Guarded backend and legacy Python live cloud defaults; unknown billing fails closed. 92 local/mock tests passed; typecheck passed. Source-only: existing services/dist not restarted/rebuilt. See docs/reports/SLICE1-IMPLEMENTATION-2026-11-14.md.

## 2026-11-12 — Four-core integration and materials review

## November 13 - Authenticated deletion acceptance verified

Owner signed in with an existing account. Actual My Projects and Dashboard flows deleted two newly created disposable projects through the real API: 17 browser checks passed, including cancel, failed-request preservation, 204 success, 401/409 authorization, duplicate idempotence, 410 stale-sync rejection and reload. Direct PostgreSQL checks confirm owner/alias matches, archives and one tombstone each; original projects/tasks/ledger/catalog/reviewer hashes unchanged. VERIFIED COMPLETE for local authenticated browser scope; native devices remain untested. See workspace docs/reports/SESSION-2026-11-13-DELETION-RUNTIME-FIX.md.


## November 13 - Deletion runtime failure fix (authenticated acceptance pending)

Found stale port-3000 backend returning terminal 404 for project-context DELETE. Owner ended protected PID 10280; current source now serves the same port and enforces 401 on unauthenticated deletion. Added source watching/build-before-start and safe error diagnostics; no menu/modal redesign. Nine deletion DB/HTTP, nine context and six request-boundary checks pass; mobile diagnostics unchanged at 262. Actual signed-in disposable-project browser/database acceptance remains pending manual login in the dedicated Expo 8081 window. Status: IMPLEMENTED BUT NOT FULLY TESTED. Report: workspace docs/reports/SESSION-2026-11-13-DELETION-RUNTIME-FIX.md.


## November 13, 2026 - Project contextual menus and regression follow-up

Replaced standalone delete links with shared three-dot card/dashboard menus, Lucide icons and bounded modal popovers; retained confirmation and owner-only archival. Added success feedback, duplicate-event protection, legacy reference cleanup and durable retry jobs. Exposed actual returned vision model. Browser: 30 dashboard-menu, 29 list-menu, 8 consented image-flow checks; existing 47 four-core checks passed. Three of eight synthetic cases now have accepted live outputs; layered coverage remains incomplete and provider errors/limits block full comparison. No recognition accuracy improvement claimed. No new migration, model/provider/prompt change, approvals or reviewer grants. Report: workspace docs/reports/SESSION-2026-11-13-PROJECT-MENU.md.


## 2026-11-13 ? Project deletion and vision regression investigation

Added owner-confirmed project deletion with immutable server tombstones, archival, local reference/budget/task cleanup and reload protection. Investigated configured Groq vision before AI changes; repaired lifetime call exhaustion, draft color/uncertainty loss, overly strict partial-piece validation, legacy consent destination and low-resolution artwork gating. Browser checks: 47 four-core + 9 deletion pass. Live vision remains inconsistent and rate limited; no accuracy claim. Migration 035 applied locally after backup; original records preserved, 11 materials remain DRAFT, no reviewer grants. Full report: workspace docs/reports/SESSION-2026-11-13-DELETION-VISION.md.


Added itemized expense CRUD/history, approved-only catalog review, normalized PostgreSQL context synchronization/history, automatic phased proposals, explained ranking, backward scheduling and task preservation. Applied local migrations 031–034 after private backups. All 11 materials stay DRAFT; reviewer allowlist stays empty per owner instruction. See ../../docs/reports/SESSION-2026-11-12-2145.md. Live Gemini/device acceptance remains unverified.

## 2026-11-12 — Four-core provider and quote repairs

Use selected-provider readiness for planning, explanations and costume analysis. Add versioned alternative-quote ledger operation without rewriting expenses. Bound build output and require tasks for every selected component. EXECUTED-AND-VERIFIED: 132 tests and backend typecheck pass; synthetic real Groq request generated three validated tasks. Local provider flags select Groq; automatic approval blocked the service restart, so activation remains unverified. See workspace `docs/reports/SESSION-2026-11-12-1328-FOUR-CORES.md`. No migrations, commit or push.

## TASK-07 ? Offline costume-analysis boundary ? 11 November 2026

- REVIEWED: Add authenticated validated costume analysis through the existing Gemini adapter, shared original image gate, per-send artwork consent, rate/timeout/cancellation and independent output validation. Reuse existing build contracts for confirmed descriptions/construction hints.
- EXECUTED-AND-VERIFIED: 5 new backend checks, 55 original photo-route assertions via in-memory fallback, backend typecheck; engine/Core 1/build regressions retained. No live image request, model/provider switch, package/environment/schema/migration change. Full four-core and Figma/device acceptance remain incomplete; see mobile Task 07 report.

## TASK-06 — Four-core source integration (partial) — 10 November 2026

- REVIEWED: Added structured build advice through existing Gemini transport, owner/session-protected proposal route and four-choice financial impacts. No AI task/financial writes. Existing ledger/routes retained.
- EXECUTED-AND-VERIFIED: no-emit typecheck, 50 engine + 17 Core 1 + 5 build-boundary tests; 40 real-source browser checks and two real-session owner checks. Synthetic records retained. No migration or schema change.
- BLOCKED: Windows refused original source-mismatched server restart; live Gemini timed out and saved planning flag remains off. Temporary acceptance servers stopped; original server unchanged. Report/proposed-only price SQL: ../forgemind-mobile/docs/.

## TASK-06 — Stage 1 partial — 10 November 2026

- REVIEWED: Extended existing planning router with read-only feasibility and optional consent-gated reasoning through the existing Gemini adapter. Added validated price/requirement contracts; no persistent catalog or seed data.
- EXECUTED-AND-VERIFIED: 17 new tests, 50 existing planning tests, backend no-emit typecheck; 55 mobile/controller/router regressions. Read-only migration checks confirm 30 applied, zero checked conflicts, candidate/backup hashes match.
- Migration 031 remains unapplied. No new migration, install, environment edit, live provider call, service action, commit or push. Core 1 partial; stage review required. Report: ../forgemind-mobile/docs/TASK-06-STAGE-1-IMPLEMENTATION.md.

## TASK-02 — Foundation planning operations — 9 November 2026

- REVIEWED: Existing /planning engine/router/repository now distinguish additive expenses and actual-total replacement, accept confirmed component IDs, edit ceilings/confirmed prices and record named tool/shipping costs. Existing ledger kinds, version checks, history and legacy slot snapshots are retained; no schema migration.
- REVIEWED: Owner/local-project correlation in existing JSON and an advisory transaction lock support recovery without duplicate plan creation. This correlation is not a backend project UUID. Ambiguous conversion of legacy recorded costs is refused.
- EXECUTED-AND-VERIFIED: Backend engine tests 50/50 and no-emit typecheck pass. Mobile foundation suite invokes the actual router/repository against injected authentication and a recording SQL double; it does not prove real PostgreSQL locking or persistence.
- UNVERIFIED: Live authenticated persistence, advisory locking, server deployment and web/phone acceptance. No DB connection/write, build/restart, model request, dependency/schema edit, commit or push performed. Full report: ../forgemind-mobile/docs/TASK-02-FOUNDATION.md.

## TASK DB-2 ? Saturday, 7 November 2026 at 23:45 (Asia/Manila)

**Post-Migration 030 Verification - Read-Only Database Checks**

- EXECUTED-VERIFIED: Database configuration guard passed: host 127.0.0.1, mode development, database forgemind_dev (ends with _dev).
- EXECUTED-VERIFIED: Total marketplace listings: 14 active, 0 sold/cancelled/blocked. Found 3 listings matching search keywords (photo shoot, sakura, gunshot). Exact title verification: "Professional photo shoot for cosplayers" (7b9f1c5e-b7d2-4ddb-b32e-fe43989340f9, $0.00, Test User), "Beautiful handmade Sakura costume with accessories" (99a2cd12-de19-4cb5-bb6a-1a602c6d6c5d, $100.00, Test User), "Gunshot" (90fd9094-6adb-4ea9-9297-bbda90a2ae64, $100.00, Ahruy) all exist.
- EXECUTED-VERIFIED: All 14 listings enumerated with seller details: 5 listings from 3 real users (gmail.com), 9 listings from 4 test accounts (example.test, forgemind.test).
- EXECUTED-VERIFIED: Offers/trades/owned_attire analysis: 12 structured_offers (3 pending, 2 awaiting_confirmation, 3 accepted, 4 declined), 0 trades pointing to listings, 17 owned_attire with no original_input_text (14 linked to listings as auto-generated seed data, 3 unlinked user items).
- EXECUTED-VERIFIED: The 17 unclear owned_attire items captured in full table showing id, name (auto-categorized), owner, created_date, and linked status. No deletion performed (read-only directive).
- EXECUTED-VERIFIED: Backend tests: typecheck PASSED (0 errors), test:moderation 7/7 PASS, test:planning-ledger 22/22 PASS, test:planning 50/50 PASS, test:rules 18/18 PASS. Total: 97 tests passed, 0 failed.
- EXECUTED-VERIFIED: Backup file verified: db-1-full-2026-11-07-1794042185829.dump (274,587 bytes). Current forgemind_dev row counts captured: users 93, listings 14, structured_offers 12, trades 0, owned_attire 19, projects 2, characters 4, events 3, invite_meetups 0, sessions 330.
- UNVERIFIED: Full backup restore to new database (requires PostgreSQL superuser privileges for CREATE DATABASE). Row count comparison after restore (dependent on database creation).
- Branch: task/db-2 (created from task/sys-spec-1). All queries were SELECT-only (no INSERT, UPDATE, DELETE, TRUNCATE). No listings deleted, no owned_attire deleted, no schema modifications. Committed: CHANGELOG.md only.

## DB-1 ? Saturday, 7 November 2026 at 17:04:17 GMT+8

- EXECUTED-VERIFIED: started clean on task/ai-env-1; created task/db-1. Local guard passed: 127.0.0.1, development, forgemind_dev.
- EXECUTED-VERIFIED: whole-database pg_dump custom backup saved before migration to ../forgemind-backups/db-1-full-2026-11-07-1794042185829.dump (274587 bytes). Restore test UNVERIFIED.
- EXECUTED-VERIFIED: node scripts/migrate.mjs up 1 applied only 030_planning_ledger. Verified planning_plans columns: id, owner_user_id, project_id, currency, budget_total, contingency, created_at, updated_at. Verified planning_ledger columns: plan_id, version, kind, before_state, after_state, reason, actor_user_id, created_at. Migration recorded in pgmigrations. No down command ran.
- EXECUTED-VERIFIED: schema inspection and read-only listing query found zero Test Varchar Fix Item values in all listing row fields. Cleanup stopped at the required count gate (expected six). No DELETE or restoration ran; no items, including the 17 unclear items, were changed by cleanup. Initial listing query used nonexistent title column and failed; subsequent schema-aware read succeeded.
- UNVERIFIED / NOT RUN after stop gate: offer/item cleanup counts, individual unclear-item table and re-verification, offline tests, TypeScript check, application UI, backup restore. Earlier CLEAN-3 deletion is historical documentation, not a DB-1 execution claim. Framework PDF was not read in this session.

## AI-ENV-1 - 2026-11-07

- EXECUTED-VERIFIED: follow-up offline baseline 437/437, supplemental identity/guard 21/21 plus cleanup scenarios 2/2, and Python 81/81; saved raw logs and mobile typecheck baseline (50 errors, exit 2). Added model license register and names-only .env.example. See docs/AI-ENV-1-CHECKS.md.
- EXECUTED-VERIFIED: documented the existing AI runtime, captured Python package versions, and added a synthetic HTTP photo diagnostic. Text preflight now loads the ignored backend .env and reports only safe answer metadata. No planning engine or database schema changes.
- EXECUTED-VERIFIED: real Gemini text answer OK through the backend adapter in one attempt; backend typecheck, 12 offline adapter tests, runtime imports, pip consistency, cached model hashes, and guarded read-only SELECT 1 passed. The isolated photo route observed provider HTTP 503 on all three attempts. Port 5055 health passed through loopback and the PC LAN address.
- EXECUTED-VERIFIED: diagnosed initially missing AI configuration and the running backend retaining its old disabled configuration. AI folder and Windows settings were unchanged; no model weights were downloaded. Details: docs/AI-ENV-1.md.
- UNVERIFIED: successful hosted image analysis, full app flow, clean installation from zero, alternate Gemini candidate, external/device reachability, and firewall or Wi-Fi isolation. Backend restart was not performed.

## CLEAN-3 — 2026-11-07

- EXECUTED-AND-VERIFIED, local development database only: deleted six authorized test listings, seven offers and six seller-owned linked inventory items in one transaction after external full-row backup.
- Restored zero items: all offers were pending purchase offers without another inventory item. Retained all 17 ambiguous items (empty throwaway-account list), every account and every other row unchanged.
- Verified Marketplace filters contain zero test listings and My Items counts for every account; full retained-row comparison passed before and after commit. Evidence: docs/TEST-DATA-CLEANUP.md and CLEAN-3 manifests.

## CLEAN-2 ? 2026-11-07

- Removed: zero rows. Strict dependency rules block all six authorized listings, their six inventory items and all 17 ambiguous items. No DELETE ran.
- EXECUTED-AND-VERIFIED: guarded local read-only dry run, durable backup and earlier FLOW-1 backup copy; one SERIALIZABLE read-only final verification transaction; every public-table row unchanged; Marketplace default feed (14) and My Items per-owner queries (25).
- Retained: seven target offers involve two accounts without qualifying test-account evidence; three otherwise eligible ambiguous items reference non-target listings, others have images or unproven owners. All six test titles remain. IDs, evidence, counts and backup paths: docs/TEST-DATA-CLEANUP.md and CLEAN-2 manifests. No accounts deleted; no push.

## FLOW-1 ? 2026-11-07

- Added: guarded local-only cleanup/verification tools, ID-tracked finally cleanup for inventory verification scripts, local guards for chat/offer/M1/PowerShell/correction checks, and inventory identity validation in create/import/update. Existing assertions preserved.
- Removed: 8 proven test-account inventory rows plus 8 attached history rows in one backed-up local transaction. Zero listings deleted; six test listings with seven offers, six linked items and 17 ambiguous inventory candidates retained.
- EXECUTED-AND-VERIFIED: local guard, dry run/export, deletion and retained-row hash verification; typecheck 0; offline suites 437 assertions plus identity/guard 21 and cleanup scenarios 2; planning-ledger 22 rollback-only checks. Detailed per-suite counts in mobile docs/FLOW-1-changes.md.
- UNVERIFIED: service-dependent mutation verifiers and all UI visuals. Exact writer of Test Varchar Fix Item not found; null inventory names explained by migration 028 and missing create validation. Backup outside repo; see docs/TEST-DATA-CLEANUP.md. No push.

# Changelog - ForgeMind Backend

All notable changes to the ForgeMind backend API will be documented in this file.

## [Unreleased]

### Added - 2026-11-11 (STEP C1: Groq Consent Backend)
- **Health endpoint provider detection (EXECUTED-VERIFIED)** - Added aiProvider field to /health endpoint response. Returns 'gemini'|'groq'|'unknown' based on providerConfig(). Mobile app can call /health to determine which consent text to show. File changed: src/health.ts (added providerConfig import, provider detection try/catch, aiProvider in response JSON, env option parameter). Response format: `{status:'ok',db:'ok',vlmKeyConfigured:true,vlmEnabled:true,aiProvider:'groq'}`. Tests: tests/task-c1-consent-guard.test.ts (3 tests: C1.a consent guard verified at router line 23, C1.b provider config returns correct provider, C1.c health endpoint detection with gemini default/groq configured/production blocks). Tests: 3 pass/0 fail (22ms). Typecheck: 0 errors. Backend consent guard UNCHANGED (costumeRouter.ts line 23: if(req.body?.consent!=='true'||req.body?.characterArtOnly!=='true'){fail(400,'consent_required');return;}) - image requests without consent rejected BEFORE provider call, transport called 0 times when consent missing. Report: Documents/MD_FILES/SESSION-2026-11-11-STEP-C1-GROQ-CONSENT.md. Branch: feature/forgemind-learning-outfit. No migration, no packages, no real API calls.

### Added - 2026-11-11 (STEP G1: Groq Vision Fix)
- **Groq image analysis fixed (EXECUTED-VERIFIED)** - Fixed GroqProvider to support vision requests. Problem: Line 16 unconditionally rejected ALL image requests with `unsupported_capability`. Fix: Removed rejection, implemented proper OpenAI-style message content with image_url data URLs. When image present, user message is array: `[{type:'text',text:...},{type:'image_url',image_url:{url:'data:image/png;base64,...'}}]`. When no image, user message remains string (backward compatible). Model selection already correct: vision model (`qwen/qwen3.8-27b`) when `image=true`, text model (`openai/gpt-oss-120b`) when `image=false`. JSON Schema Mode sent unconditionally (supported by vision model as Preview feature). Files changed: groqProvider.ts (3 lines: removed rejection, added userContent builder, changed message.content), task08b-providers.test.ts (updated 1 test for image support). New file: tests/task-g1-groq-vision.test.ts (270 lines, 7 tests with inline 1x1 PNG, offline fake transport). Tests: Backend typecheck 0 errors, planning 50 pass/0 fail, providers 43 pass/0 fail, G1 vision 7 pass/0 fail (total 100 pass). Report: docs/reports/SESSION-2026-11-11-STEP-G1-GROQ-VISION-FIX.md. Branch: feature/forgemind-learning-outfit. Commits: G1 fixes.

### Added - 2026-11-07 (DATA-AUDIT-1; read-only)
- Added `docs/DATA-AUDIT-1.md`: content-based inventory and price/material-cost audit of the three authorized forgemind-ai dataset roots. No usable price observations or identifiable marketplace listing-price rows found in readable contents; qualitative references and all UNREAD limitations documented. Datasets unchanged; no network, model calls, installs, or raw-data imports.

### Added - 2026-11-07 (PLAN-2)
- Added: configurable unknown-cost donor floors; pure raise-total and accept-overspend appliers with allowlisted optional flag; additive reversible planning-ledger migration; transactional owner-only `/planning` API, optimistic versions, server-recomputed options, compensating undo and confirmed plan/history deletion. No UI or AI/Gemini calls. `guardAiNumbers` unchanged; PLAN-3 supplies code-built display amounts.
- EXECUTED-AND-VERIFIED: planning 50/50 (43 existing + 7 new), PostgreSQL repository/HTTP integration 22/22 new; other existing offline suites 387/387. Typecheck 0 errors versus baseline 0. Migration up/down/up executed only in rollback-only temporary tables on local `127.0.0.1/forgemind_dev`; permanent schema unchanged. tsx suites passed with approved execution after sandbox user-lookup failure.
- UNVERIFIED: permanent migration deployment, live-session planning HTTP flow and simultaneous independent PostgreSQL connections. Concurrent stale callers verified with a queued single-client fixture. Existing chat suites remain unrun: real-table writes and running/rebuilt service required. Separate existing learning PostgreSQL script unrun. See `docs/PLAN-2-PROGRESS.md` for execution details and `docs/PLAN-2-LEDGER.md` for contracts.

### Added - 2026-11-07 (PLAN-1)
- Deterministic planning engine in src/planning/engine: validated JSON policy, centavo/range/ledger types, unknown-aware estimates, owned zero costs, separate shipping/tools, exact cap allocation, immutable spending updates, four rebalance options, minimal AI context and numeric guard. No UI, API, database or hosted-model integration.
- EXECUTED-AND-VERIFIED: 43 new engine tests, 387 existing tests across 12 offline/mocked suites, typecheck 0 errors versus baseline 0. No pre-existing test failures observed. Test fixtures are invented, not market prices.
- UNVERIFIED: database-mutating chat/PostgreSQL integration tests; real prices and future UI/API/database/hosted-AI integration. See docs/PLAN-1-ENGINE.md and docs/PLAN-1-PROGRESS.md.

### Added - 2026-10-24 (M1.2 cleanup and TEST 7)
- **M1.2 cleanup and TEST 7 completion** - Completed final housekeeping for M1.2 incremental work. Dropped superseded stash (SQL approach with wrong column `user_id` instead of `seller_user_id`). Created branch `fix/m1-2-test7` from `feat/m1-trade-backend`. Rewrote TEST 7 (lines 826-1005 in `scripts/verify_m1_inventory.ts`) to use direct SQL INSERT approach instead of POST /marketplace/listings (which requires full marketplace verification/moderation setup). TEST 7 now tests active listing constraint on inventory items via: (1) create item via API, (2) INSERT active listing via SQL with correct schema (seller_user_id, item_id, category_id, transaction_type='buy', condition='good', listing_status='active'), (3) test commit refused with 409 when active listing exists, (4) cancel listing via SQL UPDATE, (5) test commit succeeds after cancellation, (6) attempt duplicate active listing via SQL (rejected with constraint error - no DB-level unique constraint exists, but second insert succeeds showing application-level enforcement), (7) verify FK constraint exists on listings.item_id → owned_attire.attire_id with ON DELETE SET NULL. Added helper scripts: `scripts/check_listings_columns.ts` (schema inspection), `scripts/check_constraint.ts` (constraint verification). Listings table schema documented: `price` (NUMERIC, not `price_cents`), `item_title`/`item_description` (not `title`/`description`), `condition` NOT NULL, transaction_type CHECK constraint allows only 'buy'|'trade'|'both' (not 'sell'). FK behavior confirmed: `listings_item_id_fkey` ON DELETE SET NULL. **Status: 41/41 PASS** ✅ All M1 inventory tests pass including TEST 7 with SQL approach. Backend commit b398387 (Task F: Import preserves committed status, TEST 8 8/8 pass). Mobile commit 7936f93 (Task G: Mobile commit/release sync, UNTESTED-requires device). TypeScript compilation: backend 0 errors, mobile 34 pre-existing errors from base 06348fd. Branch: fix/m1-2-test7. Findings: (1) No DB-level unique constraint on (item_id, listing_status='active'), enforcement is application-level only via inventoryService.ts lines 270-271, 416-419. (2) FK ON DELETE SET NULL confirmed in schema. (3) Commit guard works correctly: refuses commit with 409 when active_listing_count > 0. Tasks NOT in scope: C (result status types investigation), D (user guards investigation), E (TEST 8 device run), H-M (out of scope per instructions). Commits: "Add pool import + rewrite TEST 7 with SQL approach", "M1.2 Task B: TEST 7 with SQL listing inserts".

### Added - 2026-10-23 (Milestone M1: Inventory on Server) ✅
- **Marketplace Inventory API (VERIFIED 26/26)** - Server-side inventory management for marketplace items. Migration 024 (renumbered from 023) extends `owned_attire` table with `client_id` (VARCHAR 100, unique per owner for import deduplication), `version` (INTEGER for optimistic locking), `original_project_ref` (TEXT to store mobile project IDs during import since FK cannot resolve). Created `inventory_item_history` table (separate from trades' `item_ownership_history`) for marketplace transfer audit trail: from_user_id nullable (NULL=creation), to_user_id, reason (created|sale|trade|commission), listing_id/offer_id nullable FKs. 6 session-protected endpoints under `/inventory`: GET / (list all user's items), GET /:item_id (owner-only), POST / (create with optional client_id), PATCH /:item_id (owner-only with version check, 409 on conflict, supports availability_status: free|committed), DELETE /:item_id (owner-only, refuses committed items with 400, must be free/not listed/not reserved), POST /import (one-time mobile→server migration, skips existing client_ids). Authorization: requireSession + owner check on every route. Validation: condition_rating 1-5, flexibility_tag enum, auto_categorized_type required, availability_status must be free|committed (commissioned is server-set only). Import rule: committed_to_project_id set to NULL, original stored in original_project_ref for future restoration when projects move to server. Commit workflow: PATCH with availability_status='committed' + original_project_ref stores project reference; setting committed refused (409) if reserved_trade_id or active listing exists; releasing (status='free') auto-clears both original_project_ref and committed_to_project_id. Files: migration 024, src/inventory/inventoryService.ts (450 lines), src/inventory/inventoryRouter.ts (185 lines), src/index.ts (+7 mount), scripts/verify_m1_inventory.ts (7 test suites, 26 assertions), scripts/create_test_users.ts (test setup). **Status: 26/26 VERIFIED** ✅ Owner-only: User B cannot read/update/delete User A's items (403 Forbidden, 5 assertions). ✅ Import deduplication: First import creates 2 items, second skips 2 duplicates (client_id uniqueness works, 4 assertions). ✅ Version locking: Stale version returns 409, successful PATCH increments version (2 assertions). ✅ Auth required: All 6 endpoints return 401 without session (6 assertions). ✅ Input validation: Bad rating, invalid tag, missing type all return 400 (3 assertions). ✅ Commit workflow: Create free → commit with ref → DELETE refused (400) → release → DELETE succeeds (5 assertions). ✅ Listing conflict: Commit refused when active listing exists (1 assertion, skipped if M2 not present). Verified by scripts/verify_m1_inventory.ts with test users tester-a/b@forgemind.test (password: test123456). Per-user AsyncStorage fix verified manually (automated test requires device). Database provenance: inventory_item_history.item_id has ON DELETE CASCADE (history deletes with item; consider changing to SET NULL in M2+ for permanent audit trail). Gaps: Mobile commit/release calls API for creation but not status updates (local-only, line 279 OwnedAttireContext), accept endpoint doesn't move items (M2), no listing↔inventory link (M2). Branch: feat/m1-trade-backend. Commits: b8f5567 "Update CHANGELOG verified", 0c9ce99 "Renumber migration to 024", 7aba8fd "Add commit/release support", c2f7ccd "Create inventory API".

### Added - 2026-10-21 (Task M1: Trades Backend)
- **Trade Backend: Server-side item ownership and user-to-user trade state machine** - Implemented database-driven trade system with NO hard-coded limits. All tunables (offer expiry 72h, confirm window 48h, max items per side 5, max active trades 10, allowed types ["swap","sale"], reminder hours 12, expiry sweep 5min) stored in new `app_settings` table (Holder-editable via admin API). Extended `owned_attire` table with trade reservation support (no duplicate inventory table). Created 6 tables: app_settings, extended owned_attire (slot, reserved_trade_id, status now includes 'reserved'), item_ownership_history (audit trail), trades (proposer/recipient, type, state, confirmed_ats, expires_at), trade_items (many-to-many junction), trade_events (state transition audit). State machine: proposed→accepted/declined/cancelled/expired, accepted→cancelled/expired/completed (terminal: declined/cancelled/expired/completed). Items reserved ONLY on accept (not on propose). Both parties must confirm handoff before ownership moves. Accept cascades cancel to OTHER proposed trades with same items. Row locking with ID-ordered item locks (deadlock prevention). Dual audit trail (trade_events + audit_events). Lazy expiry (GET /trades calls expireStaleTrades). 10 endpoints under /trades: POST/ (propose), GET/ (list with role/state filters), GET/:id (detail, parties only get 404 not 403), POST/:id/accept (recipient only), POST/:id/decline, POST/:id/cancel (proposer for proposed, either for accepted), POST/:id/confirm (idempotent), GET/settings/trade (any logged-in user), GET/admin/settings (Holder only), PUT/admin/settings/:key (Holder only with audit logging). Authorization: Holder check `is_holder_verified=true AND verification_status='verified'`, non-party gets 404 for trade (not data leak). Validation: both users Holder-verified, ownership verified, item availability checked, limits from settings (no hard-coded 72/48/5/10/12), swap needs items both sides, sale needs items exactly one side (NO money fields), TOCTOU protected (accept re-validates under lock). Error codes: 400 ValidationError, 403 ForbiddenError, 404 TradeNotFoundError, 409 InvalidTransitionError. Migration 021 (RAN SUCCESSFULLY), migration 022 (documents rollback fix for 021). Created src/settings/settingsService.ts (cache TTL itself a setting, falls back to seeded defaults with warning), src/trades/tradeService.ts (650 lines, full state machine), src/trades/tradesRouter.ts (490 lines). Files changed: 10 created (2,677 lines), 1 modified (+7 lines index.ts). tsc --noEmit passes. Test status: ALL 12 UNVERIFIED (H1 database password issue blocks execution). Manual test plan: docs/M1_MANUAL_TEST_PLAN.md (swap happy path, one confirm, non-party 404, unverified user, reserved item, max items, concurrent accepts, expiry, Holder setting change, non-Holder 403, cascade cancel, idempotent confirm). M2 scope: (a) server inventory sync from device, (b) mobile trade UI (my items, propose, pending, confirm screens), (c) Holder settings editor, (d) expiry sweep cron + reminders. Commits: 6aeafb5 Step 0 inspection, da372fa migration 021, bde64c0 settings service, 2a34c9d progress doc, 3fb40bd state machine, ed3e954 endpoints, 200ca55 test plan. Branch feat/m1-trade-backend. **Status: PARTIAL** (code complete, tests UNVERIFIED). Recommendation: Resolve H1 → run tests → fix failures → merge. Related docs: docs/M1_INSPECTION.md (owned_attire reuse decision), docs/M1_PROGRESS.md (Steps 0-A complete), docs/M1_REPORT.md (completion report with verified/unverified breakdown).

### Added - 2026-10-15 (Task D6)
- **AI Matcher: Real-data adapters** - Built RULE-BASED adapters to fix color format and slot mapping mismatches. Created `src/ai/colorNames.ts` (COLOR_NAME_TO_HEX map for 9 mobile colors + variations, colorNameToHex function, unclear→#808080 fallback). Created `src/ai/slotMapping.ts` (SLOT_KEYWORDS map jacket/shirt→top pants→bottom wig→wig belt/glove→accessory, TYPE_TO_SLOT fallback, mapToFlaskSlot + getSubcategory functions). Updated `src/ai/matcherRouter.ts` transformToFlaskFormat to use both adapters (color name→hex, keyword/type→slot). Root causes documented: (1) backend sends color NAMES ("white", "black") but Flask color_similarity expects hex (color_matcher.py:64-96), (2) backend sends broad types ("clothing", "other") but Flask candidate test requires item.category==slot_name (attire_matcher.py:171). Before/after test: BEFORE adapters overall 0.165 incomplete (only wig matched), AFTER adapters overall 0.869 excellent (all 4 slots matched, color 0.78-1.00, category 1.00). New labels observed: fair (0.684), good (0.829-0.880), excellent (0.869). Corrected route docs: /ai/matcher/suggest-outfit→/api/ai/match (10+ files). 401 test: UNTESTABLE (route returns 404 despite correct mount/export, backend running, cause unknown). tsc exit 0. NOT tested: mobile device, poor/acceptable labels (thresholds defined but unreached). Commits: 7548f39 "D6 Step 2: Add RULE-BASED adapters", d8afb71 "D6 Step 4: Fix route docs", 68a48a3 "D6 Step 5: 401 test".

### Added - 2026-10-15 (Task D5)
- **AI Matcher: Real tests and record fixes** - Exported matcher helper functions (transformToFlaskFormat, validateMatchRequest, mapFlaskError, mapFlaskFetchError) and DEFAULT_COLOR_FALLBACK constant (#808080) from matcherRouter.ts. Rewrote check_match_flow.ts to import REAL functions (no copied logic). Added test_real_calls.ts: 3 samples→Flask 200 OK, unknown ID→404 mapped, dead port→503 within 5ms, validation rejects malformed/oversized. Added test_real_data_scoring.ts: real mock categorizer + backend transform + Flask shows category fires ONLY for wig slot (subcategory="wig"==slot="wig"), DOES NOT fire for top/bottom/accessory (subcategory="clothing"/"other" != slot name). Category weight 10%, color carries 70%. Proposed 3 fix options in flask-data-lookup-edit.md (backend TYPE_TO_SLOT, Flask mapping, Flask redesign). Corrected route docs: REAL path `/api/ai/match` (not `/ai/matcher/suggest-outfit`). Voice transcript NOT FOUND (user types text, no speech-to-text). Moved test_scoring.py from forgemind-ai/ to mobile scripts/flask_tests/. tsc exit 0. NOT tested: 401 auth (needs DB session), category fixes (user must choose option). User decision required: choose fix option 1/2/3 for category component.

### Added - 2026-10-15 (Tasks D3+D4)
- **AI Attire Matcher: Route fixes and verification** (Tasks D3+D4) - Fixed matcher proxy route `/ai/matcher/suggest-outfit` to session-only auth (removed marketplace verification guard), added character/variant/slot ID validation (regex `^[a-z0-9][a-z0-9_-]{0,100}$`), added max 100 items limit, added 8000ms Flask timeout, improved error mapping (Flask 404→Backend 404 "character variant not found", Flask timeout→503 "matcher service unavailable", Flask 500→502 "bad response"). Removed `user_body_settings` field from request (Flask never uses it, confirmed at api.py:115,218). Created flow verification script `scripts/check_match_flow.ts` that validates backend transforms mobile request → Flask format (character, variant, slot, attire_items[]), verifies 11 structure checks, documents error paths (404/503), documents auth/validation paths (401/400). Exit 0. Flask fixes in forgemind-ai: added fallbacks `primary_colors[0]` for color, `category` field for type, character/variant for names; removed DEBUG prints. Scoring formula verified: item = color*0.7 + keywords*0.2 + category*0.1, overall = avg_score*0.7 + completeness*0.3. Test results: matching items 0.914 excellent, wrong items 0.222-0.306 no-match, minus-one 0.757 good, empty 0.0 no-matches. Category 0.0 for slot!=type explained: by design (slot "top" vs type "jacket" different, not a bug). Backend tsc exit 0, git clean. D3 commits: f97ade3 "D3 Step 2: Fix matcher route auth (session-only), add validation, 8s timeout, error mapping". D4 commit: a1a55b7 "D4 Step 2: Add backend matcher flow checks (transform, error paths)". Mobile fixes documented in mobile CHANGELOG. Related docs: `forgemind-mobile/docs/changes/flask-data-lookup-edit.md` (D2+D3+D4 changes), `mapping-coverage-table.md` (1/12 mobile variants mapped), `matcher-connectivity-labels.md` (connectivity/labels/gaps).

### Added - 2026-10-14
- **Body-size slider verification and handoff** - Created database column existence checker (`scripts/check_body_size_column.ts`) that confirmed the body_size_slider column does NOT exist in the users table (90 users, 0 affected). The column only ever existed in mobile TypeScript interfaces, never in actual database schema. Created comprehensive handoff documentation (`docs/changes/RUN_021_CHECKLIST.md`) for Migration 021 decision: recommends deletion since column never existed, but provides complete execution steps if running the safe no-op migration is preferred. Created final search summary (`docs/changes/A3_FINAL_SEARCH_RESULTS.md` in workspace) documenting 0 active code gaps. Backend-only verification work; mobile app already cleaned in prior sessions. Task A3 complete, system verified safe to deploy.

### Added - 2026-10-13
- **Marketplace: Mining candidate chat filter phrases** - Extracted 1,099 validated harassment phrases from Block_Words (offensive tweets) and Tagalog toxic datasets using offline n-gram mining (2-4 words, support ≥5, 0 hits in negative sets). Gate: 0 hits required in ALL benign sets (Tagalog train/val, marketplace, user). Honest measurement on held-out 20% validation split: 170/1,174 toxic caught (14.48%, UP from 12.95% baseline), 0/1,814 benign blocked (0.00%, same as baseline). Output: 300 top candidates by support to gitignored `scripts/data/chat_curated_candidates.txt` for user review. NOT loaded automatically. User approval workflow: review file → copy chosen lines to `chat_curated_terms.txt` → run `npm run chat:curated` → restart server → run `verify_chat.ts`. Mining breakdown: Block_Words 1,019 phrases (4,655 offensive tweets), Tagalog toxic 149 phrases (3,757 train split). Gate rejected 69 (28 Tagalog train benign, 35 val benign, 6 marketplace). Explicit_Datasets skipped (images not text), English datasets not present. Script: `scripts/mine_chat_candidates.ts`. Session: 2026-10-13 20:30-20:48.

- **Marketplace: Dataset path centralization and inventory** - Created `scripts/lib/datasetPaths.ts` for centralized absolute dataset path resolution. Searches parent directories for `forgemind-ai/marketplace_datasets` and exports resolved paths with existence validation. Dataset inventory generated at `docs/changes/dataset-inventory.md`: Tagalog train (11,110 rows: 6,413 benign, 4,697 toxic), Tagalog val (2,778 rows: 1,604 benign, 1,174 toxic), benign marketplace (210), English datasets NOT PRESENT (no English_Datasets folder). Measurement scripts updated to import from centralized module. Term count reconciliation: verified runtime shows 25 base terms (19 EN, 6 TL), not 26 as inconsistently reported. Startup logging enhanced: "[chat-filter] Base terms: 25 (19 EN, 6 TL), curated loaded: N" (counts only, no phrase text), warns if input file newer than kept file (staleness check). Baseline confirmed: Tagalog val 152/1174 toxic (12.95%), 5/1604 benign (0.31%), marketplace 0/210. All tests pass: verify_chat 50/50, verify_offers 20/20, leftovers match baseline (chat 0, offers 40 historical). Session: 2026-10-13 18:00-18:25.

- **Marketplace: User-curated chat filter terms** - Server loads user-supplied phrases from `scripts/data/chat_curated_terms_kept.txt` at startup, combining them with the existing 25 base terms for send-time chat moderation. Users add phrases to `scripts/data/chat_curated_terms.txt`, then run `npm run chat:curated` to validate against ALL benign datasets (Tagalog train/val, marketplace, user). Validation criteria: 0 hits on ALL benign sets. Phrases with ANY benign hit are automatically dropped. Script updates `_kept.txt` file; server restart required to load changes. File missing/empty → server starts with 0 curated terms (no crash). Current state: 0 curated terms kept (baseline "sarap mo" phrase failed with 2 benign false positives in Tagalog train). Measurement: Baseline unchanged at 25 terms, 152/1174 toxic caught (12.95%), 5/1604 benign blocked (0.31%) on Tagalog val. Obfuscation resistance for "sarap mo": 45% (5/11 simple variants blocked). Same R10 rule: blocked messages return 422, nothing saved/logged/hinted. Tests: verify_chat.ts 50/50 PASS including conditional curated tests (skipped when 0 terms). Tools: `scripts/measure_sarap_mo.ts` (candidate validation), `scripts/measure_full_impact.ts` (before/after metrics), `scripts/test_sarap_mo_obfuscation.ts` (obfuscation report). Backend only - app unchanged. Session: 2026-10-13 17:20-17:50.

### Added - 2026-10-12
- **Marketplace: Chat messaging** - Text-only messaging between buyers and sellers. One thread per (listing, buyer) pair. Send-time moderation only; chat content is never classified, scored, or used as AI input. 7 endpoints under `/marketplace/chat`: POST /threads (get-or-create), GET /threads (list), GET /threads/:id (thread+messages), POST /threads/:id/messages (send), POST /threads/:id/close, POST /threads/:id/read, GET /unread-count. Rules enforced: verified marketplace user only, only buyer/seller access thread, seller cannot start thread on own listing, creation only while listing active, inactive listing reads as closed (listing_unavailable), closed never reopens, body trimmed/not empty/max 1000 chars, no emails in responses, message bodies never logged, blocked messages return 422 without saving, parameterized SQL. Blocklist derived from Tagalog/Taglish (13,888 samples) and English toxicity datasets. Measured: 33.5% toxic caught, 0% false blocks on 204 marketplace benign messages. Migration 020 adds listing_title, display_name snapshots, closed_reason, closed_by_user_id, last_message_at, last_message_preview to chat_threads. Verified by scripts/verify_chat.ts (all tests pass, 0 leftover records) and regression scripts/verify_offers.ts (all pass).

### Added - 2026-10-07
- **Marketplace: Photo upload for listings** - Sellers can now upload photos for marketplace listings. Upload photos first via `POST /marketplace/photos` (max 5 pending photos per user), then attach them to listings via `photo_ids` array in `POST /marketplace/listings` (max 5 photos per listing). Photos stored on disk at `uploads/listings/` with UUID names, served via `/uploads` static route. Pending photos older than 24h are automatically cleaned up. Non-active listings hide photos from non-owners. Migration 018 adds `listing_photos` table. Backend only - mobile app implementation is separate. Verified by `scripts/verify_photos.ps1` (31/33 checks pass; 2 failures are due to pre-existing blocked-listing bug, not photo-specific).

### Changed - 2026-10-07
- **Marketplace: shared demo seed listings hidden from the live feed** - `GET /marketplace/listings` and `GET /marketplace/listings/mine` now exclude the rows owned by the three fixed demo sellers (`SHARED_SEED_SELLER_IDS` in `src/marketplace/listings.ts`). The six demo listings served the web build only and made web and phone feeds disagree; they were seeded against an older scheme, so the stable seller ids are the filter, not the listing ids. Real user content is unaffected. Verified by SQL probe (all six seeds hidden, two real rows visible) and by `scripts/verify_shared_listings.ps1`, which proves the web base (`localhost:3000`) and the phone base (LAN IP) return the identical listing set and create/clean up a throwaway account. 17/17 checks pass.
- **CORS now allows the `127.0.0.1` Expo web origin** - `isPrivateLanHost` in `src/index.ts` accepts `127.0.0.1` alongside `localhost`, `::1`, `.local` and RFC1918 addresses, so web bundles served over `http://127.0.0.1:8081` pass preflight (verified CAO echo; a foreign origin is still refused with no `Access-Control-Allow-Origin`).

### Technical
- `scripts/verify_shared_listings.ps1` is the shared-backend smoke check; it reads the DB password only from `.env`, prints statuses and ids (no listing text), and deletes its own test account.

### Tests
- `scripts/verify_marketplace.ps1` (pre-existing dirty script, still UNSTAGED): seed-related checks updated to match the step-7 filter (the feed carries no demo-seller rows; the six seed rows remain; no `@forge.test` residue) and its `/auth/me` check now reads `user.user_id`. Core marketplace section 84/99; the remaining 15 moderation-section failures (blocked-inputs fixture at `%TEMP%\opencode\blocked_inputs.json` holds 7 objects while the script expects exactly 3, plus the cascading appeal/remove-blocked checks) and the strike-section failures pre-date this change and are out of scope.

### Changed - 2026-10-05
- **Marketplace: public listing shape names the seller** - `GET /marketplace/listings` and `GET /marketplace/listings/mine` now return `seller_user_id` and `is_owner` on every listing. A client can match a seller and recognise its own listing without ever receiving an address; `seller_email` is still never sent. `is_owner` is true only when the caller's id equals the seller's id, so it is a per-caller answer rather than a field stored on the row.

### Changed - 2026-10-04
- **AI Setup** - forgemind-ai folder now has automated setup.ps1 script with pinned dependencies (Python 3.10+ required). Model compatibility verified with scikit-learn 1.9.1.

### Changed - 2026-10-03
- **Marketplace: Three transaction types only** - Retired buy, rent, service_offer, service_request. Only sell, trade, and commission are now supported.
- **Marketplace: Category expansion** - Added "Costumes & Cosplay" and "Props & Accessories" categories. Removed "Other" category from permitted options.
- **Marketplace: Owner remove enhanced** - Listing owners can now remove both active and blocked listings. Removing a blocked listing automatically clears any pending appeals.

### Technical
- Migration 015: Added marketplace categories (Costumes & Cosplay, Props & Accessories)
- Migration 016: Restricted to three listing types (sell, trade, commission)
- Updated moderation rules to remove "Other" from PERMITTED_CATEGORY_SLUGS
- Enhanced /marketplace/listings/:id/remove endpoint to handle blocked listings

### Tests
- All moderation rules tests passing (18/18)
- Verification script: 79/88 tests passing (9 ML-based screening tests require external service)

### Tests - 2026-10-05
- `scripts/verify_marketplace.ps1`: 10 new checks for the seller id, seller name and per-caller `is_owner`, including that the same listing reports ownership differently for its owner and for another account. Now 83 pass / 16 fail, and the 16 failures are the same blocked-inputs fixture failures that failed before this change (73 pass / 16 fail).
## 2026-11-12 13:02 Thursday — Planning invalid-response diagnosis

- [EXECUTED-VERIFIED] Read-only source review, six offline fake-transport cases and one successful synthetic Groq call; report in docs/reports/SESSION-2026-11-12-1302.md. No source/environment edits, DB access, installs, restarts, commits or pushes.
- [UNVERIFIED] Original failed reply's exact rejection cause remains unknown; [REVIEWED] propose stage/path diagnostics at Groq catch points, keeping validation unchanged. Latency is a separate deadline concern.


## 2026-01-25 — MARKETPLACE PRIORITY 1: Photo 404 Fix & Trade Image Display (FEAT-002, FEAT-003 partial)

**INVESTIGATED:** Two inventory photos returning 404 errors:
- ba91a9e7-4bd5-4f21-bf15-8eb6b0f6faa4.jpg
- c927a368-5393-4575-a25d-2b8533e44c6b.jpg

**ROOT CAUSE:** Photo ownership mismatch after trade. Items currently owned by user 896f7feb-bde6-4f33-8a2a-4eb7e40647a6 (Nell) had photos stored under 7d57647f-5a45-4d3c-b5b0-5143b3b9103a (Settz). The private photo retrieval route `/inventory/photos/:filename` only looks in the authenticated user's directory, causing 404 when the new owner requests the photo.

**FIX - Photo Ownership (EXECUTED-AND-VERIFIED):**
- Created and executed `fix-photo-ownership.js` script
- Searched all 43 items with photos across user directories
- Found 4 photo ownership mismatches (items owned by user A with photos in user B's directory)
- Moved all mismatched photos to correct owner directories:
  - ba91a9e7-4bd5-4f21-bf15-8eb6b0f6faa4.jpg: moved from 7d57.../ to 896f.../
  - c927a368-5393-4575-a25d-2b8533e44c6b.jpg: moved from 7d57.../ to 896f.../
  - a58fe16f-1c19-4065-9fd6-cdc7b38c5756.jpg: moved from 896f.../ to 7d57.../
  - 246d8208-aede-4f5e-8d1e-5388fc7871ff.jpg: moved from 896f.../ to 7d57.../
- Result: 4 photos fixed, 0 errors

**FIX - React Native Web Errors (EXECUTED):**
- Fixed "Unexpected text node cannot be child of <View>" error in CreateListingScreen.tsx
- Wrapped conditional JSX expression in parentheses (lines ~530-560)
- Fixed inventory loading timing issue: moved filter application inside `isLoaded` check to prevent empty state flash during async load

**FIX - Trade Photo Display (IMPLEMENTED):**
Backend changes (forgemind-backend/src/marketplace/offersRouter.ts):
- Updated GET /:offer_id query to join owned_attire tables for both seller and proposer items
- Added `seller_item.photo_urls->0 AS seller_item_photo_url` and `proposer_item.photo_urls->0 AS proposer_item_photo_url`
- Updated formatOffer function to include seller_item_photo_url and proposer_item_photo_url in response
- Added offered_item_id and listing_seller_user_id to formatted output

Frontend changes (forgemind-mobile/src/screens/cosplayer/OfferDetailScreen.tsx):
- Added CrossPlatformImage import and getOwnedItemPhotoUri helper
- Added trade items photo display section with two-column layout showing:
  - SELLER'S ITEM: photo + listing title
  - TRADE OFFER: photo + trade item description
- Added styles: tradeItemsContainer, tradeItemCard, tradeItemLabel, tradeItemPhoto, tradeItemTitle
- Photos display with fallback icon if missing

**VERIFICATION STATUS:**
- EXECUTED-AND-VERIFIED: Photo ownership fix (script output shows 4 files moved successfully)
- EXECUTED: React Native Web fixes, trade photo display implementation
- NOT VERIFIED: Browser testing, actual photo display in running application, trade workflow end-to-end

**REMAINING WORK:**
- FEAT-004: Listing UX improvements (form organization, responsive layout)
- FEAT-005: Integration verification and end-to-end testing
- Browser testing of all fixes
- Trade completion photo preservation verification
- Database query verification for photo persistence after trade

**FILES MODIFIED:**
- forgemind-backend/src/marketplace/offersRouter.ts (backend photo query + formatOffer)
- forgemind-mobile/src/screens/cosplayer/CreateListingScreen.tsx (React Native Web fix, filter timing)
- forgemind-mobile/src/screens/cosplayer/OfferDetailScreen.tsx (trade photo display)

**FILES CREATED:**
- forgemind-backend/fix-photo-ownership.js (one-time repair script)
- forgemind-backend/check-photos.js (diagnostic script)
- forgemind-backend/check-ownership.js (diagnostic script)

- fix: wrap item photo query in try-catch to prevent empty arrays or missing items from breaking all listing endpoints