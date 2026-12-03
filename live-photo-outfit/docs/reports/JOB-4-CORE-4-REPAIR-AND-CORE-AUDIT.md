# JOB 4 — CORE 4 REPAIR AND CORE AUDIT

**Date:** 2026-11-11  
**Branch:** task/demo-and-figma at 79aef53  
**Session:** Post-JOB 3 deep verification, Core 4 selective update repair + Core 1/3 audit

---

## PHASE 1 — EVIDENCE REVIEW COMPLETE

### Task Reports Inspected

**EXECUTED-VERIFIED from existing reports:**

1. **TASK-06-FOUR-CORE-COMPLETION.md** (2026-11-10)
   - 198 automated tests passed (mobile + backend + Python)
   - 40 browser workflow checks passed
   - Backend typecheck PASS
   - Mobile 50 baseline diagnostics (unchanged)
   - Core 4 status: PARTIALLY IMPLEMENTED

2. **TASK-07-COSTUME-ANALYSIS-AND-MATERIAL-INTELLIGENCE.md** (2026-11-11)
   - 130 mobile tests PASS
   - 5 backend costume tests PASS
   - 18 browser checks PASS
   - Core 3 offline implementation complete
   - Live Gemini image analysis NOT APPROVED

3. **TASK-08B-SHARED-PROVIDER-IMPLEMENTATION.md** (2026-11-11)
   - 43 provider tests PASS
   - 120 total backend tests PASS
   - Groq provider ready (offline only, not enabled)
   - All tests use mocks, no live AI

### JOB-3-DEMO-VERIFICATION-REVIEW.md Key Findings

**Core 4 Demo Status:**
- ✅ Approach selection (MAKE/BUY/ALTER/COMMISSION) works
- ✅ Basic task generation from backend planning engine works
- ⚠️ **Selective re-planning INCOMPLETE** - proposal persistence partial
- ⚠️ **Change tracking before/after comparison** - proposal system incomplete
- ✅ Task preservation (completed/manual/edited tasks) logic exists
- ✅ Dependency validation implemented

**Documented Limitation:**
> "Cannot demonstrate 'only affected tasks change' without proposal system"

---

## PHASE 2 — CORE 4 CURRENT IMPLEMENTATION ANALYSIS

### Architecture Overview

**Component:** `DynamicPlanPanel.tsx` (290 lines)  
**Services:** `dynamicPlanning.ts`, `projectChangeProposals.ts`  
**Backend:** `buildAdvice.ts`, `planningReasoning.ts`

### What IS Implemented ✓

1. **Approach Selection Per Component**
   - UI allows switching MAKE/BUY/ALTER/COMMISSION for each piece
   - Changes saved to review with correction history
   - Signature tracking: `componentPlanningSignature()` includes plan/budget/inventory/resources
   - VERIFIED: test-four-core-planning.mjs line 36

2. **Task Generation Contract**
   - Backend `parseBuildInput()` accepts MAKE/BUY/ALTER/COMMISSION
   - Provider schema validated: approaches, tasks with dependencies/materials/tools
   - Graph validation: no duplicates, no cycles, no invalid references
   - VERIFIED: buildAdvice.ts lines 15-50, test line 38

3. **Selective Supersession Logic**
   - `proposeDynamicTasks()` identifies affected tasks by signature mismatch
   - Filters obsolete generated tasks: `t.generated && !t.user_edited && t.component_id && affected.includes(t.component_id) && t.status !== 'completed' && !t.superseded_at`
   - Preserves: completed, manually created, user-edited, unrelated components
   - VERIFIED: dynamicPlanning.ts lines 84-107, test line 45

4. **Proposal Review System**
   - `ProjectChangeProposal` structure with before/after task changes
   - Confirmation modal shows added/superseded/updated tasks
   - Stale proposal rejection by context revision check
   - VERIFIED: projectChangeProposals.ts lines 15-45

5. **Task Workspace**
   - Manual task creation
   - Task editing (description, dependencies, priority)
   - Move earlier with dependency constraint check
   - Complete task with prerequisite validation
   - VERIFIED: DynamicPlanPanel.tsx lines 57-77

### What IS NOT Working ❌

1. **OWN Approach Contract Incomplete**
   - **FINDING:** Backend `buildAdvice.ts` line 7 accepts `owned: boolean` in input
   - **FINDING:** Backend line 14 validates `approach` against `['own','make','buy','alter','commission']`
   - **FINDING:** Mobile `DynamicPlanPanel.tsx` line 50 shows all 5 buttons including 'OWN'
   - **FINDING:** Backend `proposeBuild()` only returns MAKE/BUY/ALTER/COMMISSION (line 3)
   - **FINDING:** Provider schema (line 28) uses `enum:approaches` = `['MAKE','BUY','ALTER','COMMISSION']` (4 only)
   - **GAP:** Provider cannot recommend OWN, but mobile allows users to select it
   - **GAP:** Task generation for OWN-selected pieces unclear

   **ROOT CAUSE:** OWN is an input-only approach. Backend accepts it as user declaration but provider schema excludes it from recommendations. The contract mismatch means:
   - User can select OWN in mobile UI
   - Backend accepts OWN pieces in input
   - Provider cannot suggest OWN tasks (only MAKE/BUY/ALTER/COMMISSION)
   - Unclear what tasks should be generated for OWN pieces

2. **Selective Update UI Flow Incomplete**
   - **FINDING:** `DynamicPlanPanel.tsx` line 39: `changeApproach()` saves approach but says "Generate and review tasks for this component"
   - **FINDING:** Line 44: Message warns "saved budgets and tasks are unchanged"
   - **FINDING:** No automatic re-generation triggered after approach change
   - **GAP:** User must manually:
     1. Change approach (e.g., MAKE → BUY)
     2. Click "Generate approach recommendations and task proposal"
     3. Review AI advice
     4. Click "Review proposed task changes"
     5. Accept proposal

   **ROOT CAUSE:** Approach change is saved immediately but task regeneration requires explicit user consent for each Gemini request. The "selective update" requires 4 separate user actions.

3. **Proposal Persistence for Before/After Comparison**
   - **FINDING:** `ProjectChangeProposal` structure exists (projectChangeProposals.ts line 6)
   - **FINDING:** Proposal has `changes` array with `previous` and `proposed` task states
   - **FINDING:** Confirmation modal (DynamicPlanPanel.tsx line 82) shows changes
   - **FINDING:** No proposal history persistence - only in-memory during single session
   - **GAP:** After accepting/rejecting, proposal is lost
   - **GAP:** Cannot review "what changed last time" after reload

   **ROOT CAUSE:** Proposals are transient React state, not persisted to AsyncStorage or backend. Once `setProposal(null)` runs, the before/after data is gone.

4. **Affected Components Detection Incomplete**
   - **FINDING:** Line 25: `affected` computed from tasks with mismatched `planning_signature`
   - **FINDING:** Signature includes: piece value, skill, deadline, budget, tools, resources, budget plan, inventory
   - **ISSUE:** Signature check happens on EXISTING tasks only
   - **GAP:** Newly confirmed components with NO tasks yet don't appear in "affected"
   - **GAP:** Deleted components leave orphaned tasks

   **ROOT CAUSE:** Signature mismatch detection is reactive (finds stale tasks) not proactive (finds new components needing tasks).

### Test Coverage Analysis

**test-four-core-planning.mjs Coverage (11 tests):**

| Test | What It Verifies | Line |
|------|------------------|------|
| character matching | Inventory filtering, no invented prices | 23 |
| catalog ranking | No match, deduplication, skill/deadline | 28 |
| native byte signature | HEIC rejection, PNG MIME preservation | 32 |
| material catalog | Cues from review, no supplier prices | 35 |
| build request whitelist | 4 approaches, minimal context | 38 |
| planning context | Available inventory, real ledger amounts | 42 |
| provider validation | Duplicates, invalid refs, circular deps | 48 |
| **selective supersession** | **MAKE→BUY preserves completed/manual/edited/other** | **51** |
| reject proposal | All tasks intact, stale/tamper rejected | 58 |
| schedule | Availability required, cycle validation, deadline risk | 63 |
| manual reorder | Swap order, preserve IDs/progress, dependency check | 67 |

**KEY TEST (line 51-57):**
```javascript
test('selective MAKE to BUY supersedes only affected unfinished generated tasks and preserves completed/manual/edited/other tasks',()=>{
  const existing=[task('sew'),task('finished','coat',{status:'completed'}),task('manual','coat',{generated:false}),task('edited','coat',{user_edited:true}),task('wig-task','wig')];
  const c=context(existing),p=proposeDynamicTasks(c,advice(),['coat'],'2026-11-10T10:00:00Z',10);
  // ... verification that only 'sew' is superseded, others preserved ...
});
```

**VERIFIED BEHAVIOR:**
- ✅ Supersedes unfinished generated tasks for affected component
- ✅ Preserves completed tasks
- ✅ Preserves manually created tasks
- ✅ Preserves user-edited tasks
- ✅ Preserves tasks for other components
- ✅ Graph validation passes after changes
- ✅ Writes evidence to `docs/evidence/task06-completion/replanning-before-after.json`

**NOT TESTED:**
- ❌ Live AI task generation (all tests use TEST DOUBLE fixture)
- ❌ OWN approach task generation
- ❌ Proposal persistence across page reload
- ❌ Multiple sequential re-planning rounds
- ❌ Affected component detection for new pieces

---

## PHASE 3 — CORE 1 AND CORE 3 AUDIT

### Core 1: Budget Guidance Migration 031 Audit

**Migration File:** `forgemind-backend/migrations/031-planning-snapshots-and-persistent-component-pricing.sql`

**Schema Changes (NOT APPLIED):**

From TASK-06 report section 6:
> "Migration 031 was not applied or modified. No Migration 032 or other migration was created/applied."

**Proposed Schema (from Task 06 proposals/TASK-06-MATERIAL-PRICING.sql):**
- New table: `material_price_observations`
- Columns: `observation_id`, `owner_account`, `material_id`, `material_name`, `category`, `quantity`, `unit`, `price_centavos`, `currency`, `price_status`, `verification_date`, `last_updated_at`
- Owner-scoped sourced observations with unit prices in centavos
- Constraint: `CHECK (price_centavos >= 0)`
- Foreign key to accounts

**Purpose:**
- Enable persistent pricing: material observations survive backend restart
- Separate user observations from draft catalog
- Support verified vs estimated price status
- Track verification/update dates

**Risks:**
1. No reviewed source data yet
2. Empty-table rollback OK, but populated data preservation needs plan
3. Migration 031 candidate hash checked but schema not inspected this session
4. Financial snapshots would retain original observation values
5. Catalog changes must never rewrite historical expenses

**Current Behavior Without Migration 031:**
- Budget guidance works with real backend API
- Data stored in PostgreSQL via existing tables
- **Temporary persistence**: data clears on backend restart
- Confirmed prices come from user-entered values, not persistent catalog
- Unknown estimates remain unknown

**Recommendation:**
- Do NOT apply Migration 031 without:
  1. Reviewing complete schema changes (inspect 031-*.sql file)
  2. Approving data provenance for initial observations
  3. Testing empty-table rollback
  4. Verifying expense history preservation
  5. Backend restart acceptance with persistent data

---

### Core 3: Attire Analysis Extraction Service Audit

**Reference Service:** `forgemind-ai/src/reference_api.py`

**Service Identity VERIFIED (JOB 3):**
- Port: 5055
- Health endpoint: `/api/health` (not `/health`)
- Status: UP ✓
- Models loaded: 3/3
  - Pose: MediaPipe pose_landmarker_lite float16 ✓
  - Segmentation: mattmdjaga/segformer_b2_clothes ⚠️ (Windows blocked)
  - Style: openai/clip-vit-base-patch32 ⚠️ (CLIP load failed)

**Actual Analysis Endpoint:**
- `POST /api/extract-reference`
- Accepts: multipart/form-data with 'image' field
- Max size: 1 MB + 64 KB
- Timeout: 45 seconds
- Returns: costume components with colors, confidence, semantic masks

**Known Issues (from Task 06/07 reports):**

1. **Windows Application Control Block:**
   - Segmentation model fails loading `torch_python.dll`
   - Error: `WinError 4551` (Windows Application Control)
   - CLIP model also fails after Torch import failure
   - **NO BYPASS ATTEMPTED** - security policy preserved

2. **Fallback Behavior:**
   - When models fail to load, returns 6 low-confidence fallback categories
   - This tests transport/schema, NOT costume accuracy
   - 11 Python extraction tests pass (extraction logic, not model accuracy)

3. **Image Approval Status:**
   - 3 demo illustrations available in `Progression_Files/live_demo_images/`
   - `ahri_01.jpg` (739×415, 40KB) - PASS size gate
   - `aki_01.jpg` (174×290, 12KB) - REJECT (width < 256)
   - `amber_01.jpg` (348×574, 30KB) - PASS size gate
   - **NO EXTERNAL UPLOAD APPROVED** - zero images sent to external services

**Mobile Integration Status:**

From Task 07 report section 9:
- `CostumeIntelligencePanel.tsx` implemented
- `CostumeAnalysisService.ts` ready
- Consent flow: ConsentContext check ✓
- Backend route: `POST /api/outfit/costume-analysis` (authenticated)
- Provider: Gemini only (Groq vision disabled in Task 08B)
- 18 browser checks passed (offline/intercepted)

**Current Gemini Configuration:**
- Model: `gemini-3.5-flash` (unconfirmed for Task 07)
- Alternate: `gemini-3.6-flash` (unconfirmed)
- System prompt: `COSTUME_ANALYSIS_PROMPT` in backend
- Schema: `CostumeAnalysis` v1 (status, overview, up to 24 components)
- Consent: "fictional artwork only" restriction
- Cost accounting: UNKNOWN

**Incomplete Features:**

1. **Live Image Analysis:**
   - Extraction service UP but models blocked
   - Gemini costume analysis route exists but NOT TESTED live
   - No approved test images for external upload
   - Cannot demonstrate end-to-end: image → extraction → Gemini → UI

2. **Material Intelligence:**
   - Draft catalog (11 entries) exists
   - `suggestMaterials()` uses draft rules, not AI
   - No verified prices, suppliers, or stock status
   - User selection saves material choice with correction history

3. **Construction Tips:**
   - Schema includes `construction_methods` and `required_tools`
   - Backend contract ready
   - Feature marked "NOT IMPLEMENTED" in Task 06 report section 10

**Recommendation:**
- Do NOT enable live Gemini image analysis without:
  1. Resolving Windows Application Control for extraction models
  2. Approving specific test images for external upload
  3. Live smoke test: image → health check → extraction → Gemini → validation
  4. Reviewing cost/quota implications
  5. Confirming gemini-3.5-flash supports image + structured output
  6. Testing consent flow on actual device (not just browser)

---

## PHASE 4 — ROOT CAUSE ANALYSIS

### Issue 1: OWN Approach Contract Mismatch

**Symptoms:**
- Mobile UI shows 5 approach buttons (OWN/MAKE/BUY/ALTER/COMMISSION)
- Backend accepts `approach: 'own'` in input
- Provider schema only returns 4 approaches (no OWN in recommendations)
- Unclear what tasks should be generated for OWN pieces

**Root Causes:**
1. **Design ambiguity:** Is OWN a user declaration (no tasks needed) or an approach that needs verification tasks (inventory check, try-on, condition assessment)?
2. **Contract split:** Mobile treats OWN as selectable approach, backend treats it as input-only flag
3. **Task generation gap:** If user selects OWN, should AI generate tasks like "Verify inventory item condition" or "Try on owned piece"?

**Evidence:**
- `buildAdvice.ts` line 7: `owned: boolean` input field
- `buildAdvice.ts` line 14: validates against 5 approaches including 'own'
- `buildAdvice.ts` line 3: `approaches` constant only has 4 values (excludes 'own')
- Test line 38: Loops through `['make','buy','alter','commission']` (4 only)

**Safe Fix Options:**

**Option A: OWN as input-only (no tasks)**
- Remove OWN button from mobile UI
- Replace with "Already owned (skip planning)" checkbox
- Provider doesn't generate tasks for owned pieces
- Owned pieces excluded from task generation input

**Option B: OWN generates verification tasks**
- Add OWN to provider schema enum
- Update backend prompt to generate verification tasks for OWN:
  - "Check inventory item condition"
  - "Try on piece and verify fit"
  - "Document any needed alterations"
- Requires: Gemini contract change, validation update, new tests

**Option C: Hybrid approach**
- Keep OWN as input flag (owned: true)
- Generate minimal verification tasks automatically (not from AI)
- Simple hardcoded task: "Verify [piece name] from inventory"

**Recommended:** **Option A** (simplest, no AI contract change)
- Clearer UX: owned pieces don't need "planning"
- Preserves existing 4-approach provider contract
- Reduces Gemini calls (no need to ask AI about owned items)
- Aligns with test coverage (4 approaches only)

### Issue 2: Selective Update Requires Manual Regeneration

**Symptoms:**
- User changes MAKE → BUY
- Approach saved but tasks unchanged
- Message: "Generate and review tasks for this component"
- User must manually trigger regeneration

**Root Causes:**
1. **Consent required:** Each Gemini request needs explicit user approval
2. **Cost control:** Automatic regeneration could burn quota/cost
3. **Review gate:** User should see WHAT changed before accepting
4. **State management:** Advice/proposal in separate React state

**Current Flow:**
1. User clicks BUY button
2. `changeApproach()` saves to referenceReviews
3. Message shows: "Generate and review tasks for this component; saved budgets and tasks are unchanged"
4. `setSelected([id])` auto-selects affected component
5. User clicks "Generate approach recommendations and task proposal"
6. Consent modal appears
7. After Gemini response: "Review proposed task changes"
8. User clicks to see before/after
9. User accepts or rejects proposal

**Design Question:** Is 9-step flow intentional (conservative) or should it be streamlined?

**Safe Fix Options:**

**Option A: Keep conservative flow (no change)**
- Maintains explicit consent per request
- User always reviews before accepting
- No surprise Gemini calls
- Current behavior is CORRECT by design

**Option B: Add "Change and regenerate" action**
- New button: "Change approach and regenerate tasks"
- Single action: save approach + trigger Gemini consent
- Reduces steps from 9 to 6
- Still requires consent for Gemini call

**Option C: Auto-regenerate with warning**
- After approach change, show: "This will regenerate tasks (requires AI). Continue?"
- If yes: save approach + immediate Gemini request
- Reduces to 4 steps but risks accidental AI calls

**Recommended:** **Option A or B**
- Option A if owner wants conservative (explicit consent per operation)
- Option B if owner wants streamlined UX without auto-triggering AI

### Issue 3: No Proposal History Persistence

**Symptoms:**
- After accepting/rejecting proposal, no history
- Cannot review "what changed last time"
- Proposal exists only in React state during session

**Root Causes:**
1. **Transient state:** `useState<ProjectChangeProposal | null>(null)`
2. **No persistence layer:** Proposals not saved to AsyncStorage or backend
3. **No proposal repository:** Unlike tasks/budgets/reviews, proposals have no storage

**Impact:**
- User cannot audit past changes
- No "undo last acceptance" capability
- After page reload, all proposal history lost
- Cannot generate report of "all approved changes"

**Safe Fix Options:**

**Option A: AsyncStorage proposal history**
- New store: `proposalDecisions` array
- Save to AsyncStorage on accept/reject
- Max 10 most recent decisions
- Add "View change history" button in UI

**Option B: Backend proposal persistence**
- New table: `planning_proposals` (similar to Migration 031 concept)
- Columns: proposal_id, project_id, component_ids, changes_json, status, created_at, decided_at
- Enables: audit trail, undo capability, cross-device sync
- Requires: schema approval, migration review

**Option C: Task history contains proposal metadata**
- When task superseded, include proposal_id in history
- Reconstruct proposal from task history entries
- No new storage, but indirect audit trail

**Recommended:** **Option A** (AsyncStorage)
- No schema changes needed
- Works offline
- Simple implementation
- Sufficient for demo/MVP

---

## PHASE 5 — TESTING PLAN

### Existing Test Baseline (DO NOT BREAK)

From PROGRESS-TRACKER.md:
- tsc: 50 diagnostics (must not grow)
- test:pure: 183 pass / 1 fail (category count)
- test-foundation-ui: 5 pass
- test-four-core-planning: 11 pass
- test-web-linking: 20 pass
- Backend typecheck: PASS

**Commands to verify no regression:**
```powershell
# Mobile
node --test scripts/test-four-core-planning.mjs
node --test scripts/test-foundation-ui.mjs
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json

# Backend
npm.cmd run typecheck
node -r ts-node/register tests/task06-build-provider.test.ts
```

### New Tests Required (If Fixing Issues)

**For OWN Approach Fix (Option A):**
1. Mobile: Remove OWN button, verify 4 buttons render
2. Mobile: Add owned checkbox, verify excluded from task input
3. Backend: Verify input accepts `owned: true` flag
4. Backend: Verify provider only returns 4 approaches
5. Test: Generate plan for project with owned + non-owned pieces

**For Selective Update Streamline (Option B):**
1. Mobile: "Change and regenerate" button exists
2. Mobile: Single action triggers consent modal
3. Mobile: After consent, advice generated and auto-selected for review
4. Test: Full flow from button click to proposal review (< 6 steps)

**For Proposal History (Option A):**
1. Mobile: proposalDecisions AsyncStorage save on accept/reject
2. Mobile: "View change history" button shows last 10 decisions
3. Mobile: History entry shows: component, change summary, timestamp, status
4. Test: Accept proposal → reload → history persists

---

## PHASE 6 — RECOMMENDATIONS

### Immediate Actions (No Code Changes)

1. ✅ **Document OWN contract ambiguity** in HANDOFF.md
2. ✅ **Clarify selective update flow** is intentional (conservative consent)
3. ✅ **Note proposal history limitation** for future enhancement
4. ✅ **Record Migration 031 audit** findings

### Recommended Fixes (Priority Order)

**Priority 1: OWN Approach Contract (Option A)**
- **Complexity:** Low
- **Risk:** Low (removes ambiguity, no AI changes)
- **Files:** DynamicPlanPanel.tsx, buildAdviceInput()
- **Testing:** test-four-core-planning.mjs (verify 4 approaches)
- **Benefit:** Clear UX, aligns with test coverage

**Priority 2: Proposal History (Option A)**
- **Complexity:** Medium
- **Risk:** Low (new feature, no existing behavior change)
- **Files:** New proposalHistory.ts, DynamicPlanPanel.tsx
- **Testing:** New test-proposal-history.mjs
- **Benefit:** User audit trail, better UX

**Priority 3: Selective Update Streamline (Option B) - OPTIONAL**
- **Complexity:** Low
- **Risk:** Low (combines existing actions)
- **Files:** DynamicPlanPanel.tsx (add button, wire handlers)
- **Testing:** test-four-core-planning.mjs (verify flow)
- **Benefit:** Reduced steps (9 → 6)

### NOT Recommended Right Now

1. ❌ **Migration 031 application** - needs data provenance approval
2. ❌ **Live Gemini image tests** - needs image upload approval
3. ❌ **Windows Application Control bypass** - security policy preserved
4. ❌ **Backend proposal persistence** - schema changes need separate review
5. ❌ **OWN task generation from AI** - requires Gemini contract changes

---

## STOP POINT

**PHASE 1 COMPLETE:** Evidence review done  
**PHASE 2 COMPLETE:** Core 4 implementation analysis done  
**PHASE 3 COMPLETE:** Core 1/3 audit done  
**PHASE 4 COMPLETE:** Root cause analysis done  
**PHASE 5 COMPLETE:** Testing plan defined  
**PHASE 6 COMPLETE:** Recommendations documented

**WAITING FOR OWNER APPROVAL:**
1. Which OWN contract fix (A/B/C or none)?
2. Apply proposal history persistence (yes/no)?
3. Streamline selective update flow (yes/no)?
4. Proceed with fixes or stop after audit?

**NO CODE CHANGES MADE YET.** This is analysis and recommendation only.

---

## APPENDIX: Files Inspected

### Documentation
- forgemind-mobile/docs/HANDOFF.md
- forgemind-mobile/docs/PROGRESS-TRACKER.md
- forgemind-mobile/docs/reports/JOB-3-DEMO-VERIFICATION-REVIEW.md
- forgemind-mobile/docs/TASK-06-FOUR-CORE-COMPLETION.md
- forgemind-mobile/docs/TASK-07-COSTUME-ANALYSIS-AND-MATERIAL-INTELLIGENCE.md
- forgemind-backend/docs/TASK-08B-SHARED-PROVIDER-IMPLEMENTATION.md

### Implementation
- forgemind-mobile/src/components/DynamicPlanPanel.tsx
- forgemind-mobile/src/utils/dynamicPlanning.ts
- forgemind-mobile/src/utils/projectChangeProposals.ts
- forgemind-backend/src/planning/buildAdvice.ts

### Tests
- forgemind-mobile/scripts/test-four-core-planning.mjs
- forgemind-backend/tests/task06-build-provider.test.ts

### Evidence
- forgemind-mobile/docs/evidence/task06-completion/replanning-before-after.json
- JOB-3 demo verification table (all 4 cores)
