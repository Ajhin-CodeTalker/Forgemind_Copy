# FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

## OVERALL REPORT v2 — READ-ONLY MANUSCRIPT EVIDENCE PACK

**Report Date:** 2026-11-18  
**Report Type:** Read-only evidence collection for thesis Ch1-3, technical documentation, and operational manual  
**Status:** Evidence pack — no source modifications, no service starts, no network operations

---

## PART 0. SNAPSHOT

### 0.1 Git Repository Status

#### forgemind-mobile

**Commit Hash:** `f8ca435fc17eec6417bceee23af07ae926a9c690`  
**Branch:** `task/planning-generation`  
**Status:** MODIFIED (67 files modified, 154 files untracked)

**Last 30 Commits (git log --oneline -30):**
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
d7f6bd9 Add own characters to picker with two sections
d1da9ad Fix tap bug: correct function name from getVariantsByCharacter to getVariantsByCharacterId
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

**Git Status (raw):**
```
On branch task/planning-generation
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   .gitignore
	modified:   CHANGELOG.md
	modified:   docs/HANDOFF.md
	(... 64 more modified files ...)
	new file:   src/utils/buildLabels.ts
	(... 153 more untracked files ...)
no changes added to commit (use "git add" and/or "git commit -a")
```

#### forgemind-backend

**Commit Hash:** `ff62fff2d7ae769b8189f2246b43a12a14fc132a`  
**Branch:** `task/db-2`  
**Status:** MODIFIED (26 files modified, 1 deleted, 164 files untracked)

**Last 30 Commits (git log --oneline -30):**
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
c9fae4c Normalize saved resolver test output line endings
e0b5209 Add deterministic outfit resolver with catalog and 55 contract cases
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

**Git Status (raw):**
```
On branch task/db-2
Changes not staged for commit:
  (use "git add/rm <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   .env.example
	modified:   CHANGELOG.md
	(... 24 more modified files ...)
	deleted:    uploads/listings/b0bf5f3f-7650-4230-8390-24edbfa58ad3.jpg
Untracked files:
  (use "git add <file>..." to include in what will be committed)
	(... 164 untracked files ...)
no changes added to commit (use "git add" and/or "git commit -a")
```

### 0.2 Repository Dirty State Warning

**Both repositories have uncommitted changes. Test results reflect current working tree, NOT the last commit.**

**Mobile Repository:**
- Modified files: 67
- Untracked files: 154
- Status: DIRTY

**Backend Repository:**
- Modified files: 26
- Deleted files: 1
- Untracked files: 164
- Status: DIRTY

### 0.3 Tool Versions

**Evidence Tag:** RAN

| Tool | Version | Source |
|------|---------|--------|
| Node.js | v26.13.1 | `node --version` |
| npm | 11.20.0 | `npm --version` |
| Expo SDK | ^58.0.17 | forgemind-mobile/package.json:11 |
| React | 19.3.0 | forgemind-mobile/package.json:22 |
| React Native | 0.88.0 | forgemind-mobile/package.json:23 |
| TypeScript (mobile) | ~6.0.3 | forgemind-mobile/package.json:32 |
| TypeScript (backend) | ^5.5.3 | forgemind-backend/package.json:50 |
| Express | ^4.19.2 | forgemind-backend/package.json:36 |
| PostgreSQL driver (pg) | ^8.12.0 | forgemind-backend/package.json:40 |

**Mobile Navigation:** @react-navigation/native ^7.4.0, @react-navigation/native-stack ^7.19.0, @react-navigation/bottom-tabs ^7.19.0  
**Mobile State Management:** @react-native-async-storage/async-storage 2.2.0 + React Context API  
**Backend Framework:** Node.js + TypeScript + Express + PostgreSQL  
**3D Rendering:** three ^0.170.0, @react-three/fiber ^9.8.1, @react-three/drei ^10.7.8

### 0.4 Plan Version Status

**Current Plan:** ForgeMind_Plan_Update_v1.6.md  
**Plan File Location:** `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\Documents\ForgeMind_Plan_Update_v1_6.md`  
**Last Modified:** 2026-11-17 20:00:54

**Plan Versions Found:**

| Version | Location | Last Modified | Notes |
|---------|----------|---------------|-------|
| v1.3 | Context_Papers/.../WHOLE_PLAN/MD_FILES/ | 2026-11-17 09:10:48 | Earlier version |
| v1.3 (copy) | Documents/WHOLE_PLAN/MD_FILES/updated/ | 2026-11-17 09:10:48 | Duplicate |
| v1.4 | docs/plan/ | 2026-11-17 17:56:43 | |
| v1.4 (draft-agent) | docs/plan/ | 2026-11-17 18:24:15 | Agent draft |
| v1.5 | docs/plan/ | 2026-11-17 18:33:59 | |
| v1.5 | Context_Papers/.../WHOLE_PLAN/MD_FILES/updated/ | 2026-11-17 18:33:59 | Duplicate |
| v1.5.1 | docs/plan/ | 2026-11-17 18:44:04 | |
| v1.6 | Documents/ | 2026-11-17 20:00:54 | **CURRENT** |

**Evidence Tag:** RAN (file search and date verification)

### 0.5 Test Results Summary

**Evidence Tag:** RAN (2026-11-18)

#### Mobile: test:pure

**Command:** `npm run test:pure`  
**Result:** 183 passed, 1 failed  
**Exit Code:** 1

**Failing Test (raw output line):**
```
FAIL  the shipped category list has 8 entries (the prompt expected 9)
        expected 8
        actual   7
```

**First 20 Lines of test-pure-raw.txt:**
```
> forgemind-mobile@1.0.0 test:pure
> tsc -p src/utils/__tests__/tsconfig.pure.json && node src/utils/__tests__/run-pure-logic-tests.mjs

--- logisticsRules.checkCompletion / getMissingFields ---
PASS  complete entry reports no missing fields
PASS  complete entry isComplete is true
PASS  whitespace-only arrival_date counts as missing
PASS  whitespace-only stage_time_preference counts as missing (performer)
PASS  plate_number not required when parking_needs is none
PASS  plate_number required when parking_needs is valet
PASS  entourage_size 0 counts as ANSWERED (not missing)
PASS  entourage_size null counts as missing
PASS  entourage_size 0 leaves the entry complete
PASS  stage_time_preference not required for non-performers
--- logisticsRules.getUrgency boundaries (today = 2026-09-24) ---
PASS  +1 day  -> critical
PASS  +3 days -> urgent
PASS  +7 days -> reminder
PASS  +8 days -> on_track
PASS  +30 days -> on_track
```

**File Confirmation:** `forgemind-mobile/docs/reports/overall-v2/test-pure-raw.txt` EXISTS

#### Mobile: TypeScript Check

**Command:** `npx tsc --noEmit`  
**Result:** 569 TypeScript errors  
**Exit Code:** 1

**Error Count by Folder:**

| Folder | Error Count | Notes |
|--------|-------------|-------|
| docs/ | 448 | Stale/backup files |
| __tests__/ | 90 | Missing @types/jest |
| src/ | 19 | Production code |
| scripts-backup/ | 8 | Backup folder |
| tests/ | 3 | .ts extension imports |
| tools/ | 1 | Diagnostic file |
| **TOTAL** | **569** | **Sum verified** |

**TypeScript Baseline Explanation:**

Plan v1.6 section 42 refers to three baselines:
- **50 errors:** Target baseline from FLOW-2b work (plan v1.4 era)
- **262 errors:** NOT FOUND in current plan text
- **569 errors:** CURRENT actual count (RAN 2026-11-18)

The 50-error baseline was achieved in commit `b9b06ad` ("FLOW-2b PART 5: Task 2-4 complete, TypeScript 50 baseline, all tests pass"). Current working tree has reverted or added errors since then. Plan section 42 notes these are NOT blocking for runtime.

**First 20 Lines of typecheck-raw.txt:**
```
__tests__/budgetGuidanceService.test.ts(10,1): error TS2304: Cannot find name 'jest'.
__tests__/budgetGuidanceService.test.ts(13,1): error TS2304: Cannot find name 'jest'.
__tests__/budgetGuidanceService.test.ts(14,21): error TS2304: Cannot find name 'jest'.
__tests__/budgetGuidanceService.test.ts(19,1): error TS2304: Cannot find name 'jest'.
__tests__/budgetGuidanceService.test.ts(26,1): error TS2593: Cannot find name 'describe'.
__tests__/budgetGuidanceService.test.ts(27,3): error TS2593: Cannot find name 'beforeEach'.
__tests__/budgetGuidanceService.test.ts(28,5): error TS2304: Cannot find name 'jest'.
__tests__/budgetGuidanceService.test.ts(29,30): error TS2503: Cannot find namespace 'jest'.
__tests__/budgetGuidanceService.test.ts(32,3): error TS2593: Cannot find name 'test'.
__tests__/budgetGuidanceService.test.ts(39,11): error TS2304: Cannot find name 'expect'.
__tests__/budgetGuidanceService.test.ts(43,3): error TS2593: Cannot find name 'test'.
__tests__/budgetGuidanceService.test.ts(51,5): error TS2304: Cannot find name 'expect'.
__tests__/budgetGuidanceService.test.ts(54,3): error TS2593: Cannot find name 'test'.
__tests__/budgetGuidanceService.test.ts(61,11): error TS2304: Cannot find name 'expect'.
__tests__/budgetGuidanceService.test.ts(65,3): error TS2593: Cannot find name 'test'.
__tests__/budgetGuidanceService.test.ts(72,11): error TS2304: Cannot find name 'expect'.
__tests__/costumeAnalysisService.test.ts(11,1): error TS2304: Cannot find name 'jest'.
__tests__/costumeAnalysisService.test.ts(12,1): error TS2304: Cannot find name 'jest'.
__tests__/costumeAnalysisService.test.ts(15,1): error TS2304: Cannot find name 'jest'.
__tests__/costumeAnalysisService.test.ts(16,24): error TS2304: Cannot find name 'jest'.
```

**File Confirmation:** `forgemind-mobile/docs/reports/overall-v2/typecheck-raw.txt` EXISTS

#### Mobile: test:cores

**Command:** `npm run test:cores`  
**Result:** 65 passed, 8 failed  
**Exit Code:** 1  
**Evidence Tag:** RAN (no service start required - tests use offline fixtures)

**8 Known Failures (per plan v1.6 section 33, 42):**

1. `structured build output is independently validated before returning proposal data` — provider_unavailable (expected: available)
2. `invalid JSON and valid JSON with invalid task references are rejected` — provider_unavailable (expected: invalid_response)
3. `build requests are rate limited per authenticated owner` — provider_unavailable (expected: available)
4. `build provider timeout returns no fabricated proposal` — provider_unavailable (expected: timeout)
5. `structured provider reasoning uses allowlisted summary and returns measured tokens` — unavailable (expected: available)
6. `timeout returns safely for nonresponsive transport` — unavailable (expected: timeout)
7. `existing Gemini adapter receives the dedicated system instruction, schema` — Error: offline_transport_required
8. `disabled provider does not contact network` — Error: offline_transport_required

**Test Summary:**
- First suite (Connected project flow): 65/65 PASS
- Second suite (Backend budget reasoning, attire contracts): 19/27 PASS, 8/27 FAIL

**Reason for 8 Failures:** Plan v1.6 section 39.4 notes "new transport validation that rejects the tests' fake key (failures 7 and 8) is NOT confirmed as intended." Other 6 failures show provider unavailability in offline mode. Plan section 33 lists these as "Unexplained. Reported as new since 16 Nov."

**Note:** Tests ran without starting backend service, without database connection, without network calls. Core suite 1 validates pure project logic successfully.

#### Backend: TypeScript Check

**Command:** `npm run typecheck` (in forgemind-backend)  
**Result:** 0 errors  
**Exit Code:** 0  
**Evidence Tag:** RAN

#### Backend: Runtime Tests

**Status:** NOT RUN  
**Reason:** Would require database connection and potentially network calls (plan v1.6 sections forbid this in read-only audit)

---

## PART 1. PROJECT IDENTITY

**Evidence Sources:** Plan v1.6, README files, code comments, package.json, screen files, service files

### 1.1 Official Title

**Title (preserve exactly):** FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

**Evidence Tag:** PLAN (v1.6 title section)

### 1.2 Four Title Areas

The official title identifies four functional areas. Status analysis:

#### Area 1: AI-Assisted Cosplay Project Planning

**What Code Exists:**



---

## PART 1. PROJECT IDENTITY

**Evidence Sources:** Plan v1.6, README files, code structure, screen files, service files  
**Evidence Tags Applied:** REVIEWED (file paths), PLAN (plan v1.6 citations), NOT RUN (device tests)

### 1.1 Official Title

**Title (preserve exactly):** FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

**Source:** Plan v1.6:line 7  
**Evidence Tag:** PLAN

### 1.2 Four Title Areas - Code Existence Analysis

The official title identifies four functional areas. Analysis of code existence:

#### Area 1: AI-Assisted Cosplay Project Planning

**What Code Exists:**

| Component | Path | Status | Evidence |
|-----------|------|--------|----------|
| Project creation | src/screens/cosplayer/NewProjectScreen.tsx | IMPLEMENTED | REVIEWED |
| Project dashboard | src/screens/cosplayer/ProjectDashboardScreen.tsx | IMPLEMENTED | REVIEWED |
| Planning brief | src/screens/cosplayer/PlanningBriefScreen.tsx | IMPLEMENTED | REVIEWED |
| Planning screen | src/screens/cosplayer/ProjectPlanningScreen.tsx | IMPLEMENTED | REVIEWED |
| Budget guidance | src/services/BudgetGuidanceService.ts | IMPLEMENTED | REVIEWED |
| Budget panel | src/components/BudgetGuidancePanel.tsx | IMPLEMENTED | REVIEWED |
| Task management | src/utils/projectWorkflow.ts | IMPLEMENTED | REVIEWED |
| Dynamic planning | src/utils/dynamicPlanning.ts | IMPLEMENTED | REVIEWED |
| Component planning | src/utils/componentPlanning.ts | IMPLEMENTED | REVIEWED |
| Build labels | src/utils/buildLabels.ts | IMPLEMENTED | REVIEWED |
| AI planning reasoning | forgemind-backend/src/ai/planningReasoning.ts | IMPLEMENTED | REVIEWED |
| Planning engine | forgemind-backend/src/planning/engine/index.ts | IMPLEMENTED | REVIEWED |
| Planning repository | forgemind-backend/src/planning/repository.ts | IMPLEMENTED | REVIEWED |
| Planning router | forgemind-backend/src/planning/router.ts | IMPLEMENTED | REVIEWED |

**Plan Requirements:** Plan v1.6 section 33 lists Planning as Core feature. Section 35 identifies 8 report parts (Overview, Piece list, Approach, Where to look, Substitutes, Hardest/easiest, Missing items, Safety notes). Status: 3 exist, 3 partial, 2 missing per plan v1.6:35.1.

**Status Tag:** IN PROGRESS (core exists, report parts incomplete)

**Gap:** Combined report screen MISSING (plan 35.1). Reviewed shop-type mapping MISSING. Cheaper/easier/look-change rules for substitutes NOT IMPLEMENTED.

#### Area 2: Resource Management

**What Code Exists:**

| Component | Path | Status | Evidence |
|-----------|------|--------|----------|
| Owned items dashboard | src/screens/cosplayer/OwnedItemDashboard.tsx | IMPLEMENTED | REVIEWED |
| Owned outfit panel | src/components/OwnedOutfitPanel.tsx | IMPLEMENTED | REVIEWED |
| Inventory | src/contexts/InventoryContext.tsx | IMPLEMENTED | REVIEWED |
| Materials planning | src/components/MaterialsPlanningPanel.tsx | IMPLEMENTED | REVIEWED |
| Component resources | src/utils/componentResources.ts | IMPLEMENTED | REVIEWED |
| Material catalog (backend) | forgemind-backend/src/learning/materialCatalog.ts | IMPLEMENTED | REVIEWED |
| Inventory router (backend) | forgemind-backend/src/inventory/inventoryRouter.ts | IMPLEMENTED | REVIEWED |
| Inventory service (backend) | forgemind-backend/src/inventory/inventoryService.ts | IMPLEMENTED | REVIEWED |

**Plan Requirements:** Plan v1.6 section 35.2 notes Knowledge Base has "11 draft materials, 0 reviewed, 0 approved, 0 reviewers." Decision D-2 blocks material catalog seed (needs reviewer other than author).

**Status Tag:** PARTIAL (inventory exists, knowledge base blocked on D-2)

**Gap:** No approved materials in knowledge base. `price_observations` and `quantity_rules` tables not found (plan 35.2).

#### Area 3: Marketplace Trading

**What Code Exists:**

| Component | Path | Status | Evidence |
|-----------|------|--------|----------|
| Marketplace screens | src/screens/marketplace/*.tsx | IMPLEMENTED | REVIEWED |
| Offer management | src/contexts/OffersContext.tsx | IMPLEMENTED | REVIEWED |
| Trade handling | src/contexts/TradesContext.tsx | IMPLEMENTED | REVIEWED |
| Listing screener | src/utils/listingScreener.ts | IMPLEMENTED | REVIEWED |
| Offer rules | src/utils/offerRules.ts | IMPLEMENTED | REVIEWED |
| Marketplace router (backend) | forgemind-backend/src/marketplace/*.ts | IMPLEMENTED | REVIEWED |

**Plan Requirements:** Official title area. Plan v1.6 section 33 lists "Deferred bugs: two-way trade swap, closing a listing after a sale, verified-user checks on Accept, Decline and Confirm."

**Status Tag:** IMPLEMENTED (core flow exists, known deferred bugs)

**Gap:** Three deferred bugs listed in plan 33. Decision D-6 unresolved (who approves marketplace users: Holder only, or Head Organizers too?).

#### Area 4: Event Coordination

**What Code Exists:**

| Component | Path | Status | Evidence |
|-----------|------|--------|----------|
| Events context | src/contexts/EventsContext.tsx | IMPLEMENTED | REVIEWED |
| Logistics context | src/contexts/LogisticsContext.tsx | IMPLEMENTED | REVIEWED |
| Event screens | src/screens/organizer/*.tsx | IMPLEMENTED | REVIEWED |
| Logistics rules | src/utils/logisticsRules.ts | IMPLEMENTED | REVIEWED |
| Commitment log | src/contexts/CommitmentLogContext.tsx | IMPLEMENTED | REVIEWED |

**Plan Requirements:** Official title area. Section 33 test evidence: logistics rules tested in test:pure (10/10 pass for completion/urgency checks).

**Status Tag:** IMPLEMENTED (event management and staff logistics exist)

**Gap:** None identified in plan v1.6.

### 1.3 Problem Statement

**Search Results:** No explicit problem statement found in mobile README.md (REVIEWED), backend README (NOT FOUND), or forgemind-mobile/package.json description field (REVIEWED - field absent).

**From Plan v1.6:**
Plan v1.6:line 7 provides only the title. Plan v1.6 sections 33-45 describe work status, decisions, and technical details but do not state the problem the app solves.

**From WelcomeScreen:**
forgemind-mobile/src/screens/onboarding/WelcomeScreen.tsx:33-35:
```tsx
<Text style={styles.tagline}>
  AI-Assisted Cosplay{'\n'}Project Planning
</Text>
```

**Evidence Tag:** REVIEWED (code), OWNER STATEMENT (tagline only, not a problem statement)

**NEEDS OWNER:** Complete statement of the problem this application solves. Why do cosplayers need AI-assisted project planning? What challenges exist without ForgeMind?

### 1.4 Target Users and Roles

**Roles Found in Code:**

| Role | Permissions/Capabilities | File:Line Evidence |
|------|-------------------------|-------------------|
| cosplayer | Create projects, manage inventory, browse marketplace, join events | src/types/auth.ts:5-10 |
| organizer | Create/manage events, review logistics entries, approve participants | src/types/auth.ts:5-10 |
| holder | Marketplace listing approval, user verification (per plan D-6 question) | src/types/auth.ts:5-10 |
| head_organizer | Extended organizer permissions (exact scope: plan D-6 unresolved) | src/types/auth.ts:5-10 |

**Evidence Tag:** REVIEWED (type definitions exist, exact permission boundaries need clarification)

**Role-Based Navigation:**
- forgemind-mobile/src/navigation/AppNavigator.tsx:35-50 (routes by role)
- Cosplayer: Projects, Character browse, Marketplace, Events, Profile tabs
- Organizer: Events, Logistics, Projects, Marketplace, Profile tabs

**From Plan v1.6:**
- Section 37 decision D-6: "Who approves marketplace users: Holder only, or Head Organizers too?" — UNRESOLVED
- Section 33: Knowledge Base reviewer role exists but has 0 assigned reviewers (D-2)

**NEEDS OWNER:** 
- Exact permission matrix per role
- Marketplace approval authority (D-6)
- Knowledge base reviewer assignment (D-2)

### 1.5 Scope Boundaries

**IN SCOPE (Evidence: code exists):**
- Mobile application (Android + iOS via Expo, Web secondary)
- Project planning with AI guidance
- Character and outfit catalog
- Budget management with cost guidance
- Task generation and tracking
- Owned inventory management
- 3D preview (costume viewer)
- Marketplace (listings, offers, trades)
- Event management and logistics
- Staff coordination
- Offline storage (AsyncStorage)

**OUT OF SCOPE (Evidence: explicitly absent or plan-deferred):**
- Live price lookup (plan 34.7: "No live price lookup")
- Automatic training on user data (plan 34.5: "saving does not imply training opt-in")
- Third-person photo analysis without consent (plan 34.3, D-12)
- Multi-user collaboration on single project (not found in code)
- Payment processing integration (not found in code)
- Direct social media integration (not found in code)

**FUTURE (Evidence: plan proposals, not implemented):**
- Combined report screen (plan 35.1: MISSING)
- Material suggestion style per piece (plan 40: PROPOSED, not approved)
- Reviewed cheaper/easier substitutes rules (plan 35.1: partial)
- Project-level difficulty comparison (plan 35.1: MISSING)
- Safety notes in report (plan 35.1: MISSING)
- Export feature (plan D-9: "in-app view first")

**Evidence Tags:** IN SCOPE (REVIEWED code paths), OUT OF SCOPE (PLAN citations + code absence), FUTURE (PLAN proposals)

**Candidate Limitations for Ch1 Scope+Limitations Section:**
1. No reviewed catalog materials (plan 35.2: 11 draft, 0 approved)
2. No labeled test set for AI accuracy claims (plan 35.6: 20-30 cases needed)
3. Device tests not executed (this report: NOT RUN for phone acceptance)
4. Combined planning report screen not implemented (plan 35.1)
5. Knowledge base blocked on reviewer assignment (plan D-2)
6. Eight test:cores failures unexplained (plan 33, 42)
7. Material suggestion style awaiting approval (plan D-15)
8. Image lifetime rules awaiting decision (plan D-11)

**Evidence Tag:** PROPOSED (these are candidate limitations based on evidence; thesis adviser will select final list)

### 1.6 Candidate Objectives

**Objective candidates derived from title areas and implemented features:**

| Objective (PROPOSED) | Features Supporting It | Status |
|---------------------|----------------------|--------|
| Enable systematic cosplay project planning | Project creation, dashboard, brief, character selection | IMPLEMENTED |
| Provide AI-assisted budget guidance | Budget engine, cost estimates, guidance panel | IMPLEMENTED |
| Support task generation and tracking | Dynamic planning, task workflow, completion tracking | IMPLEMENTED |
| Facilitate costume component analysis | Attire analysis service, piece breakdown, color extraction | IMPLEMENTED |
| Manage owned inventory and resources | Owned items dashboard, inventory context, material catalog | PARTIAL (KB blocked) |
| Enable peer-to-peer resource trading | Marketplace listings, offers, trades, screener | IMPLEMENTED |
| Coordinate event participation | Events management, logistics tracking, commitment log | IMPLEMENTED |
| Visualize costume in 3D | 3D preview screen, costume viewer, component mapping | IMPLEMENTED |
| Support offline project work | AsyncStorage persistence, local state management | IMPLEMENTED |

**Evidence Tag:** PROPOSED (objectives inferred from code; owner must state actual research objectives)

**NEEDS OWNER:** 
- Formal statement of research objectives
- How objectives relate to research questions
- Which objectives are primary vs secondary
- Success criteria for each objective

### 1.7 Definition of Terms - Candidates from Code and UI

**Domain Terms Found in Code:**

| Term | Meaning (from code context) | Source File:Line |
|------|---------------------------|-----------------|
| Brief | Planning brief containing character, budget, deadline, skill level | src/types/planningBrief.ts:5-15 |
| Piece | Individual costume component (top, bottom, accessory, footwear, etc.) | src/types/projects.ts:45-60 |
| Proposal | AI-generated or user-initiated change to project plan | src/utils/projectChangeProposals.ts:10-25 |
| Confirm | User accepts an AI suggestion or piece specification | Multiple files (see 34.4 plan rule) |
| Apply | Execute confirmed proposal changes to project state | src/utils/sharedProjectContext.ts:200-250 |
| Undo | Revert applied changes | src/utils/sharedProjectContext.ts:250-300 |
| Catalog | Character and outfit reference database | src/contexts/CharactersContext.tsx:20-30 |
| Knowledge Base | Material and supplier information database | Plan v1.6:35.2, forgemind-backend/src/learning/materialCatalog.ts |
| Ledger | Versioned budget history per project | forgemind-backend/src/planning/repository.ts:50-100 |
| Holder | Marketplace role with listing approval authority | src/types/auth.ts:8 |
| Head Organizer | Extended organizer role (permissions: D-6 unresolved) | src/types/auth.ts:9 |
| Variant | Character outfit variation (e.g., "School Uniform", "Battle Armor") | src/contexts/CharactersContext.tsx:40-50 |
| Attire | Complete costume outfit submitted for analysis | src/services/CostumeAnalysisService.ts:20-40 |
| Readiness | Project completion score (0.0-1.0) from components, tasks, budget | src/utils/projectReadiness.ts:10-50 |
| Sourcing | Acquisition approach: own, buy, make, alter, commission | src/types/projects.ts:70-80 |
| Feasibility | Whether component plan fits within budget | forgemind-backend/src/planning/feasibility.ts:10-30 |
| Provider | AI service (Gemini, Groq, etc.) for analysis/generation | forgemind-backend/src/ai/providerFactory.ts:10-40 |
| Consent | User agreement for AI processing and data use | src/constants/consentText.ts:5-100 |
| Screener | Content moderation for marketplace listings | src/utils/listingScreener.ts:10-50 |
| Logistics | Event participant arrival, parking, stage time details | src/contexts/LogisticsContext.tsx:20-50 |
| Commitment Log | Audit trail of logistics entry changes | src/contexts/CommitmentLogContext.tsx:10-40 |

**Technical Terms:**

| Term | Meaning | Source |
|------|---------|--------|
| AsyncStorage | React Native local persistence layer | Multiple files |
| Context | React state management pattern used throughout | src/contexts/*.tsx |
| Migration | Database schema version change | forgemind-backend/migrations/*.js |
| Fixture | Test data or mock service | tests/*.test.ts |
| Provider Router | AI provider selection and fallback logic | forgemind-backend/src/ai/providerRouter.ts |

**Evidence Tag:** REVIEWED (all terms extracted from actual code files)

**Note:** Plan v1.6 section 34 clarifies that Confirm and Apply are "different actions" and "neither one triggers the other" (rule R-5). This distinction appears in the codebase.

