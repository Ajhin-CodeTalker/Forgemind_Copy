# FLOW-2b Hand Test Guide [UNVERIFIED]

**Branch:** `task/flow-2`  
**Date:** 2026-11-08  
**Status:** All tests UNVERIFIED until owner executes on device

---

## Overview

This guide provides click-by-click instructions to manually verify FLOW-2b implementation on a physical device or emulator. The brief-first project workflow allows users to create projects without choosing a character upfront.

**Device Requirements:**
- Expo Go app OR development build
- Test user account: `demo-user-1` (or create new)
- Screen width test: 320px minimum (e.g., iPhone SE)

---

## Test 1: Create Project from Brief [UNVERIFIED]

### Goal
Verify that "Start a new project" opens the correct 4-field brief form and saves a project with `brief_status='needs_character'`.

### Steps

1. **Navigate to Projects tab**
   - Open ForgeMind app
   - Tap "Projects" tab (bottom navigation)
   - Verify you see "My Projects" screen

2. **Start new project**
   - Tap "Start a new project" button (bottom of screen)
   - **EXPECT:** NewBriefScreen opens with 4 fields:
     - Skill level (beginner/intermediate/advanced)
     - Budget (₱ pesos)
     - Target date (calendar picker)
     - Owned items (optional text area)

3. **Fill out brief**
   - Select skill: "Beginner"
   - Enter budget: "2500"
   - Tap target date field → select a future date (e.g., Dec 31, 2026)
   - Enter owned items: "Red wig, black boots" (optional)
   - **DO NOT enter project name** (leave empty to test auto-naming)

4. **Save brief**
   - Tap "Save brief" button
   - **EXPECT:** Returns to Projects list
   - **EXPECT:** New project card appears at top with:
     - Auto-generated name: "Project 2026-11-08 - ₱2500"
     - Status chip: "Needs character" (purple/blue color)
     - No character photo (placeholder or "No character" state)

5. **Verify project card**
   - Check card shows budget: "₱2,500.00" (formatted with commas)
   - Check card shows target date
   - Check "Needs character" chip is fully visible (not truncated)
   - Tap the project card

6. **Open dashboard**
   - **EXPECT:** ProjectDashboardScreen opens
   - **EXPECT:** Header shows auto-generated project name
   - **EXPECT:** "No character chosen yet" section visible

**PASS criteria:**
- ✓ NewBriefScreen has 4 fields (not character name field)
- ✓ Project saved with brief_status='needs_character'
- ✓ Auto-name generated: "Project YYYY-MM-DD - ₱BUDGET"
- ✓ Status chip shows "Needs character"
- ✓ No linked event (Manila CosCon 2026 must NOT appear)

---

## Test 2: Choose Character from Catalog [UNVERIFIED]

### Goal
Verify that "Choose character" button opens catalog with banner showing project name, selecting a character updates status to `character_chosen`.

### Prerequisites
Complete Test 1 (project dashboard is open with "No character" state)

### Steps

1. **Verify "No character" card**
   - On ProjectDashboardScreen
   - Locate "Character & Outfit" section
   - **EXPECT:** Card shows "No character chosen yet"
   - **EXPECT:** Card has "Choose character" button with chevron →

2. **Open character catalog**
   - Tap "Choose character" button
   - **EXPECT:** CharacterCatalogScreen opens
   - **EXPECT:** Top banner shows: "Choosing for: Project 2026-11-08 - ₱2500" (your project name)
   - **EXPECT:** Character grid displays (Gojo, Makima, etc.)

3. **Select character**
   - Tap any character card (e.g., "Gojo Satoru")
   - **EXPECT:** App returns to ProjectDashboardScreen immediately (no intermediate screen)
   - **EXPECT:** "No character" card replaced with character card showing:
     - Character photo
     - Character name + variant
     - "Check pieces" button (or similar action)

4. **Verify status updated**
   - Tap back to Projects list
   - Find the project card
   - **EXPECT:** Status chip changed to "Character chosen" (different color from "Needs character")
   - **EXPECT:** Character photo visible on card

5. **Verify navigation**
   - Tap project card again
   - **EXPECT:** Dashboard shows selected character
   - Tap device back button
   - **EXPECT:** Returns to Projects list (not to character catalog)

**PASS criteria:**
- ✓ "Choose character" button opens catalog
- ✓ Banner shows: "Choosing for: [project name]"
- ✓ Selecting character returns to dashboard immediately
- ✓ Status chip updates to "Character chosen"
- ✓ Navigation: Dashboard → Catalog → Dashboard → Projects list

---

## Test 3: Save Reference Review Components [UNVERIFIED]

### Goal
Verify that "Check pieces" button opens reference review, fixed bottom button saves to project with status `look_confirmed`.

### Prerequisites
Complete Test 2 (character selected, status='character_chosen')

### Steps

1. **Open reference review**
   - On ProjectDashboardScreen with character selected
   - Tap "Check pieces" button (or equivalent button on character card)
   - **EXPECT:** ReferenceReviewProjectScreen opens
   - **EXPECT:** Shows reference components (if available for character)

2. **Scroll to test fixed button**
   - Scroll down through the component list
   - **EXPECT:** "Save to my project" button remains visible at bottom (does NOT scroll away)
   - **EXPECT:** Button is always accessible without scrolling back up

3. **Save to project (first tap)**
   - Tap "Save to my project" button
   - **EXPECT:** Button shows loading state (spinner or "Saving..." text)
   - Wait ~1.5 seconds
   - **EXPECT:** Button shows "✓ Saved to My Projects" success message
   - **EXPECT:** App returns to ProjectDashboardScreen after short delay

4. **Verify status updated**
   - Tap back to Projects list
   - Find the project card
   - **EXPECT:** Status chip changed to "Look confirmed" (third/final status)

5. **Test idempotency (double tap)**
   - Open project dashboard again
   - Tap "Check pieces" button
   - Tap "Save to my project" button again
   - **EXPECT:** Same save behavior (shows success)
   - **EXPECT:** No errors, no duplicate data created
   - Return to Projects list
   - **EXPECT:** Status still "Look confirmed" (unchanged)

**PASS criteria:**
- ✓ "Check pieces" opens ReferenceReview for project
- ✓ "Save to my project" button fixed at bottom (visible while scrolling)
- ✓ First tap: button disabled during save, shows success message
- ✓ Second tap: idempotent (no change, no error)
- ✓ Status updates to "Look confirmed"

---

## Test 4: Status Never Goes Backward [UNVERIFIED]

### Goal
Verify that status progression is unidirectional: needs_character → character_chosen → look_confirmed. Re-choosing a character after confirming should not downgrade status.

### Prerequisites
Complete Test 3 (status='look_confirmed')

### Steps

1. **Verify current status**
   - On Projects list, find the project
   - **EXPECT:** Status chip shows "Look confirmed"

2. **Attempt to change character**
   - Open project dashboard
   - **CURRENT BEHAVIOR:** If there's a way to re-choose character (e.g., edit button), try it
   - Select a different character
   - Return to Projects list
   - **CHECK:** Status chip
   - **KNOWN ISSUE:** Current implementation MAY downgrade from "Look confirmed" to "Character chosen"
   - **PRODUCTION REQUIREMENT:** Status should NOT go backward

**PASS criteria (PRODUCTION):**
- ✓ Status remains "Look confirmed" after re-choosing character
- ✓ OR: Re-choosing character is disabled/blocked when status='look_confirmed'

**CURRENT BEHAVIOR (DOCUMENTED):**
- ⚠ Status MAY downgrade to "Character chosen" (implementation allows this)
- This is tracked in test-flow2b.mjs as expected behavior

---

## Test 5: 320px Width (Narrow Screen) [UNVERIFIED]

### Goal
Verify UI renders correctly on narrowest supported screen (iPhone SE, 320px width).

### Setup
- Use device/emulator with 320px width OR use browser DevTools responsive mode
- Example devices: iPhone SE (1st gen), small Android phones

### Steps

1. **Projects list at 320px**
   - Open Projects tab
   - **EXPECT:** Project cards stack vertically
   - **EXPECT:** Status chip text fully visible (not truncated)
   - **EXPECT:** Budget, date, character info readable
   - **EXPECT:** No horizontal scroll

2. **Dashboard at 320px**
   - Open a project
   - **EXPECT:** "No character" or character card fits width
   - **EXPECT:** "Choose character" / "Check pieces" buttons fit
   - **EXPECT:** All text readable, no overflow

3. **Character catalog at 320px**
   - Open character catalog
   - **EXPECT:** Character grid adjusts (may be 2 columns instead of 3)
   - **EXPECT:** Character cards and names visible
   - **EXPECT:** Banner "Choosing for: [name]" wraps if needed

4. **Reference review at 320px**
   - Open reference review
   - **EXPECT:** Component list readable
   - **EXPECT:** "Save to my project" button fits width
   - **EXPECT:** No horizontal scroll

**PASS criteria:**
- ✓ All screens render correctly at 320px width
- ✓ No text truncation on critical info (status chips, project names)
- ✓ No horizontal scrolling required
- ✓ Buttons and cards fit within viewport

---

## Test 6: Optional Reference Image [UNVERIFIED]

### Goal
Verify that new brief form accepts an optional reference image, resizes to 1024px, and stores on project (not sent anywhere).

### Steps

1. **Create project with reference image**
   - Tap "Start a new project"
   - Fill out brief fields (skill, budget, date)
   - **LOOK FOR:** Optional "Reference image" field or button
   - Tap image picker
   - Select a large photo from gallery (e.g., 4000x3000px)
   - **EXPECT:** Image appears in preview (if shown)

2. **Save and verify**
   - Tap "Save brief"
   - **VERIFY internally (dev tools/logs):**
     - Image resized to max 1024px on longest side
     - Stored as base64 or file path on project record
     - NOT sent to backend (purely local)

3. **Open project**
   - Project dashboard should show reference image (if UI displays it)
   - **OR:** Reference image stored but not displayed (depends on UI design)

**PASS criteria:**
- ✓ Reference image picker available (optional field)
- ✓ Large images resized to 1024px max dimension
- ✓ Image stored on project record (`reference_image` field)
- ✓ No network request to backend with image data

---

## Test 7: Double Tap Idempotency [UNVERIFIED]

### Goal
Verify that double-tapping "Save to my project" button does not create duplicate data or trigger multiple saves.

### Steps

1. **Rapid double tap**
   - Open reference review (character selected)
   - Quickly tap "Save to my project" button twice in rapid succession
   - **EXPECT:** Button becomes disabled after first tap
   - **EXPECT:** Only one save operation occurs
   - **EXPECT:** Success message shows once

2. **Check project data**
   - **VERIFY internally (dev tools/logs):**
     - Only one `setReferenceBrief` call logged
     - `brief_status` set to 'look_confirmed' once
     - No duplicate project records

**PASS criteria:**
- ✓ Button disabled during save (cannot tap twice)
- ✓ Only one save operation triggered
- ✓ No duplicate data created

---

## Test 8: Manila CosCon 2026 Does NOT Appear [UNVERIFIED]

### Goal
Verify that brand-new projects have NO linked event (linked_event_id=null), and Manila CosCon 2026 does not automatically appear.

### Steps

1. **Create brand-new project**
   - Complete Test 1 steps (create project from brief)
   - Open project dashboard

2. **Check linked event section**
   - Locate "Linked Event" section on dashboard
   - **EXPECT:** Shows "No event linked" OR equivalent empty state
   - **MUST NOT show:** "Manila CosCon 2026" or any other event

3. **Verify in projects list**
   - Return to Projects list
   - Project card should NOT show event badge/indicator

4. **Manual link test (optional)**
   - On project dashboard, find "Link event" button
   - Tap and select "Manila CosCon 2026" manually
   - **EXPECT:** Event now appears as linked (user explicitly chose it)

**PASS criteria:**
- ✓ New projects have NO linked event by default
- ✓ Manila CosCon 2026 does NOT auto-link
- ✓ User can manually link event if desired

---

## Edge Cases [UNVERIFIED]

### Empty Project Name
- **Test:** Leave project name field empty when creating brief
- **EXPECT:** Auto-name generated: "Project YYYY-MM-DD - ₱BUDGET"

### Zero Budget
- **Test:** Enter budget "0" (valid)
- **EXPECT:** Project saves with ₱0.00

### Past Date
- **Test:** Select target date in the past
- **EXPECT:** Validation error: "Target date must be today or in the future"

### Missing Required Fields
- **Test:** Leave budget or date empty, tap Save
- **EXPECT:** Validation errors appear, project NOT saved

### Long Project Names
- **Test:** Create project with very long auto-generated name (large budget)
- **EXPECT:** Name wraps or truncates gracefully in UI

---

## Summary Checklist [UNVERIFIED]

- [ ] Test 1: Create project from brief (4 fields, auto-name, no event link)
- [ ] Test 2: Choose character (catalog opens, banner shows project name)
- [ ] Test 3: Save reference review (fixed bottom button, idempotent)
- [ ] Test 4: Status never goes backward (production requirement)
- [ ] Test 5: 320px width (narrow screen rendering)
- [ ] Test 6: Optional reference image (resize, local storage only)
- [ ] Test 7: Double tap idempotency (button disabled during save)
- [ ] Test 8: Manila CosCon does NOT auto-link

---

## Notes

- **UNVERIFIED:** All tests in this document are UNVERIFIED until owner executes them on a real device
- **Test account:** Use `demo-user-1` or create a new account
- **Data isolation:** Each user's projects are isolated by AsyncStorage key
- **Migration:** Existing planning briefs automatically migrate to projects on first load

---

**Last Updated:** 2026-11-08  
**Branch:** `task/flow-2`  
**Status:** Awaiting device verification
