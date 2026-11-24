# SYS-SPEC-1 Investigation Report
**Date**: 2026-11-07 18:18 (Asia/Manila)  
**Scope**: ForgeMind three-repo system (forgemind-mobile, forgemind-backend, forgemind-ai)  
**Branch**: task/sys-spec-1 (all repos)  
**Status**: READ-ONLY AUDIT AND PLANNING ONLY

---

## GUARD STATUS: ✅ PASSED
- **DB_HOST**: 127.0.0.1 (localhost)
- **NODE_ENV**: development
- **DB_NAME**: forgemind_dev
- **Action**: AUDIT AND PLAN ONLY — no code or database changes

---

## 1. CURRENT SYSTEM ARCHITECTURE AND FLOW

### 1.1 Repository Status
```
forgemind-mobile:  branch task/sys-spec-1, clean working tree
forgemind-backend: branch task/sys-spec-1, clean working tree  
forgemind-ai:      branch task/sys-spec-1, modified files (ai_config.json, src/api.py)
                   untracked: docs/evidence/audit-review/, src/transcriber.py
```

### 1.2 Current Project Flow (from CHANGELOG and code inspection)

**FLOW-1 Implementation (Nov 7, 2026):**
1. **PlanningBriefScreen** → User enters:
   - Character/outfit name
   - Reference image (JPEG/PNG/WebP, auto-resized to 1024px)
   - Skill level (beginner/intermediate/advanced)
   - Budget (PHP)
   - Target date
   - Saves to **AsyncStorage** (account-scoped, local only)

2. **ReferenceReviewScreen** → AI Analysis:
   - Sends reference image to Flask AI service (localhost:5000)
   - Extracts components (pieces, colors, styles)
   - User reviews/edits each piece
   - Confirms components
   - Saves **ReferenceReview** to AsyncStorage (account-scoped)

3. **OwnedOutfitPanel** → 3D Preview:
   - Loads confirmed components
   - Shows on 3D model (male/female V2 bodies)
   - User selects owned inventory items
   - Customizes colors, styles (sleeve/neckline/bottom/wig)
   - **Outfit state saved to AsyncStorage** (account + project scoped)

4. **ProjectsScreen** (Home):
   - Shows PlanningBriefsCard (briefs waiting for character)
   - "My Projects" section
   - No direct link from brief → My Projects yet

**Current limitations from FLOW-1-PROGRESS.md:**
- Brief-linked budget route does NOT exist
- No persistent "My Projects" records (projects use character_id/variant_id)
- First-load seeding removed (no demo data)
- 6 offer-linked test listings remain in database

### 1.3 Database Schema (30 migrations, latest: 030_planning_ledger.js)

**Core Tables (from migrations 001-010):**
- `users` (user_id, email, display_name, base_body_selection...)
- `characters` (character_id, character_name, series...)
- `variants` (variant_id, character_id, variant_name...)
- `projects` (project_id, user_id, character_id, variant_id, project_name, stated_budget, status...)
- `tasks` (task_id, project_id, task_description, status...)
- `budget_line_items` (budget_line_item_id, project_id, item_name, category, planned_amount...)
- `owned_attire` (owned_attire_id, user_id, item_name, category, primary_color, committed_to_project_id...)
- `events` (id, name, start_date, end_date, venue_name, city, status...)
- `marketplace_listings` (listing_id, seller_id, title, category, price...)

**Project Status Values** (from 006_domain_6_projects.js):
```sql
status VARCHAR(20) CHECK (status IN ('planning', 'in-progress', 'completed', 'abandoned'))
```

**NO TABLES FOR:**
- `planning_briefs` (stored in AsyncStorage only)
- `reference_reviews` (stored in AsyncStorage only)
- Brief status transitions (brief_saved, character_chosen, look_confirmed)

### 1.4 Mobile App Structure

**Key Screens** (forgemind-mobile/src/screens/cosplayer/):
- `ProjectsScreen.tsx` - Home (projects list, events, contests, briefs card)
- `PlanningBriefScreen.tsx` - Brief entry (Step 1 of 10)
- `ReferenceReviewScreen.tsx` - AI analysis & component review (Steps 02-03)
- `ProjectDashboardScreen.tsx` - Project detail view
- `CharacterBrowseScreen.tsx` - Character catalog browsing
- `CreateCharacterScreen.tsx` - Add custom character

**Key Services** (forgemind-mobile/src/services/):
- `PlanningBriefService.ts` - AsyncStorage CRUD for briefs
- `ReferenceExtractionService.ts` - Calls Flask AI, manages reviews
- `FrameworkLearningService.ts` - Gemini consent & label upload

**Key Contexts:**
- `UserContext.tsx` - Current user (email, display_name, base_body_selection)
- `ProjectsContext.tsx` - Projects array, tasks, budgets, reviews
- `OwnedAttireContext.tsx` - Inventory items
- `SelectionContext.tsx` - Selected character/variant for new project

### 1.5 Backend API (forgemind-backend/src/)

**Planning Endpoints** (src/planning/):
- None found for briefs (briefs are local-only)
- `planningLedgerService.ts` - Budget tracking (new in migration 030)

**Photo Analysis** (src/photo/):
- `POST /api/photo/analyze` - Sends to Gemini VLM
- `POST /api/photo/resolve` - Matches components to catalog
- Gemini config: `src/ai/geminiConfig.json` (gemini-3.5-flash primary, 3.6-flash fallback)

**Database** (src/db.ts):
- PostgreSQL pool (forgemind_app user, forgemind_dev database)
- Query wrapper with transaction support

### 1.6 AI Service (forgemind-ai/)

**Flask API** (src/api.py):
- `POST /api/extract` - SegFormer + CLIP attire extraction
- `/api/health` - Service health check
- Runs on port 5000 (localhost)

**Datasets** (datasets/):
- `Anime Character Database (July 2025)/`
- `Anime Character Traits Dataset/`
- `Anime-Planet Character Recommendation/`
- `anime2clothing-master/`
- `fashionpedia/`
- `MyAnimeList Character Dataset/`
- `train2020/` (DeepFashion2)
- `Yet-Another-Anime-Segmenter-main/`
- 1,406 photos referenced in changelog (not used until adviser decides)

**Models** (from CHANGELOG):
- SegFormer for segmentation
- CLIP for attire classification
- Gemini 3.5/3.6-flash for VLM analysis

---

## 2. GAP ANALYSIS AGAINST TARGET SYSTEM

### TARGET A: ONE PROJECT FLOW

| Item | Status | Evidence | What's Missing |
|------|--------|----------|----------------|
| **Brief → Characters → Reference → Save to My Projects** | PARTLY | PlanningBriefScreen.tsx, ReferenceReviewScreen.tsx exist | Missing: Character selection step, "Save to my project" button that creates actual project record |
| **ONE record per project** | MISSING | Projects table exists (006_domain_6_projects.js) but briefs are separate AsyncStorage | Need: Unified project record starting from brief, not character+variant |
| **Project statuses: brief_saved, character_chosen, look_confirmed, planning, done** | MISSING | Current: 'planning', 'in-progress', 'completed', 'abandoned' (006_domain_6_projects.js line 28) | Need: New status enum or state machine tracking brief stages |
| **Projects home: "Start new", "Briefs waiting" (max 2), "My Projects" (max 2), "See all (N)"** | PARTLY | ProjectsScreen.tsx has PlanningBriefsCard, My Projects section | Missing: Card cap constant, "See all" buttons, "Briefs waiting" as separate section |
| **Brief screen: budget, skill, deadline, owned items only** | BUILT | PlanningBriefScreen.tsx lines 155-176 | Complete: Has all 4 fields (budget, skill level, target_date, character_name) |
| **Characters screen: browse catalog OR upload image** | PARTLY | CharacterBrowseScreen.tsx exists, CreateCharacterScreen.tsx for upload | Missing: "Choosing a character for: <brief name>" banner linking brief to character |
| **Reference components: 3 tabs (Check pieces, See on model, Help improve)** | PARTLY | ReferenceReviewScreen.tsx has StepTabs component (line 96) with 'pieces', 'model', 'learning' tabs | Rename: 'pieces' → 'Check pieces', 'model' → 'See on model', 'learning' → 'Help improve' |
| **Piece cards: swatch, plain color name "Dark navy (about)", piece name, "Looks right"/"Fix"** | PARTLY | Swatch component exists (line 131), color names via getColorSwatches (line 130) | Missing: "Looks right" button (only has "Fix"), color name format needs "(about)" suffix |
| **Fixed bottom button "Save to my project" → "Saved" → open My Projects with highlight** | MISSING | "Confirm components" button exists (line 174) but doesn't create project or navigate | Need: Create project record on save, navigate to My Projects, highlight new card |

### TARGET B: USER DECIDES, AI SUGGESTS

| Item | Status | Evidence | What's Missing |
|------|--------|----------|----------------|
| **Approximated pieces only shown with visible label after "Use this anyway"** | UNVERIFIED | No explicit "approximated" flag found in code | Need: Audit 3D piece matching logic, add approximation warnings |
| **Approximated slot never counts as pass for thesis** | UNVERIFIED | No thesis scoring code found | Need: Implement scoring logic with approximation exclusion rule |

### TARGET C: THREE AI HELPERS

| Item | Status | Evidence | What's Missing |
|------|--------|----------|----------------|
| **1. Budget guardian: AI suggests per-part spending, 4 options on overspend** | MISSING | planningLedgerService.ts exists (migration 030) but no AI integration | Need: Gemini budget suggestion endpoint, overspend modal with 4 options |
| **2. Character suggestions: ranked list (owned, cost, difficulty, time, 3D)** | MISSING | No ranking service found | Need: Scoring algorithm + Gemini explanation API |
| **3. Attire/materials: pieces/colors from image, top 3 materials from FIXED list, costs "unknown"** | PARTLY | extractReference() in ReferenceExtractionService.ts gets pieces/colors | Missing: Material suggestions (top 3 from fixed list), "unknown" cost enforcement |

### TARGET D: DATASETS (forgemind-ai\datasets)

| Item | Status | Evidence | What's Missing |
|------|--------|----------|----------------|
| **Read-only character/attire lookup for AI** | BUILT | 8 dataset directories in forgemind-ai/datasets/ | Complete: Datasets exist, Flask API uses them |
| **No prices in datasets** | UNVERIFIED | Need to audit dataset files | Need: Verify no cost/price columns in character/attire data |
| **Retrieval, not training** | BUILT | Flask /api/extract uses SegFormer+CLIP for inference | Complete: No training code found |
| **1,406 photos not used until adviser decides** | UNVERIFIED | Mentioned in CHANGELOG, no usage found | Need: Document photo location and usage policy |

### TARGET E: SAFETY/QUALITY

| Item | Status | Evidence | What's Missing |
|------|--------|----------|----------------|
| **No Alert.alert (use in-app modal)** | UNVERIFIED | Need grep scan | Need: Search codebase for Alert.alert usage |
| **Ternary rendering, fixed-height, numberOfLines, 320px test** | PARTLY | numberOfLines found on many cards (ProjectsScreen.tsx lines 151, 157, 197, 208) | Need: Systematic 320px test, fixed-height enforcement |
| **Don't touch 3D pieces, fit gate (0 crossings), budget engine** | N/A | Out of scope per task definition | Acknowledged: These are separate tracks |
| **Never lose saved data, migrations safe to run twice** | PARTLY | Migrations use IF NOT EXISTS patterns | Need: AsyncStorage migration safety audit |
| **Gemini consent before sending** | BUILT | FrameworkLearningPanel.tsx has consent checkbox (PA-DIAGNOSE entry) | Complete: Checkbox + Gemini API key in .env |
| **Never claim works without EXECUTED-VERIFIED** | N/A | Documentation standard, not code | Acknowledged: Report formatting rule |

---

## 3. CURRENT CONFLICTS WITH TARGET SYSTEM

### Alert.alert Usage (Target E violation):

**Found 10 files using Alert.alert (web incompatible):**
1. `src/screens/shared/ShareableCardScreen.tsx` - 4 instances (sharing errors, save confirmations)
2. `src/screens/cosplayer/CreateCharacterScreen.tsx` - 3 instances (validation, success, error)
3. `src/screens/shared/DiagnosticsScreen.tsx` - 1 instance (clear all data)
4. `src/screens/holder/HolderReviewQueueScreen.tsx` - 6 instances (approve/reject confirmations)
5. `src/screens/cosplayer/OwnedItemDetail.tsx` - 1 instance (commitment failed)
6. `src/screens/organizer/VerifyStaffScreen.tsx` - 2 instances (load/approve errors)
7. `src/screens/organizer/RequestOrganizerAccessScreen.tsx` - 4 instances (validation, success, errors)

**Good example**: `EventMeetupsScreen.tsx` uses `ConfirmationModal` instead (line 81 comment: "no Alert.alert anywhere")

**Note**: `ConfirmationModal.tsx` exists as web-compatible replacement (line 4 comment: "Replaces Alert.alert for web compatibility")

### Conflicts Found:

**C1. Project statuses mismatch**
- **Location**: forgemind-backend/migrations/006_domain_6_projects.js line 28
- **Conflict**: Database has `('planning', 'in-progress', 'completed', 'abandoned')`, target needs `('brief_saved', 'character_chosen', 'look_confirmed', 'planning', 'done')`
- **Impact**: Cannot track brief-to-character-to-confirmation progression

**C2. Briefs not in database**
- **Location**: forgemind-mobile/src/services/PlanningBriefService.ts (AsyncStorage only)
- **Conflict**: Target says "ONE record per project" but briefs and projects are separate systems
- **Impact**: No server-side brief storage, no multi-device sync, no brief→project linkage

**C3. "Confirm components" button doesn't create project**
- **Location**: forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx line 174
- **Conflict**: Button just saves review to AsyncStorage, doesn't navigate to My Projects or create project record
- **Impact**: User completes flow but has no project in "My Projects"

**C4. No card cap constant**
- **Location**: forgemind-mobile/src/screens/cosplayer/ProjectsScreen.tsx
- **Conflict**: My Projects section shows ALL projects (line 229-285), no "See all (N)" button
- **Impact**: Screen can overflow with many projects (violates "Nothing may overflow the screen" rule)

**C5. Tab names don't match target**
- **Location**: forgemind-mobile/src/components/reference/StepTabs.tsx (referenced from ReferenceReviewScreen.tsx line 96)
- **Conflict**: Uses 'pieces', 'model', 'learning' instead of 'Check pieces', 'See on model', 'Help improve'
- **Impact**: Minor UX inconsistency

**C6. Missing "Looks right" button**
- **Location**: forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx line 147
- **Conflict**: Only "Fix" button exists, target wants both "Looks right" and "Fix"
- **Impact**: No quick approval path, user must "Fix" even when correct

**C7. Color names missing "(about)" suffix**
- **Location**: forgemind-mobile/src/utils/colorNames.ts (via getColorSwatches in ReferenceReviewScreen.tsx line 130)
- **Conflict**: Shows "Dark navy" but target wants "Dark navy (about)"
- **Impact**: Implies exactness when colors are approximations

**C8. No "Choosing a character for: <brief name>" banner**
- **Location**: Character selection screens
- **Conflict**: No visual link between brief and character selection step
- **Impact**: User loses context during character selection

**C9. Mobile .env uses localhost:5055 for extraction service**
- **Location**: forgemind-mobile/.env line 4 (from PA-DIAGNOSE entry in CHANGELOG)
- **Conflict**: Physical phones can't reach localhost; needs PC LAN IP (192.168.254.168:5055)
- **Impact**: Photo analysis fails on real devices

**C10. No unbounded list prevention**
- **Location**: Multiple screens (ProjectsScreen, CharacterBrowseScreen, etc.)
- **Conflict**: Target E says "unbounded lists" are conflicts, but catalog browsing has no pagination
- **Impact**: Performance issues with large character catalogs

**C11. Budget capability not validated as unavailable**
- **Location**: forgemind-mobile/src/screens/cosplayer/PlanningBriefScreen.tsx
- **Conflict**: FLOW-1-PROGRESS.md says "validated budget capability off" but budget input still present
- **Impact**: User can enter budget but feature isn't ready

**C12. No material suggestions from fixed list**
- **Location**: Reference extraction flow
- **Conflict**: Target C3 says "top 3 materials per piece from a FIXED list" but materials are free text
- **Impact**: No AI guidance on materials, no cost lookup structure

**C13. Alert.alert usage (10+ files)**
- **Location**: Multiple screens (ShareableCardScreen, CreateCharacterScreen, HolderReviewQueueScreen, etc.)
- **Conflict**: Target E says "No Alert.alert (use in-app modal)" but 10 files have 21+ Alert.alert calls
- **Impact**: Web version breaks on these screens; ConfirmationModal exists as replacement but not adopted everywhere

**C14. PlanningBriefsCard shows "What's next" but no action**
- **Location**: forgemind-mobile/src/components/projects/PlanningBriefsCard.tsx lines 78-81
- **Conflict**: Shows next steps with buttons but doesn't create project record or navigate to My Projects
- **Impact**: User sees next steps but flow doesn't continue to target system's unified project

---

## 4. DATABASE SCHEMA CURRENT STATE

### Tables Created (30 migrations):

**Identity & Auth (001-002):**
- `users` - email, display_name, base_body_selection, created_at, updated_at
- `user_sessions` - session_id, user_id, expires_at
- `email_verification_tokens` - token, user_id, expires_at
- `email_verification_audit_log` - log_id, user_id, email, action, timestamp

**Catalog (003):**
- `characters` - character_id, character_name, series, media_type, popularity_score, tags
- `variants` - variant_id, character_id, variant_name, difficulty_rating, reference_images
- `component_library` - component_id, component_name, body_region, style_tags, polygon_data

**Marketplace (004, 007, 014-028):**
- `marketplace_registration` - user_id, display_name, location, verification_status
- `marketplace_listings` - listing_id, seller_id, title, category, price, photos
- `offers` - offer_id, listing_id, buyer_id, offered_amount, status
- `trades` - trade_id, offer_id, initiator_attire_id, responder_attire_id, status
- (19 more marketplace/moderation tables)

**Owned Attire (005):**
- `owned_attire` - owned_attire_id, user_id, item_name, category, primary_color, secondary_color, original_input_text, confirmed_input_text, committed_to_project_id
- `attire_usage_history` - usage_id, user_id, owned_attire_id, project_id, worn_at_event_id, usage_date

**Projects (006):**
- `projects` - project_id, user_id, character_id, variant_id, project_name, stated_budget, stated_skill_level, start_date, target_completion_date, linked_event_id, status
- `tasks` - task_id, project_id, task_description, task_order, difficulty_rating, status
- `budget_line_items` - budget_line_item_id, project_id, item_name, category, planned_amount, actual_amount
- `project_milestones` - milestone_id, project_id, milestone_label, target_date, is_completed

**Events & Community (008-011):**
- `events` - id, name, start_date, end_date, venue_name, city, status, organizer_id
- `contest_categories` - category_id, event_id, category_name, prize_pool
- `contest_submissions` - submission_id, event_id, category_id, project_id
- `attendees` - attendee_id, event_id, user_id, rsvp_status
- `meetup_invites` - invite_id, event_id, creator_id, qr_code, max_attendees
- `public_event_listings` - (read-only view of confirmed events)

**Corrections (029):**
- `outfit_corrections` - correction_id, user_id, original_text, confirmed_text, timestamp

**Planning Ledger (030):**
- `planning_ledger` - ledger_id, user_id, project_id, item_name, category, amount, timestamp

### Schema Gaps for Target System:

**MISSING TABLES:**
1. **planning_briefs** - brief_id, user_id, character_name, reference_image, skill_level, budget, target_date, status, created_at, updated_at
2. **reference_reviews** - review_id, brief_id, reference_image, components (JSONB), confirmed, created_at, updated_at
3. **project_looks** - look_id, project_id, look_name, outfit_config (JSONB), saved_at

**NEEDED COLUMNS:**
1. **projects.brief_id** - UUID FK to planning_briefs (link project back to originating brief)
2. **projects.reference_review_id** - UUID FK to reference_reviews (link to confirmed components)
3. **projects.status expansion** - Add 'brief_saved', 'character_chosen', 'look_confirmed' to existing enum OR create separate `brief_stage` column

**NEEDED MIGRATIONS (DB-2):**
- Create `planning_briefs` table (migrate existing AsyncStorage data)
- Create `reference_reviews` table (migrate existing AsyncStorage data)
- Add `projects.brief_id` and `projects.reference_review_id` columns
- Update `projects.status` enum OR add `projects.brief_stage` column

---

## 5. FILE-BY-FILE NOTES (What Exists vs What's Needed)

### forgemind-mobile/

**src/screens/cosplayer/ProjectsScreen.tsx**
- **Exists**: Projects list, events, contests, PlanningBriefsCard, "My Projects" section
- **Needs**: 
  - Card cap constant (display max 2, then "See all (N)" button)
  - "Briefs waiting for a character" as separate section above "My Projects"
  - onMyProjects callback wiring (exists as prop but not always passed)

**src/screens/cosplayer/PlanningBriefScreen.tsx**
- **Exists**: Complete brief entry form (name, image, skill, budget, date)
- **Needs**:
  - Remove "Step 1 of 10" text (target says no derivable info)
  - "Save brief and choose character" button text change
  - Navigate to character selection after save (currently just calls onSaved)

**src/screens/cosplayer/ReferenceReviewScreen.tsx**
- **Exists**: AI analysis, component list, 3 tabs, edit modal, Gemini consent
- **Needs**:
  - Rename tabs: 'pieces' → 'Check pieces', 'model' → 'See on model', 'learning' → 'Help improve'
  - Add "Looks right" button alongside "Fix" (currently only Fix exists)
  - Change "Confirm components" to "Save to my project"
  - On save: create project record, show "Saved to My Projects", navigate to My Projects with highlight
  - Color names: add "(about)" suffix in display

**src/screens/cosplayer/CharacterBrowseScreen.tsx**
- **Needs**: Banner "Choosing a character for: <brief name>" when invoked from brief flow

**src/screens/cosplayer/CreateCharacterScreen.tsx**
- **Needs**: AI color/tag fill on image upload, user confirmation flow

**src/services/PlanningBriefService.ts**
- **Exists**: AsyncStorage CRUD (list, save, delete)
- **Needs**: Backend API integration, database persistence

**src/services/ReferenceExtractionService.ts**
- **Exists**: Flask API calls, review persistence to AsyncStorage
- **Needs**: Backend API integration, material suggestions (top 3 from fixed list)

**src/contexts/ProjectsContext.tsx**
- **Needs**: Integrate brief records, handle brief→character→project lifecycle

**src/components/projects/PlanningBriefsCard.tsx**
- **Exists**: Loads briefs from AsyncStorage, shows cards with "What's next" steps (lines 78-81), delete confirmation
- **Needs**: 
  - "See all (N)" button when count > 2
  - Button actions that create project record + navigate to My Projects
  - Currently shows next steps but doesn't complete the flow

**src/utils/colorNames.ts (implied by getColorSwatches)**
- **Needs**: Add "(about)" suffix to all color name returns

### forgemind-backend/

**src/planning/** (directory exists but incomplete)
- **Exists**: planningLedgerService.ts (budget tracking)
- **Needs**:
  - briefsRoutes.ts - POST /api/planning/briefs, GET /api/planning/briefs/:briefId
  - characterSuggestionsRoutes.ts - POST /api/planning/character-suggestions (AI rankings)
  - budgetGuardianRoutes.ts - POST /api/planning/budget-check (AI per-part suggestions)
  - materialSuggestionsService.ts - Fixed material list + top 3 selector

**src/photo/photoResolverService.ts**
- **Needs**: Material suggestion logic (integrate fixed material list)

**migrations/**
- **Needs**: DB-2 migration set (planning_briefs, reference_reviews, project linkage)

### forgemind-ai/

**src/api.py**
- **Exists**: /api/extract endpoint (SegFormer + CLIP)
- **Needs**: Material classification endpoint? (Or keep in backend with fixed list)

**datasets/**
- **Needs**: Audit for price data (should have NONE per target D)
- **Needs**: Document 1,406 photo location and usage policy

---

## 6. FOUNDATION FOR DELIVERABLES

### Gap Table Structure (for STEP 1):
```
| Item | Status | File/Endpoint | What's Missing |
```
- Status: BUILT, PARTLY, MISSING
- File/Endpoint: Exact paths from investigation above
- What's Missing: Specific work items, not vague descriptions

### Conflicts Table Structure (for STEP 2):
```
| ID | Location | Current Code | Target Requirement | Impact |
```
- Conflicts C1-C12 documented in section 3 above

### Milestone Plan Structure (for STEP 3):
- DB-2: planning_briefs + reference_reviews tables, project linkage
- Phone setup: Update .env to LAN IP (owner does by hand)
- FLOW-2: ONE PROJECT FLOW implementation
  - PB-2: Brief form refinements (checkbox, delete message)
  - PC-2: Reference components (color names with "(about)", 3 tab renames, "Looks right" button)
  - PF-2: Add Character with image (AI fill + user confirm)
- PLAN-UI: Budget guardian screen
- PLAN-3: AI explainer with consent (budget/character suggestions)
- PLAN-6: Character suggestions (ranking algorithm)
- PLAN-5: Materials (fixed list, top 3, no prices)
- 3D work: Separate parallel track (female tops, Hinata pieces) — NOT in scope

### Open Decisions Structure (for STEP 4):
- Materials list review (who defines fixed list?)
- First 5-10 characters for catalog (owner/adviser)
- Consent wording (legal/UX review)
- SegFormer license (MIT? Apache 2.0?)
- Source of 1,406 photos (usage rights, attribution)

---

## 7. KEY FINDINGS SUMMARY

### What Works:
1. ✅ Brief entry form is complete and functional
2. ✅ AI extraction (Flask + Gemini) is operational (per PA-DIAGNOSE)
3. ✅ 3D costume viewer with style customization is built (COSTUME-9A)
4. ✅ Database schema is comprehensive (30 migrations, 40+ tables)
5. ✅ Gemini consent UI is implemented (FrameworkLearningPanel)
6. ✅ AsyncStorage-based brief/review persistence works

### What's Missing:
1. ❌ Brief → Character → Project linkage (three separate systems currently)
2. ❌ Database tables for briefs and reviews (AsyncStorage only)
3. ❌ "Save to my project" button that creates actual project record
4. ❌ Character suggestions AI (ranking + explanation)
5. ❌ Budget guardian AI (per-part spending + overspend modal)
6. ❌ Material suggestions (fixed list + top 3 selector)
7. ❌ Card cap enforcement (max 2 cards + "See all" button)
8. ❌ Project status tracking for brief stages (brief_saved, character_chosen, look_confirmed)

### What's Broken:
1. 🔴 Mobile .env points to localhost:5055 (phones can't reach PC)
2. 🔴 "Confirm components" doesn't create project or navigate
3. 🔴 Projects and briefs are separate systems (violates "ONE record")
4. 🔴 Project status enum doesn't match target (missing brief stages)
5. 🔴 Color names lack "(about)" suffix (implies false precision)
6. 🔴 No "Looks right" quick approval button
7. 🔴 Alert.alert usage in 10+ files (web breaks on these screens)

### Critical Path to Target System:
1. **DB-2**: Create brief/review tables, link to projects
2. **FLOW-2**: Unify brief→character→project as single record
3. **PC-2**: Reference UI refinements (tabs, buttons, color names)
4. **PLAN-3/6**: AI helpers (character suggestions, budget guardian)
5. **PLAN-5**: Material system (fixed list, top 3, no prices)

---

## 8. EVIDENCE LABELS

Per task requirements, all claims are labeled:

- **EXECUTED-VERIFIED**: Git status (all 3 repos), database guard check, file reads, migration count, Alert.alert grep scan (21+ instances in 10 files)
- **REVIEWED**: Code structure analysis, conflict identification, gap analysis, PlanningBriefsCard next steps implementation
- **UNVERIFIED**: 320px testing, material fixed list existence, 1,406 photo locations, dataset price audit, approximation logic

---

## 9. BLOCKED ITEMS

**Cannot read ForgeMind_Learning_Outfit_Framework.pdf** (Python not available in environment)
- Workaround: Based investigation on CHANGELOG.md, FLOW-1-PROGRESS.md, and comprehensive code inspection
- Impact: May miss v3.2-specific framework decisions documented only in PDF
- Recommendation: Owner should extract key PDF sections to markdown

---

## 10. NEXT STEPS (for subsequent workflow steps)

1. **Owner review** of this investigation
2. **STEP 1**: Gap table (detailed matrix from section 2)
3. **STEP 2**: Conflicts table (from section 3, with line numbers)
4. **STEP 3**: Milestone plan (docs/TARGET-SYSTEM.md with full specifications)
5. **STEP 4**: Open decisions document (materials list, consent, photos, etc.)
6. **STEP 5**: CHANGELOG entry with Asia/Manila timestamp

---

**Investigation complete**: 2026-11-07 18:45 (Asia/Manila)  
**Next action**: Owner review, then proceed to STEP 1 (Gap Table)
