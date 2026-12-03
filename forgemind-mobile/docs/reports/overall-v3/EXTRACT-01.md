# EXTRACT-01 — Raw Tool Output Collection
# Date: 2026-11-18
# Purpose: Evidence extraction for Overall Report v3 repairs

## STEP 1: Git Status at START

### Mobile (forgemind-mobile)
```
 M .gitignore
 M CHANGELOG.md
 M docs/HANDOFF.md
 M docs/evidence/core-ui/browser-results.json
 M docs/evidence/core-ui/build-dark.png
 M docs/evidence/core-ui/build-workspace.png
 M docs/evidence/core-ui/core-attire-1366.png
 M docs/evidence/core-ui/core-attire-390.png
 M docs/evidence/core-ui/core-attire-802.png
 M docs/evidence/core-ui/core-budget-390.png
 M docs/evidence/core-ui/core-build-1366.png
 M docs/evidence/core-ui/core-build-320.png
 M docs/evidence/core-ui/core-build-390.png
 M docs/evidence/core-ui/core-build-802.png
 M docs/evidence/core-ui/core-character-320.png
 M docs/evidence/core-ui/core-character-802.png
 M docs/evidence/core-ui/last-screen.png
 M docs/evidence/core-ui/last-screen.txt
 M docs/evidence/core-ui/projects-1366.png
 M docs/evidence/core-ui/projects-802.png
 M docs/evidence/task07-batch02/six-piece-workflow.json
 M package.json
 M scripts/core-ui-browser.cjs
 M scripts/test-component-planning.mjs
 M scripts/test-costume-analysis.mjs
 M scripts/test-four-core-planning.mjs
 M scripts/test-outfit-photo.ts
 M scripts/test-planning-briefs.mjs
 M scripts/test-planning-popup.cjs
 M scripts/test-proposal-history.mjs
 M scripts/test-task06-feasibility.mjs
 M src/components/BudgetGuidancePanel.tsx
 M src/components/CharacterRecommendationsPanel.tsx
 M src/components/CostumeAnalysisDetails.tsx
 M src/components/CostumeIntelligencePanel.tsx
 M src/components/CrossPlatformImage.tsx
 M src/components/DynamicPlanPanel.tsx
 M src/components/MaterialsPlanningPanel.tsx
 M src/components/OwnedOutfitPanel.tsx
 M src/components/PhotoOutfitCard.tsx
 M src/components/ProposalHistoryPanel.tsx
 M src/components/reference/Collapsible.tsx
 M src/constants/consentText.ts
 M src/contexts/ProjectsContext.tsx
 M src/contexts/UserCharactersContext.tsx
 M src/data/variantSpecifications.ts
 M src/hooks/useProjectContext.ts
 M src/navigation/ProjectChooserStackNavigator.tsx
 M src/navigation/ProjectStackNavigator.tsx
 M src/screens/cosplayer/AllProjectsScreen.tsx
 M src/screens/cosplayer/CharacterBrowseScreen.tsx
 M src/screens/cosplayer/CreateCharacterScreen.tsx
 M src/screens/cosplayer/OwnedItemDashboard.tsx
 M src/screens/cosplayer/PlanningBriefScreen.tsx
 M src/screens/cosplayer/ProjectDashboardScreen.tsx
 M src/screens/cosplayer/ProjectPlanningScreen.tsx
 M src/screens/cosplayer/ProjectsScreen.tsx
 M src/screens/cosplayer/ReferenceReviewScreen.tsx
 M src/screens/shared/ProfileScreen.tsx
 M src/services/AiProviderService.ts
 M src/services/BudgetGuidanceService.ts
 M src/services/CostumeAnalysisService.ts
 M src/services/FrameworkLearningService.ts
 M src/services/OutfitPhotoService.ts
 M src/services/PlanningBriefService.ts
 M src/types/planningBrief.ts
 M src/types/projects.ts
 M src/types/referenceExtraction.ts
 M src/utils/budgetGuidance.ts
 A src/utils/buildLabels.ts
 M src/utils/characterRecommendations.ts
 M src/utils/componentPlanning.ts
 M src/utils/componentResources.ts
 M src/utils/costumeAnalysis.ts
 M src/utils/costumeReview.ts
 M src/utils/dynamicPlanning.ts
 M src/utils/frameworkLearning.ts
 M src/utils/outfitPhoto.ts
 M src/utils/planningBriefs.ts
 M src/utils/projectChangeProposals.ts
 M src/utils/referenceReviews.ts
 M src/utils/sharedProjectContext.ts
?? docs/CORE-FLOW-TEST-GUIDE.md
?? docs/evidence/core-flow-2026-11-15/
?? docs/evidence/deletion-authenticated/
?? docs/evidence/four-core-completion/
?? docs/evidence/functional-acceptance/
?? docs/evidence/menu-session-image-flow/
?? docs/evidence/nov13-deletion/
?? docs/evidence/nov13-four-core/
?? docs/evidence/project-menu-session-dashboard/
?? docs/evidence/project-menu-session-list/
?? docs/licenses/
?? docs/reports/ANALYZE-ATTIRE-FIX-2026-11-18.md
?? docs/reports/BUILD-TASK-READABILITY-2026-11-17.md
?? docs/reports/COMPONENTS-EDITABLE-2026-11-17.md
?? docs/reports/CORE2-AUDIT-AND-DIAGNOSIS-2026-11-17.md
?? docs/reports/DATASET-TRAINING-READINESS-2026-11-18.md
?? docs/reports/IMAGE-TO-PIECES-2026-11-17.md
?? docs/reports/SESSION-2026-11-15-2228.md
?? docs/reports/UI-REDESIGN-1-DIAG-2026-11-18.md
?? docs/reports/audit-test-cores-exit.txt
?? docs/reports/audit-test-cores-output.txt
?? docs/reports/audit-test-planning-briefs-exit.txt
?? docs/reports/audit-test-planning-briefs-output.txt
?? docs/reports/audit-test-pure-exit.txt
?? docs/reports/audit-test-pure-output.txt
?? docs/reports/audit-tsc-exit.txt
?? docs/reports/audit-tsc-output.txt
?? docs/reports/build-readability-320-advanced.png
?? docs/reports/build-readability-320-filters.png
?? docs/reports/build-readability-320-grey.png
?? docs/reports/build-readability-320-history.png
?? docs/reports/build-readability-320-piece.png
?? docs/reports/build-readability-320-task.png
?? docs/reports/build-readability-360-advanced.png
?? docs/reports/build-readability-360-filters.png
?? docs/reports/build-readability-360-grey.png
?? docs/reports/build-readability-360-history.png
?? docs/reports/build-readability-360-piece.png
?? docs/reports/build-readability-360-task.png
?? docs/reports/build-readability-390-advanced.png
?? docs/reports/build-readability-390-filters.png
?? docs/reports/build-readability-390-grey.png
?? docs/reports/build-readability-390-history.png
?? docs/reports/build-readability-390-piece.png
?? docs/reports/build-readability-390-task.png
?? docs/reports/build-readability-backup/
?? docs/reports/build-readability-browser.json
?? docs/reports/build-readability-code-search.txt
?? docs/reports/build-readability-final-status.txt
?? docs/reports/build-readability-typescript.json
?? docs/reports/components-320.png
?? docs/reports/components-360.png
?? docs/reports/components-390.png
?? docs/reports/components-browser-failure.png
?? docs/reports/components-browser-failure.txt
?? docs/reports/components-browser.json
?? docs/reports/components-build-320.png
?? docs/reports/components-build-360.png
?? docs/reports/components-build-390.png
?? docs/reports/components-button-sites.json
?? docs/reports/components-code-search.txt
?? docs/reports/components-core-button-lines.txt
?? docs/reports/components-editable-backup-2026-11-17/
?? docs/reports/components-extra-tests-after.txt
?? docs/reports/components-final-tests.txt
?? docs/reports/components-source-comparison.json
?? docs/reports/components-src-tsc-after.txt
?? docs/reports/components-src-tsc-before.txt
?? docs/reports/components-src-tsc-final.txt
?? docs/reports/components-src-tsc-progress.txt
?? docs/reports/components-static-checks.json
?? docs/reports/components-suggestions-browser.json
?? docs/reports/components-tests-after.txt
?? docs/reports/components-tests-baseline.txt
?? docs/reports/components-tests-before.txt
?? docs/reports/components-tsc-before.txt
?? docs/reports/components-tsconfig.json
?? docs/reports/components-typecheck-summary.json
?? docs/reports/image-pieces-320-build.png
?? docs/reports/image-pieces-320-plan.png
?? docs/reports/image-pieces-320-suggested.png
?? docs/reports/image-pieces-360-build.png
?? docs/reports/image-pieces-360-plan.png
?? docs/reports/image-pieces-360-suggested.png
?? docs/reports/image-pieces-390-build.png
?? docs/reports/image-pieces-390-plan.png
?? docs/reports/image-pieces-390-suggested.png
?? docs/reports/image-pieces-browser-failure.png
?? docs/reports/image-pieces-browser-failure.txt
?? docs/reports/image-pieces-browser.json
?? docs/reports/image-pieces-dispatch-tests.txt
?? docs/reports/image-pieces-eligibility.json
?? docs/reports/image-pieces-health.json
?? docs/reports/image-pieces-source-check.json
?? docs/reports/image-pieces-tests-after.txt
?? docs/reports/image-pieces-tests-before.txt
?? docs/reports/image-pieces-tsc-after.txt
?? docs/reports/image-pieces-tsc-before.txt
?? docs/reports/image-pieces-tsc-comparison.json
?? docs/reports/image-pieces-tsc-progress.txt
?? docs/reports/image-to-pieces-backup-2026-11-17/
?? docs/reports/overall-v2/
?? docs/reports/overall-v3/
?? docs/reports/readability-tests-after.txt
?? docs/reports/readability-tests-before.txt
?? docs/reports/readability-tsc-after.txt
?? docs/reports/readability-tsc-before.txt
?? docs/reports/readability-tsc-final.txt
?? scripts/acceptance-action.js
?? scripts/acceptance-step.cjs
?? scripts/assistant-browser.cjs
?? scripts/assistant-conversation-browser.cjs
?? scripts/assistant-typecheck.cjs
?? scripts/attire-contract-browser.cjs
?? scripts/build-readability-browser.cjs
?? scripts/c1a-authenticated-server.cjs
?? scripts/c1a-browser.cjs
?? scripts/components-editable-browser.cjs
?? scripts/components-suggestions-browser.cjs
?? scripts/core-flow-browser.cjs
?? scripts/core-test-network-guard.cjs
?? scripts/deletion-auth-window.cjs
?? scripts/deletion-authenticated-browser.cjs
?? scripts/final-ranking-browser-helpers.js
?? scripts/four-core-browser.cjs
?? scripts/gap-isolated-helpers.js
?? scripts/gap-project-helpers.js
?? scripts/image-to-pieces-browser.cjs
?? scripts/menu-session-image-browser.cjs
?? scripts/nov13-deletion-browser.cjs
?? scripts/nov13-four-core-browser.cjs
?? scripts/project-menu-browser.cjs
?? scripts/reference-runtime-browser.cjs
?? scripts/serve-completion-web.cjs
?? scripts/test-acceptance-gaps.mjs
?? scripts/test-assistant-conversation.ts
?? scripts/test-assistant.ts
?? scripts/test-build-labels.mjs
?? scripts/test-c1a-reference.mjs
?? scripts/test-c3a-reliability.cjs
?? scripts/test-completion-regressions.mjs
?? scripts/test-component-editing.mjs
?? scripts/test-core-network-guard.cjs
?? scripts/test-cores.cjs
?? scripts/test-costume-coverage.mjs
?? scripts/test-deletion-request.mjs
?? scripts/test-final-ranking-evidence.mjs
?? scripts/test-nov13-vision.mjs
?? scripts/test-piece-search.mjs
?? scripts/test-project-deletion.mjs
?? scripts/test-project-workflow.mjs
?? src/components/ArtworkDeclaration.tsx
?? src/components/ArtworkDeclaration.web.tsx
?? src/components/AssistantFeedbackSettings.tsx
?? src/components/CharacterImageDraft.tsx
?? src/components/DeleteProjectAction.tsx
?? src/components/DynamicPlanPanel.tsx.bak-2026-11-17
?? src/components/FloatingAssistant.tsx
?? src/components/MaterialCatalogReviewPanel.tsx
?? src/components/PieceSearchSummary.tsx
?? src/components/ProjectActionIcon.tsx
?? src/components/ProjectComponentsPanel.tsx
?? src/components/ProjectWorkflowPanel.tsx
?? src/services/AssistantService.ts
?? src/services/ConnectedContextService.ts
?? src/services/ProjectDeletionService.ts
?? src/services/ProjectRecoveryService.ts
?? src/utils/assistantConversation.ts
?? src/utils/assistantDrafts.ts
?? src/utils/componentEditing.ts
?? src/utils/connectedContext.ts
?? src/utils/costumeCoverage.ts
?? src/utils/pieceSearch.ts
?? src/utils/projectDeletion.ts
?? src/utils/projectRecommendations.ts
?? src/utils/projectRecovery.ts
?? src/utils/projectWorkflow.ts
?? src/utils/referenceRecovery.ts
?? src/utils/reviewedSchedule.ts
?? src/utils/taskRevision.ts
```

### Backend (forgemind-backend)
```
 M .env.example
 M CHANGELOG.md
 M dist/ai/geminiAdapter.js
 M dist/ai/geminiAdapter.js.map
 M dist/ai/materials.js
 M dist/ai/materials.js.map
 M dist/ai/photoRouter.js
 M dist/ai/photoRouter.js.map
 M dist/health.js
 M dist/health.js.map
 M dist/index.js
 M dist/index.js.map
 M dist/inventory/inventoryRouter.js
 M dist/inventory/inventoryRouter.js.map
 M dist/inventory/inventoryService.js
 M dist/inventory/inventoryService.js.map
 M docs/PROGRESS.md
 M package.json
 M src/ai/geminiAdapter.ts
 M src/ai/materials.ts
 M src/ai/photoRouter.ts
 M src/health.ts
 M src/index.ts
 M src/planning/engine/index.ts
 M src/planning/repository.ts
 M src/planning/router.ts
 M tests/planning-ledger.test.ts
 M tests/test_health.mts
 D uploads/listings/b0bf5f3f-7650-4230-8390-24edbfa58ad3.jpg
?? dist/ai/answerCache.js
?? dist/ai/answerCache.js.map
?? dist/ai/answerShapes.js
?? dist/ai/answerShapes.js.map
?? dist/ai/applicationProvider.js
?? dist/ai/applicationProvider.js.map
?? dist/ai/costumeAnalysis.js
?? dist/ai/costumeAnalysis.js.map
?? dist/ai/costumeAvailability.js
?? dist/ai/costumeAvailability.js.map
?? dist/ai/costumeRouter.js
?? dist/ai/costumeRouter.js.map
?? dist/ai/dispatchPolicy.js
?? dist/ai/dispatchPolicy.js.map
?? dist/ai/groqCredentials.js
?? dist/ai/groqCredentials.js.map
?? dist/ai/mockAnswers.js
?? dist/ai/mockAnswers.js.map
?? dist/ai/planningReasoning.js
?? dist/ai/planningReasoning.js.map
?? dist/ai/providerConfig.js
?? dist/ai/providerConfig.js.map
?? dist/ai/providerEligibility.js
?? dist/ai/providerEligibility.js.map
?? dist/ai/providerFactory.js
?? dist/ai/providerFactory.js.map
?? dist/ai/providerRouter.js
?? dist/ai/providerRouter.js.map
?? dist/ai/providers/
?? dist/inventory/validation.js
?? dist/inventory/validation.js.map
?? dist/learning/materialCatalog.js
?? dist/learning/materialCatalog.js.map
?? dist/planning/
?? dist/types/costumeAnalysis.js
?? dist/types/costumeAnalysis.js.map
?? dist/utils/bodyValidation.js
?? dist/utils/bodyValidation.js.map
?? dist/utils/usageLogger.js
?? dist/utils/usageLogger.js.map
?? docs/DEVELOPMENT-PROGRESS.md
?? docs/GROQ-PROVIDER-PREFLIGHT-2026-11-11.md
?? docs/HANDOFF.md
?? docs/TASK-08-GROQ-INTEGRATION-READINESS.md
?? docs/TASK-08B-SHARED-PROVIDER-IMPLEMENTATION.md
?? docs/evidence/nov13-vision/
?? docs/evidence/slice1-dispatch-2026-11-14/
?? docs/reports/
?? logs/
?? migrations/031_connected_projects.js
?? migrations/032_materials_review.js
?? migrations/033_connected_context_metadata.js
?? migrations/034_project_context_history.js
?? migrations/035_project_deletion.js
?? migrations/036_inventory_garment_categories.js
?? migrations/037_assistant_feedback.js
?? migrations/sql/
?? scripts/assistant-backup.cjs
?? scripts/assistant-conversation-fixture.ts
?? scripts/assistant-fixture-server.ts
?? scripts/catalog-owner-preflight.cjs
?? scripts/deletion-database-proof.cjs
?? scripts/deletion-runtime-probe.cjs
?? scripts/four-core-live-vision.ts
?? scripts/four-core-migrate.cjs
?? scripts/four-core-preflight.cjs
?? scripts/functional-acceptance-proof.cjs
?? scripts/grant-catalog-reviewer.cjs
?? scripts/nov13-vision-diagnostic.ts
?? scripts/nov13-vision-evaluation.ts
?? scripts/runtime-repair-live.ts
?? scripts/task03-db-evidence.cjs
?? scripts/task03-planning-server.ts
?? scripts/task04-schema-audit.cjs
?? scripts/task04a-backup.cjs
?? scripts/task04a-final-audit.cjs
?? scripts/task04a-inspect-copy.cjs
?? scripts/task04a-preflight.cjs
?? scripts/task04a-prove-backup.cjs
?? scripts/task04a-test-migration.cjs
?? scripts/task06-acceptance-server.ts
?? scripts/task06-readiness.cjs
?? scripts/task06-restart-source.ps1
?? scripts/test-body-validation.ts
?? src/ai/answerCache.ts
?? src/ai/answerShapes.ts
?? src/ai/applicationProvider.ts
?? src/ai/costumeAnalysis.ts
?? src/ai/costumeAvailability.ts
?? src/ai/costumeRouter.ts
?? src/ai/dispatchPolicy.ts
?? src/ai/groqCredentials.ts
?? src/ai/mockAnswers.ts
?? src/ai/planningReasoning.ts
?? src/ai/providerConfig.ts
?? src/ai/providerEligibility.ts
?? src/ai/providerFactory.ts
?? src/ai/providerRouter.ts
?? src/ai/providers/
?? src/learning/materialCatalog.ts
?? src/planning/assistant.ts
?? src/planning/buildAdvice.ts
?? src/planning/cheaperQuote.ts
?? src/planning/connectedContext.ts
?? src/planning/expenses.ts
?? src/planning/feasibility.ts
?? src/planning/projectDeletion.ts
?? src/types/costumeAnalysis.ts
?? src/utils/usageLogger.ts
?? tests/answer-cache-integration.test.ts
?? tests/answer-cache.test.ts
?? tests/assistant-conversation.test.ts
?? tests/assistant.test.ts
?? tests/attire-specificity.test.ts
?? tests/build-piece-contract.test.ts
?? tests/c3a-groq-availability.test.ts
?? tests/c3a-reliability.test.ts
?? tests/cheaper-quote.test.ts
?? tests/connected-context.test.ts
?? tests/core-verification-web.test.ts
?? tests/core-verification.test.ts
?? tests/dispatch-no-network.cjs
?? tests/dispatch-policy.test.ts
?? tests/expenses.test.ts
?? tests/final-vision-remediation.test.ts
?? tests/fixture-mode.test.ts
?? tests/four-core-provider-regression.test.ts
?? tests/free-tier-eligibility.test.ts
?? tests/free-tier-loopback-only.cjs
?? tests/material-catalog.test.ts
?? tests/nov13-vision-regression.test.ts
?? tests/project-context-error.test.ts
?? tests/project-deletion.test.ts
?? tests/project-recovery-list.test.ts
?? tests/task-c1-consent-guard.test.ts
?? tests/task-g1-groq-vision.test.ts
?? tests/task06-build-provider.test.ts
?? tests/task06-core1.test.ts
?? tests/task07-costume.test.ts
?? tests/task08b-providers.test.ts
?? tests/test_dispatch_policy.py
```

## STEP 2: Git Log --oneline -30

### Mobile (forgemind-mobile)
```
f8ca435 (HEAD -> task/planning-generation) WIP save before planning generation
e813343 (task/planning-diagnose, task/demo-and-figma) Step R1 preparation: Save work before restoring hidden features
79aef53 feat: Figma Step 1 - theme tokens and shared component styling
c241ae0 (task/part1-wire-1) feat: wire confirmed budget guidance to existing planning backend
cbec0fe (task/flow-2) fix: separate project and brief IDs before reference review
5ebafd4 docs: record consent work and Expo Go listener fix
d04cc3c fix Expo Go crash: guard window.addEventListener
9d65cf1 feat: add local AI consent gate and Profile controls
470248a UI fixes: project cards fixed height, status chips never truncate
7884a05 Add delete buttons with ConfirmationModal for user characters
d1da9ad Add own characters to picker with two sections
d7f6bd9 Fix tap bug: correct function name from getVariantsByCharacter to getVariantsByCharacterId
b9b06ad FLOW-2b PART 5: Task 2-4 complete, TypeScript 50 baseline, all tests pass
4c7d7bd FLOW-2b PART 5 Task 1: Extract project updates to plain TS module, status guard enforced (33/33 PASS)
989e839 FLOW-2b PART 4: Fix TypeScript (50 baseline), verify tests use REAL functions, add event-link test, hand-test guide, CHANGELOG [UNVERIFIED]
ee0f9f2 Update status: Found Manila CosCon 2026 in events.json mock data
24cc9cc FLOW-2b: Final status document with all commit hashes and test results
3182339 FLOW-2b Task 7: Fix TypeScript errors (53/50 baseline, +3 from helper cards) [UNVERIFIED]
99890c0 FLOW-2b Task 6: Pure tests for character selection, save idempotency, status transitions (28/28 PASS) [UNVERIFIED]
58fc859 Task 4 & 5: Optional reference image and auto-naming
fa51c7e Task 3: Fixed bottom 'Save to my project' button
2d76706 Task 2 complete: Character selection button and navigation
136f5ba Task 2: Make 'No character' card a button that opens catalog
630df32 Task 1: Register CharacterCatalog and ReferenceReview in Projects stack
3f1a445 PROOF Fix 0c: Replace migration test with REAL function test
4994fd9 PROOF Fix 0a: Navigate to NewBriefScreen (correct brief-first form)
926af4c FLOW-2b: Progress report after tasks 0-4
77772f0 FLOW-2b Task 4c: Dashboard sections (brief summary in PHP, helper cards)
66ed1b8 FLOW-2b Task 3: Migration pure tests FIRST
7ee1b80 FLOW-2b Task 2: Remove old 'My project briefs' screen entry points
```

### Backend (forgemind-backend)
```
ff62fff (HEAD -> task/db-2) TASK DB-2: Post-migration 030 verification (read-only checks)
48567c0 (task/sys-spec-1, task/db-1) docs: record DB-1 migration and cleanup count stop
1526075 (task/ai-env-1) Complete AI-ENV-1 regression evidence and model license inventory
08cd5f0 Document AI-ENV-1 setup and verify synthetic Gemini diagnostics
07d7ee9 (task/clean-3) CLEAN-3: remove authorized local test listings and record verification
a1b108a (task/clean-2) docs: correct total offer count from verified manifest
0c347d7 docs: record CLEAN-2 guarded audit and mixed-row retention
8417671 (task/flow-1) FLOW-1: guard verification writes and validate inventory identity
c0c2956 (task/data-audit-1) docs: audit existing price and material cost data read-only
6119b7a (task/plan-2-ledger) PLAN-2: correct budget options and add owner-only versioned ledger API
3a89a51 (task/plan-1-engine) PLAN-1: add deterministic planning and budget engine with tests
051f06f (feature/forgemind-learning-outfit) Rebuild dist for outfit corrections
d6770f0 Add outfit corrections storage (labels-only), draft materials list and learning tests
9d02a64 Add CORS baseline evidence and saved live demo results
959fd07 Rebuild dist for live photo-to-outfit route
31cb7b9 Add live photo-to-outfit route: Gemini adapter, photo router, health check, tests and status docs
8233caf Add offline VLM attribute pipeline with consent gate and 89 tests
827cd78 Document P3 attribute design, evaluation limits, and executed checks
c84b341 Normalize saved resolver test output line endings
c9fae4c Add deterministic outfit resolver with catalog and 55 contract cases
e0b5209 Document learning outfit scope, audit, and verification protocol
b8b7e4a (feature/ai-photo-outfit) Add AI-PHOTO Step 2b interim report - extractor validity NOT finished
ff54374 S2/S3: Add smoke test and synthetic validity tests for outfit extractor
957ffe9 Fix test_outfit_extractor.mts: install tsx, add npm scripts
3c9f616 AI-PHOTO-1: Add missing shared data files to backend
817651d AI-PHOTO-1: Fix import.meta in commonjs backend
72452a2 AI-PHOTO-1: Fix backend TypeScript errors (remove .ts extensions, fix types)
f602685 AI-PHOTO-1 Step 2: Deterministic outfit extractor with tests
36ba131 AI-PHOTO-1 Step 1d: Image processing tests with golden hashes and dependencies
41162d7 (origin/feature/ai-core, feature/ai-core) fix: add missing export to inventory photosRouter
```

## STEP 3: Migrations createTable grep

```
001_domain_1_identity_auth.js:15:CREATE TABLE users (
001_domain_1_identity_auth.js:61:CREATE TABLE sessions (
001_domain_1_identity_auth.js:72:CREATE TABLE email_otp_requests (
002_domain_2_holder_verification.js:15:CREATE TABLE holder_verification_records (
002_domain_2_holder_verification.js:33:CREATE TABLE user_marketplace_participant_types (
003_domain_3_catalog.js:15:CREATE TABLE characters (
003_domain_3_catalog.js:30:CREATE TABLE variants (
003_domain_3_catalog.js:52:CREATE TABLE components (
003_domain_3_catalog.js:63:CREATE TABLE variant_components (
004_domain_4_marketplace_reference.js:16:CREATE TABLE permitted_categories (
004_domain_4_marketplace_reference.js:27:CREATE TABLE value_references (
005_domain_5_owned_attire.js:17:CREATE TABLE owned_attire (
005_domain_5_owned_attire.js:49:CREATE TABLE attire_usage_history (
006_domain_6_projects.js:20:CREATE TABLE projects (
006_domain_6_projects.js:43:CREATE TABLE tasks (
006_domain_6_projects.js:60:CREATE TABLE budget_line_items (
006_domain_6_projects.js:72:CREATE TABLE project_milestones (
007_domain_7_marketplace_transactions.js:19:CREATE TABLE listings (
007_domain_7_marketplace_transactions.js:56:CREATE TABLE structured_offers (
007_domain_7_marketplace_transactions.js:74:CREATE TABLE chat_threads (
007_domain_7_marketplace_transactions.js:87:CREATE TABLE chat_messages (
007_domain_7_marketplace_transactions.js:102:CREATE TABLE transaction_milestones (
007_domain_7_marketplace_transactions.js:119:CREATE TABLE portfolio_photos (
008_domain_8_events.js:48:CREATE TABLE events (
008_domain_8_events.js:82:CREATE TABLE event_participant_applications (
008_domain_8_events.js:97:CREATE TABLE guest_logistics (
008_domain_8_events.js:129:CREATE TABLE group_meetups (
008_domain_8_events.js:145:CREATE TABLE meetup_members (
008_domain_8_events.js:155:CREATE TABLE contest_criteria (
008_domain_8_events.js:163:CREATE TABLE contest_opt_ins (
009_domain_9_organizer_tools.js:24:CREATE TABLE commitment_change_log (
009_domain_9_organizer_tools.js:37:CREATE TABLE invite_meetups (
009_domain_9_organizer_tools.js:51:CREATE TABLE invite_meetup_participants (
009_domain_9_organizer_tools.js:65:CREATE TABLE calendar_entries (
010_domain_10_extras_cross_cutting.js:19:CREATE TABLE diary_entries (
010_domain_10_extras_cross_cutting.js:31:CREATE TABLE live_location_sessions (
010_domain_10_extras_cross_cutting.js:44:CREATE TABLE audit_events (
010_domain_10_extras_cross_cutting.js:57:CREATE TABLE user_notification_state (
011_public_event_listings.js:14:CREATE TABLE public_event_listings (
017_marketplace_strikes.js:12:CREATE TABLE marketplace_user_status (
017_marketplace_strikes.js:30:CREATE TABLE marketplace_strikes (
018_listing_photos.js:9:pgm.createTable('listing_photos', {
021_m1_trade_system.js:26:CREATE TABLE app_settings (
021_m1_trade_system.js:69:CREATE TABLE item_ownership_history (
021_m1_trade_system.js:92:CREATE TABLE trades (
021_m1_trade_system.js:129:CREATE TABLE trade_items (
021_m1_trade_system.js:151:CREATE TABLE trade_events (
023_offer_trade_bridge.js:48:pgm.createTable('offer_items', {
024_marketplace_inventory.js:51:CREATE TABLE inventory_item_history (
025_m2a_listing_inventory_link.js:48:CREATE TABLE IF NOT EXISTS app_settings (
029_outfit_corrections.js:4:CREATE TABLE outfit_corrections (
030_planning_ledger.js:3:CREATE TABLE planning_plans (
030_planning_ledger.js:14:CREATE TABLE planning_ledger (
032_materials_review.js:3:CREATE TABLE materials_catalog_reviewers (
032_materials_review.js:7:CREATE TABLE materials_catalog (
032_materials_review.js:16:CREATE TABLE materials_catalog_history (
034_project_context_history.js:2:CREATE TABLE project_context_history (
035_project_deletion.js:4:CREATE TABLE project_tombstones (
037_assistant_feedback.js:2:exports.up = pgm => pgm.sql(`CREATE TABLE assistant_feedback (
```

### All Table Names (deduplicated)
1. users
2. sessions
3. email_otp_requests
4. holder_verification_records
5. user_marketplace_participant_types
6. characters
7. variants
8. components
9. variant_components
10. permitted_categories
11. value_references
12. owned_attire
13. attire_usage_history
14. projects
15. tasks
16. budget_line_items
17. project_milestones
18. listings
19. structured_offers
20. chat_threads
21. chat_messages
22. transaction_milestones
23. portfolio_photos
24. events
25. event_participant_applications
26. guest_logistics
27. group_meetups
28. meetup_members
29. contest_criteria
30. contest_opt_ins
31. commitment_change_log
32. invite_meetups
33. invite_meetup_participants
34. calendar_entries
35. diary_entries
36. live_location_sessions
37. audit_events
38. user_notification_state
39. public_event_listings
40. marketplace_user_status
41. marketplace_strikes
42. listing_photos
43. app_settings
44. item_ownership_history
45. trades
46. trade_items
47. trade_events
48. offer_items
49. inventory_item_history
50. outfit_corrections
51. planning_plans
52. planning_ledger
53. materials_catalog_reviewers
54. materials_catalog
55. materials_catalog_history
56. project_context_history
57. project_tombstones
58. assistant_feedback

## STEP 4: Routes grep (truncated - too many matches)

Routes found in backend/src:
- Calendar router: GET /, GET /:id, POST /, PUT /:id, PATCH /:id/review, DELETE /:id
- Auth router: POST /register, POST /login, POST /logout, GET /me, PATCH /organizer-fields
- Categorization router: POST /categorize-photo
- Inventory router: GET /, GET /:item_id, POST /, PATCH /:item_id, DELETE /:item_id, POST /import
- Photos router: POST /photos
- Chat router: POST /threads, GET /threads, GET /threads/:id, POST /threads/:id/messages, POST /threads/:id/close, POST /threads/:id/read, GET /unread-count
- Costume router: POST /costume-analysis
- Planning assistant: POST /feedback, DELETE /feedback, POST /:alias/answer, POST /:alias/explain, GET /:alias
- Learning router: GET /materials/catalog, POST /materials, GET /corrections/policy, POST /corrections, GET /corrections/export, DELETE /corrections/:id, DELETE /corrections
- Connected context: GET /deleted/list, plus many more routes (truncated)

App.use() statements from index.ts:
- app.use(cors(...))
- app.use(express.json())
- app.use('/assistant', ...)
- app.use('/planning', ...)
- app.use('/project-context', ...)
- app.use('/api/outfit', ...) [photo router]
- app.use('/api/outfit', ...) [costume router]
- app.use('/api/outfit/materials', ...)
- app.use('/api/outfit', ...) [learning router]
- app.use('/auth', authRouter)
- app.use('/calendar', calendarRouter)
- app.use('/users', usersRouter)
- app.use('/marketplace', photosRouter)
- app.use('/marketplace/offers', offersRouter)
- app.use('/marketplace/chat', chatRouter)
- app.use('/api/ai', matcherRouter)
- app.use('/api/ai', transcriptionRouter)
- app.use('/api/ai', categorizationRouter)
- app.use('/trades', tradesRouter)
- app.use('/inventory', inventoryPhotosRouter)
- app.use('/inventory', inventoryRouter)
- app.use('/marketplace', marketplaceRouter)
- app.use('/uploads', express.static(...))

## STEP 5: Screen Files List

```
forgemind-mobile\src\screens\Preview3DTestScreen.tsx
forgemind-mobile\src\screens\auth\LoginScreen.tsx
forgemind-mobile\src\screens\auth\RegisterScreen.tsx
forgemind-mobile\src\screens\cosplayer\About3DPreviewScreen.tsx
forgemind-mobile\src\screens\cosplayer\AllBriefsScreen.tsx
forgemind-mobile\src\screens\cosplayer\AllProjectsScreen.tsx
forgemind-mobile\src\screens\cosplayer\CalendarBrowseScreen.tsx
forgemind-mobile\src\screens\cosplayer\CharacterBrowseScreen.tsx
forgemind-mobile\src\screens\cosplayer\ChatListScreen.tsx
forgemind-mobile\src\screens\cosplayer\ChatThreadScreen.tsx
forgemind-mobile\src\screens\cosplayer\CommissionProgressScreen.tsx
forgemind-mobile\src\screens\cosplayer\ContestsListScreen.tsx
forgemind-mobile\src\screens\cosplayer\CosplayDiaryScreen.tsx
forgemind-mobile\src\screens\cosplayer\CreateCharacterScreen.tsx
forgemind-mobile\src\screens\cosplayer\CreateInviteMeetupScreen.tsx
forgemind-mobile\src\screens\cosplayer\CreateListingScreen.tsx
forgemind-mobile\src\screens\cosplayer\CreateProjectScreen.tsx
forgemind-mobile\src\screens\cosplayer\EntryMethodScreen.tsx
forgemind-mobile\src\screens\cosplayer\EventMeetupsScreen.tsx
forgemind-mobile\src\screens\cosplayer\InviteMeetupDetailScreen.tsx
forgemind-mobile\src\screens\cosplayer\InviteMeetupsHomeScreen.tsx
forgemind-mobile\src\screens\cosplayer\ItemConfirmationScreen.tsx
forgemind-mobile\src\screens\cosplayer\JoinInviteMeetupScreen.tsx
forgemind-mobile\src\screens\cosplayer\ListingDetailScreen.tsx
forgemind-mobile\src\screens\cosplayer\MakeOfferScreen.tsx
forgemind-mobile\src\screens\cosplayer\MarketplaceRegistrationScreen.tsx
forgemind-mobile\src\screens\cosplayer\MarketplaceScreen.tsx
forgemind-mobile\src\screens\cosplayer\MatchResultsScreen.tsx
forgemind-mobile\src\screens\cosplayer\NewBriefScreen.tsx
forgemind-mobile\src\screens\cosplayer\OfferDetailScreen.tsx
forgemind-mobile\src\screens\cosplayer\OfferLogScreen.tsx
forgemind-mobile\src\screens\cosplayer\OwnedItemDashboard.tsx
forgemind-mobile\src\screens\cosplayer\OwnedItemDetail.tsx
forgemind-mobile\src\screens\cosplayer\PhotoEntryScreen.tsx
forgemind-mobile\src\screens\cosplayer\PlanningBriefScreen.tsx
forgemind-mobile\src\screens\cosplayer\PortfolioManagementScreen.tsx
forgemind-mobile\src\screens\cosplayer\ProjectChooserScreen.tsx
forgemind-mobile\src\screens\cosplayer\ProjectDashboardScreen.tsx
forgemind-mobile\src\screens\cosplayer\ProjectPlanning2DScreen.tsx
forgemind-mobile\src\screens\cosplayer\ProjectPlanningScreen.tsx
forgemind-mobile\src\screens\cosplayer\ProjectsScreen.tsx
forgemind-mobile\src\screens\cosplayer\ReferenceReviewProjectScreen.tsx
forgemind-mobile\src\screens\cosplayer\ReferenceReviewScreen.tsx
forgemind-mobile\src\screens\cosplayer\TextEntryScreen.tsx
forgemind-mobile\src\screens\cosplayer\VariantListScreen.tsx
forgemind-mobile\src\screens\cosplayer\VoiceEntryScreen.tsx
forgemind-mobile\src\screens\dev\HeadOrganizerRegistrationScreen.tsx
forgemind-mobile\src\screens\dev\StaffRegistrationScreen.tsx
forgemind-mobile\src\screens\holder\HolderReviewQueueScreen.tsx
forgemind-mobile\src\screens\onboarding\AccountCreationScreen.tsx
forgemind-mobile\src\screens\onboarding\RoleSelectionScreen.tsx
forgemind-mobile\src\screens\onboarding\WelcomeScreen.tsx
forgemind-mobile\src\screens\organizer\AddLogisticsEntryScreen.tsx
forgemind-mobile\src\screens\organizer\CalendarApprovalScreen.tsx
forgemind-mobile\src\screens\organizer\CalendarManageScreen.tsx
forgemind-mobile\src\screens\organizer\ContestManageScreen.tsx
forgemind-mobile\src\screens\organizer\CreateEventScreen.tsx
forgemind-mobile\src\screens\organizer\EventDetailScreen.tsx
forgemind-mobile\src\screens\organizer\EventLogisticsScreen.tsx
forgemind-mobile\src\screens\organizer\EventsScreen.tsx
forgemind-mobile\src\screens\organizer\GroupMeetupScreen.tsx
forgemind-mobile\src\screens\organizer\LogisticsEntryDetailScreen.tsx
forgemind-mobile\src\screens\organizer\LogisticsHomeScreen.tsx
forgemind-mobile\src\screens\organizer\ManageStaffScreen.tsx
forgemind-mobile\src\screens\organizer\MeetupsScreen.tsx
forgemind-mobile\src\screens\organizer\RequestOrganizerAccessScreen.tsx
forgemind-mobile\src\screens\organizer\VerifyCosplayersScreen.tsx
forgemind-mobile\src\screens\organizer\VerifyStaffScreen.tsx
forgemind-mobile\src\screens\shared\AppearanceHubScreen.tsx
forgemind-mobile\src\screens\shared\ComponentShowcaseScreen.tsx
forgemind-mobile\src\screens\shared\DiagnosticsScreen.tsx
forgemind-mobile\src\screens\shared\PolicyViewerScreen.tsx
forgemind-mobile\src\screens\shared\ProfileScreen.tsx
forgemind-mobile\src\screens\shared\ShareableCardScreen.tsx
forgemind-mobile\src\screens\testing\FE-5-5-PhoneFrameTest.tsx
```

## STEP 6: Navigation Stack.Screen and Tab.Screen (truncated)

Navigation structure found (sample):
- LogisticsStackNavigator: LogisticsHome, EventLogistics, AddLogisticsEntry, LogisticsEntryDetail
- OrganizerTabNavigator tabs: Events, Logistics, Meetups, Profile
- OwnedItemStackNavigator: OwnedList, EntryMethod, PhotoEntry, TextEntry, VoiceEntry, ItemConfirm, OwnedDetail
- ProfileStackNavigator: ProfileMain, RequestOrganizerAccess, HolderReviewQueue, VerifyCosplayers, VerifyStaff, ManageStaff, CalendarManage, CalendarApproval, ShareableCard, AppearanceHub, CosplayDiary, PortfolioManagement, Diagnostics, Preview3DTest
- CosplayerTabNavigator-v2: Home, Projects, Plan, Marketplace, You
- OnboardingNavigator: Welcome, RoleSelection, AccountCreation
- EventsStackNavigator: EventsHome, CreateEvent, EventDetail, ContestManage, GroupMeetup
- ProjectListStackNavigator: AllProjects
- ProjectStackNavigator: ProjectsList, NewBrief, AllProjects

## STEP 7: Role checks grep

### Backend role checks (organizer_role, marketplace_role, is_holder_verified):
- calendar/router.ts:42: organizer_role: 'head' | 'staff' | null
- calendar/router.ts:53: organizer_role: string | null
- calendar/router.ts:58: SELECT u.organizer_role...
- calendar/router.ts:69: user.organizer_role === 'head'
- calendar/router.ts:77: organizer_role: (user.organizer_role === 'head' || user.organizer_role === 'staff')
- calendar/router.ts:119: if (user!.organizer_role === 'head')
- calendar/router.ts:130: else if (user!.organizer_role === 'staff')
- calendar/router.ts:196: if (user!.organizer_role === 'head')
- calendar/router.ts:198: else if (user!.organizer_role === 'staff')
- calendar/router.ts:239: if (user!.organizer_role !== 'staff' && user!.organizer_role !== 'head')
- calendar/router.ts:319: const status = user!.organizer_role === 'head' ? 'approved' : 'pending'
- calendar/router.ts:339: user!.organizer_role === 'staff' ? user!.department : null
- calendar/router.ts:389: if (user!.organizer_role !== 'head' && listing.submitted_by_user_id !== user!.user_id)
- calendar/router.ts:451: if (user!.organizer_role === 'staff' && (listing.status === 'approved' || listing.status === 'rejected'))
- calendar/router.ts:504: if (user!.organizer_role !== 'head')
- calendar/router.ts:615: if (user!.organizer_role !== 'head' && listing.submitted_by_user_id !== user!.user_id)

- users/router.ts:40: organizer_role: 'head' | 'staff' | null
- users/router.ts:52: organizer_role: string | null
- users/router.ts:57: SELECT u.organizer_role...
- users/router.ts:70: organizer_role: (user.organizer_role === 'head' || user.organizer_role === 'staff')
- users/router.ts:101: if (user!.organizer_role !== 'head')
- users/router.ts:128: whereClauses.push(`is_cosplayer = true AND (organizer_role IS NULL OR organizer_role = '')`)
- users/router.ts:130: whereClauses.push(`organizer_role = 'staff'`)
- users/router.ts:132: whereClauses.push(`organizer_role = 'head'`)
- users/router.ts:179: organizer_role: string | null
- users/router.ts:198: organizer_role
- users/router.ts:203: marketplace_role
- users/router.ts:226: registration: row.marketplace_role ? toRegistrationPublic(row) : null
- users/router.ts:250: if (user!.organizer_role !== 'head')
- users/router.ts:337: if (user!.organizer_role !== 'head')
- users/router.ts:366: SELECT user_id, display_name, organizer_role...
- users/router.ts:381: if (targetUser.organizer_role !== 'staff')

- marketplace/rules.ts:91: marketplace_role: MarketplaceRole
- marketplace/rules.ts:96: marketplace_role: string | null
- marketplace/rules.ts:102: marketplace_role: MarketplaceRole
- marketplace/rules.ts:120: 'SELECT marketplace_role, seller_display_name FROM users...'
- marketplace/rules.ts:125: return { marketplace_role: toRole(row.marketplace_role)...
- marketplace/rules.ts:153: marketplace_role: role.marketplace_role
- marketplace/rules.ts:166: marketplace_role: MarketplaceRole
- marketplace/rules.ts:168: return caller.verification_status === VERIFIED_STATUS && caller.marketplace_role !== null
- marketplace/rules.ts:180: caller: { verification_status: string; marketplace_role: MarketplaceRole }
- marketplace/rules.ts:184: const role = caller.marketplace_role
- marketplace/rules.ts:210: caller: { verification_status: string; marketplace_role: MarketplaceRole }
- marketplace/rules.ts:217: export function isHeadOrganizer(caller: { organizer_role: string | null })

### Mobile role checks (isCosplayer, isOrganizer):
- contexts/UserContext.tsx:82: isCosplayer: boolean
- contexts/UserContext.tsx:83: isOrganizer: boolean
- contexts/UserContext.tsx:91: setUserRoles: (isCosplayer: boolean, isOrganizer: boolean)
- contexts/UserContext.tsx:372: isCosplayer: boolean
- contexts/UserContext.tsx:373: isOrganizer: boolean
- contexts/UserContext.tsx:380: isCosplayer
- contexts/UserContext.tsx:381: isOrganizer
- contexts/UserContext.tsx:410: const setUserRoles = (isCosplayer: boolean, isOrganizer: boolean)
- contexts/UserContext.tsx:413: is_cosplayer: isCosplayer
- contexts/UserContext.tsx:414: is_organizer: isOrganizer

- screens/shared/ProfileScreen.tsx:85: const isOrganizerView = user?.is_organizer && !user?.is_cosplayer
- screens/shared/ProfileScreen.tsx:86: const isCosplayerView = user?.is_cosplayer
- screens/shared/ProfileScreen.tsx:132: {isCosplayerView && (

- services/AuthService.ts:405: isCosplayer: boolean
- services/AuthService.ts:406: isOrganizer: boolean
- services/AuthService.ts:417: is_cosplayer: isCosplayer
- services/AuthService.ts:418: is_organizer: isOrganizer

- navigation/RootNavigator.tsx:54: const isCosplayer = user!.is_cosplayer
- navigation/RootNavigator.tsx:55: const isOrganizer = shouldShowOrganizerTabs(user)
- navigation/RootNavigator.tsx:56: const showRoleSwitcher = isCosplayer && isOrganizer
- navigation/RootNavigator.tsx:57: const cosplayerNavigation = isCosplayer && (!isOrganizer || activeRole === 'cosplayer')
- navigation/RootNavigator.tsx:92: {isCosplayer && isOrganizer ? (
- navigation/RootNavigator.tsx:94: ) : isCosplayer ? (

- navigation/OnboardingNavigator.tsx:42: onContinue={(isCosplayer, isOrganizer) => {
- navigation/OnboardingNavigator.tsx:43: setUserRoles(isCosplayer, isOrganizer)

- screens/onboarding/RoleSelectionScreen.tsx:15: onContinue: (isCosplayer: boolean, isOrganizer: boolean)
- screens/onboarding/RoleSelectionScreen.tsx:26: onContinue(true, false); // isCosplayer=true, isOrganizer=false

## STEP 8: Environment variables (process.env)

### Backend env vars found:
- config.ts:46: SESSION_TTL_DAYS = Number(process.env.SESSION_TTL_DAYS ?? 30)
- config.ts:51: nodeEnv: process.env.NODE_ENV ?? 'development'
- config.ts:52: port: Number(process.env.PORT ?? 3000)
- config.ts:58: host: process.env.HOST ?? '0.0.0.0'
- config.ts:60: host: process.env.DB_HOST ?? '127.0.0.1'
- config.ts:61: port: Number(process.env.DB_PORT ?? 5432)
- config.ts:65: ssl: process.env.DB_SSL === 'true'
- config.ts:80: corsOrigins: parseOrigins(process.env.CORS_ORIGINS)
- config.ts:85: flaskAiUrl: process.env.FLASK_AI_URL ?? 'http://localhost:5000'

- scripts/seed.ts:67: process.env.SEED_DATA_DIR

- inventory/photosRouter.ts:70: const baseUrl = process.env.API_BASE_URL || 'http://localhost:3000'

- ai/photoRouter.ts:119: const enabled = (options.readEnabled ?? (() => process.env.FORGEMIND_VLM_ENABLED))()
- ai/photoRouter.ts:120: const key = (options.readKey ?? (() => process.env.FORGEMIND_VLM_API_KEY))()

- marketplace/chatBlocklist.ts:69: const keptFile = process.env.CHAT_CURATED_FILE || path.join(...)
- marketplace/chatBlocklist.ts:83: if (!process.env.CHAT_CURATED_FILE && fs.existsSync(inputFile))

- ai/vlmService.ts:28: const mode = options.mode ?? process.env.FORGEMIND_VLM_MODE ?? 'off'

- marketplace/screener.ts:133: const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000'

## STEP 9: Scripts from package.json

### Mobile (forgemind-mobile/package.json)
```json
"scripts": {
  "start": "expo start",
  "android": "expo start --android",
  "ios": "expo start --ios",
  "web": "expo start --web",
  "dev:web": "echo 'RETIRED: Use arise (scripts/start-all.ps1) instead' && exit 0",
  "dev:phone": "echo 'RETIRED: Use arise (scripts/start-all.ps1) instead' && exit 0",
  "postinstall": "patch-package",
  "verify:orbitcontrols": "node scripts/verify-orbitcontrols-patch.js",
  "test:pure": "tsc -p src/utils/__tests__/tsconfig.pure.json && node src/utils/__tests__/run-pure-logic-tests.mjs",
  "test:planning-briefs": "node --test scripts/test-planning-briefs.mjs",
  "test:cores": "node scripts/test-cores.cjs",
  "test:cores:browser": "node scripts/core-flow-browser.cjs",
  "check:wiring": "node scripts/generate-wiring-matrix.mjs"
}
```

### Backend (forgemind-backend/package.json)
```json
"scripts": {
  "build": "tsc -p tsconfig.json",
  "start": "node dist/index.js",
  "dev": "tsx watch src/index.ts",
  "stop": "powershell -ExecutionPolicy Bypass -File scripts/stop-backend.ps1",
  "restart": "powershell -ExecutionPolicy Bypass -File scripts/restart-backend.ps1",
  "start:safe": "powershell -ExecutionPolicy Bypass -File scripts/start-backend.ps1 -Force",
  "typecheck": "tsc --noEmit -p tsconfig.json",
  "test:planning": "ts-node tests/planning-engine.test.ts",
  "test:planning-ledger": "ts-node tests/planning-ledger.test.ts",
  "test:moderation": "ts-node tests/moderation.test.ts",
  "build:moderation-data": "ts-node scripts/build-moderation-data.ts",
  "measure:screener": "ts-node scripts/measure-screener.ts",
  "test:moderation-data": "ts-node tests/moderation-data.test.ts",
  "test:rules": "ts-node tests/marketplace-rules.test.ts",
  "migrate": "node scripts/migrate.mjs up",
  "migrate:up": "node scripts/migrate.mjs up",
  "migrate:down": "node scripts/migrate.mjs down",
  "migrate:status": "node scripts/migrate.mjs up --dry-run",
  "seed": "ts-node src/scripts/seed.ts",
  "chat:curated": "tsx scripts/measure_sarap_mo.ts && tsx scripts/measure_full_impact.ts",
  "test:chat": "tsx scripts/verify_chat.ts",
  "test:chat:e2e": "tsx scripts/verify_chat_curated_e2e.ts",
  "test:image": "tsx tests/test_image_processing.mts",
  "test:extractor": "tsx tests/test_outfit_extractor.mts",
  "test:resolver": "tsx tests/test_outfit_resolver.mts",
  "test:vlm": "tsx tests/test_vlm.mts",
  "test:gemini-adapter": "tsx tests/test_gemini_adapter.mts",
  "test:photo-route": "tsx tests/test_photo_route.mts",
  "test:photo-resolver": "tsx tests/test_photo_resolver.mts",
  "test:health": "tsx tests/test_health.mts",
  "test:learning": "tsx tests/test_learning.mts",
  "prestart": "npm run build"
}
```

## STEP 10: Git Status at END (comparison with STEP 1)

### Mobile: SAME
### Backend: SAME

