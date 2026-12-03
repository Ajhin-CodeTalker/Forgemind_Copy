# FLOW-2 AUDIT - Current State of Lists and Data Storage

**Date:** 2026-11-07 (Asia/Manila)  
**Branch:** task/flow-2  
**Audit Status:** Read-only, before any changes

## AUDIT TABLE: Briefs and Projects Lists

| List Name | Rendered By | Data Storage | Record Fields | File:Line |
|-----------|-------------|--------------|---------------|-----------|
| **"My project briefs"** | `PlanningBriefsCard` component | **Device-only** (AsyncStorage) | `brief_id` (UUID), `character_name` (string), `reference_image` (string/data URI), `skill_level` ('beginner'\|'intermediate'\|'advanced'), `budget` (number), `target_date` (string), `status: 'brief'`, `created_at`, `updated_at` | `src/components/projects/PlanningBriefsCard.tsx:67` |
| **"My Projects"** | `ProjectsScreen` component | **Backend** (PostgreSQL `projects` table) | `project_id` (UUID), `user_id` (UUID), `character_id` (UUID, NOT NULL), `variant_id` (UUID, NOT NULL), `project_name` (string), `stated_budget` (numeric), `stated_skill_level` ('beginner'\|'intermediate'\|'advanced'\|'expert'), `start_date` (date), `target_completion_date` (date), `linked_event_id` (UUID, nullable), `opted_in_readiness_sharing` (boolean), `status` ('planning'\|'in-progress'\|'completed'\|'abandoned'), `created_at`, `updated_at` | `src/screens/cosplayer/ProjectsScreen.tsx:275` |

## KEY FINDINGS

### 1. TWO UNRELATED LISTS EXIST

**Problem:** The "My project briefs" list and "My Projects" list are completely independent:
- Briefs are stored in device-local AsyncStorage
- Projects are stored in the backend PostgreSQL database
- There is **NO link** between a brief and a project today

**Current Data Flow:**
```
PlanningBriefScreen (save brief)
    ↓ (saves to AsyncStorage)
PlanningBriefService.save()
    ↓ (stores locally with brief_id)
PlanningBriefsCard (lists saved briefs)
    ↓ (shows on Projects home screen)
[NO LINK TO BACKEND PROJECTS]

vs.

CreateProjectScreen or variant selection
    ↓ (sends to backend API)
ProjectsContext.createProject()
    ↓ (POST /projects - requires character_id, variant_id)
Backend creates project row
    ↓
ProjectsContext loads from backend
    ↓
ProjectsScreen (lists backend projects)
```

### 2. CAN A BRIEF AND PROJECT BE LINKED TODAY?

**Answer: NO**

**Evidence:**
- `planning_briefs` storage: AsyncStorage key `planning-briefs:{account}`, returns `PlanningBrief[]`
- `projects` table schema: NO `brief_id` column exists (migration 006_domain_6_projects.js)
- `PlanningBrief` type: NO `project_id` field (types/planningBrief.ts)
- No code references link these two entities

**Conclusion:** Briefs and projects are completely separate concepts today. A user can have:
- 2 saved briefs (device storage)
- 3 backend projects (database)
- With NO connection between them

### 3. BRIEF DATA INCLUDES CHARACTER

**Current Brief Fields:**
- `character_name`: string (user-entered name)
- `reference_image`: string (data URI from image picker)

**Problem:** The TARGET spec says "Do NOT ask for a character name or an image" in the Brief screen. These fields exist today but should be moved to the Character selection step.

### 4. NO "SAVE TO MY PROJECT" BUTTON

**Current Flow:**
```
ReferenceReviewScreen
  ↓ User confirms components
  ↓ Button: "Confirm components" (line ~160)
  ↓ Sets review.confirmed = true
  ↓ Saves to AsyncStorage
  ↓ NO NAVIGATION TO MY PROJECTS
  ↓ NO PROJECT CREATION
```

**What's Missing:**
- No button labeled "Save to my project"
- Confirming components does NOT create a backend project
- No navigation to My Projects after confirmation
- No highlight/scroll mechanism for new projects

### 5. REFERENCE REVIEW LOADS BRIEF

**Current Code (ReferenceReviewScreen.tsx:46-48):**
```typescript
const found = (await planningBriefs.list(account)).find(b => b.brief_id === briefId);
if (!found) throw new Error('Saved brief could not be found.');
```

**Proof:** Reference review screen loads a saved brief by `briefId`, so there IS a connection during the analysis flow:
```
PlanningBriefScreen (save brief)
    ↓
generates brief_id
    ↓
onSaved() callback → goBack()
    ↓ (FLOW-1 added)
PlanningBriefsCard shows "Confirm attire components" button
    ↓
onReview(briefId)
    ↓
ReferenceReviewScreen loads brief by briefId
```

But after confirmation, NO project is created linking back to that brief.

### 6. LISTS HAVE NO CAPS

**Current Rendering:**

**Briefs:**
```typescript
// PlanningBriefsCard.tsx:67
{briefs.map(brief => ...)}
```
**Renders ALL briefs**, no `.slice(0, 2)` limit

**Projects:**
```typescript
// ProjectsScreen.tsx:275
{currentUserProjects.map((project) => ...)}
```
**Renders ALL projects**, no `.slice(0, 2)` limit

**Conclusion:** Both lists grow without limit, violating the "at most 2 cards" requirement.

### 7. NO "SEE ALL" PATTERN

Neither list has:
- A card count check (`if (list.length > 2)`)
- A "See all (N)" button
- A separate full-list screen

### 8. DEVICE-SIDE STATUS STATES

The TARGET spec mentions:
- `brief_saved` → `character_chosen` → `look_confirmed`

**Current State:**
- `PlanningBrief.status` is hardcoded to `'brief'` (types/planningBrief.ts:10)
- No `character_chosen` or `look_confirmed` states exist
- Backend `projects.status` uses: `'planning'` | `'in-progress'` | `'completed'` | `'abandoned'`

**Conclusion:** Need to add device-side status tracking to distinguish:
- Briefs waiting for character
- Briefs with character chosen (components confirmed, ready to save to backend)

---

## DECISION POINTS FOR FLOW-2

Based on this audit, the FLOW-2 task needs to:

### DATA LAYER
1. **Add brief-to-project link**
   - Option A (CHOSEN): Add `project_id` field to `PlanningBrief` (device storage)
   - Option B: Add `brief_id` column to backend `projects` table (requires migration)
   - **Decision:** Use Option A (device-only), no database changes per STOP RULE

2. **Add device-side status tracking**
   - Change `PlanningBrief.status` from hardcoded `'brief'` to `'brief_saved' | 'character_chosen' | 'look_confirmed'`
   - Track when user confirms components (sets `'look_confirmed'`)
   - Use status to determine which list to show brief in

3. **Migrate existing briefs**
   - Existing briefs have `character_name` and `reference_image`
   - Keep these as hints (don't drop them)
   - Mark existing briefs as `'brief_saved'` (not yet character_chosen)
   - Migration must be safe to run twice (idempotent)

### UI LAYER
4. **ProjectsScreen reorganization**
   - Add "Briefs waiting for a character" section (briefs with status !== 'look_confirmed')
   - Show "My Projects" section (backend projects)
   - Cap both sections at 2 cards using shared constant
   - Add "See all (N)" buttons for each

5. **PlanningBriefScreen changes**
   - Remove `character_name` and `reference_image` fields (keep for migration)
   - Button: "Save brief and choose character"
   - On save: navigate to CharacterBrowseScreen with briefContext

6. **ReferenceReviewScreen changes**
   - Change button label: "Confirm components" → "Save to my project"
   - On save: create backend project, link to brief, navigate to My Projects with highlight

---

## FILES REQUIRING CHANGES

### Type Definitions
- `src/types/planningBrief.ts` - Add status union type, add `project_id?` field

### Services
- `src/utils/planningBriefs.ts` (PlanningBriefRepository) - Add migration logic

### Screens
- `src/screens/cosplayer/ProjectsScreen.tsx` - Reorganize sections, add caps
- `src/screens/cosplayer/PlanningBriefScreen.tsx` - Remove character fields, update button
- `src/screens/cosplayer/ReferenceReviewScreen.tsx` - Add project creation, change button label

### Components
- `src/components/projects/PlanningBriefsCard.tsx` - Filter by status, respect cap

### Config (NEW)
- `src/config/displayLimits.ts` - Define MAX_CARDS_INITIAL constant

### Navigation
- `src/navigation/ProjectStackNavigator.tsx` - Add briefContext to CharacterBrowse route

---

## EXISTING DATA COUNTS (Pre-Change Baseline)

**To be measured after changes are implemented:**
- Count of existing briefs in AsyncStorage (per test account)
- Count of backend projects (per test account)
- Verification that existing briefs are NOT lost after migration
