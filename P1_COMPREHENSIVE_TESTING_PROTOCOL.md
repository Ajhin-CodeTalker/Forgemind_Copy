# P1: Comprehensive Testing Protocol
## 3D Project Planning - AI System Verification

**Date:** Saturday, October 24, 2026  
**Purpose:** Complete verification of AI matching, 3D rendering, and project planning system  
**Tester:** User  
**Method:** Screenshot capture with detailed annotations

---

## 🎯 Testing Objectives

1. Verify AI matching engine works correctly
2. Confirm 3D rendering displays properly
3. Validate budget calculations
4. Check readiness percentage accuracy
5. Verify navigation and UI elements
6. Test all 3 character variants
7. Test both body types (male/female)
8. Identify any bugs or issues

---

## 📱 Setup Requirements

### Before You Begin
- [ ] Device: Android phone with Expo Go installed
- [ ] App running via `npm start`
- [ ] Connected to app via Expo Go
- [ ] At least 2-3 owned items in inventory for testing
- [ ] Screenshots ready to capture (use device screenshot function)

### Recommended Test Inventory
To properly test AI matching, ensure you have these items (or similar):
- **Wig:** Any color (yellow/blonde ideal for Naruto test)
- **Top:** Any clothing item (orange ideal for Naruto)
- **Bottom:** Any pants/skirt
- **Footwear:** Any shoes/boots/sandals
- **Accessory:** Any accessory (headband, prop, etc.)

**Note:** The AI will match based on type + color + keywords, so having varied items helps test matching accuracy.

---

## 📸 SCREENSHOT SEQUENCE - Complete Testing Flow

### PART 1: Navigation & Access (3 Screenshots)

#### Screenshot 1A: Characters Tab View
**Location:** Main app → Characters tab  
**What to capture:**
- [ ] Full screen showing Characters tab is active
- [ ] Character list visible
- [ ] **FAB button (cube icon) visible in bottom-right corner**
- [ ] Tab bar at bottom showing "Characters" selected

**Information to verify:**
- ✅ FAB button appears
- ✅ FAB has cube icon (3D box shape)
- ✅ FAB is positioned bottom-right
- ✅ Characters tab is active

**Label this:** `1A-Characters-Tab-FAB-Button.jpg`

---

#### Screenshot 1B: FAB Button Close-up (Optional)
**Location:** Characters tab  
**What to capture:**
- [ ] Zoomed/cropped view of FAB button
- [ ] Icon clearly visible

**Information to verify:**
- ✅ Icon is cube/3D box shape
- ✅ Button has elevation shadow
- ✅ Color matches theme (should be primary blue)

**Label this:** `1B-FAB-Button-Closeup.jpg`

---

#### Screenshot 1C: Initial Project Planning Screen
**Location:** After tapping FAB  
**What to capture:**
- [ ] Full Project Planning screen loaded
- [ ] Header showing "Project Planning" title
- [ ] Variant selector cards visible
- [ ] Body type toggle visible
- [ ] 3D preview area visible (even if empty initially)

**Information to verify:**
- ✅ Screen title says "Project Planning"
- ✅ Three variant cards visible: Naruto, Sailor Moon, Cloud Strife
- ✅ Body type toggle shows Male/Female options
- ✅ Back button in header works

**Label this:** `1C-Project-Planning-Initial-Screen.jpg`

---

### PART 2: Variant Selection & AI Matching (9 Screenshots - 3 per variant)

#### Screenshot 2A: Naruto Classic Selected - Full Screen
**Location:** Project Planning screen  
**What to capture:**
- [ ] **Naruto Classic card selected** (highlighted/different color)
- [ ] Body type selected (Male recommended for Naruto)
- [ ] **3D preview showing body + garments**
- [ ] Readiness section visible
- [ ] Component breakdown visible
- [ ] Budget estimate visible

**Information to verify:**
- ✅ Naruto card highlighted/selected state
- ✅ Difficulty badge shows "BEGINNER" (green)
- ✅ Body type toggle shows selection (Male or Female)
- ✅ 3D preview renders (body visible)
- ✅ Garments render on body (white wig cap if you own white wig, placeholders otherwise)
- ✅ Readiness percentage displayed (e.g., "60%")
- ✅ Progress bar shows completion

**AI Matching to verify:**
- Check console logs (if possible) for matching decisions
- Note which owned items matched which slots

**Label this:** `2A-Naruto-Classic-Full-Screen.jpg`

---

#### Screenshot 2B: Naruto - 3D Preview Close-up
**Location:** Scroll to 3D preview section  
**What to capture:**
- [ ] **3D preview canvas ONLY** (crop to just the canvas)
- [ ] Body model visible
- [ ] Garments visible on body
- [ ] Background (dark gray/black)
- [ ] Lighting visible on model

**Information to verify:**
- ✅ Body renders correctly (T-pose, proportions good)
- ✅ White wig cap visible on head (if you own white wig)
- ✅ Placeholder shapes visible for missing slots
- ✅ Body type matches selection (male or female proportions)
- ✅ No clipping or visual glitches
- ✅ Garments positioned correctly (wig on head, not floating)

**3D Rendering details:**
- Note if garments are positioned correctly
- Note any visual issues (clipping, z-fighting, missing meshes)
- Check lighting (should have ambient + directional lights)

**Label this:** `2B-Naruto-3D-Preview-Closeup.jpg`

---

#### Screenshot 2C: Naruto - Component Breakdown
**Location:** Scroll to Components section  
**What to capture:**
- [ ] **Component breakdown list** showing all slots
- [ ] Each slot with label (WIG, TOP, BOTTOM, FOOTWEAR, ACCESSORY)
- [ ] Status badges (OWNED or MISSING)
- [ ] Required badges for required slots
- [ ] Item descriptions (e.g., "Yellow spiky wig" or "Missing: Orange jumpsuit top")

**Information to verify:**
- ✅ WIG slot shows: status, description, required badge
- ✅ TOP slot shows: status, description, required badge
- ✅ BOTTOM slot shows: status, description, required badge
- ✅ FOOTWEAR slot shows: status, description, required badge
- ✅ ACCESSORY slot shows: status (optional, no required badge)

**AI Matching Accuracy:**
For each slot, note:
- **Expected:** Based on owned inventory, what SHOULD match?
- **Actual:** What does the AI show as matched?
- **Correct?** Does the match make sense?

**Example:**
```
WIG slot:
- Owned item: "Yellow spiky wig"
- AI matched: "Yellow spiky wig" → ✅ CORRECT (color + keyword match)
- Status: OWNED

TOP slot:
- Owned item: "Orange jacket"
- AI matched: "Orange jacket" → ✅ CORRECT (color match)
- Status: OWNED

BOTTOM slot:
- No matching item
- AI shows: "Missing: Orange jumpsuit pants"
- Status: MISSING → ✅ CORRECT (no orange pants in inventory)
```

**Label this:** `2C-Naruto-Component-Breakdown.jpg`

---

#### Screenshot 2D: Naruto - Budget & Readiness
**Location:** Scroll to Readiness and Budget sections  
**What to capture:**
- [ ] **Readiness card** with percentage, progress bar, missing count
- [ ] **Budget card** with all cost rows:
  - Owned Items Value
  - Missing Required
  - Missing Optional
  - Total Estimated

**Information to verify:**
- ✅ Readiness percentage (should be: filled required slots ÷ total required slots × 100)
- ✅ Progress bar visually matches percentage
- ✅ Missing count shows number of unfilled required slots
- ✅ Owned value = sum of acquisition costs of matched items
- ✅ Missing required = estimated cost for unfilled required slots
- ✅ Missing optional = estimated cost for unfilled optional slots
- ✅ Total = owned + missing required + missing optional

**Budget Calculation Verification:**
```
Example calculation:
- Owned items used: 2 items (₱500 + ₱800) = ₱1,300
- Missing required: 2 slots × ₱1,000 avg = ₱2,000
- Missing optional: 1 slot × ₱500 avg = ₱500
- Total: ₱1,300 + ₱2,000 + ₱500 = ₱3,800
```

Check if your actual values match expected calculations.

**Label this:** `2D-Naruto-Budget-Readiness.jpg`

---

#### Screenshot 2E: Naruto - Project Details
**Location:** Scroll to Project Details section  
**What to capture:**
- [ ] **Metadata card** showing:
  - Difficulty: beginner
  - Estimated Time: 14 days
  - Budget Range: ₱2,000 - ₱5,000
- [ ] Description text

**Information to verify:**
- ✅ Difficulty shows "beginner"
- ✅ Estimated time shows "14 days"
- ✅ Budget range shows "₱2,000 - ₱5,000"
- ✅ Description text reads correctly (no truncation)

**Label this:** `2E-Naruto-Project-Details.jpg`

---

#### Screenshot 2F: Sailor Moon Classic Selected - Full Screen
**Location:** Scroll back up, tap Sailor Moon variant card  
**What to capture:**
- [ ] Sailor Moon card selected
- [ ] Body type Female recommended (tap Female if needed)
- [ ] 3D preview updated to show female body
- [ ] Readiness updated for new variant
- [ ] Component breakdown updated

**Information to verify:**
- ✅ Sailor Moon card highlighted
- ✅ Difficulty badge shows "INTERMEDIATE" (orange)
- ✅ Body changed to female (narrower shoulders, different proportions)
- ✅ Readiness recalculated for Sailor Moon requirements
- ✅ Components show different requirements (blonde twintails, white sailor fuku, blue skirt, red boots, red bow)

**AI Re-matching:**
- Note if AI re-evaluated owned items for Sailor Moon specs
- Check if different items matched (e.g., if you have white top → should match sailor fuku)

**Label this:** `2F-Sailor-Moon-Full-Screen.jpg`

---

#### Screenshot 2G: Sailor Moon - 3D Preview Close-up
**Location:** 3D preview section  
**What to capture:**
- [ ] Female body model
- [ ] Garments on female body
- [ ] Body proportions (should be noticeably different from male)

**Information to verify:**
- ✅ Female body renders (narrower, taller)
- ✅ Garments positioned for female body
- ✅ Wig cap on female head (if white wig owned)
- ✅ Placeholders for missing slots

**Label this:** `2G-Sailor-Moon-3D-Preview.jpg`

---

#### Screenshot 2H: Sailor Moon - Component Breakdown
**Location:** Components section  
**What to capture:**
- [ ] All Sailor Moon slots:
  - WIG: Blonde twintails with odango buns
  - TOP: White sailor fuku top with blue collar
  - BOTTOM: Blue pleated sailor skirt
  - FOOTWEAR: Red knee-high boots
  - ACCESSORY: Red bow choker (optional)

**AI Matching Verification:**
Check each slot matches correctly based on owned items.

**Label this:** `2H-Sailor-Moon-Components.jpg`

---

#### Screenshot 2I: Cloud Strife Selected - Full Screen
**Location:** Tap Cloud Strife variant card  
**What to capture:**
- [ ] Cloud Strife card selected
- [ ] Body type Male recommended
- [ ] 3D preview updated
- [ ] Readiness updated

**Information to verify:**
- ✅ Cloud card highlighted
- ✅ Difficulty badge shows "ADVANCED" (red)
- ✅ Body changed to male (if was female)
- ✅ Readiness recalculated for Cloud requirements
- ✅ Components show Cloud specs (yellow spiky wig, black soldier uniform, black pants, black boots, buster sword optional)

**Label this:** `2I-Cloud-Strife-Full-Screen.jpg`

---

### PART 3: Body Type Toggle Testing (2 Screenshots)

#### Screenshot 3A: Body Type Male Selected
**Location:** Any variant, tap Male toggle  
**What to capture:**
- [ ] Male button highlighted/selected state
- [ ] Female button unselected state
- [ ] 3D preview showing male body
- [ ] Component breakdown (should remain same)

**Information to verify:**
- ✅ Male toggle shows selected state (blue background)
- ✅ Female toggle shows unselected state (white background)
- ✅ 3D preview shows male body proportions
- ✅ Components don't change (only body changes)

**Label this:** `3A-Body-Type-Male.jpg`

---

#### Screenshot 3B: Body Type Female Selected
**Location:** Same variant, tap Female toggle  
**What to capture:**
- [ ] Female button highlighted/selected
- [ ] Male button unselected
- [ ] 3D preview showing female body (different proportions)
- [ ] Component breakdown (same as before)

**Information to verify:**
- ✅ Female toggle selected
- ✅ Male toggle unselected
- ✅ 3D preview shows female body
- ✅ Garments re-positioned for female body
- ✅ Components unchanged (only visual body changed)

**Label this:** `3B-Body-Type-Female.jpg`

---

### PART 4: Edge Cases & Error Handling (3 Screenshots)

#### Screenshot 4A: Variant with All Items Missing
**Location:** Select variant where you own NO matching items  
**What to capture:**
- [ ] Full screen showing variant with 0% or low readiness
- [ ] All components show MISSING status
- [ ] 3D preview with all placeholders (no real garments)
- [ ] Budget showing high missing costs

**Information to verify:**
- ✅ Readiness close to 0% (or exactly 0% if all required slots empty)
- ✅ All slots show MISSING badges
- ✅ 3D preview shows only placeholders (primitive shapes)
- ✅ Missing required cost is high
- ✅ Owned value is ₱0

**Label this:** `4A-All-Items-Missing.jpg`

---

#### Screenshot 4B: Variant with All Items Owned
**Location:** Select variant where you own ALL matching items  
**What to capture:**
- [ ] Full screen showing 100% readiness
- [ ] All components show OWNED status
- [ ] 3D preview with all real garments (or placeholders with owned colors)
- [ ] Budget showing only owned value, zero missing

**Information to verify:**
- ✅ Readiness at 100%
- ✅ All required slots show OWNED
- ✅ Progress bar completely filled
- ✅ Missing required = ₱0
- ✅ Owned value = sum of all matched items

**Note:** This might not be achievable depending on inventory. If not possible, skip this test and note "Could not test - insufficient matching inventory"

**Label this:** `4B-All-Items-Owned.jpg`

---

#### Screenshot 4C: Partial Match Example
**Location:** Select variant where some slots match, some don't  
**What to capture:**
- [ ] Component breakdown showing mix of OWNED and MISSING
- [ ] Readiness between 25% and 75%
- [ ] Budget showing both owned value and missing costs

**Information to verify:**
- ✅ Mixed OWNED/MISSING statuses visible
- ✅ Readiness percentage between 0% and 100%
- ✅ Budget shows non-zero values for all three categories

**Label this:** `4C-Partial-Match.jpg`

---

### PART 5: Console Logs & Technical Info (2 Screenshots)

#### Screenshot 5A: AI Matching Console Output (if available)
**Location:** Development console or Metro bundler logs  
**What to capture:**
- [ ] Any console.log output showing AI matching decisions
- [ ] Scoring information
- [ ] Matched item details

**Information to verify:**
- Check logs for matching logic execution
- Note any warnings or errors
- Verify scoring calculations shown in logs

**If no console access:** Skip this and note "Console logs not available on device"

**Label this:** `5A-Console-Logs.jpg`

---

#### Screenshot 5B: Performance Info
**Location:** Any variant screen  
**What to capture:**
- [ ] Screen showing 3D preview rendering
- [ ] Note render time (subjective: smooth or laggy?)
- [ ] Memory usage (if visible in dev tools)

**Information to verify:**
- ✅ 3D preview renders smoothly (no stuttering)
- ✅ Variant switching is responsive
- ✅ Scrolling is smooth
- ✅ No app crashes or freezes

**Performance notes:**
- Rate responsiveness: Fast / Medium / Slow
- Note any lag or delays
- Note battery/heat issues if severe

**Label this:** `5B-Performance-Notes.jpg`

---

### PART 6: Navigation & Back Flow (2 Screenshots)

#### Screenshot 6A: Back Button Test
**Location:** Project Planning screen, tap back button  
**What to capture:**
- [ ] Returning to Characters tab
- [ ] FAB button visible again
- [ ] Character list restored

**Information to verify:**
- ✅ Back button works
- ✅ Returns to Characters tab
- ✅ No crash or error
- ✅ FAB still visible

**Label this:** `6A-Back-Navigation.jpg`

---

#### Screenshot 6B: Re-entry Test
**Location:** Tap FAB again to re-enter  
**What to capture:**
- [ ] Project Planning screen loads again
- [ ] Previous variant selection retained (or reset to first)
- [ ] Everything still works

**Information to verify:**
- ✅ Screen loads successfully
- ✅ No crash on re-entry
- ✅ State handled correctly (persisted or reset)

**Label this:** `6B-Re-Entry-Test.jpg`

---

## 📊 SUMMARY TABLE - Fill This Out

After completing all screenshots, fill out this summary:

### Overall Test Results

| Category | Status | Notes |
|----------|--------|-------|
| **Navigation** | ✅/❌ | FAB button works? Back button works? |
| **UI Rendering** | ✅/❌ | All elements visible? Layout correct? |
| **3D Preview** | ✅/❌ | Body renders? Garments render? No glitches? |
| **AI Matching** | ✅/❌ | Correct matches? Reasonable scores? |
| **Readiness Calc** | ✅/❌ | Percentage correct? Progress bar accurate? |
| **Budget Calc** | ✅/❌ | Math correct? Owned value right? |
| **Variant Switch** | ✅/❌ | Switching works? AI re-matches? |
| **Body Toggle** | ✅/❌ | Toggle works? Body changes? |
| **Performance** | ✅/❌ | Smooth? Fast? No lag? |

### Variant Testing Summary

| Variant | Tested? | Readiness | AI Accuracy | 3D Rendering | Issues |
|---------|---------|-----------|-------------|--------------|--------|
| **Naruto Classic** | ✅/❌ | ___% | ✅/❌ | ✅/❌ | List any issues |
| **Sailor Moon** | ✅/❌ | ___% | ✅/❌ | ✅/❌ | List any issues |
| **Cloud Strife** | ✅/❌ | ___% | ✅/❌ | ✅/❌ | List any issues |

### Body Type Testing Summary

| Body Type | Tested? | Renders Correctly? | Garments Position OK? | Issues |
|-----------|---------|-------------------|----------------------|--------|
| **Male** | ✅/❌ | ✅/❌ | ✅/❌ | List any issues |
| **Female** | ✅/❌ | ✅/❌ | ✅/❌ | List any issues |

---

## 🐛 BUG REPORT TEMPLATE

For each bug/issue found, fill out:

### Bug #1
- **Screen:** [Which screen/section]
- **Action:** [What you did]
- **Expected:** [What should happen]
- **Actual:** [What actually happened]
- **Severity:** Critical / Major / Minor
- **Screenshot:** [Reference screenshot number]
- **Reproducible:** Yes / No / Sometimes

### Bug #2
[Repeat for each bug]

---

## 📝 AI MATCHING ACCURACY REPORT

For each variant tested, document AI matching:

### Naruto Classic

| Slot | Required? | Owned Item | AI Matched? | Correct? | Score/Reason |
|------|-----------|------------|-------------|----------|--------------|
| WIG | Yes | [Your item or "None"] | ✅/❌ | ✅/❌ | [Why it matched or didn't] |
| TOP | Yes | [Your item or "None"] | ✅/❌ | ✅/❌ | [Why it matched or didn't] |
| BOTTOM | Yes | [Your item or "None"] | ✅/❌ | ✅/❌ | [Why it matched or didn't] |
| FOOTWEAR | Yes | [Your item or "None"] | ✅/❌ | ✅/❌ | [Why it matched or didn't] |
| ACCESSORY | No | [Your item or "None"] | ✅/❌ | ✅/❌ | [Why it matched or didn't] |

**Overall AI Accuracy for Naruto:** ___/5 slots correct

### Sailor Moon
[Repeat table]

### Cloud Strife
[Repeat table]

---

## 🎯 CRITICAL SUCCESS CRITERIA

The AI system is verified as working if:

- [ ] ✅ FAB button accessible from Characters tab
- [ ] ✅ All 3 variants load and display
- [ ] ✅ 3D preview renders body model
- [ ] ✅ 3D preview renders garments (real or placeholders)
- [ ] ✅ AI matches at least 1 item correctly per variant tested
- [ ] ✅ Readiness percentage calculates correctly
- [ ] ✅ Budget calculations are mathematically correct
- [ ] ✅ Body type toggle changes 3D model
- [ ] ✅ Component breakdown shows accurate OWNED/MISSING status
- [ ] ✅ No critical crashes or errors

**Minimum pass rate:** 8/10 criteria ✅

---

## 📤 SUBMISSION FORMAT

### How to send results:

1. **Screenshots:** Upload all labeled screenshots to a folder
2. **Summary:** Fill out the Summary Table above
3. **AI Accuracy:** Fill out AI Matching Accuracy Report
4. **Bugs:** List any bugs using Bug Report Template
5. **Overall assessment:** "PASS" or "FAIL" with explanation

### Example submission message:
```
P1 Testing Complete

Status: PASS (9/10 criteria met)

Screenshots: [Link to folder with 25 screenshots]

Summary:
- Navigation: ✅ Works perfectly
- 3D Rendering: ✅ Body and garments render
- AI Matching: ✅ 80% accuracy (4/5 slots correct on Naruto)
- Budget: ✅ Calculations correct
- Performance: ✅ Smooth, no lag

Issues Found:
- Bug #1: Placeholder color wrong on bottom slot (Minor)
- Bug #2: Readiness rounds down instead of up (Minor)

Recommendation: System ready for production. Minor fixes needed but not blockers.
```

---

## ⏱️ ESTIMATED TIME

- **Quick test:** 15 minutes (10 screenshots, basic verification)
- **Standard test:** 30 minutes (20 screenshots, comprehensive)
- **Full test:** 45 minutes (All 25+ screenshots, detailed analysis)

**Recommended:** Standard test (30 minutes)

---

## 🚀 START TESTING

**Begin with Screenshot 1A and proceed sequentially through all sections.**

Good luck! 🎉

---

**Document Version:** 1.0  
**Last Updated:** Saturday, October 24, 2026  
**Testing Protocol Status:** Ready for execution
