# ForgeMind Target System Specification (SYS-SPEC-1)

**Date:** 2026-11-07 (Asia/Manila)  
**Task:** Comprehensive read-only audit and planning  
**Database Safety Verified:** localhost/127.0.0.1, development mode, forgemind_dev ✓

## Executive Summary

This document defines the target system architecture for ForgeMind based on the owner's final decisions in the v3.2 framework update. It includes a complete gap analysis between current implementation and target requirements, conflict identification, and a milestone-based implementation roadmap.

---

## 1. TARGET SYSTEM ARCHITECTURE

### A. ONE PROJECT FLOW

**Core Principle:** ONE project = ONE database record. Linear, non-skippable flow.

**Flow Stages:**
1. **Brief** → User enters budget (PHP), skill level, deadline, items already owned (optional)
2. **Character Choice** → Browse catalog OR upload reference image (AI fills colors/tags, user confirms)
3. **Reference Component Review** → Three tabs: Check pieces, See on model, Help improve
4. **Save to My Projects** → Fixed bottom button workflow

**Projects Home Requirements:**
- "Start a new project" button (always visible)
- "Briefs waiting for a character" section (max 2 cards initially, then "See all (N)")
- "My Projects" section (max 2 cards initially, then "See all (N)")
- Card display limit controlled by ONE named constant in config file
- Nothing may overflow the screen vertically

**Brief Screen:**
- Briefing input only (total budget, skill level, deadline, owned items optional)
- Ask NOTHING the system can work out itself
- One button: "Save brief and choose character"

**Characters Screen:**
- Banner: "Choosing a character for: <brief name>"
- Browse existing catalog
- OR add character by uploading reference image
  - AI fills colors and tags
  - User confirms with very few fields
  - Minimal manual entry

**Reference Components Screen:**
- Three tabs mandatory: "Check pieces", "See on model", "Help improve"
- Each piece card shows:
  - Color swatch
  - Plain color name: "Dark navy (about)" format
  - Piece name
  - Buttons: "Looks right" / "Fix"
  - Color code under small "details" disclosure
- Fixed bottom button: "Save to my project"
- After save: shows "Saved to My Projects"
- Then: automatically opens My Projects with new card highlighted

**Project Status Progression:**
- `brief_saved` → `character_chosen` → `look_confirmed` → `planning` → `done`

###  B. USER DECIDES, AI ONLY SUGGESTS

**Hard Rules:**
- Approximated pieces shown ONLY with visible label stating what differs from perfect match
- Approximated piece requires explicit user action: "Use this anyway" button
- Until user clicks "Use this anyway", slot stays "Not shown in 3D yet"
- For thesis evaluation: Approximated slot NEVER counts as a pass
  - Must be reported as "accepted by user" not "perfect match"

**Rationale:**  
User maintains full control. AI provides suggestions and explanations, never makes final costume decisions.

### C. THREE AI HELPERS (Code Computes, AI Explains)

#### 1. Budget Guardian
- **Function:** AI suggests how much to spend per costume part
- **Example:** "The wig must not exceed 500 PHP"
- **If User Exceeds Cap:** Show 4 options (ONE record per choice in ledger):
  1. Rebalance other parts
  2. Raise the total budget
  3. Pick a cheaper material
  4. Accept the overspend
- **State Management:** Project state rebuilt from server ledger, sent to AI on next call (AI context updates automatically)

#### 2. Character Suggestions
- **Function:** Ranked list of characters user can cosplay with owned items
- **Scoring Factors:**
  - Owned items match
  - Cost vs available budget
  - Difficulty vs user skill level
  - Time available
  - Whether 3D library can display it
- **Output:** AI explains each ranking decision
- **Non-Catalog Characters:** Marked "unverified" (not from official catalog)
- **Flow:** User then customizes model with their own resources

#### 3. Attire and Materials
- **Input:** Pieces and colors read from uploaded reference image
- **Output:** Top 3 material suggestions per piece from FIXED list
- **Costs:** Stay "unknown" until price table exists in system
- **Rule:** NEVER invent a price. If no price data available, show "unknown"

### D. DATASETS (forgemind-ai/datasets)

**Purpose:** Read-only lookup of characters and attire for AI context

**Function:**
- AI knows what each character/piece looks like
- AI knows which 3D library piece fits each costume slot
- This is retrieval only, NOT training
- No price data exists in datasets

**1,406 Real People Photos:**
- Currently NOT used for anything
- Awaits adviser decision on usage and licensing

### E. SAFETY AND QUALITY RULES

1. **No Alert.alert**
   - Reason: Web does not support it
   - Use: Existing in-app confirm modal
   - Every delete asks for confirmation
   - Show one clear message after confirmation

2. **Rendering:**
   - Ternary rendering only: `cond ? <X/> : null`
   - Fixed-height cards with `numberOfLines` prop
   - Test at 320px width minimum

3. **Protected Systems:**
   - Do NOT touch 3D pieces without explicit task authorization
   - Do NOT touch fit gate (strict 0 crossings rule) without authorization
   - Do NOT touch budget engine without authorization

4. **Data Safety:**
   - Never silently lose saved data
   - Local-data migrations must be safe to run twice (idempotent)

5. **Gemini AI:**
   - App is on free tier
   - Ask user consent BEFORE sending their content to AI
   - Real Gemini calls not yet proven in app
   - Fake tests do not prove production functionality

6. **Evidence Standards:**
   - NEVER claim anything works unless: RUN or SEEN
   - Tag every deliverable item:
     - `EXECUTED-VERIFIED` = command actually ran and confirmed
     - `REVIEWED` = code reviewed but not executed
     - `UNVERIFIED` = not tested

---

## 2. GAP ANALYSIS TABLE

| Target Item | Status | Proof/Location | What's Missing | DB Changes Needed |
|------------|--------|----------------|----------------|-------------------|
| **A. ONE PROJECT FLOW** |
| Brief → Character → Components → Save | PARTLY | PlanningBriefScreen.tsx has character_name + image_uri fields | Missing "Choose character" integration, has owned_items field NOT in spec | planning_briefs table exists (local), needs link to projects |
| ONE record per project | BUILT | Projects table in migration 006 (PostgreSQL backend, NOT AsyncStorage) | character_id and variant_id both NOT NULL, status constraint projects_status_check (planning/in-progress/completed/abandoned) | - |
| Status progression (brief_saved → done) | PARTLY | projects.status has planning/in-progress/completed/abandoned | Missing brief_saved, character_chosen, look_confirmed states | ALTER TABLE projects: Change status CHECK constraint |
| Projects home with 2-card caps | MISSING | ProjectsScreen.tsx shows unlimited lists | No card cap config constant, no "See all" pattern | - |
| "Briefs waiting" section | PARTLY | PlanningBriefsCard exists | Not integrated into Projects home with 2-card limit | - |
| Brief screen (briefing only) | PARTLY | PlanningBriefScreen.tsx | Has character_name + image_uri fields (not in Brief spec) | Remove character fields from Brief, move to Character screen |
| Characters screen with banner | MISSING | CharacterBrowseScreen shows list, no brief context banner | Need "Choosing for: <brief>" banner | - |
| Add character by image upload | MISSING | CreateCharacterScreen uses Alert.alert, manual form | Need image upload → AI fill → user confirm flow | Needs character_uploads or image analysis tracking |
| Reference components 3 tabs | PARTLY | ReferenceReviewScreen has tabs | Tab names don't exactly match ("pieces"/"model"/"learning" vs "Check pieces"/"See on model"/"Help improve") | - |
| Plain color names "about" | YES | getColorSwatches returns names | Swatch shows colored square, "about {name}" text appears next to swatch | - |
| Color code under "details" | BUILT | ReferenceCard has Collapsible details | - | - |
| "Save to my project" button | MISSING | Button says "Confirm components" | Wrong label, doesn't navigate to My Projects with highlight | - |
| Auto-highlight saved card | MISSING | No highlight mechanism | Need focusBriefId or similar to scroll to and highlight new card | - |
| **B. USER DECIDES, AI SUGGESTS** |
| Approximated piece label | MISSING | No approximation detection/labeling | Need to detect approximation and show label | - |
| "Use this anyway" button | MISSING | No approximation workflow | Need user confirmation for approximated pieces | - |
| "Not shown in 3D yet" placeholder | PARTLY | Code has fallback handling | Not explicitly labeled as "not shown yet" | - |
| Thesis score: Approximated ≠ pass | UNVERIFIED | No thesis scoring code found | Need to implement and verify scoring logic | - |
| **C. AI HELPERS** |
| 1. Budget guardian | PARTLY | planning-engine code exists (forgemind-backend) | AI explanation layer missing, no "4 options" UI | planning_ledger table exists (migration 030) - ONE record per option |
| Guardian: 4 options UI | MISSING | No overspend resolution UI | Need to implement modal with 4 choices (ONE record each in ledger) | - |
| Guardian: State from ledger | BUILT | planning_ledger tracks versions | - | - |
| 2. Character suggestions | MISSING | No ranking algorithm, no AI explainer | Need full implementation | Needs suggestions cache table? |
| Suggestions: Scoring factors | MISSING | No code for owned/cost/difficulty/time/3D scoring | Need implementation | - |
| Suggestions: "unverified" label | MISSING | No non-catalog character handling | Need flag and label | - |
| 3. Attire/materials from image | PARTLY | extractReference exists (ReferenceExtractionService) | No materials suggestions, no FIXED list | Needs materials_catalog table |
| Materials: Top 3 from FIXED list | MISSING | No materials catalog or ranking | Need fixed materials list + ranking logic | materials_catalog table needed |
| Materials: Costs = "unknown" | PARTLY | Code doesn't set prices | Good, but need explicit "unknown" UI label | - |
| **D. DATASETS** |
| Read-only character/attire lookup | UNVERIFIED | forgemind-ai/datasets exists | Haven't confirmed AI actually uses it for retrieval | - |
| No prices in datasets | UNVERIFIED | Dataset structure not audited | Need to verify no price data present | - |
| 1,406 photos not used | UNVERIFIED | No code references found | Need confirmation from adviser | - |
| **E. SAFETY/QUALITY** |
| No Alert.alert in main code | NO | Alert.alert found in 6 files, 21 occurrences in forgemind-mobile/src | HolderReviewQueueScreen.tsx, ShareableCardScreen.tsx, DiagnosticsScreen.tsx, VerifyStaffScreen.tsx, CreateCharacterScreen.tsx, RequestOrganizerAccessScreen.tsx | Replace all Alert.alert with modal components |
| Ternary rendering | PARTLY | Mix of ternary and early returns | Not enforced everywhere | - |
| Fixed-height cards + numberOfLines | PARTLY | Some cards use it, not all | Need consistent application | - |
| 320px testing | UNVERIFIED | No test evidence | Need to test at minimum width | - |
| Don't touch 3D/fit/budget | N/A | Audit-only task | - | - |
| Migrations idempotent | PARTLY | Some migrations have IF NOT EXISTS | Need audit of all 30 migrations | - |
| Gemini consent | NO | extractReference() called without consent (line 74 ReferenceReviewScreen.tsx) | FrameworkLearningPanel checkbox controls learning labels only, not image sending | Add consent check before extractReference() call |
| Evidence tagging | N/A | Documentation standard | - | - |

---

## 3. CONFLICTS TABLE

| Issue | Current Code | File & Line | Violates | Required Fix |
|-------|--------------|-------------|----------|--------------|
| **Unbounded Lists** |
| Projects list renders all | `currentUserProjects.map(...)` without slice | ProjectsScreen.tsx:275 | A: 2-card cap requirement | Add `.slice(0, MAX_CARDS)` + "See all" button |
| Planning briefs shows all | `briefs.map(...)` without limit | PlanningBriefsCard.tsx:67 | A: 2-card cap requirement | Add `.slice(0, MAX_CARDS)` + "See all" button |
| Upcoming events shows 3 | `upcomingProjectEvents` sliced to 3 | ProjectsScreen.tsx:91 | A: Should use same constant | Use shared MAX_CARDS config constant |
| **Alert.alert Usage** |
| CreateCharacterScreen | Multiple Alert.alert calls | CreateCharacterScreen.tsx:44,50,65,67,72 | E: No Alert.alert rule | Replace with in-app modal |
| **Status Values** |
| Wrong project statuses | 'planning', 'in-progress', 'completed', 'abandoned' | migrations/006:line 27 | A: Need brief_saved, character_chosen, look_confirmed | Migrate status enum to include target statuses |
| **Button Labels** |
| Wrong confirm button | "Confirm components" | ReferenceReviewScreen.tsx:~160 | A: Should be "Save to my project" | Change button text |
| **Missing Config Constant** |
| Hardcoded limits | Various `.slice(0, 2)` and `.slice(0, 3)` | Multiple files | A: ONE named constant required | Create config/displayLimits.ts with MAX_CARDS |
| **Color Name Format** |
| Missing "about" qualifier | Color names shown directly | ReferenceReviewScreen, Swatch component | A: Should be "Dark navy (about)" | Add " (about)" suffix to color labels |
| **Cost Values** |
| Deprecated cost calculation | `avgCost = (min + max) / 2` | garmentMatcher.ts:283 (worktrees only) | C: Costs must stay "unknown" | Remove or mark deprecated |
| Test fixture | Invented price in test | planning-engine.test.ts:6 | C: Valid for tests only | Already marked "TEST FIXTURE" ✓ |
| **Navigation Flow** |
| No brief→character link | CharacterBrowse has no brief context | CharacterBrowseScreen.tsx | A: Need "Choosing for: <brief>" | Add briefContext prop + banner |
| No save→highlight flow | Confirm button doesn't navigate | ReferenceReviewScreen.tsx | A: Must open My Projects with highlight | Add navigation + focusId after save |
| **Tab Names** |
| Wrong tab labels | "pieces", "model", "learning" | StepTabs component | A: Should be "Check pieces", "See on model", "Help improve" | Update tab label constants |

---

## 4. MILESTONE IMPLEMENTATION PLAN

### PREREQUISITE: DB-3 (Database Schema Updates)

**Objective:** Align database with target system requirements

**Changes:**
1. Add new project status values:
   ```sql
   ALTER TABLE projects DROP CONSTRAINT projects_status_check;
   ALTER TABLE projects ADD CONSTRAINT projects_status_check 
     CHECK (status IN ('brief_saved', 'character_chosen', 'look_confirmed', 'planning', 'in-progress', 'completed', 'abandoned'));
   ```

2. Create planning_briefs table (if not local-only):
   ```sql
   CREATE TABLE planning_briefs (
     brief_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
     character_name VARCHAR(200) NOT NULL,
     reference_image TEXT NOT NULL,
     skill_level VARCHAR(20) NOT NULL,
     budget NUMERIC(12,2) NOT NULL,
     target_date DATE NOT NULL,
     project_id UUID NULL REFERENCES projects(project_id) ON DELETE SET NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   ```

3. Create materials_catalog table:
   ```sql
   CREATE TABLE materials_catalog (
     material_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     name VARCHAR(100) NOT NULL,
     category VARCHAR(50) NOT NULL,
     typical_use_cases TEXT[],
     relative_cost VARCHAR(20) CHECK (relative_cost IN ('low', 'medium', 'high')),
     skill_required VARCHAR(20),
     notes TEXT,
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   ```

4. Create character_image_uploads tracking (for AI analysis):
   ```sql
   CREATE TABLE character_image_uploads (
     upload_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
     image_data TEXT NOT NULL,
     ai_extracted_colors JSONB,
     ai_extracted_tags JSONB,
     user_confirmed_name VARCHAR(200),
     status VARCHAR(20) DEFAULT 'pending',
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   ```

**Prerequisites:** None (pure DB work)

**Files Affected:**
- `forgemind-backend/migrations/031_target_system_schema.js` (new)

**Acceptance Criteria:**
- [ ] Migration runs without errors on dev database
- [ ] All new constraints enforced
- [ ] Rollback works cleanly

**Tests:**
- Run migration up/down cycle
- Insert test records with new statuses
- Verify constraints reject invalid data

**Risks:**
- Existing projects have old status values → need data migration script
- Breaking change if mobile expects old statuses

---

### MILESTONE: PHONE SETUP (Owner Manual Task)

**Objective:** Owner configures physical phone for LAN testing

**Prerequisites:** DB-3 complete

**Steps (Manual):**
1. Update `forgemind-mobile/.env`:
   - Change `EXPO_PUBLIC_EXTRACTION_URL=http://localhost:5055`
   - To: `EXPO_PUBLIC_EXTRACTION_URL=http://192.168.254.168:5055`

2. Verify PC firewall allows port 5055
3. Verify PC and phone on same Wi-Fi network
4. Test from phone browser: `http://192.168.254.168:5055/api/health`

**Acceptance Criteria:**
- Phone can reach PC backend
- Phone can reach AI extraction service
- Health endpoints return 200 OK

**Risks:** None (configuration only)

---

### MILESTONE: FLOW-2 (Unified Project Flow)

**Objective:** Implement complete Brief → Character → Components → My Projects flow

**Prerequisites:** DB-3, Phone Setup

**Files Affected:**
- `forgemind-mobile/src/config/displayLimits.ts` (new)
- `forgemind-mobile/src/screens/cosplayer/ProjectsScreen.tsx`
- `forgemind-mobile/src/screens/cosplayer/PlanningBriefScreen.tsx`
- `forgemind-mobile/src/screens/cosplayer/CharacterBrowseScreen.tsx`
- `forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx`
- `forgemind-mobile/src/components/projects/PlanningBriefsCard.tsx`
- `forgemind-mobile/src/navigation/*` (navigation wiring)

**Implementation Steps:**
1. Create `config/displayLimits.ts`:
   ```typescript
   export const MAX_CARDS_INITIAL = 2;
   ```

2. Update ProjectsScreen:
   - Add "Briefs waiting" section with 2-card limit
   - Add "My Projects" section with 2-card limit
   - Add "See all (N)" buttons for both sections
   - Remove unbounded `.map()` calls

3. Update PlanningBriefScreen:
   - Change "Save brief" button to "Save brief and choose character"
   - On save: navigate to CharacterBrowse with briefContext

4. Update CharacterBrowseScreen:
   - Add briefContext prop (optional)
   - Show banner: "Choosing a character for: {briefContext.name}"
   - On select: create project with status='character_chosen', link to brief

5. Update ReferenceReviewScreen:
   - Change "Confirm components" → "Save to my project"
   - On save: set project status='look_confirmed'
   - Navigate to My Projects with focusBriefId/projectId
   - Implement highlight/scroll-to for new card

**Acceptance Criteria:**
- [ ] User can complete full flow without breaking
- [ ] Cards respect 2-card limit + "See all" works
- [ ] Saved project appears highlighted in My Projects
- [ ] Project statuses update correctly through flow

**Tests:**
- Manual flow test: Brief → Character → Components → Save
- Verify 2-card limits with 5+ projects
- Verify "See all" shows complete list
- Verify highlight animation/scroll

**Risks:**
- Navigation complexity with briefContext passing
- Async timing issues with save → navigate → highlight

---

### MILESTONE: PB-2 (Project Briefs Polish)

**Objective:** Fix checkbox disabled state and delete button message

**Prerequisites:** FLOW-2

**Files Affected:**
- `forgemind-mobile/src/components/FrameworkLearningPanel.tsx`
- `forgemind-mobile/src/components/projects/PlanningBriefsCard.tsx`

**Implementation:**
1. FrameworkLearningPanel.tsx line 59:
   - Remove `!review.confirmed` from checkbox disabled condition
   - OR add user guidance text explaining checkbox only enabled after component confirmation

2. PlanningBriefsCard delete flow:
   - Verify delete button calls `frameworkLearning.removeAll()` correctly
   - Message should be "Deleted ${result.deleted} learning records"
   - NOT "No current learning labels to export"

**Acceptance Criteria:**
- [ ] Consent checkbox enabled at correct time (or guidance shown)
- [ ] Delete shows correct message
- [ ] No user confusion about disabled state

**Tests:**
- Test checkbox state at each flow stage
- Delete learning records and verify message
- Try export and verify it shows different message

**Risks:** Low (cosmetic fixes)

---

### MILESTONE: PC-2 (Component Display Polish)

**Objective:** Correct color names format and tab labels

**Prerequisites:** FLOW-2

**Files Affected:**
- `forgemind-mobile/src/utils/colorNames.ts` (or wherever color formatting lives)
- `forgemind-mobile/src/components/reference/StepTabs.tsx`
- `forgemind-mobile/src/components/reference/Swatch.tsx`

**Implementation:**
1. Update color name formatter:
   ```typescript
   // Add " (about)" suffix to all color names
   export function formatColorName(hex: string): string {
     const name = getColorName(hex); // e.g. "Dark navy"
     return `${name} (about)`;
   }
   ```

2. Update tab labels in StepTabs:
   - "pieces" → "Check pieces"
   - "model" → "See on model"
   - "learning" → "Help improve"

**Acceptance Criteria:**
- [ ] All color names show " (about)" suffix
- [ ] Tab labels match target exactly
- [ ] UI remains clear and uncluttered

**Tests:**
- Visual inspection of color names
- Tab label text verification

**Risks:** None (text changes only)

---

### MILESTONE: PF-2 (Add Character with Image)

**Objective:** Allow users to add characters by uploading reference image (AI fills colors/tags, user confirms)

**Prerequisites:** FLOW-2, PC-2

**Files Affected:**
- `forgemind-mobile/src/screens/cosplayer/CreateCharacterScreen.tsx` (major rewrite)
- `forgemind-ai/src/character_extraction.py` (new)
- `forgemind-backend/src/characters/upload.ts` (new)
- `forgemind-backend/migrations/031` (from DB-3)

**Implementation:**
1. Replace Alert.alert calls with in-app modal
2. Add image picker (reuse pattern from PlanningBriefScreen)
3. Send image to AI extraction endpoint
4. AI returns: colors array, style tags array
5. Show confirmation screen with:
   - Uploaded image
   - AI-detected colors (editable)
   - AI-detected tags (editable)
   - Character name field (user enters)
   - Series field (user enters)
   - "Confirm and Add" button

**Acceptance Criteria:**
- [ ] User can upload image
- [ ] AI extracts colors and tags
- [ ] User can edit AI suggestions
- [ ] Character saved with minimal manual entry
- [ ] No Alert.alert usage

**Tests:**
- Upload various character images
- Verify AI extraction accuracy
- Test edit flow
- Test with/without network

**Risks:**
- AI extraction accuracy (depends on Gemini/VLM quality)
- Image size limits
- Network failures during upload

---

### MILESTONE: PLAN-UI (Budget Screen)

**Objective:** Create budget planning UI with guardian suggestions

**Prerequisites:** PF-2

**Files Affected:**
- `forgemind-mobile/src/screens/cosplayer/ProjectBudgetScreen.tsx` (new)
- `forgemind-mobile/src/components/budget/*` (new components)
- `forgemind-backend/src/planning/*` (existing engine)

**Implementation:**
1. Create ProjectBudgetScreen:
   - List all costume pieces from confirmed components
   - Show current budget allocation per piece
   - Show total vs remaining budget
   - "Get AI suggestions" button

2. Integrate with existing planning engine:
   - Call `/planning/suggestions` endpoint
   - Receive AI-suggested allocations
   - Display with explanations

3. Overspend handling:
   - Detect when user exceeds piece budget cap
   - Show modal with 4 options:
     1. Rebalance other parts
     2. Raise total budget
     3. Pick cheaper material
     4. Accept overspend
   - Execute chosen option

**Acceptance Criteria:**
- [ ] Budget screen shows all pieces
- [ ] AI suggestions appear with explanations
- [ ] Overspend modal works
- [ ] All 4 options execute correctly
- [ ] Changes persist to planning_ledger

**Tests:**
- Test each of 4 overspend options
- Verify ledger records all changes
- Test budget rebalancing calculation

**Risks:**
- Complex UI for 4 different actions
- Race conditions in budget updates

---

### MILESTONE: PLAN-3 (AI Explainer with Consent)

**Objective:** Add consent modal before sending user content to AI

**Prerequisites:** PLAN-UI

**Files Affected:**
- `forgemind-mobile/src/components/modals/AIConsentModal.tsx` (new)
- `forgemind-mobile/src/services/ReferenceExtractionService.ts`
- `forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx`
- `forgemind-mobile/src/screens/cosplayer/ProjectBudgetScreen.tsx`

**Implementation:**
1. Create AIConsentModal:
   - Explain what will be sent to AI
   - Explain AI is on free tier (data usage implications)
   - "Allow this time" button
   - "Don't ask again for this session" checkbox
   - "Cancel" button

2. Update extraction service:
   - Before sending image to AI, check consent state
   - Show modal if consent not yet given
   - Proceed only after user confirms

3. Save consent state in AsyncStorage (session-level or persistent as decided)

**Acceptance Criteria:**
- [ ] Consent modal appears before first AI call
- [ ] User can grant one-time or session consent
- [ ] AI calls blocked until consent given
- [ ] Clear explanation of what's being sent

**Tests:**
- First-time user flow
- "Don't ask again" persists
- Cancel blocks AI call

**Risks:** Low (UI addition only)

---

### MILESTONE: PLAN-6 (Character Suggestions)

**Objective:** AI-powered character rankings based on owned items, budget, skill, time, 3D capability

**Prerequisites:** PLAN-3

**Files Affected:**
- `forgemind-backend/src/characters/suggestions.ts` (new)
- `forgemind-mobile/src/screens/cosplayer/CharacterSuggestionsScreen.tsx` (new)
- `forgemind-ai/src/character_ranker.py` (new)

**Implementation:**
1. Create ranking algorithm:
   ```python
   def rank_characters(user_profile, owned_items, budget, skill, deadline):
       scores = []
       for character in catalog:
           score = {
               'owned_match': compute_owned_match(character, owned_items),
               'cost_fit': compute_cost_fit(character, budget),
               'difficulty_fit': compute_difficulty_fit(character, skill),
               'time_fit': compute_time_fit(character, deadline),
               '3d_available': check_3d_library(character),
               'total': 0.0
           }
           score['total'] = weighted_sum(score)
           scores.append((character, score))
       return sorted(scores, key=lambda x: x[1]['total'], reverse=True)
   ```

2. Create suggestions screen:
   - List top 10 ranked characters
   - Show score breakdown per character
   - Show AI explanation for ranking
   - Mark non-catalog characters "unverified"
   - "Choose this character" button

3. Integrate with CharacterBrowse:
   - Add "Show AI Suggestions" button
   - Navigate to suggestions screen
   - Allow selection from suggestions

**Acceptance Criteria:**
- [ ] Suggestions ranked by composite score
- [ ] Each factor explained clearly
- [ ] Non-catalog marked "unverified"
- [ ] User can select suggested character

**Tests:**
- Test with various owned inventories
- Test with different budgets
- Verify scoring logic
- Test "unverified" label

**Risks:**
- Ranking algorithm complexity
- Explanation clarity
- Performance with large catalog

---

### MILESTONE: PLAN-5 (Materials Suggestions)

**Objective:** AI suggests top 3 materials per piece from FIXED catalog, costs stay "unknown"

**Prerequisites:** PLAN-6, DB-3 (materials_catalog table)

**Files Affected:**
- `forgemind-backend/src/planning/materials.ts` (new)
- `forgemind-mobile/src/screens/cosplayer/PieceMaterialsScreen.tsx` (new)
- `forgemind-ai/src/materials_ranker.py` (new)
- `forgemind-backend/migrations/031` (materials_catalog seed data)

**Implementation:**
1. Seed materials_catalog with FIXED list:
   - Fabric types (cotton, polyester, satin, etc.)
   - Foam types (EVA, craft foam, etc.)
   - Thermoplastics (Worbla, etc.)
   - Paints, adhesives, accessories
   - Each with relative_cost (low/medium/high)

2. Create ranking logic:
   ```python
   def suggest_materials(piece_type, piece_color, user_skill):
       candidates = get_materials_for_piece_type(piece_type)
       scores = []
       for material in candidates:
           score = {
               'suitability': compute_suitability(material, piece_type),
               'skill_match': compute_skill_match(material, user_skill),
               'availability': check_availability(material),
               'total': 0.0
           }
           score['total'] = weighted_sum(score)
           scores.append((material, score))
       return sorted(scores, key=lambda x: x[1]['total'], reverse=True)[:3]
   ```

3. Create materials selection screen:
   - Show AI top 3 per piece
   - Show relative cost (low/medium/high)
   - Show "Cost: unknown" (never show actual price)
   - Show AI reason for each suggestion
   - Allow user to select or enter custom

**Acceptance Criteria:**
- [ ] Suggestions come from FIXED catalog only
- [ ] Top 3 shown per piece
- [ ] AI explains each suggestion
- [ ] Costs labeled "unknown"
- [ ] Never show numeric prices

**Tests:**
- Verify suggestions only from catalog
- Verify "unknown" cost display
- Test with various piece types
- Verify no prices invented

**Risks:**
- FIXED list completeness
- Ranking accuracy
- User confusion about "unknown" costs

---

### PARALLEL TRACK: 3D Work (Female Tops, Hinata Pieces)

**Note:** This work proceeds independently, not blocking main flow milestones.

**Objective:** Complete 3D garment library for female body types

**Files Affected:**
- Blender source files (external to repo)
- `forgemind-mobile/assets/models/*.glb`
- `forgemind-mobile/src/data/garmentManifest.json`

**Work Items:**
1. Female tops (various styles: crew, off-shoulder, etc.)
2. Hinata-specific pieces (jacket, pants, etc.)
3. Fit validation (0 crossings rule)
4. Export and wire into app

**Dependencies:** None (parallel to main flow)

**Risks:**
- 3D modeling time-consuming
- Fit validation failures
- Export/import pipeline issues

---

## 5. OPEN DECISIONS (Requires Owner/Adviser Input)

### Decision 1: Materials List Reviewer
**Question:** Who reviews and approves the FIXED materials catalog before seeding?
**Context:** PLAN-5 requires complete, curated list of materials with relative costs.
**Options:**
- Domain expert (cosplay materials specialist)
- Owner self-review with research
- Pilot with small list, expand iteratively
**Deadline:** Before PLAN-5 implementation

### Decision 2: First 5-10 Characters
**Question:** Which characters seed the official catalog first?
**Context:** Character suggestions (PLAN-6) need catalog to rank against.
**Options:**
- Popular/beginner-friendly characters (Naruto, Sailor Moon, etc.)
- Diverse difficulty levels
- Characters with existing 3D pieces
**Deadline:** Before PLAN-6 implementation

### Decision 3: Consent Wording
**Question:** Exact text for AI consent modal?
**Context:** PLAN-3 requires clear, honest explanation of AI usage.
**Draft:**
```
ForgeMind uses Google Gemini (free tier) to analyze your reference images. 
Your image will be sent to Google's servers to identify costume pieces and colors.

This data helps us suggest materials and budget allocations.

[Allow this time] [Don't ask again this session] [Cancel]
```
**Needs:** Legal review, clarity check
**Deadline:** Before PLAN-3 implementation

### Decision 4: SegFormer License
**Question:** Confirm license allows our usage of SegFormer for image segmentation?
**Context:** Reference extraction uses SegFormer (via Transformers library).
**Required:** License audit, usage rights confirmation
**Deadline:** Before public release

### Decision 5: 1,406 Photos Source and Usage
**Question:** What is the source of the 1,406 real people photos in datasets?
**Context:** forgemind-ai/datasets contains photos; currently unused.
**Required:**
- Confirm licensing/permissions
- Decide on usage (training? examples? delete?)
- Document provenance
**Deadline:** Before any training/usage implementation

---

## 6. DATABASE SCHEMA SUMMARY

### Current Tables (30 migrations):
- Identity & Auth: users, phone_verifications, session_tokens, organizer_requests, staff_applications
- Catalog: characters, variants, character_ai_metadata, character_colors
- Marketplace: listings, listing_photos, offers, trades, marketplace_registrations, marketplace_strikes
- Inventory: owned_attire, attire_usage_history
- Projects: projects, tasks, budget_line_items, project_milestones
- Events: events, contests, contest_participants, meetups, invite_meetups
- Moderation: moderation_actions, violations
- Logistics: logistics_entries
- Planning: planning_plans, planning_ledger (migration 030)

### Required New Tables (Migration 031):
1. `planning_briefs` - If not staying local-only
2. `materials_catalog` - FIXED materials list with relative costs
3. `character_image_uploads` - Track AI-analyzed character submissions

### Required Schema Changes:
1. `projects.status` - Add new enum values for target flow
2. Various indexes for new queries

---

## 7. RISK MITIGATION

### High Priority Risks:
1. **Alert.alert in CreateCharacterScreen**
   - Impact: Web incompatibility
   - Mitigation: Replace in PF-2 milestone
   - Verification: Test on web export

2. **Unbounded List Rendering**
   - Impact: Performance, screen overflow
   - Mitigation: Implement 2-card limit in FLOW-2
   - Verification: Test with 20+ projects

3. **Status Migration**
   - Impact: Existing projects break if statuses change
   - Mitigation: Write data migration script in DB-3
   - Verification: Test on copy of production DB

4. **AI Consent Missing**
   - Impact: Legal/ethical issues, trust violation
   - Mitigation: Block AI calls until PLAN-3 complete
   - Verification: Manual test of consent flow

### Medium Priority Risks:
1. **Character suggestions accuracy**
   - Mitigation: Pilot with small user group
2. **Materials catalog completeness**
   - Mitigation: Iterative expansion, start small
3. **3D piece availability**
   - Mitigation: Parallel track, doesn't block flow

### Low Priority Risks:
- Tab label changes (cosmetic)
- Color name format (cosmetic)
- Delete message wording (cosmetic)

---

## 8. VERIFICATION PLAN

### Per-Milestone Verification:
- **DB-3:** Migration up/down test, constraint validation
- **FLOW-2:** End-to-end manual flow test
- **PB-2:** Checkbox state test, delete message test
- **PC-2:** Visual inspection of color/tab labels
- **PF-2:** Image upload test, AI extraction test
- **PLAN-UI:** Budget allocation test, overspend test
- **PLAN-3:** Consent modal test, blocking test
- **PLAN-6:** Ranking accuracy test, explanation clarity test
- **PLAN-5:** Materials suggestions test, "unknown" cost test

### Final System Test (After All Milestones):
1. Fresh user completes full flow: Brief → Character → Components → Budget → Materials → Done
2. Verify all status transitions logged
3. Verify all AI interactions require consent
4. Verify 2-card limits enforced
5. Verify no Alert.alert usage
6. Verify costs stay "unknown"
7. Test at 320px width
8. Test on physical phone (not just emulator)

---

## APPENDIX A: File Locations Quick Reference

**Mobile App (forgemind-mobile):**
- Screens: `src/screens/cosplayer/*.tsx`
- Components: `src/components/**/*.tsx`
- Services: `src/services/*.ts`
- Contexts: `src/contexts/*.tsx`
- Config: `src/config/*.ts`

**Backend (forgemind-backend):**
- Migrations: `migrations/*.js`
- Planning: `src/planning/**/*.ts`
- Characters: `src/characters/*.ts`
- API: `src/**/index.ts`

**AI Service (forgemind-ai):**
- Extraction: `src/reference_api.py`, `src/segmentation_config.py`
- Datasets: `datasets/**/*`
- Future: `src/character_ranker.py`, `src/materials_ranker.py`

---

**Document Status:** UNVERIFIED (Audit complete, implementation not started)  
**Next Action:** Owner review and approval before DB-3 implementation begins
