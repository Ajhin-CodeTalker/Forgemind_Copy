# FLOW-2 Step 3b: Projects Home Reorganization

**Status:** ✅ COMPLETE (UNVERIFIED)  
**Commit:** `8c7ca72` - "FLOW-2 Step 3b: Reorganize Projects home with two sections"

## Summary

Reorganized the Projects home screen (ProjectsScreen.tsx) to support the unified Brief → Character → Components → My Projects flow with two distinct sections and navigation to full-list screens.

## Changes Made

### 1. ProjectsScreen.tsx (Modified)
**Location:** `src/screens/cosplayer/ProjectsScreen.tsx`

**Changes:**
- **Added imports:** `useFocusEffect`, `planningBriefs`, `PlanningBrief`, `BriefStatus`, `MAX_CARDS_INITIAL`
- **Added state:** `briefs`, `briefsLoading` - loads device-stored briefs on screen focus
- **Added filter logic:** Only shows briefs without `project_id` (not yet saved to backend)
- **Added "Start a new project" button** at top of screen (calls `onOpenPlanningBrief`)
- **Added "Briefs waiting for a character" section:**
  - Shows up to 2 briefs initially (using `MAX_CARDS_INITIAL`)
  - Displays character name, budget (₱ PHP), target date
  - Shows status chips for `character_chosen` and `look_confirmed` states
  - "See all (N)" button when more than 2 briefs exist
  - Empty state: "No briefs yet" message
  - Loading state while fetching briefs
- **Updated "My Projects" section:**
  - Shows up to 2 projects initially (using `MAX_CARDS_INITIAL`)
  - "See all (N)" button when more than 2 projects exist
  - Updated empty state message: "after you click 'Save to my project'"
- **Removed:** Old `PlanningBriefsCard` component usage, selection-based project creation flow
- **Props updated:** Replaced `onMyProjects` with `onSeeAllBriefs` and `onSeeAllProjects`
- **New function:** `statusChipLabel` - converts `BriefStatus` to display label
- **New styles:** `loadingText`, `briefCard`, `briefHeader`, `briefMeta`, `briefCharacter`, `briefDetails`, `briefFooter`, `statusChip`, `statusChipText`

**All rendering:** Ternary only (`cond ? <X/> : null`)  
**All money:** ₱ PHP format with 2 decimal places  
**All cards:** Fixed height with `numberOfLines` prop

### 2. AllBriefsScreen.tsx (Created)
**Location:** `src/screens/cosplayer/AllBriefsScreen.tsx`

**Purpose:** Full list of briefs waiting for a character (device AsyncStorage)

**Features:**
- Loads all briefs from device storage (filters out those with `project_id`)
- Same card layout as Projects home section
- Status chips for `character_chosen` and `look_confirmed`
- Taps brief card to open `PlanningBriefScreen`
- Empty state: "No briefs yet"
- Loading state
- Header with explanation: "saved on this device, move to 'My Projects' after Save"

**Accepts:** `onOpenBrief: (briefId: string) => void`

### 3. AllProjectsScreen.tsx (Created)
**Location:** `src/screens/cosplayer/AllProjectsScreen.tsx`

**Purpose:** Full list of backend projects (PostgreSQL)

**Features:**
- Shows all user projects from backend
- Same card layout as Projects home section
- Readiness score with color-coded progress bar
- Linked event info with countdown
- Status badges
- Taps project card to open dashboard
- Empty state: "No projects yet, click 'Save to my project'"
- Header with explanation: "saved to backend, sync across devices"

**Accepts:** `onOpenProject: (projectId: string) => void`

### 4. ProjectStackNavigator.tsx (Modified)
**Location:** `src/navigation/ProjectStackNavigator.tsx`

**Changes:**
- **Added imports:** `AllBriefsScreen`, `AllProjectsScreen`
- **Updated `ProjectStackParamList`:**
  - Added `AllBriefs: undefined`
  - Added `AllProjects: undefined`
  - Kept `MyProjects` for legacy compatibility (may be removed later)
- **Updated ProjectsList screen props:**
  - Replaced `onMyProjects` with `onSeeAllBriefs` and `onSeeAllProjects`
  - Wired both to navigate to new screens
- **Added AllBriefs screen:**
  - Title: "All Briefs"
  - Navigation: `onOpenBrief` navigates to `PlanningBrief` with briefId
- **Added AllProjects screen:**
  - Title: "My Projects"
  - Navigation: `onOpenProject` navigates to `ProjectDashboard` with projectId

## Code Patterns Followed

✅ **Ternary rendering:** All conditional rendering uses `cond ? <X/> : null`  
✅ **₱ PHP currency:** All money displayed as `₱{amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`  
✅ **Fixed-height cards:** All text uses `numberOfLines` prop  
✅ **No Alert.alert:** No files use `Alert.alert` (not touched)  
✅ **Status chips:** Brief status shown as chips for non-default states  
✅ **Device-side filtering:** Briefs without `project_id` stay in first section

## Navigation Flow

```
ProjectsList (Projects home)
├── "Start a new project" → PlanningBrief (new brief)
├── Brief card tap → PlanningBrief (existing brief)
├── "See all (N)" briefs → AllBriefs
│   └── Brief card tap → PlanningBrief
├── Project card tap → ProjectDashboard
└── "See all (N)" projects → AllProjects
    └── Project card tap → ProjectDashboard
```

## Data Flow

1. **Briefs section:** Reads from device AsyncStorage via `planningBriefs.list(account)`, filters out briefs with `project_id`
2. **Projects section:** Reads from backend via `useProjects()` context, filters to current user
3. **Status tracking:** Brief status (`brief_saved`, `character_chosen`, `look_confirmed`) displayed as chips
4. **Capacity:** Shows 2 cards initially, "See all" for rest

## Testing Requirements (UNVERIFIED)

⚠️ **Visual verification needed:**
- ProjectsScreen layout with two sections
- "Start a new project" button placement
- Brief cards with status chips
- "See all (N)" buttons appear when >2 items
- AllBriefsScreen shows all briefs without project_id
- AllProjectsScreen shows all backend projects
- Navigation between screens works
- Empty states display correctly
- Loading states display correctly
- ₱ PHP currency displays correctly
- Status chips display for character_chosen and look_confirmed

⚠️ **Functional verification needed:**
- useFocusEffect reloads briefs when screen gains focus
- Brief filtering (no project_id) works correctly
- Tapping brief card opens PlanningBrief with correct briefId
- Tapping project card opens dashboard with correct projectId
- "See all" buttons navigate to correct screens
- Status chip labels match brief status

## Next Steps

Continue with **Step 3c:** New Brief screen with Characters banner integration

## Files Modified/Created

```
M  src/screens/cosplayer/ProjectsScreen.tsx
A  src/screens/cosplayer/AllBriefsScreen.tsx
A  src/screens/cosplayer/AllProjectsScreen.tsx
M  src/navigation/ProjectStackNavigator.tsx
```

**Commit hash:** `8c7ca72`  
**Branch:** `task/flow-2`
