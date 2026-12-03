# TASK 05: IMPLEMENTATION ROADMAP

**Document Version:** 1.0  
**Date:** 2025  
**Status:** Priority-Ordered Development Plan  
**Purpose:** Break down remaining ForgeMind development into small, reviewable coding-agent tasks

---

## DOCUMENT CONTROL

**Source Documents:**
- TASK-05-MASTER-TECHNICAL-SPECIFICATION.md (System requirements)
- TASK-05-EXISTING-VS-REQUIRED-MATRIX.md (Feature gaps)
- TASK-05-DATABASE-AND-API-ARCHITECTURE.md (Schema requirements)
- TASK-05-AI-CORE-INTERACTION.md (AI integration requirements)
- FORGEMIND AGENT FRAMEWORK.pdf (Framework priority order)

**Framework Priority Order (from AGENT FRAMEWORK):**
1. AI consent and privacy safeguards
2. Database changes (DB-3 / Migration 031)
3. Part 1 — Budget Guidance
4. Part 3 — Attire and Materials
5. Part 2 — Character Suggestion
6. Part 4 — Build Approach and Task Planning
7. Cleanup and UI label fixes
8. 3D work (parallel, lower priority)

---

## TABLE OF CONTENTS

1. [Development Phases Overview](#1-development-phases-overview)
2. [Phase 0: Pre-Implementation Verification](#phase-0-pre-implementation-verification)
3. [Phase 1: Migration 031 Application](#phase-1-migration-031-application)
4. [Phase 2: Shared Project Context](#phase-2-shared-project-context)
5. [Phase 3: AI Consent Framework](#phase-3-ai-consent-framework)
6. [Phase 4: Core 1 — Budget Guidance](#phase-4-core-1--budget-guidance)
7. [Phase 5: Core 3 — Attire Analysis (Hosting)](#phase-5-core-3--attire-analysis-hosting)
8. [Phase 6: Core 2 — Character Suggestion](#phase-6-core-2--character-suggestion)
9. [Phase 7: Core 4 — Build Approach & Task Planning](#phase-7-core-4--build-approach--task-planning)
10. [Phase 8: Integration Testing](#phase-8-integration-testing)
11. [Phase 9: iOS Compatibility](#phase-9-ios-compatibility)
12. [Phase 10: Production Deployment](#phase-10-production-deployment)

---

## 1. DEVELOPMENT PHASES OVERVIEW

### Implementation Strategy

**Principles:**
1. **Small tasks:** Each phase broken into 1-3 day coding-agent tasks
2. **Approval gates:** Stop for review after each phase
3. **Evidence-based:** Every task requires test evidence
4. **Device acceptance:** Browser tests alone are not sufficient
5. **No rebuilding:** Reuse existing working features
6. **Migration-first:** Database foundation before AI integration

### Dependency Graph

```
Phase 0 (Verification)
    │
    ↓
Phase 1 (Migration 031) ────────────────┐
    │                                    │
    ↓                                    │
Phase 2 (Shared Context) ────────┐      │
    │                             │      │
    ↓                             ↓      ↓
Phase 3 (AI Consent)          Phase 5 (Core 3 Hosting)
    │                             │
    ↓                             │
Phase 4 (Core 1: Budget) ────────┤
    │                             │
    ↓                             │
Phase 6 (Core 2: Character) ─────┤
    │                             │
    ↓                             │
Phase 7 (Core 4: Build Plan) ────┘
    │
    ↓
Phase 8 (Integration Testing)
    │
    ↓
Phase 9 (iOS Compatibility)
    │
    ↓
Phase 10 (Production Deployment)
```

### Current Status Baseline

**Verified Working:**
- ✅ Mobile app device-first workflows (TASK-04C browser verified)
- ✅ Backend auth, marketplace, events (working in production)
- ✅ Local AI services (Flask SegFormer + MediaPipe + CLIP)
- ✅ Migration 031 tested in clone database (TASK-04A)

**Known Issues:**
- ❌ Migration 031 not applied to development database
- ❌ No AI client library for Cores 1, 2, 4
- ❌ Flask services not hosted (localhost:5055 only)
- ❌ No material cost database for budget AI
- ❌ Only 19 characters in catalog (target: 50-100)
- ❌ iOS compatibility not device-tested

---

## PHASE 0: PRE-IMPLEMENTATION VERIFICATION

**Objective:** Confirm current system state before making changes

**Duration:** 1 day  
**Dependencies:** None  
**Risk:** Low

### Task 0.1: Physical Device Acceptance (Android)

**Purpose:** Verify TASK-04C browser acceptance also works on physical device

**Acceptance Criteria:**
- [ ] Run complete TASK-04C Android device checklist
- [ ] All navigation flows work (Back, browser URLs)
- [ ] Project creation, brief editing, component management verified
- [ ] Budget tracking, task management verified
- [ ] Consent modal displays correctly on 360px phone
- [ ] Image picker works (small test image)
- [ ] Keyboard does not block Save buttons
- [ ] App restart restores project state from AsyncStorage

**Files to Test:**
- All screens in `src/screens/cosplayer/`
- Navigation in `src/navigation/`
- Storage in `src/contexts/ProjectsContext.tsx`

**Evidence Required:**
- Device model, Android version, Expo Go version
- Screenshots of each screen at native resolution
- Video of complete workflow (optional)
- Pass/fail table matching TASK-04C checklist

**Blocker Resolution:**
- If navigation fails: Fix before Migration 031
- If storage fails: Fix before Migration 031
- If UI issues: Document, fix in Phase 8

---

### Task 0.2: Backend Connection Verification

**Purpose:** Confirm backend API endpoints are accessible from device

**Acceptance Criteria:**
- [ ] Device can reach backend at configured URL
- [ ] Login/register works from device
- [ ] Marketplace listings load
- [ ] Events calendar loads
- [ ] Planning budget endpoints respond (if authenticated)

**Files to Test:**
- `src/services/AuthService.ts`
- `src/services/MarketplaceService.ts`
- `src/services/EventService.ts`

**Evidence Required:**
- Network request logs showing successful API calls
- Error handling verification (offline mode)

**Blocker Resolution:**
- If backend unreachable: Check .env BACKEND_URL configuration
- If auth fails: Verify backend is running and accessible

---

### Task 0.3: Database Baseline Snapshot

**Purpose:** Create backup before applying Migration 031

**Acceptance Criteria:**
- [ ] Fresh `pg_dump` of `forgemind_dev` database
- [ ] Verify backup can be restored to empty clone
- [ ] Document current schema (30 migrations applied)
- [ ] SHA256 hash of backup file recorded

**Commands:**
```powershell
# From forgemind-backend directory
node scripts/task04a-backup.cjs  # Reuse TASK-04A script
```

**Evidence Required:**
- Backup file size and SHA256 hash
- Table count (should match TASK-04A: 53 tables)
- Record count (should be ≥ 943 records from TASK-04A baseline)

**Blocker Resolution:**
- If backup fails: Do NOT proceed to Migration 031

---

## PHASE 1: MIGRATION 031 APPLICATION

**Objective:** Apply Migration 031 to create project_briefs, project_components, and connected project schema

**Duration:** 2 days  
**Dependencies:** Phase 0 complete, backup verified  
**Risk:** High (schema changes, data preservation)

### Task 1.1: Migration 031 Pre-Flight Checks

**Purpose:** Verify migration can be applied safely

**Acceptance Criteria:**
- [ ] Re-run TASK-04A preflight checks on development database
- [ ] Confirm zero conflicts (duplicate budget links, foreign links, ambiguous correlations)
- [ ] Verify Migration 031 SQL files unchanged (SHA256 matches TASK-04A)
- [ ] Review existing projects table for nullable catalog_character_id

**Commands:**
```powershell
# From forgemind-backend directory
node scripts/task04a-test-migration.cjs  # Run against forgemind_dev (read-only first)
```

**Evidence Required:**
- Preflight check results (should be all zeros)
- Existing project count
- Existing task count

**Blocker Resolution:**
- If conflicts found: Manual data cleanup required before migration
- If SQL changed: Re-review migration design

---

### Task 1.2: Apply Migration 031 to Development Database

**Purpose:** Execute Migration 031 with rollback capability

**Acceptance Criteria:**
- [ ] Migration runs successfully without errors
- [ ] All new tables created (project_briefs, project_components, project_task_dependencies, project_change_decisions)
- [ ] Existing data preserved (projects, tasks, planning_plans, planning_ledger)
- [ ] Foreign key constraints verified
- [ ] Migration adds entry to pgmigrations table

**Commands:**
```powershell
# From forgemind-backend directory
npm run migrate up  # Applies next migration (031)
```

**Evidence Required:**
- Migration log output
- Table list showing new tables
- Row counts for all tables (before and after)
- Verify existing project IDs unchanged

**Rollback Plan:**
If migration fails:
```powershell
npm run migrate down  # Rolls back Migration 031
# Restore from backup if down migration also fails
pg_restore --clean --if-exists forgemind_dev < backup.dump
```

---

### Task 1.3: Post-Migration Verification

**Purpose:** Confirm database integrity after migration

**Acceptance Criteria:**
- [ ] All existing API endpoints still work (auth, marketplace, events)
- [ ] Existing projects load correctly
- [ ] Existing tasks load correctly
- [ ] Budget planning endpoints still respond
- [ ] No broken foreign keys
- [ ] Run backend test suite (if exists)

**Commands:**
```powershell
# From forgemind-backend directory
npm test  # Run existing backend tests
node scripts/test-migration-verification.mjs  # Create new verification script
```

**Evidence Required:**
- API health check results
- Test suite results
- Manual verification of 3 existing projects

**Blocker Resolution:**
- If verification fails: Rollback migration immediately
- If tests fail: Fix before proceeding to Phase 2

---

## PHASE 2: SHARED PROJECT CONTEXT

**Objective:** Implement shared project context system that all four AI cores will use

**Duration:** 3 days  
**Dependencies:** Migration 031 applied successfully  
**Risk:** Medium (refactoring existing project management)

### Task 2.1: Create ProjectBrief Repository

**Purpose:** Add backend repository for project_briefs table

**Acceptance Criteria:**
- [ ] Create `src/projects/briefRepository.ts`
- [ ] CRUD operations for project briefs
- [ ] Owner-scoped queries (user can only access own briefs)
- [ ] Link brief to project (project_id foreign key)
- [ ] Store character_name, character_description, tools, resources, preferences

**Files to Create:**
- `forgemind-backend/src/projects/briefRepository.ts`

**Files to Modify:**
- `forgemind-backend/src/projects/router.ts` (add brief endpoints)

**API Endpoints to Add:**
```
POST   /api/projects/:projectId/brief          # Create linked brief
GET    /api/projects/:projectId/brief          # Get linked brief
PUT    /api/projects/:projectId/brief          # Update linked brief
```

**Evidence Required:**
- Unit tests for repository (create, read, update)
- Integration tests for API endpoints
- Postman/curl examples

---

### Task 2.2: Create ProjectComponent Repository

**Purpose:** Add backend repository for project_components table

**Acceptance Criteria:**
- [ ] Create `src/projects/componentRepository.ts`
- [ ] CRUD operations for project components
- [ ] Support for MAKE/BUY/ALTER/COMMISSION approaches
- [ ] Support for owned vs. missing status
- [ ] Soft delete (removed_at timestamp)

**Files to Create:**
- `forgemind-backend/src/projects/componentRepository.ts`

**Files to Modify:**
- `forgemind-backend/src/projects/router.ts` (add component endpoints)

**API Endpoints to Add:**
```
POST   /api/projects/:projectId/components       # Create component
GET    /api/projects/:projectId/components       # List components
PUT    /api/projects/:projectId/components/:id   # Update component
DELETE /api/projects/:projectId/components/:id   # Soft delete
```

**Evidence Required:**
- Unit tests for repository
- Integration tests for API endpoints
- Test creating component with all approaches

---

### Task 2.3: Sync Mobile Projects to Backend (Optional)

**Purpose:** Allow mobile projects to sync to backend for AI processing

**Acceptance Criteria:**
- [ ] Add POST /api/projects endpoint to backend
- [ ] Mobile ProjectsContext.addProject() optionally calls backend
- [ ] Return backend_project_id to mobile
- [ ] Mobile stores both local ID and backend ID
- [ ] Sync is opt-in (user consent required)

**Files to Modify:**
- `forgemind-backend/src/projects/router.ts` (add POST /api/projects)
- `forgemind-mobile/src/contexts/ProjectsContext.tsx` (add sync logic)
- `forgemind-mobile/src/services/ProjectService.ts` (add sync methods)

**API Endpoints to Add:**
```
POST   /api/projects                  # Create project on backend
GET    /api/projects/:id              # Get project by backend ID
PUT    /api/projects/:id              # Update project
```

**Evidence Required:**
- Create project locally, then sync to backend
- Verify backend_project_id stored in AsyncStorage
- Verify project appears in backend database

**Design Decision:**
This is OPTIONAL. Projects can remain device-only. AI cores can be invoked with explicit project data payloads instead of requiring backend project IDs.

---

### Task 2.4: Implement Shared Context Assembler

**Purpose:** Create utility that assembles complete project context from all sources

**Acceptance Criteria:**
- [ ] Create `src/utils/sharedProjectContext.ts` (if not already exists from TASK-02)
- [ ] Assembles project + brief + components + tasks + budget
- [ ] Returns read-only context object
- [ ] Handles missing briefs gracefully
- [ ] Handles missing components gracefully

**Files to Create/Verify:**
- `forgemind-mobile/src/utils/sharedProjectContext.ts` (may exist from TASK-02)

**Context Structure:**
```typescript
interface SharedProjectContext {
  project: Project;
  brief: PlanningBrief | null;
  components: ProjectComponent[];
  tasks: Task[];
  budget: BudgetGuidance | null;
  inventory: InventoryItem[];
  readiness: ProjectReadiness;
}
```

**Evidence Required:**
- Unit tests for context assembly
- Handle missing data gracefully (no crashes)

---

## PHASE 3: AI CONSENT FRAMEWORK

**Objective:** Implement privacy-compliant AI consent system (Framework Priority 1)

**Duration:** 2 days  
**Dependencies:** Phase 2 complete  
**Risk:** Low (consent UI already exists from TASK-02)

### Task 3.1: Review Existing Consent Implementation

**Purpose:** Audit current consent system from TASK-02

**Acceptance Criteria:**
- [ ] Verify consent modal works on device (not just browser)
- [ ] Verify consent choice persists in AsyncStorage
- [ ] Verify Decline → Manual entry fallback works
- [ ] Verify Allow → AI service call works
- [ ] Verify consent wording matches privacy requirements

**Files to Review:**
- `src/constants/consentText.ts` (consent wording)
- `src/components/ConfirmationModal.tsx` (consent modal UI)
- `src/contexts/ProjectsContext.tsx` (consent gate)

**Evidence Required:**
- Device acceptance of consent flow
- Screenshots of consent modal on 360px device
- Verify text matches GDPR/privacy requirements

**Blocker Resolution:**
- If consent flow broken: Fix before enabling new AI cores

---

### Task 3.2: Extend Consent System for All Four Cores

**Purpose:** Add consent gates for Cores 1, 2, 4 (Core 3 already has consent)

**Acceptance Criteria:**
- [ ] Add "Budget AI Analysis" consent option
- [ ] Add "Character Matching" consent option
- [ ] Add "Task Planning AI" consent option
- [ ] Each consent stored separately in user preferences
- [ ] User can revoke consent per AI core

**Files to Modify:**
- `src/constants/consentText.ts` (add new consent texts)
- `src/screens/ProfileScreen.tsx` (add AI consent management card)

**Consent Storage:**
```typescript
interface AIConsent {
  attireAnalysis: 'ask' | 'allowed' | 'declined';
  budgetGuidance: 'ask' | 'allowed' | 'declined';
  characterMatching: 'ask' | 'allowed' | 'declined';
  taskPlanning: 'ask' | 'allowed' | 'declined';
}
```

**Evidence Required:**
- User can set consent per AI core
- Consent persists across app restarts
- AI service calls respect consent settings

---

## PHASE 4: CORE 1 — BUDGET GUIDANCE

**Objective:** Implement AI-assisted budget feasibility analysis (Framework Priority 3)

**Duration:** 5 days  
**Dependencies:** Phases 1, 2, 3 complete  
**Risk:** High (requires AI integration, cost database)

### Task 4.1: Create Material Cost Database

**Purpose:** Seed database with average material costs for budget estimation

**Acceptance Criteria:**
- [ ] Create Migration 032: material_costs table
- [ ] Columns: material_type, unit, avg_cost_php, source, last_updated
- [ ] Seed with 20+ common materials (fabric, foam, resin, paint, etc.)
- [ ] Add API endpoint GET /api/materials/costs

**Schema:**
```sql
CREATE TABLE material_costs (
  id SERIAL PRIMARY KEY,
  material_type VARCHAR(100) NOT NULL,
  unit VARCHAR(20) NOT NULL,  -- 'yard', 'sheet', 'bottle', 'meter'
  avg_cost_php DECIMAL(10,2) NOT NULL,
  source VARCHAR(200),
  last_updated TIMESTAMP DEFAULT NOW()
);
```

**Seed Data Examples:**
- Cotton fabric: ₱150/yard
- EVA foam (6mm): ₱250/sheet
- Acrylic paint: ₱80/bottle
- Resin (1L): ₱800/bottle

**Evidence Required:**
- Migration applied successfully
- At least 20 materials seeded
- API endpoint returns material costs

---

### Task 4.2: Add OpenAI Client to Backend

**Purpose:** Integrate AI client library for LLM calls

**Acceptance Criteria:**
- [ ] Install `openai` package (or `@anthropic-ai/sdk` or `@google/generative-ai`)
- [ ] Add OPENAI_API_KEY to backend .env
- [ ] Create `src/ai/aiClient.ts` wrapper
- [ ] Test simple LLM call (hello world)

**Files to Create:**
- `forgemind-backend/src/ai/aiClient.ts`

**Files to Modify:**
- `forgemind-backend/.env` (add OPENAI_API_KEY)
- `forgemind-backend/package.json` (add openai dependency)

**Evidence Required:**
- Successful LLM API call (test endpoint)
- Error handling for API key missing
- Rate limit handling

---

### Task 4.3: Implement Budget Feasibility Analysis

**Purpose:** AI analyzes if project budget is realistic for selected components

**Acceptance Criteria:**
- [ ] Create POST /api/planning/:projectId/analyze-budget endpoint
- [ ] Accept: project budget, components, materials
- [ ] AI estimates cost per component using material_costs database
- [ ] Returns: feasible (yes/no), estimated_total, overage, recommendations

**LLM Prompt Structure:**
```
You are a cosplay budget advisor. Analyze if this project is feasible:

Project Budget: ₱5,000
Components:
- Wig (missing)
- Top (missing, material: red satin fabric)
- Pants (owned)
- Armor pieces (missing, material: EVA foam)

Material Costs:
- Red satin fabric: ₱150/yard (estimate 2 yards needed)
- EVA foam 6mm: ₱250/sheet (estimate 3 sheets needed)
- Typical wig: ₱800-1,500

Analyze:
1. Estimate total cost for missing components
2. Is ₱5,000 sufficient?
3. If over budget, suggest alternatives
```

**Response Format:**
```json
{
  "feasible": false,
  "estimated_total": 6050,
  "overage": 1050,
  "breakdown": [
    {"component": "Wig", "estimated_cost": 1200},
    {"component": "Top", "estimated_cost": 800},
    {"component": "Armor", "estimated_cost": 1200}
  ],
  "recommendations": [
    "Use owned fabric for top to save ₱800",
    "Buy pre-styled wig instead of custom (save ₱400)"
  ]
}
```

**Evidence Required:**
- Test with 3 different budgets (feasible, overage, way over)
- Verify AI uses material_costs database
- Verify recommendations are actionable

---

### Task 4.4: Integrate Budget Analysis into Mobile App

**Purpose:** Add Budget AI button to Planning screen

**Acceptance Criteria:**
- [ ] Add "Analyze Budget Feasibility" button to ProjectPlanningScreen
- [ ] Show consent modal if consent = 'ask'
- [ ] Call backend budget analysis API
- [ ] Display results in modal (feasible, breakdown, recommendations)
- [ ] User can accept recommendations or dismiss

**Files to Modify:**
- `src/screens/cosplayer/ProjectPlanningScreen.tsx`
- `src/services/BudgetService.ts` (add analyzeFeasibility method)

**UI Flow:**
1. User opens Planning → Budget section
2. Tap "Analyze Budget Feasibility"
3. Consent modal (if first time)
4. Loading spinner
5. Results modal with breakdown
6. User can view recommendations

**Evidence Required:**
- Device acceptance of budget analysis
- Consent flow works
- Results display correctly
- Recommendations are readable

---

### Task 4.5: Implement Adaptive Re-Planning

**Purpose:** When component changes, recalculate affected budget and tasks

**Acceptance Criteria:**
- [ ] Detect when component approach changes (MAKE → BUY)
- [ ] Recalculate budget impact
- [ ] Propose budget reallocation
- [ ] Show user before/after comparison
- [ ] User can accept or reject changes

**Files to Modify:**
- `src/utils/componentPlanning.ts` (detect changes)
- `src/components/ProjectFoundationPanel.tsx` (show proposals)

**Proposal Structure:**
```typescript
interface BudgetProposal {
  component_id: string;
  old_approach: 'MAKE' | 'BUY';
  new_approach: 'MAKE' | 'BUY';
  old_estimated_cost: number;
  new_estimated_cost: number;
  affected_tasks: string[];  // Task IDs to remove/add
  reason: string;
}
```

**Evidence Required:**
- Change component from MAKE to BUY
- Verify budget recalculates
- Verify affected tasks identified
- User can accept or reject proposal

---

## PHASE 5: CORE 3 — ATTIRE ANALYSIS (HOSTING)

**Objective:** Host Flask AI services so they're accessible from native devices (Framework Priority 4)

**Duration:** 3 days  
**Dependencies:** Phase 3 complete  
**Risk:** Medium (deployment, networking)

### Task 5.1: Deploy Flask Services to Cloud

**Purpose:** Make localhost:5055 Flask services accessible via public URL

**Options:**
1. **Railway.app** (easiest, free tier available)
2. **Render.com** (free tier, supports Docker)
3. **Google Cloud Run** (serverless, pay per use)
4. **AWS ECS** (requires more setup)

**Acceptance Criteria:**
- [ ] Flask app deployed to chosen platform
- [ ] Public HTTPS URL works (e.g., https://forgemind-ai.railway.app)
- [ ] Health check endpoint returns 200 OK
- [ ] SegFormer model loads successfully on deployment

**Deployment Files:**
- `forgemind-ai/Dockerfile` (create if not exists)
- `forgemind-ai/requirements.txt` (verify all dependencies)
- `railway.json` or `render.yaml` (deployment config)

**Environment Variables:**
- MODEL_PATH (where models are stored)
- CORS_ORIGINS (allow mobile app origin)

**Evidence Required:**
- Deployed URL works from browser
- Deployed URL works from mobile device
- Response time < 10 seconds for reference analysis

---

### Task 5.2: Update Mobile App to Use Hosted AI Service

**Purpose:** Change EXPO_PUBLIC_EXTRACTION_URL from localhost to hosted URL

**Acceptance Criteria:**
- [ ] Update `forgemind-mobile/.env` with hosted URL
- [ ] Test reference analysis on device (not just web)
- [ ] Verify image uploads work over HTTPS
- [ ] Verify component extraction results match localhost results

**Files to Modify:**
- `forgemind-mobile/.env` (change EXTRACTION_URL)

**Before:**
```
EXPO_PUBLIC_EXTRACTION_URL=http://localhost:5055
```

**After:**
```
EXPO_PUBLIC_EXTRACTION_URL=https://forgemind-ai.railway.app
```

**Evidence Required:**
- Device acceptance of reference analysis
- Upload test image, verify components extracted
- Verify results match previous localhost results

---

### Task 5.3: Add Fallback Handling

**Purpose:** Gracefully handle AI service downtime

**Acceptance Criteria:**
- [ ] If AI service unreachable, show "Service temporarily unavailable"
- [ ] Offer manual component entry as fallback
- [ ] Do not block user from continuing project
- [ ] Log failed requests for monitoring

**Files to Modify:**
- `src/services/ReferenceAnalysisService.ts` (add timeout + fallback)
- `src/screens/cosplayer/ReferenceReviewScreen.tsx` (show fallback UI)

**Evidence Required:**
- Disconnect Wi-Fi, verify fallback works
- Manual entry fallback allows project to continue

---

## PHASE 6: CORE 2 — CHARACTER SUGGESTION

**Objective:** Implement AI character recommendation based on user resources (Framework Priority 5)

**Duration:** 4 days  
**Dependencies:** Phases 1, 2, 3 complete  
**Risk:** Medium (requires character database expansion)

### Task 6.1: Expand Character Database

**Purpose:** Seed database with 50-100 popular characters

**Acceptance Criteria:**
- [ ] Create Migration 033: Add more characters to catalog_characters table
- [ ] Add 50-100 top cosplay characters (anime, games, comics)
- [ ] Include complexity rating (beginner/intermediate/advanced)
- [ ] Include typical budget range
- [ ] Include typical component count

**Character Examples:**
- Naruto Uzumaki (Naruto) - Beginner
- Sailor Moon (Sailor Moon) - Intermediate
- Saber (Fate/Stay Night) - Advanced
- Link (Legend of Zelda) - Intermediate
- Spider-Man (Marvel) - Intermediate

**Data Source:**
- Manual entry (research top 100 cosplay characters 2024)
- Include character_id, name, series, complexity, budget_range, component_count

**Evidence Required:**
- At least 50 characters added
- Complexity ratings verified (community consensus)
- Budget ranges realistic (₱1,000-50,000)

---

### Task 6.2: Implement Character Matching Algorithm

**Purpose:** AI suggests characters matching user's budget, skill, resources

**Acceptance Criteria:**
- [ ] Create POST /api/characters/suggest endpoint
- [ ] Accept: user_budget, skill_level, owned_items, deadline
- [ ] AI ranks characters by suitability score
- [ ] Returns: top 5 character suggestions with reasoning

**LLM Prompt Structure:**
```
You are a cosplay character advisor. Recommend characters matching these constraints:

User Profile:
- Budget: ₱3,000
- Skill level: Beginner
- Owned items: Brown wig, black boots, sewing machine
- Deadline: 2 months

Character Database:
[50 characters with complexity, budget_range, typical_components]

Analyze:
1. Which characters fit budget?
2. Which characters match skill level?
3. Which characters can reuse owned items?
4. Rank top 5 with suitability score (0-100)
```

**Response Format:**
```json
{
  "suggestions": [
    {
      "character_id": "naruto-uzumaki",
      "name": "Naruto Uzumaki",
      "series": "Naruto",
      "suitability_score": 95,
      "reasoning": "Perfect for beginners. Budget fits (₱2,500-3,000). Can reuse brown wig with styling.",
      "estimated_cost": 2800,
      "owned_items_reusable": ["Wig (with styling)"],
      "missing_items": ["Orange fabric", "Headband", "Kunai prop"]
    }
  ]
}
```

**Evidence Required:**
- Test with 3 different user profiles
- Verify AI considers budget, skill, owned items
- Verify reasoning is logical

---

### Task 6.3: Integrate Character Suggestions into Mobile App

**Purpose:** Add Character Suggestion UI to project creation flow

**Acceptance Criteria:**
- [ ] Add "Get AI Suggestions" button to character selection screen
- [ ] Show consent modal if consent = 'ask'
- [ ] Call backend character suggestion API
- [ ] Display top 5 suggestions with suitability scores
- [ ] User can select suggestion or browse full catalog

**Files to Modify:**
- `src/screens/cosplayer/CharacterBrowseScreen.tsx`
- `src/services/CharacterService.ts` (add getSuggestions method)

**UI Flow:**
1. User creates new project
2. On character selection screen, tap "Get AI Suggestions"
3. Consent modal (if first time)
4. Loading spinner
5. Results screen with top 5 suggestions
6. User can tap suggestion to select, or tap "Browse All" for full catalog

**Evidence Required:**
- Device acceptance of character suggestions
- Suggestions match user profile
- User can select suggested character

---

### Task 6.4: Implement Character Rejection Learning

**Purpose:** Track which suggestions user rejected to improve future recommendations

**Acceptance Criteria:**
- [ ] When user rejects suggestion, log rejection
- [ ] Store: character_id, user_id, rejection_reason (optional)
- [ ] AI uses rejection history to avoid repeating bad suggestions

**Files to Create:**
- `forgemind-backend/src/characters/rejectionRepository.ts`

**Schema (Migration 034):**
```sql
CREATE TABLE character_rejections (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  character_id INTEGER REFERENCES catalog_characters(id),
  reason TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Evidence Required:**
- Reject 3 suggestions
- Request suggestions again
- Verify rejected characters ranked lower

---

## PHASE 7: CORE 4 — BUILD APPROACH & TASK PLANNING

**Objective:** Implement AI task generation with dependency sequencing (Framework Priority 6)

**Duration:** 6 days  
**Dependencies:** Phases 1-6 complete  
**Risk:** High (complex task generation, selective re-planning)

### Task 7.1: Implement Build Approach Analysis

**Purpose:** AI recommends MAKE/BUY/ALTER/COMMISSION for each component

**Acceptance Criteria:**
- [ ] Create POST /api/planning/:projectId/analyze-approach endpoint
- [ ] Accept: components, user_skill, deadline, available_tools, budget
- [ ] AI recommends approach per component with reasoning
- [ ] Returns: component_id, recommended_approach, confidence, reasoning

**LLM Prompt Structure:**
```
You are a cosplay build advisor. Recommend the best approach for each component:

Project Details:
- User skill: Intermediate
- Deadline: 45 days from now
- Budget: ₱5,000
- Available tools: Sewing machine, heat gun, rotary cutter

Components:
1. Wig (missing) - Complex style with ahoge
2. Top (missing) - Red satin with gold trim
3. Armor (missing) - Chest plate and shoulder guards
4. Pants (owned)

Approaches: MAKE, BUY, ALTER, COMMISSION

Analyze for each component:
1. Skill required vs. user skill
2. Time required vs. deadline
3. Cost comparison (make vs. buy)
4. Tool requirements vs. available tools

Recommend: [approach] with confidence score (0-100) and reasoning
```

**Response Format:**
```json
{
  "recommendations": [
    {
      "component_id": "comp-123",
      "component_name": "Wig",
      "recommended_approach": "BUY",
      "confidence": 90,
      "reasoning": "Complex styling requires professional skills. Buying pre-styled wig saves time and ensures quality."
    }
  ]
}
```

**Evidence Required:**
- Test with beginner, intermediate, advanced users
- Verify AI considers skill, time, budget, tools
- Verify reasoning is logical

---

### Task 7.2: Implement Dynamic Task Generation

**Purpose:** AI generates task breakdown based on selected approaches

**Acceptance Criteria:**
- [ ] Create POST /api/planning/:projectId/generate-tasks endpoint
- [ ] Accept: components with confirmed approaches
- [ ] AI generates phase-based task plan
- [ ] Phases: Research, Materials, Mockup, Construction, Finishing, Fitting
- [ ] Returns: tasks with dependencies, estimated duration, resources

**LLM Prompt Structure:**
```
You are a cosplay project planner. Generate a detailed task plan:

Components with Approaches:
1. Wig - BUY (pre-styled)
2. Top - MAKE (sewing required)
3. Armor - MAKE (foam crafting required)

Generate tasks for each component in these phases:
- Phase 1: Research & Preparation
- Phase 2: Materials & Sourcing
- Phase 3: Mock-up & Testing
- Phase 4: Construction
- Phase 5: Finishing & Details
- Phase 6: Final Fitting

For each task include:
- Task name
- Phase
- Component
- Dependencies (which tasks must complete first)
- Estimated duration (hours or days)
- Resources needed

Use realistic task sequencing:
- Materials sourcing must complete before construction
- Mock-up should come before final construction
- Finishing depends on construction completion
```

**Response Format:**
```json
{
  "tasks": [
    {
      "name": "Research wig vendors and styles",
      "phase": "Research & Preparation",
      "component_id": "wig-123",
      "dependencies": [],
      "estimated_duration_hours": 2,
      "resources": ["Internet access"]
    },
    {
      "name": "Purchase pre-styled wig",
      "phase": "Materials & Sourcing",
      "component_id": "wig-123",
      "dependencies": ["task-001"],
      "estimated_duration_days": 7,
      "resources": ["₱1,200 budget"]
    }
  ]
}
```

**Evidence Required:**
- Generate tasks for 3 different component sets
- Verify task dependencies are logical
- Verify phases make sense

---

### Task 7.3: Implement Selective Re-Planning

**Purpose:** When component approach changes, regenerate only affected tasks

**Acceptance Criteria:**
- [ ] Detect which component changed
- [ ] Identify affected unfinished tasks
- [ ] Preserve completed tasks
- [ ] Preserve manual tasks (not AI-generated)
- [ ] Preserve tasks for unrelated components
- [ ] Generate new tasks only for changed component
- [ ] Show user before/after comparison

**Algorithm:**
```
1. User changes Armor approach from MAKE to BUY
2. Find all tasks where component_id = 'armor-123' AND status != 'completed'
3. Mark those tasks as 'superseded' (don't delete)
4. Generate new BUY-related tasks for armor
5. Preserve all other tasks (wig, top, manual tasks)
6. Present proposal to user
7. User accepts → apply changes
```

**Files to Modify:**
- `src/utils/componentPlanning.ts` (selective regeneration logic)
- `src/utils/projectChangeProposals.ts` (proposal system)

**Evidence Required:**
- Change component approach
- Verify only affected tasks regenerated
- Verify completed tasks preserved
- Verify manual tasks preserved
- User can accept or reject proposal

---

### Task 7.4: Integrate Task Planning into Mobile App

**Purpose:** Add Task Planning UI to Planning screen

**Acceptance Criteria:**
- [ ] Add "Generate Task Plan" button to ProjectPlanningScreen
- [ ] Show consent modal if consent = 'ask'
- [ ] Call backend task generation API
- [ ] Display generated tasks grouped by phase
- [ ] User can edit, reorder, or delete tasks
- [ ] User can mark tasks completed

**Files to Modify:**
- `src/screens/cosplayer/ProjectPlanningScreen.tsx`
- `src/services/TaskService.ts` (add generateTasks method)

**UI Flow:**
1. User opens Planning → Tasks section
2. Tap "Generate Task Plan"
3. Consent modal (if first time)
4. Loading spinner
5. Results screen with task list grouped by phase
6. User can tap task to edit, drag to reorder
7. Tap Save to accept plan

**Evidence Required:**
- Device acceptance of task generation
- Tasks display correctly grouped by phase
- User can edit/reorder tasks
- Tasks persist after app restart

---

### Task 7.5: Implement Task Dependency Visualization

**Purpose:** Show task dependencies in a readable format

**Acceptance Criteria:**
- [ ] Create dependency graph visualization (simple text tree)
- [ ] Show which tasks block other tasks
- [ ] Highlight critical path
- [ ] User can see why task is blocked

**Example Visualization:**
```
✅ Research wig vendors (completed)
  └─ ⏳ Purchase wig (waiting for research)
      └─ ⏹️ Test wig fit (blocked)

✅ Purchase fabric (completed)
  └─ 🔄 Cut fabric pieces (in progress)
      └─ ⏹️ Sew top (blocked)
```

**Evidence Required:**
- Dependency tree displays correctly
- User understands why tasks are blocked

---

## PHASE 8: INTEGRATION TESTING

**Objective:** Verify all four AI cores work together correctly

**Duration:** 3 days  
**Dependencies:** Phases 1-7 complete  
**Risk:** Medium (complex integration scenarios)

### Task 8.1: End-to-End Scenario Testing

**Purpose:** Test complete user workflow with all AI cores

**Test Scenarios:**

**Scenario 1: Complete New Project with AI**
1. Create project: "Naruto Uzumaki Cosplay"
2. Budget: ₱3,000, Skill: Beginner, Deadline: 60 days
3. Request character suggestions → Select suggested character
4. Upload reference image → AI extracts components
5. Confirm components
6. Request budget analysis → Verify feasible
7. Request build approach recommendations → Select approaches
8. Generate task plan → Verify tasks created
9. Change one component approach → Verify selective re-planning

**Scenario 2: Budget Overage Workflow**
1. Create project with ₱2,000 budget
2. Select complex character (e.g., Saber from Fate)
3. Request budget analysis → Expect overage
4. Review AI recommendations
5. Accept cheaper alternatives
6. Verify budget recalculated

**Scenario 3: Task Dependency Changes**
1. Generate task plan
2. Complete first 3 tasks
3. Change component from MAKE to BUY
4. Verify completed tasks preserved
5. Verify new tasks generated for changed component
6. Verify other components' tasks unchanged

**Evidence Required:**
- Video recordings of each scenario
- Screenshots at each step
- Pass/fail results per scenario

---

### Task 8.2: Error Handling Testing

**Purpose:** Verify graceful degradation when AI services fail

**Test Cases:**
1. AI service timeout → Show "Service unavailable" + fallback
2. AI service returns invalid JSON → Show error + fallback
3. User declines consent → Offer manual entry
4. Budget database empty → Show "Cannot estimate" + allow manual
5. Character database empty → Show "No suggestions" + allow browse

**Evidence Required:**
- Each error case handled gracefully
- No app crashes
- User can continue workflow

---

### Task 8.3: Performance Testing

**Purpose:** Verify AI responses within acceptable time

**Acceptance Criteria:**
- [ ] Character suggestions: < 10 seconds
- [ ] Budget analysis: < 15 seconds
- [ ] Build approach analysis: < 15 seconds
- [ ] Task generation: < 20 seconds
- [ ] Reference extraction: < 10 seconds

**Evidence Required:**
- Response time logs for each AI operation
- If too slow, identify bottleneck (LLM API, database, network)

---

## PHASE 9: IOS COMPATIBILITY

**Objective:** Ensure ForgeMind works on iPhone (Framework requirement: both platforms)

**Duration:** 5 days  
**Dependencies:** Phase 8 complete  
**Risk:** High (no iOS device acceptance yet)

### Task 9.1: iOS Device Testing Setup

**Purpose:** Prepare for iOS device testing

**Prerequisites:**
- iPhone (any model, iOS 13+)
- Expo Go app installed on iPhone
- Same Wi-Fi network as development machine

**Acceptance Criteria:**
- [ ] iPhone can load Expo app from dev machine
- [ ] iPhone can reach backend API
- [ ] iPhone can reach hosted AI services

**Evidence Required:**
- iPhone model and iOS version
- Successful Expo connection
- Successful API health check from iPhone

---

### Task 9.2: Run iOS Compatibility Checklist

**Purpose:** Execute complete iOS device acceptance

**Use existing checklist from:**
- `docs/IOS-COMPATIBILITY-AUDIT.md` (if exists)
- Or create new iOS checklist based on Android checklist from TASK-04C

**Test Areas:**
- Navigation (Back button behavior)
- Keyboard (does not block Save buttons)
- Image picker (native picker works)
- Consent modals (readable on small screens)
- 3D preview (WebGL works on iOS)
- All four AI cores (budget, character, attire, tasks)

**Evidence Required:**
- Complete pass/fail results per test case
- Screenshots of issues
- Video of complete workflow (optional)

---

### Task 9.3: Fix iOS-Specific Issues

**Purpose:** Address any iOS-only bugs found in testing

**Common iOS Issues:**
- DateTimePicker rendering differences
- Safe area insets
- Keyboard avoiding view behavior
- WebView permissions
- Camera/gallery permissions

**Evidence Required:**
- Each issue fixed and retested on iPhone
- Before/after screenshots

---

## PHASE 10: PRODUCTION DEPLOYMENT

**Objective:** Deploy complete system to production

**Duration:** 3 days  
**Dependencies:** Phases 1-9 complete  
**Risk:** High (production data, user impact)

### Task 10.1: Production Database Migration

**Purpose:** Apply all migrations to production database

**Acceptance Criteria:**
- [ ] Backup production database
- [ ] Apply migrations 031-034 (or higher)
- [ ] Verify no data loss
- [ ] Run production smoke tests

**Commands:**
```powershell
# Backup production
pg_dump -h production-host -U forgemind_app forgemind_prod > prod_backup.dump

# Apply migrations
DATABASE_URL=postgresql://production-host/forgemind_prod npm run migrate up

# Verify
psql -h production-host -U forgemind_app -d forgemind_prod -c "\dt"
```

**Evidence Required:**
- Backup SHA256 hash
- Migration success log
- Production table list (should include new tables)

---

### Task 10.2: Deploy Backend to Production

**Purpose:** Deploy updated backend with AI integration

**Acceptance Criteria:**
- [ ] Deploy to production host (Heroku, Railway, AWS, etc.)
- [ ] Configure environment variables (OPENAI_API_KEY, DATABASE_URL)
- [ ] Verify all API endpoints work
- [ ] Run backend health checks

**Evidence Required:**
- Production URL responding
- API health check passes
- No 500 errors in logs

---

### Task 10.3: Deploy Mobile App to Stores

**Purpose:** Submit app to Google Play and Apple App Store

**Acceptance Criteria:**
- [ ] Build production APK (Android)
- [ ] Build production IPA (iOS)
- [ ] Submit to Google Play
- [ ] Submit to Apple App Store
- [ ] Pass store review

**Commands:**
```powershell
# Build Android
eas build --platform android --profile production

# Build iOS
eas build --platform ios --profile production

# Submit
eas submit --platform android
eas submit --platform ios
```

**Evidence Required:**
- Build success logs
- Store submission confirmation
- Store approval (may take days/weeks)

---

### Task 10.4: Production Smoke Testing

**Purpose:** Verify production deployment works end-to-end

**Test Cases:**
1. New user registration
2. Create project with AI suggestions
3. Upload reference image → extract components
4. Run budget analysis
5. Generate task plan
6. Complete entire workflow

**Evidence Required:**
- All test cases pass in production
- No errors in production logs
- Performance within acceptable range

---

## SUMMARY OF NEXT STEPS

### Immediate Next Task (Recommendation)

**START WITH:** Phase 0, Task 0.1 — Physical Device Acceptance (Android)

**Why:**
- Verifies current system actually works on device (not just browser)
- Low risk, high value
- Must pass before any new development
- Takes only 1 day
- Uses existing TASK-04C checklist

**Command to Start:**
```
arise  # Start backend + Flask + Metro
# Then run through TASK-04C Android device checklist manually
```

### Critical Path Summary

1. **Phase 0** (1 day) → Verify device acceptance
2. **Phase 1** (2 days) → Apply Migration 031 (DATABASE BLOCKER)
3. **Phase 2** (3 days) → Shared project context
4. **Phase 3** (2 days) → AI consent framework
5. **Phase 4** (5 days) → Core 1 Budget AI
6. **Phase 5** (3 days) → Core 3 Hosting
7. **Phase 6** (4 days) → Core 2 Character AI
8. **Phase 7** (6 days) → Core 4 Task AI
9. **Phase 8** (3 days) → Integration testing
10. **Phase 9** (5 days) → iOS compatibility
11. **Phase 10** (3 days) → Production deployment

**Total Estimated Duration:** 37 days (~7-8 weeks)

### Approval Gates

**Stop for review after:**
- Phase 0 (verify current state)
- Phase 1 (after Migration 031 applied)
- Phase 4 (after first AI core implemented)
- Phase 7 (after all four cores implemented)
- Phase 9 (after iOS acceptance)

---

## APPENDIX: TASK BREAKDOWN TEMPLATE

For each coding task, provide:

```markdown
### Task X.Y: [Task Name]

**Objective:** [One sentence goal]

**Duration:** [X days]

**Dependencies:** [Previous tasks that must complete]

**Risk:** [Low/Medium/High with reason]

**Files to Create:**
- path/to/new/file.ts

**Files to Modify:**
- path/to/existing/file.ts (change summary)

**API Endpoints to Add:** (if backend task)
- METHOD /path (description)

**Acceptance Criteria:**
- [ ] Criterion 1
- [ ] Criterion 2

**Evidence Required:**
- Test results
- Screenshots
- Device acceptance

**Blocker Resolution:**
- If X fails: Do Y
```

---

## DOCUMENT STATUS

**Version:** 1.0  
**Author:** TASK-05 Investigation Workflow  
**Date:** 2025  
**Next Review:** After Phase 0 completion

**Changes from Framework Priority Order:**
- Phase 5 (Core 3 Hosting) moved earlier because Core 3 is already implemented
- Phase 2 (Shared Context) added as explicit phase (framework assumed it would be part of Core implementations)
- iOS compatibility made explicit phase (framework mentioned cross-platform requirement but didn't detail it)

**All other priorities preserved from FORGEMIND AGENT FRAMEWORK.**
