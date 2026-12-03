# TASK 09: Testing Strategy and Verification

**Phase:** Cross-Phase (applies to all phases)  
**Status:** PRE-IMPLEMENTATION TESTING GUIDE  
**Purpose:** Define comprehensive testing approach for TASK 09 implementation

## Testing Approach

### Phase-Based Testing

#### Phase 1: Navigation Restructuring
- Verify 4-tab structure renders
- Test each tab's initial screen
- Test navigation between tabs
- Test nested navigation access
- Verify no TypeScript errors
- Browser test at localhost:8081

#### Phase 2-3: Visual Styling
- Compare each screen with Figma frame
- Test responsive behavior
- Verify typography and colors
- Test component sizing
- Test scrolling and overflow behavior

#### Phase 4: Integration & Refinement
- Test full user flows
- Test all four AI cores
- Test edge cases
- Test error states
- Final polish and optimization

## Testing Environments

### Primary: Browser (localhost:8081)
- **Viewport:** 390 × 844 (main reference frame)
- **Tool:** Chrome DevTools mobile emulation
- **Steps:**
  1. Open http://localhost:8081
  2. Resize to 390×844
  3. Navigate through screens
  4. Check console for errors
  5. Capture screenshots

### Secondary: Android Device (if available)
- **Setup:** Expo Go or production build
- **Testing:** Native performance, touch responsiveness
- **Document:** Platform-specific issues

### Tertiary: iOS Device (if available)
- **Setup:** Expo Go or production build  
- **Testing:** Native performance, safe area handling
- **Document:** Platform-specific issues

### Optional: Desktop Browsers (verification only)
- **Viewports:** 768px, 1366px
- **Purpose:** Verify responsive behavior doesn't break
- **Note:** Primary focus is mobile

## Testing Viewports

### Primary Viewport (Mobile)
- **Size:** 390 × 844
- **Purpose:** Main reference frame from Figma
- **Test:** Each screen at this exact size
- **Compare:** Against Figma design

### Secondary Viewports (Mobile Variants)
- **320 × 667:** Small phone (iPhone SE-like)
- **360 × 780:** Standard Android
- **375 × 812:** Older iPhone (iPhone X-like)
- **Purpose:** Verify responsive behavior
- **Test:** Key screens at each size

### Tablet Viewport
- **Size:** 768 × 1024
- **Purpose:** Verify app doesn't break on tablets
- **Test:** Layout adaptation
- **Note:** Not priority, but should not crash

### Desktop Viewport
- **Size:** 1366 × 768
- **Purpose:** Verify web doesn't break
- **Test:** Verify responsive layout
- **Note:** Lowest priority

## Test Cases for Navigation Phase

### TC1: Tab Visibility
**Goal:** All 4 tabs visible in bottom tab bar

**Steps:**
1. Open app at 390×844
2. Observe bottom tab bar
3. Count visible tabs
4. Verify icon + label visible

**Expected:** 4 tabs visible: Home, Projects, Plan, You

**Verify:**
- [ ] Tab bar height ~70px
- [ ] Tabs centered/spaced evenly
- [ ] Icons visible and clear
- [ ] Labels visible (not truncated)
- [ ] Tab bar color matches theme

### TC2: Home Tab
**Goal:** Home tab displays ProjectsScreen

**Steps:**
1. Click Home tab
2. Verify screen content loads
3. Look for greeting + projects
4. Try scrolling

**Expected:** ProjectsScreen renders with projects/events

**Verify:**
- [ ] Greeting visible ("Welcome back")
- [ ] Project cards display
- [ ] No TypeScript errors
- [ ] Scrolling works
- [ ] Project data shows

### TC3: Projects Tab
**Goal:** Projects tab displays AllProjectsScreen

**Steps:**
1. Click Projects tab
2. Verify screen content loads
3. Look for project list
4. Try searching

**Expected:** AllProjectsScreen renders with all projects

**Verify:**
- [ ] Project list visible
- [ ] Search bar present (if implemented)
- [ ] No TypeScript errors
- [ ] Scrolling works
- [ ] Filter options visible (if any)

### TC4: Plan Tab
**Goal:** Plan tab displays project or chooser

**Steps:**
1. Click Plan tab
2. Verify screen content loads
3. Check if shows project chooser or dashboard

**Expected:** Shows project chooser OR last selected project

**Verify:**
- [ ] Screen renders
- [ ] No TypeScript errors
- [ ] Navigation to project works
- [ ] Can go back to chooser

### TC5: You Tab
**Goal:** You tab displays ProfileScreen

**Steps:**
1. Click You tab
2. Verify screen content loads
3. Look for profile info
4. Try accessing settings

**Expected:** ProfileScreen renders with user info

**Verify:**
- [ ] Profile info visible
- [ ] User name/email display
- [ ] Settings options visible
- [ ] No TypeScript errors

### TC6: Tab Switching
**Goal:** Can switch between tabs without errors

**Steps:**
1. Start at Home
2. Click Projects
3. Click Plan
4. Click You
5. Click Home (full cycle)

**Expected:** Smooth transitions, no errors

**Verify:**
- [ ] No crashes during switch
- [ ] No TypeScript errors
- [ ] Content loads each time
- [ ] Previous screen state lost (expected)

### TC7: Nested Navigation - Characters
**Goal:** Can access Characters functionality

**Steps:**
1. From Home or You tab
2. Find and click "Characters" shortcut
3. Verify CharacterBrowseScreen loads

**Expected:** Characters accessible from nested nav

**Verify:**
- [ ] Navigation works
- [ ] Characters screen loads
- [ ] Can browse/select character
- [ ] Can return to previous tab

### TC8: Nested Navigation - OwnedItems
**Goal:** Can access OwnedItems functionality

**Steps:**
1. From Home or You tab
2. Find and click "My Items" or "Inventory" shortcut
3. Verify OwnedItemsScreen loads

**Expected:** OwnedItems accessible from nested nav

**Verify:**
- [ ] Navigation works
- [ ] Owned items screen loads
- [ ] Can browse items
- [ ] Can return to previous tab

### TC9: Nested Navigation - Marketplace
**Goal:** Can access Marketplace functionality

**Steps:**
1. From Home or You tab
2. Find and click "Marketplace" or "Browse" shortcut
3. Verify MarketplaceScreen loads

**Expected:** Marketplace accessible from nested nav

**Verify:**
- [ ] Navigation works
- [ ] Marketplace screen loads
- [ ] Can browse/list items
- [ ] Can return to previous tab

### TC10: Project Creation Flow
**Goal:** Can still create projects

**Steps:**
1. From Home tab, click "Create Project" or similar
2. Fill in form (name, character, budget, deadline)
3. Submit/Save
4. Verify project created and shows in Projects tab

**Expected:** Project creation works end-to-end

**Verify:**
- [ ] Form renders
- [ ] Inputs accept data
- [ ] Save/Continue button works
- [ ] Navigation to project works
- [ ] Project appears in list

### TC11: Project Dashboard
**Goal:** Can view and edit project

**Steps:**
1. From Home or Projects tab
2. Click a project to open
3. Verify ProjectDashboardScreen loads
4. Look for tabs (Parts, Materials, Budget, Timeline)

**Expected:** Project dashboard fully functional

**Verify:**
- [ ] Dashboard loads
- [ ] Project header shows
- [ ] Character reference visible
- [ ] Progress bar shows
- [ ] Navigation tabs visible
- [ ] Can click tabs without errors

### TC12: Reference/Costume Analysis
**Goal:** Can access costume breakdown

**Steps:**
1. From Project dashboard
2. Click "Parts" or "Costume" tab
3. Verify ReferenceReviewProjectScreen loads

**Expected:** Costume analysis screen accessible

**Verify:**
- [ ] Screen loads
- [ ] Component list shows
- [ ] Edit/remove buttons work
- [ ] Add component button works

### TC13: Planning/Materials/Budget/Timeline
**Goal:** Can access all planning sections

**Steps:**
1. From Project dashboard
2. Click each tab (Materials, Budget, Timeline)
3. Verify content loads for each

**Expected:** All planning sections accessible

**Verify:**
- [ ] Each tab loads without error
- [ ] Content displays
- [ ] Scrolling works
- [ ] Buttons functional

### TC14: Four AI Cores Access
**Goal:** Can access all four AI cores

**Steps - Core 1 (Budget):**
1. Go to Project → Timeline/Budget tab
2. Look for BudgetGuidancePanel

**Steps - Core 2 (Character):**
1. Go to Home
2. Look for character recommendations

**Steps - Core 3 (Costume):**
1. Go to Project → Parts tab
2. Look for costume components

**Steps - Core 4 (Build Planning):**
1. Go to Project → Timeline tab
2. Look for task planning / proposals

**Expected:** All cores functional

**Verify:**
- [ ] Budget panel accessible
- [ ] Character recommendations show
- [ ] Costume components display
- [ ] Task planning shows

### TC15: Responsive - 320px
**Goal:** App works at small phone size

**Steps:**
1. Resize browser to 320 × 667
2. Navigate to each tab
3. Check for overflow or clipping
4. Try scrolling

**Expected:** No overflow, readable at 320px

**Verify:**
- [ ] Tabs still visible (may wrap/shrink)
- [ ] Content readable
- [ ] No horizontal scroll (unless designed)
- [ ] Touch targets still 44px+
- [ ] Text not truncated

### TC16: Responsive - 768px
**Goal:** App works at tablet size

**Steps:**
1. Resize browser to 768 × 1024
2. Navigate to each tab
3. Check layout adaptation

**Expected:** App adapts (or stays same) at tablet size

**Verify:**
- [ ] No layout break
- [ ] Content readable
- [ ] Tab bar proper size
- [ ] Navigation still works

### TC17: Dark Mode Toggle
**Goal:** App switches between light/dark modes

**Steps:**
1. Go to You tab → Settings
2. Find theme toggle
3. Switch to light/dark/system
4. Navigate through screens
5. Verify colors adjust

**Expected:** Theme changes apply everywhere

**Verify:**
- [ ] Text readable in both modes
- [ ] Colors update
- [ ] Contrast sufficient (4.5:1+)
- [ ] Backgrounds adjust
- [ ] Borders adjust

### TC18: No TypeScript Errors
**Goal:** No TypeScript compilation errors

**Steps:**
1. Run `npx tsc --noEmit` in forgemind-mobile directory
2. Review output for errors

**Expected:** No errors (or only pre-existing test type errors)

**Verify:**
- [ ] Count errors before/after
- [ ] New errors are zero
- [ ] Pre-existing errors unchanged

### TC19: Browser Console - No Errors
**Goal:** No console errors/warnings during navigation

**Steps:**
1. Open DevTools console
2. Clear console
3. Navigate through all tabs and screens
4. Check for red errors

**Expected:** No red errors (warnings okay)

**Verify:**
- [ ] No navigation errors
- [ ] No route errors
- [ ] No component errors
- [ ] Warnings only for known issues

### TC20: Performance - No Lag
**Goal:** Navigation is smooth

**Steps:**
1. Measure tab switch performance
2. Measure screen load time
3. Measure scroll smoothness

**Expected:** 60 FPS, <1s load times

**Verify:**
- [ ] Tab switches instant
- [ ] Screens load <1s
- [ ] Scrolling smooth (60fps)
- [ ] No jank or stutter

## Test Case for Visual Styling Phase

### TC101: Screen-to-Figma Comparison
**Goal:** Each screen matches Figma design

**For each of 14 screens:**

**Steps:**
1. Open Figma frame for screen
2. Open app at 390×844 to same screen
3. Compare side-by-side
4. Check: spacing, typography, colors, components

**Expected:** Visual match with Figma frame

**Verify:**
- [ ] Spacing matches (margins, padding, gaps)
- [ ] Typography correct (sizes, weights, colors)
- [ ] Colors match Figma palette
- [ ] Component sizes correct (48px buttons, etc.)
- [ ] Images/icons positioned correctly
- [ ] Safe area respected
- [ ] No clipping or overflow
- [ ] Empty states correct

### TC102: Figma Button Styling
**Goal:** Buttons match Figma design

**Test for:**
- Button height: 48px minimum
- Button radius: 12px (control) or 16px (card)
- Button text: Uppercase for primary
- Button colors: Primary/secondary/tertiary/destructive
- Button hover states
- Button disabled states
- Button padding: ~24px horizontal

**Verify:**
- [ ] All buttons measured
- [ ] Heights correct
- [ ] Radii correct
- [ ] Text styling correct
- [ ] States work properly

### TC103: Figma Input Styling
**Goal:** Inputs match Figma design

**Test for:**
- Input height: 52px
- Input radius: 12px
- Input padding: ~16px
- Input border: 1px solid
- Focus border: 2px solid primary
- Placeholder color: textSecondary
- Label styling: 14px semibold

**Verify:**
- [ ] All inputs measured
- [ ] Heights correct
- [ ] Padding correct
- [ ] Focus state works
- [ ] Disabled state works

### TC104: Figma Card Styling
**Goal:** Cards match Figma design

**Test for:**
- Card radius: 16px standard, 24px hero
- Card padding: ~16px
- Card border: 1px solid
- Card shadow: Soft elevation
- Card spacing: ~16px between cards

**Verify:**
- [ ] All cards measured
- [ ] Radii correct
- [ ] Padding correct
- [ ] Borders correct
- [ ] Shadows appropriate

### TC105: Typography
**Goal:** All text matches Figma typography system

**Test for each style:**
- h1: 32px, bold, line-height 38px
- h2: 24px, bold, line-height 30px
- h3: 18px, semibold, line-height 24px
- body: 14px, regular, line-height 21px
- caption: 12px, medium, line-height 18px
- buttonText: 14px, semibold
- micro: 10px, semibold

**Verify:**
- [ ] Each style used correctly
- [ ] Font sizes correct
- [ ] Font weights correct
- [ ] Line heights correct
- [ ] Colors correct

### TC106: Spacing
**Goal:** All spacing uses Figma scale

**Test spacing scale:**
- xs: 4px
- sm: 8px
- md: 12px
- lg: 16px
- xl: 24px
- xxl: 32px
- xxxl: 48px

**Verify:**
- [ ] Margins use scale
- [ ] Padding uses scale
- [ ] Gaps use scale
- [ ] No arbitrary values

### TC107: Colors
**Goal:** All colors use theme system

**Test for:**
- Primary: Indigo (#7258EA or theme equivalent)
- Accent: Pink (#E0489A or theme equivalent)
- Success: Green (#3DD68C or theme equivalent)
- Warning: Amber (#F2A93B or theme equivalent)
- Error: Red (#FF6B7A or theme equivalent)
- Text: Dynamic based on theme
- Background: Dynamic based on theme
- Surface: Dynamic based on theme
- Border: Dynamic based on theme

**Verify:**
- [ ] All colors from theme
- [ ] No hardcoded hex values (except theme)
- [ ] Colors adjust with theme toggle
- [ ] Status colors only for status
- [ ] Contrast sufficient

## Screenshots to Capture

### Phase 1 (Navigation)
**At 390×844 viewport:**
1. [ ] Home tab (ProjectsScreen)
2. [ ] Projects tab (AllProjectsScreen)
3. [ ] Plan tab (ProjectChooser or Dashboard)
4. [ ] You tab (ProfileScreen)
5. [ ] Each tab at "focused" state

**Additional:**
6. [ ] Characters accessed from nested nav
7. [ ] OwnedItems accessed from nested nav
8. [ ] Marketplace accessed from nested nav
9. [ ] Project creation flow
10. [ ] Project dashboard

### Phase 2-3 (Styling)
**For each of 14 screens:**
1. [ ] Screen at 390×844 (main)
2. [ ] Screen at 320px (responsive)
3. [ ] Dark mode version
4. [ ] Light mode version (if different)
5. [ ] Figma frame comparison (annotated)

### Phase 4 (Refinement)
1. [ ] Full user flow screenshots
2. [ ] Each error state
3. [ ] Each success state
4. [ ] Empty states
5. [ ] Loading states

## Comparison Documentation

For each screen, create a comparison document with:

```markdown
# Screen Name

## Figma vs Implementation

### Spacing
- [ ] Header margin: _px vs _px
- [ ] Card padding: _px vs _px
- [ ] Gap between items: _px vs _px

### Typography
- [ ] Title size: 24px vs _px
- [ ] Title weight: bold vs _
- [ ] Body text size: 14px vs _px
- [ ] Body text color: text vs _

### Colors
- [ ] Background: #FAF9FF vs _
- [ ] Text: #201B36 vs _
- [ ] Primary: #6546E8 vs _
- [ ] Border: #E8E4F1 vs _

### Components
- [ ] Button height: 48px vs _px
- [ ] Input height: 52px vs _px
- [ ] Card radius: 16px vs _px
- [ ] Icon size: 20px vs _px

### Visual Issues (if any)
- [ ] Issue 1
- [ ] Issue 2

### Fix Applied
- [ ] Fix 1
- [ ] Fix 2

### Status
- [x] COMPLETED AND VERIFIED
- [ ] IMPLEMENTED BUT NOT VERIFIED
- [ ] PARTIALLY IMPLEMENTED
- [ ] BLOCKED
- [ ] NOT STARTED
```

## Success Criteria

### Phase 1 Complete When:
- ✅ 4-tab navigation renders correctly
- ✅ All 4 tabs functional
- ✅ Nested navigation works for Characters/OwnedItems/Marketplace
- ✅ Project creation flow works
- ✅ Project dashboard works
- ✅ All four AI cores accessible
- ✅ No TypeScript errors
- ✅ No console errors
- ✅ Responsive at 320px and 768px
- ✅ Screenshots captured
- ✅ Test results documented

### Phase 2-3 Complete When:
- ✅ All 14 screens implemented with Figma styling
- ✅ Each screen matches Figma design
- ✅ Spacing correct (from Figma scale)
- ✅ Typography correct (from Figma styles)
- ✅ Colors correct (from theme system)
- ✅ Components correct (Button/Input/Card)
- ✅ Responsive at all viewports
- ✅ Dark mode works
- ✅ All functionality preserved
- ✅ Screenshots and comparison docs created

### Phase 4 Complete When:
- ✅ All test cases passed
- ✅ No regressions from previous functionality
- ✅ User flows work end-to-end
- ✅ Error states handled
- ✅ Performance acceptable
- ✅ Completion report created
- ✅ All evidence collected

## Next Steps

1. Implement Phase 1 (Navigation) - workflow in progress
2. Execute Phase 1 test cases (TC1-TC20)
3. Document results
4. Move to Phase 2 (Styling)
5. Execute Phase 2-3 test cases (TC101-TC107)
6. Document results
7. Move to Phase 4 (Refinement)
8. Final verification
9. Create completion report
