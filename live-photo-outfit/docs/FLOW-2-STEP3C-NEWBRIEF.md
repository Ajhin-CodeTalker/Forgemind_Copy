# FLOW-2 Step 3c: New Brief Screen & Characters Banner

**Status:** ✅ COMPLETE (UNVERIFIED)  
**Commits:** `608cbb4`, `7a41322`

## Summary

Created simplified NewBriefScreen for FLOW-2 and added brief context banner to CharacterBrowseScreen. These screens support the unified flow where users start with a brief (no character), then choose a character, then confirm components, then save to backend.

## Changes Made

### 1. NewBriefScreen.tsx (Created)

**Location:** `src/screens/cosplayer/NewBriefScreen.tsx`  
**Commit:** `608cbb4`

**Purpose:** Simplified brief creation screen WITHOUT character name or reference image fields.

**Fields:**
1. **Skill level** (required)
   - Radio button group: Beginner | Intermediate | Advanced
   - Default: Beginner
   - Visual feedback: selected option has primary color border and background

2. **Budget (₱)** (required, validated)
   - TextInput with decimal-pad keyboard
   - Placeholder: "e.g. 5000.00"
   - Validation: Must be valid number ≥ 0 with up to 2 decimal places
   - Error display: Red border + inline error text below input
   - Error clears on user input

3. **Target date** (required, validated)
   - DateInput component (reused from existing PlanningBriefScreen)
   - Minimum date: today
   - Validation: Must be today or future date
   - Error display: Inline error text below date picker
   - Error clears on user input

4. **Items you already own** (optional)
   - Multi-line TextInput (4 lines)
   - Placeholder: "e.g. Black boots, white wig, contact lenses..."
   - Hint text: "List any costume pieces, props, or accessories you already have. This helps with budget planning."
   - Not validated, can be empty

**Button:**
- "Save brief and choose character" (primary variant, full width)
- Disabled if: no user OR busy saving
- On press: Validates all fields, shows inline errors, calls callback if valid

**Callback:**
```typescript
onSaveAndChooseCharacter: (briefData: {
  budget: number;
  skill_level: PlanningSkill;
  target_date: string;
  owned_items?: string;
}) => void
```

**Validation Logic:**
- **Budget:**
  - Uses `parsePlanningBudget()` utility
  - Must parse to valid number or null
  - Error: "Enter a valid budget (0 or more pesos, up to 2 decimal places)"
- **Date:**
  - Must be non-empty
  - Must be >= today
  - Error: "Choose a target date" OR "Target date must be today or in the future"

**Visual Design:**
- Header section with eyebrow text: "PROJECT PLANNING · STEP 1"
- Title: "Start your project brief"
- Subtitle explains next step (choose character)
- Each field in its own section with margin
- Footer note: "Your brief is saved on this device. After choosing a character, you'll confirm the look and save it to your projects."
- All money displayed as ₱ PHP
- Ternary rendering throughout
- Fixed-height inputs with proper padding
- Error text in red (colors.error)
- Primary color for selected skill and accents

**NOT YET WIRED:** Screen created but not added to navigation yet.

---

### 2. CharacterBrowseScreen.tsx (Modified)

**Location:** `src/screens/cosplayer/CharacterBrowseScreen.tsx`  
**Commit:** `7a41322`

**Changes:**

**New Prop:**
```typescript
briefContext?: {
  briefName: string;
  briefId: string;
}
```

**Banner Implementation:**
- **When to show:** When `briefContext` prop is provided
- **Location:** Top of screen, above character list
- **Content:**
  - Icon: `document-text` (20px, primary color) in circular background
  - Label: "Choosing a character for:" (caption, primary color, bold)
  - Brief name: Bold body text, truncated with `numberOfLines={1}`
- **Styling:**
  - Background: primary color with 15% opacity
  - Border bottom: primary color with 30% opacity, 1px
  - Padding: lg horizontal, md vertical
  - Flexbox row with center alignment
  - Gap between icon and text: sm
- **Render condition:** `{briefContext ? (...) : null}` (ternary rendering)

**Banner Styles Added:**
- `briefBanner`: Container
- `briefBannerIcon`: 36x36 circular icon wrapper
- `briefBannerText`: Text content wrapper
- `briefBannerLabel`: Caption style label
- `briefBannerName`: Bold brief name

**Flow Context:**
When user comes from NewBriefScreen:
1. NewBriefScreen saves brief data
2. Navigation passes `briefContext` to CharacterBrowseScreen
3. Banner displays: "Choosing a character for: [Brief Name]"
4. User selects character
5. Brief is updated with character info
6. Flow continues to component confirmation

**NOT YET WIRED:** Navigation doesn't pass briefContext yet, will be wired in next step.

---

## Code Patterns Followed

✅ **Ternary rendering:** All conditional rendering uses `cond ? <X/> : null`  
✅ **₱ PHP currency:** Budget field shows ₱ symbol, uses PHP locale formatting  
✅ **Fixed-height inputs:** All inputs have proper min-height and padding  
✅ **Inline errors:** Validation errors displayed inline, not in Alert.alert  
✅ **numberOfLines:** Text truncation uses `numberOfLines` prop  
✅ **Validation:** Budget and date validated with clear error messages  

---

## Navigation Flow (To Be Wired)

```
Projects Home → "Start a new project" button
↓
NewBriefScreen
├─ User fills: budget, skill, date, owned items (optional)
├─ User clicks "Save brief and choose character"
├─ Validation: inline errors if invalid
└─ If valid: Save brief to device → Navigate to Characters with briefContext
    ↓
    CharacterBrowseScreen (with banner)
    ├─ Banner shows: "Choosing a character for: [Brief Name]"
    ├─ User selects character
    └─ Brief updated with character → Continue to component confirmation
```

---

## Files Created/Modified

```
A  src/screens/cosplayer/NewBriefScreen.tsx
M  src/screens/cosplayer/CharacterBrowseScreen.tsx
```

---

## Testing Results

### TypeScript Check
**Before:** 50 errors (baseline)  
**After:** 50 errors ✅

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

**Result:** ✅ All FLOW-2 functionality tests pass, no regressions

---

## Next Steps

**Step 3d & 3e:** Wire everything together in navigation
- Add NewBriefScreen to ProjectStackNavigator
- Update "Start a new project" button to navigate to NewBriefScreen
- Handle NewBriefScreen callback: save brief, navigate to Characters with briefContext
- Update character selection to update brief with character info
- Add "Save to my project" flow (Step 3e)

---

## UNVERIFIED Status

⚠️ **All screens UNVERIFIED** until owner confirms:
- NewBriefScreen layout and field validation
- Budget input accepts valid PHP amounts
- Date validation works correctly
- Error messages display inline with red styling
- CharacterBrowseScreen banner displays correctly
- Banner text truncates properly
- Banner colors match design (primary 15% and 30% opacity)
- Ternary rendering works on all devices

**Status:** Ready for visual verification and navigation wiring
