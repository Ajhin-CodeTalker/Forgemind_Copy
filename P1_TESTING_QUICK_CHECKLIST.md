# P1 Testing - Quick Reference Checklist

**Purpose:** Fast reference for screenshot capture  
**Full protocol:** See `P1_COMPREHENSIVE_TESTING_PROTOCOL.md` for details

---

## 📸 Screenshot Capture List (25 Total)

### ✅ PART 1: Navigation (3 screenshots)
- [ ] **1A:** Characters tab with FAB button visible
- [ ] **1B:** FAB button close-up
- [ ] **1C:** Initial Project Planning screen

### ✅ PART 2: Variants (9 screenshots - 3 per variant)

**Naruto Classic (3):**
- [ ] **2A:** Full screen (selected state, readiness, components)
- [ ] **2B:** 3D preview close-up
- [ ] **2C:** Component breakdown
- [ ] **2D:** Budget & readiness cards
- [ ] **2E:** Project details

**Sailor Moon (2):**
- [ ] **2F:** Full screen (female body)
- [ ] **2G:** 3D preview close-up
- [ ] **2H:** Component breakdown

**Cloud Strife (1):**
- [ ] **2I:** Full screen (advanced difficulty)

### ✅ PART 3: Body Type Toggle (2 screenshots)
- [ ] **3A:** Male body selected + 3D preview
- [ ] **3B:** Female body selected + 3D preview

### ✅ PART 4: Edge Cases (3 screenshots)
- [ ] **4A:** All items missing (0% readiness)
- [ ] **4B:** All items owned (100% readiness) - if possible
- [ ] **4C:** Partial match (50% readiness)

### ✅ PART 5: Technical (2 screenshots)
- [ ] **5A:** Console logs (if available)
- [ ] **5B:** Performance notes

### ✅ PART 6: Navigation Flow (2 screenshots)
- [ ] **6A:** Back button to Characters tab
- [ ] **6B:** Re-entry via FAB

---

## 🎯 Quick Verification Points

For EACH screenshot, verify:

### Navigation (1A-1C)
- ✅ FAB button visible
- ✅ FAB has cube icon
- ✅ Project Planning screen loads
- ✅ Back button works

### Variants (2A-2I)
- ✅ Variant card highlights when selected
- ✅ Difficulty badge color correct (green/orange/red)
- ✅ 3D body renders
- ✅ Garments appear (white wig cap if owned)
- ✅ Readiness percentage displayed
- ✅ Component breakdown shows all 5 slots
- ✅ OWNED/MISSING badges accurate
- ✅ Budget math correct

### Body Toggle (3A-3B)
- ✅ Toggle button highlights
- ✅ 3D body changes proportions
- ✅ Garments reposition

### AI Matching
For each variant, note:
- **Expected match:** What should match based on inventory?
- **Actual match:** What did AI match?
- **Correct?** Yes/No

---

## 🐛 What to Report

### Critical (Must report)
- [ ] App crashes
- [ ] FAB button missing
- [ ] 3D preview doesn't render
- [ ] AI matches completely wrong items
- [ ] Budget calculations way off

### Major (Should report)
- [ ] Garments positioned incorrectly (floating, clipping)
- [ ] Wrong body type renders
- [ ] Readiness calculation wrong
- [ ] Navigation broken

### Minor (Nice to report)
- [ ] Visual glitches (small)
- [ ] Layout issues
- [ ] Text truncated
- [ ] Colors slightly off

---

## 📊 Fill Out After Testing

### Overall Results
- Total screenshots captured: ___/25
- FAB navigation: ✅ / ❌
- 3D rendering: ✅ / ❌
- AI matching accuracy: ___% (___/15 slots correct across 3 variants)
- Budget calculations: ✅ / ❌
- Performance: Smooth / Laggy / Crash

### Pass/Fail
- **PASS:** If 8/10 criteria met + no critical bugs
- **FAIL:** If <8/10 criteria or any critical bugs

### Recommendation
- [ ] Ready for production
- [ ] Minor fixes needed
- [ ] Major fixes needed

---

## ⏱️ Time Budget

- **Minimal:** 10 screenshots, 15 minutes
- **Standard:** 20 screenshots, 30 minutes  ← **Recommended**
- **Complete:** 25 screenshots, 45 minutes

---

## 📤 What to Send Me

1. **Folder of screenshots** (labeled 1A, 1B, 2A, etc.)
2. **This checklist filled out** (checkmarks + notes)
3. **Summary:** Pass/Fail + any bugs found
4. **AI Accuracy:** Which items matched correctly?

---

**Start with Screenshot 1A and work through sequentially!**
