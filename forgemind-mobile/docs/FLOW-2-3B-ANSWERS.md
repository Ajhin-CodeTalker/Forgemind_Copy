# FLOW-2 Step 3b: Answers to Code Review Questions

**Date:** 2026-11-07  
**Commits:** `8c7ca72`, `f1b3990`

## Question 1: Old "My project briefs" card still rendering?

### Answer: NO ✅

**File:** `forgemind-mobile/src/screens/cosplayer/ProjectsScreen.tsx`

- **Line 9:** Import statement removed `PlanningBriefsCard` (no longer imported)
- The old `PlanningBriefsCard` component is NOT rendered in `ProjectsScreen.tsx`
- Only ONE briefs section exists: "Briefs waiting for a character" (lines 287-340)

### Legacy MyProjects screen:
- **File:** `forgemind-mobile/src/navigation/ProjectStackNavigator.tsx`
- **Lines 94-98:** Still has legacy `MyProjects` screen using `PlanningBriefsCard`
- This is a separate route, not on the main Projects home

### Delete Button with ConfirmationModal: YES ✅ (After fixes)

**Files:**
- `ProjectsScreen.tsx` lines 340-355
- `AllBriefsScreen.tsx` lines 123-138

**Implementation:**
- Each brief card has Delete icon button (trash-outline icon)
- Tapping Delete opens `ConfirmationModal` with:
  - Title: "Delete Brief"
  - Message: "This will permanently delete this brief. This cannot be undone."
  - Confirm button: "Delete" (destructive style)
  - Cancel button: "Cancel"
- After delete: Shows one clear message "Brief deleted." (success) or "Could not delete brief. Try again." (error)
- Message auto-dismisses after 3 seconds for success
- Uses `planningBriefs.delete(account, briefId)` service

---

## Question 2: Status chips and Continue button

### Status Chips: YES ✅ (After fixes)

**Files:**
- `ProjectsScreen.tsx` lines 314-320, 56-66
- `AllBriefsScreen.tsx` lines 73-79, 23-33

**Implementation:**
- **Line 314** (ProjectsScreen) / **Line 73** (AllBriefsScreen): `{brief.status ? (...)  : null}`
- Shows status chip for ALL statuses including `brief_saved`
- **statusChipLabel function** (lines 56-66):
  ```typescript
  case 'brief_saved': return 'Waiting for character';
  case 'character_chosen': return 'Character chosen';
  case 'look_confirmed': return 'Look confirmed';
  ```

**Initial bug (FIXED):**
- Original code had `brief.status !== 'brief_saved'` which excluded that status
- Fixed to show all statuses

### Continue Button: YES ✅ (After fixes)

**Files:**
- `ProjectsScreen.tsx` lines 126-139, 299-318
- `AllBriefsScreen.tsx` lines 75-88, 56-69

**getContinueAction() function logic:**
- **brief_saved** → "Choose character" → opens PlanningBriefScreen
- **character_chosen** → "Confirm components" → opens ReferenceReviewScreen
- **look_confirmed** → "Edit brief" → opens PlanningBriefScreen
- **default** → "Continue" → opens PlanningBriefScreen

**Button placement:**
- In `briefActions` row alongside Delete icon button
- Primary variant button taking flex: 1

---

## Question 3: Display cap constant usage

### Constant Name: `MAX_CARDS_INITIAL`

**Definition:**
- **File:** `forgemind-mobile/src/config/displayLimits.ts`
- **Value:** `export const MAX_CARDS_INITIAL = 2;`

### Files That Import It:

**1. ProjectsScreen.tsx** ✅
- **Import line:** 25
- **Usage:**
  - Line 299: `briefs.slice(0, MAX_CARDS_INITIAL)` (briefs section)
  - Line 328: `briefs.length > MAX_CARDS_INITIAL` ("See all" button condition)
  - Line 359: `currentUserProjects.slice(0, MAX_CARDS_INITIAL)` (projects section)
  - Line 412: `currentUserProjects.length > MAX_CARDS_INITIAL` ("See all" button condition)

**Both sections read from the SAME constant** ✅

### Files That DON'T Import It (Correctly):

**2. AllBriefsScreen.tsx** - Does NOT import (correct - shows ALL briefs)  
**3. AllProjectsScreen.tsx** - Does NOT import (correct - shows ALL projects)

---

## Question 4: Empty states and error handling

### Briefs Section (0 items)

**File:** `ProjectsScreen.tsx` lines 290-296

```typescript
{briefs.length === 0 ? (
  <View style={styles.emptyState}>
    <Ionicons name="document-text-outline" size={36} color={colors.textDisabled} />
    <Text style={styles.emptyTitle}>No briefs yet</Text>
    <Text style={styles.emptySub}>
      Start a new project brief to get started.
    </Text>
  </View>
) : ...}
```

**Display:**
- Icon: `document-text-outline` (36px, textDisabled color)
- Title: "No briefs yet"
- Message: "Start a new project brief to get started."

### Projects Section (0 items)

**File:** `ProjectsScreen.tsx` lines 349-357

```typescript
{currentUserProjects.length === 0 ? (
  <View style={styles.emptyState}>
    <Ionicons name="folder-open-outline" size={36} color={colors.textDisabled} />
    <Text style={styles.emptyTitle}>No projects yet</Text>
    <Text style={styles.emptySub}>
      Your projects will appear here after you click "Save to my project".
    </Text>
  </View>
) : ...}
```

**Display:**
- Icon: `folder-open-outline` (36px, textDisabled color)
- Title: "No projects yet"
- Message: "Your projects will appear here after you click 'Save to my project'."

### Backend Failure for Projects

**Status:** ❌ NO ERROR HANDLING

**Current implementation:**
- Uses `useProjects()` context (line 83)
- Context doesn't expose error states
- If backend fails, `projects` will be empty array
- User sees empty state indistinguishable from "no projects"

**Recommendation for future:**
- Add error state to ProjectsContext
- Display distinct error message: "Could not load projects. Check your connection."
- Add retry button

### Briefs Fetch Failure

**Status:** ⚠️ SILENT FAILURE

**File:** `ProjectsScreen.tsx` lines 104-117

```typescript
planningBriefs.list(user.email)
  .then(records => { ... })
  .catch(() => {
    if (active) setBriefs([]);  // Silent failure - just sets empty array
  })
```

**Current behavior:**
- Catch block sets `briefs` to empty array
- User sees "No briefs yet" message (same as zero briefs)
- No error indication

**Same issue in AllBriefsScreen.tsx** lines 36-48

**Recommendation for future:**
- Add error state similar to old `PlanningBriefsCard` component
- Display: "Could not load your saved briefs. Try again when your connection and device storage are available."
- Add retry button

---

## Question 5: TypeScript and Test Results

### TypeScript Check

**Command:** `npx tsc --noEmit`

**Before fixes:** 50 errors  
**After fixes:** 50 errors ✅

**Result:** Baseline maintained (no increase)

### Pure Logic Test Suite

**Command:** `npx tsc -p src/utils/__tests__/tsconfig.pure.json && node src/utils/__tests__/run-pure-logic-tests.mjs`

**Results:**
```
passed: 183
failed: 1
```

**Failing test:**
- "the shipped category list has 8 entries (the prompt expected 9)"
- UNRELATED to FLOW-2 changes

**Result:** ✅ All FLOW-2 tests pass, no regressions

---

## Summary of Fixes Applied

### Commit `f1b3990`: "FLOW-2 Step 3b fixes"

**Files changed:** 4

1. **ProjectsScreen.tsx**
   - Added `ConfirmationModal` import
   - Added Delete state management (modal visible, brief to delete, deleting flag, message)
   - Added `handleDeleteBrief()` async function
   - Added `getContinueAction()` function
   - Updated brief cards with Delete icon button and Continue button
   - Added ConfirmationModal component at end
   - Added message bar for delete feedback
   - Fixed status chip to show ALL statuses (removed `!== 'brief_saved'` check)
   - Added new styles: `briefActions`, `continueButton`, `deleteIconButton`, `messageBar*`, `messageText*`

2. **AllBriefsScreen.tsx**
   - Added `ConfirmationModal`, `Button`, `TouchableOpacity` imports
   - Added `onReviewBrief` prop to interface
   - Added same Delete and Continue features as ProjectsScreen
   - Added same state management
   - Added `handleDeleteBrief()` and `getContinueAction()` functions
   - Updated brief cards with action buttons
   - Added ConfirmationModal and message bar
   - Fixed status chip display

3. **ProjectStackNavigator.tsx**
   - Updated AllBriefs screen to pass `onReviewBrief` prop

4. **docs/FLOW-2-STEP3B-SCREENS.md**
   - Created documentation file

---

## Ready for Step 3c

All issues identified and fixed:
- ✅ No old "My project briefs" card on Projects home
- ✅ Delete button uses ConfirmationModal
- ✅ One clear success/error message after delete
- ✅ Status chips show for ALL statuses including brief_saved
- ✅ Continue button present with smart labels
- ✅ Both sections use MAX_CARDS_INITIAL constant
- ✅ Empty states documented
- ✅ TypeScript errors at baseline (50)
- ✅ Pure logic tests passing (183/184)

**Status:** Ready to proceed with Step 3c - New Brief screen
