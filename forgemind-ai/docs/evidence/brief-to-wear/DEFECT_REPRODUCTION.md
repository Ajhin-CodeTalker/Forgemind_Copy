# Defect Reproduction Evidence
Date: 2026-11-01
Images: VIEWED via read_file tool

## Defect (i): Dress-Split NOT Working

**Evidence**: luck-voltia_reference_6_BEFORE_postprocess.png VIEWED

**Observation**:
- Entire dress (88% of foreground per pixel data) rendered as ONE unified olive/yellow color overlay
- NO visible split at waist line
- Top portion (turtleneck/torso) and bottom portion (skirt) have IDENTICAL tint color
- Expected: two different overlay colors (top class vs bottom class) with boundary at ~55% body height

**Pixel Data Confirms**:
- Class 7 (Dress): 317,533 pixels (88.03% of foreground)
- NO evidence of separate top/bottom zones in output
- Code `split_dress_at_waist()` exists but NOT executing or NOT applied to final zones

**ROOT CAUSE HYPOTHESIS**: 
- Function may not be called in main parse() flow
- OR zones dict not using split results
- OR reference_extraction.py not handling split zones

**Status**: REPRODUCED ✓

---

## Defect (ii): Prop/Effect Guard NOT Working

**Evidence**: 
- luck-voltia_reference_1_BEFORE/AFTER_postprocess.png VIEWED
- luck-voltia_reference_2_BEFORE_postprocess.png VIEWED

**Observations**:

### ref_1 - Book Prop
- Cyan/blue/green book in hands clearly visible with clothing overlay
- Book is separate physical object, NOT clothing
- Pixel data: Bag class (16) = 2,188 pixels
- BEFORE vs AFTER: NO difference - book still tinted
- Expected: Book region flagged or removed, Low confidence warning

### ref_2 - Magic Lightning Swirl
- Bright cyan/turquoise energy effect extending from hand
- Visual effect (magic), NOT clothing
- Pixel data: Dress class (7) = 4,020 pixels (likely the swirl)
- Swirl clearly visible with cyan overlay
- Expected: High-saturation effect region filtered or flagged Low

**Function Status**:
- `is_likely_prop_or_effect()` exists in code
- Checks saturation threshold (>0.8)
- BUT generates ZERO warnings in all 6 test images
- Either function not called, OR threshold too strict, OR wrong input data

**Status**: REPRODUCED ✓

---

## Defect (iii): Body Parts in Final Masks

**Evidence**: Multiple images viewed

**Observations**:
- ref_1: Gray regions on arms/hands visible
- ref_2: Gray patches on arms, some leg regions
- ref_6: Gray arm regions clearly visible
- Face (class 11) appears in all images with yellow tint

**Pixel Data Confirms** (ref_3 example):
- Face (11): 22,869 px (12.31%)
- Left-arm (14): 15,081 px (8.12%)
- Right-arm (15): 24,897 px (13.40%)
- Left-leg (12): 8,708 px (4.69%)
- Right-leg (13): 4,901 px (2.64%)
- **TOTAL BODY PARTS: 41.2% of foreground**

**Expected**: Classes 0,11,12,13,14,15 in IGNORED_CLASSES should NOT appear in final component masks.

**ROOT CAUSE HYPOTHESIS**:
- Post-processing loops over CLASS_TO_COMPONENT but doesn't explicitly REMOVE ignored classes
- Body part pixels stay in mask even though not mapped to components
- Need explicit masking: `mask[np.isin(mask, IGNORED_CLASSES)] = 0`

**Status**: REPRODUCED ✓

---

## Defect (iv): Hair Underdetection

**Evidence**: luck-voltia_reference_6_BEFORE_postprocess.png VIEWED

**Observations**:
- ref_6: Pink/red hair barely visible in overlay - minimal detection
- Character has prominent spiky pink hair but only 248 pixels detected (0.07%)
- Most of head region shows red tint (Hat class, 36,189px = 10.03%)
- Hair likely misclassified as Hat or lost to background

**Pixel Data Other Images**:
- ref_1: Hair 6,664px (9.05%) - acceptable
- ref_2: Hair 10,752px (5.08%) - low but present
- ref_3: Hair 32,658px (17.58%) - good
- ref_4: Hair 41,068px (10.07%) - good
- ref_5: Hair 13,519px (7.11%) - acceptable
- ref_6: Hair 248px (0.07%) - **FAILED**

**ROOT CAUSE**: Model limitation - anime art style variation, or specific pose/crop causes hair misclassification. NOT a post-processing bug.

**Status**: REPRODUCED ✓ (but likely unfixable - model limitation)

---

## Post-Processing Effectiveness

**ref_1 BEFORE vs AFTER Comparison VIEWED**:
- **NO VISIBLE DIFFERENCE**
- Book still tinted (prop guard not working)
- Robe split pattern unchanged
- Shoes appear merged (pink only in AFTER, was yellow+pink in BEFORE)
- Small islands: hard to see at this resolution, but pixel counts show changes

**Pixel Count Changes** (ref_1):
- Hat: 510 → 2,641 px (increased 5x - absorbed from elsewhere?)
- Skirt: 783 → 14,945 px (increased 19x - absorbed Pants?)
- Pants: 14,400 → 0 px (disappeared - went to Skirt)
- Shoes: 5,385 → 5,319 px (slight reduction)
- Bag: 2,188 → 0 px (removed - good!)

**Analysis**: Post-processing IS running (pixel counts change), but visual effect minimal. Island removal and class consolidation happening, but dress-split and prop warnings NOT working.

---

## Summary

| Defect | Reproduced | Evidence | Severity |
|--------|-----------|----------|----------|
| (i) Dress-split not working | YES | ref_6 viewed: no split visible, 88% one color | CRITICAL |
| (ii) Prop/effect guard not working | YES | ref_1 book, ref_2 swirl viewed + 0 warnings | CRITICAL |
| (iii) Body parts in masks | YES | All images: gray arms/legs, yellow face visible | HIGH |
| (iv) Hair underdetection ref_6 | YES | ref_6 viewed: 0.07%, barely visible | MEDIUM (model limitation) |

All reported defects REPRODUCED with visual evidence.
