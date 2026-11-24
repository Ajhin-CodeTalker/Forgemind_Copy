# Changelog

## 2026-11-19 - MKT-WORKING-1: Purchase and Trade Marketplace Implementation

Implemented full purchase and trade transaction flows with inventory item validation and ownership transfer. Backend: listing creation validates and stores item_id for sell/trade listings (rejects commission with item_id); offer creation validates and stores offered_item_id for trade offers; completeOfferInternal handles both purchase (single transfer, 'sale' history) and trade (item swap, 'trade' history) with FOR UPDATE ownership locks, idempotency, and atomic transactions. Mobile: CreateListingScreen shows item picker for sell/trade (loads free inventory items only); MakeOfferScreen shows item picker for trade offers; both use ternary rendering. Backend TypeScript: 0 errors. Mobile TypeScript: 0 new errors in changed files (5 pre-existing 'commission' type errors in CreateListingScreen unrelated to this task). Commission offers unchanged (no items, no sold status). Physical device testing UNVERIFIED. Report: `.agents/tasks/mkt-working-1/verification.md`. Changes: backend +246 lines (listingsRouter.ts, offersRouter.ts), mobile +264 lines (CreateListingScreen.tsx +141, MakeOfferScreen.tsx +123).

## November 13 — Final targeted vision, evidence and consent remediation

Scoped Groq costume images to supported JSON-object generation with exact schema instructions and instruct mode; retained strict schema/domain validation, consent and same provider/model. One real request returned HTTP 200 with four pieces reaching draft review; no quality/accuracy certification. Added a real controlled purple artwork checkbox and one-request gate; web interaction checks pass. Added dated/source-linked partial Sailor costume price and EVA-method tools, with workflow scope and honest unknown totals; real ranking factors respond without changing selection. Four adapter and three ranking cases pass; changed mobile files have zero type diagnostics, backend types pass. No migrations, permissions, approvals, deletion changes or broad-suite rerun. [Report](reports/SESSION-2026-11-13-FINAL-REMEDIATION.md).

## November 13 — Targeted acceptance-gap follow-up

Reused baseline tests. Added owner-scoped missing-project recovery, explicit effort/buffer scheduling and reviewed date approval. Repaired superseded task-ID reuse, cross-category word matching, inventory top/bottom constraint mismatch (migration 036 after local backup), and the project-context POST size limit. Real browser/database checks verify recovered list persistence, six dated tasks, financial/deadline/inventory selective replans and preserved protected work. One vision request failed upstream structured generation; no retry. Ranking responds to skill/inventory but verified price/tool evidence remains absent. Original project/task/ledger hashes unchanged; 12 financial versions retain PHP 2,000 actual; catalog 11 drafts/0 approved/0 reviewers. [Targeted evidence and limits](reports/SESSION-2026-11-13-ACCEPTANCE-GAPS.md).

## November 13 — Four-core authenticated functional acceptance

Created eight disposable projects through real browser flows. Verified expense CRUD/history and four confirmed overrun options against PostgreSQL; seven task scenarios differ; real AI task acceptance preserves completed, locked and manual work. Repaired confirmed-piece ranking omission and provider piece-reference/approach schema failures; classify Groq generation rejection accurately. Final checks: 50 budget, 23 ledger, 59 provider/expense, 9 database context, 8 catalog and 25 mobile planning cases pass. Backend types pass; mobile retains exactly 262 prior diagnostics. Original database checksums unchanged; catalog still 11 drafts/0 approved/0 reviewers. Full acceptance remains incomplete: live image failed, dated browser scheduling and all input/replanning variations remain unverified, and empty-client server recovery is missing. No deletion code, model configuration, permissions or migration changes. Report: [four-core acceptance](reports/SESSION-2026-11-13-FOUR-CORE-ACCEPTANCE.md).

## November 13 - Authenticated deletion acceptance verified

Owner signed in with an existing account. Actual My Projects and Dashboard flows deleted two newly created disposable projects through the real API: 17 browser checks passed, including cancel, failed-request preservation, 204 success, 401/409 authorization, duplicate idempotence, 410 stale-sync rejection and reload. Direct PostgreSQL checks confirm owner/alias matches, archives and one tombstone each; original projects/tasks/ledger/catalog/reviewer hashes unchanged. VERIFIED COMPLETE for local authenticated browser scope; native devices remain untested. See workspace docs/reports/SESSION-2026-11-13-DELETION-RUNTIME-FIX.md.


## November 13 - Deletion runtime failure fix (authenticated acceptance pending)

Found stale port-3000 backend returning terminal 404 for project-context DELETE. Owner ended protected PID 10280; current source now serves the same port and enforces 401 on unauthenticated deletion. Added source watching/build-before-start and safe error diagnostics; no menu/modal redesign. Nine deletion DB/HTTP, nine context and six request-boundary checks pass; mobile diagnostics unchanged at 262. Actual signed-in disposable-project browser/database acceptance remains pending manual login in the dedicated Expo 8081 window. Status: IMPLEMENTED BUT NOT FULLY TESTED. Report: workspace docs/reports/SESSION-2026-11-13-DELETION-RUNTIME-FIX.md.


## November 13, 2026 - Project contextual menus and regression follow-up

Replaced standalone delete links with shared three-dot card/dashboard menus, Lucide icons and bounded modal popovers; retained confirmation and owner-only archival. Added success feedback, duplicate-event protection, legacy reference cleanup and durable retry jobs. Exposed actual returned vision model. Browser: 30 dashboard-menu, 29 list-menu, 8 consented image-flow checks; existing 47 four-core checks passed. Three of eight synthetic cases now have accepted live outputs; layered coverage remains incomplete and provider errors/limits block full comparison. No recognition accuracy improvement claimed. No new migration, model/provider/prompt change, approvals or reviewer grants. Report: workspace docs/reports/SESSION-2026-11-13-PROJECT-MENU.md.


## 2026-11-13 ? Project deletion and vision regression investigation

Added owner-confirmed project deletion with immutable server tombstones, archival, local reference/budget/task cleanup and reload protection. Investigated configured Groq vision before AI changes; repaired lifetime call exhaustion, draft color/uncertainty loss, overly strict partial-piece validation, legacy consent destination and low-resolution artwork gating. Browser checks: 47 four-core + 9 deletion pass. Live vision remains inconsistent and rate limited; no accuracy claim. Migration 035 applied locally after backup; original records preserved, 11 materials remain DRAFT, no reviewer grants. Full report: workspace docs/reports/SESSION-2026-11-13-DELETION-VISION.md.


## 2026-11-12 — Four-core integration

Added itemized expense CRUD/history, automatic deterministic phased proposals, explained ranking factors, backward scheduling, locks/deletion preservation, normalized PostgreSQL synchronization/history and authorized materials review. Local migrations 031–034 applied after private backups. All 11 materials remain DRAFT; no reviewer grants, per owner direction. Live Gemini success and native acceptance remain unverified. Report: `reports/SESSION-2026-11-12-2145.md`.

## 2026-11-16 - Functionality audit

Audit only; app source and navigation unchanged. Broad fixture tests and 65 isolated browser checks executed. Backend typecheck passes; mobile has 262 diagnostics and test failures recorded with their exact interpretation. Live AI accuracy, real database workflows and native acceptance remain unverified. Full matrix and per-file evidence: reports/FUNCTIONAL-AUDIT-2026-11-16.md; evidence/FUNCTIONAL-AUDIT-2026-11-16/.

## 2026-11-16 - Consolidated system and document audit

Audit only: 44 Documents files inventoried, 32 distinct byte contents, 12 extra copies across 10 duplicate groups. Added source register, 41-concern requirement matrix and consolidated findings linked to earlier functionality/UI/dataset evidence. Pure synthetic registration-validator probe accepts caller-supplied Head Organizer role; live privilege escalation not attempted. Originals preserved; no app/navigation/data/model/provider changes. See reports/SYSTEM-AUDIT-2026-11-16.md and evidence/SYSTEM-AUDIT-2026-11-16/.
