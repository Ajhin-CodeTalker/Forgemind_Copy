# AI-PHOTO-1 Step 2b: Outfit Extractor Validity - NOT FINISHED

**DATE:** 2026-10-31  
**BRANCH:** feature/ai-photo-outfit (forgemind-backend)  
**STATUS:** ❌ NOT FINISHED - K-means clustering issue blocks completion

---

## DELIVERABLES COMPLETED

### ✓ S1: Search Scope
- Found: `luck-voltia_black-bulls.json` + 6 reference images + 9 cosplay photos
- Parsed ground truth from JSON `costume_requirements.primary_colors`
- Analyzed reference images: 4 show Black Bulls uniform, 2 show different outfits

### ✓ S2: Smoke Test (`smoke_test_luck_voltia.mjs`)
- Ground truth ONLY from JSON (no circular "from palette" lines)
- Shared hex → palette color function (same as extractor)
- Per-image, per-slot comparison with match yes/no
- **Baseline: 16.7% accuracy (4/24 slots)**
- Failures shown with extracted vs expected colors

### ✓ S3: Synthetic Validity (`test_synthetic_validity.mjs`)
- Generated figures with distinct band colors on light/dark/mid/padded/cropped backgrounds
- Printed TRUE pixel colors from generated image vs extractor results
- **ROOT CAUSE IDENTIFIED:** K-means produces PURPLE from 100% BLUE input pixels
- **FAILING STAGE:** `kMeansLab` + `extractRegionColors` in `outfitExtractor.ts`

### Debug Tools Created
- `debug_clustering.mjs`: Simple red/blue test
- `debug_background.mjs`: Background estimation analysis
- `debug_regions.mjs`: Region pixel range verification
- `debug_kmeans_input.mjs`: Pixel composition before clustering
- `debug_full_pipeline.mjs`: Step-by-step pipeline trace

---

## BLOCKERS

### K-Means Clustering Issue
**OBSERVED:**
- Input: 92,160 pixels, 100% BLUE (RGB 0,0,255)
- Output: PURPLE centroid
- Occurs across all background colors (not a masking issue)
- Regions are correct (don't overlap)

**HYPOTHESIS:** Issue in LAB color space conversion or k-means initialization

**IMPACT:** Cannot proceed with S4-S6 fixes until clustering works correctly

---

## NOT COMPLETED

### S4: Fix Order
- [x] 4a: Background estimation - Tested, NOT the issue
- [ ] 4b: Figure bbox - NOT STARTED
- [~] 4c: Real confidence - Code written, NOT committed (blocked by k-means)
- [ ] 4d: Gloves - Cannot add `status` field without schema change
- [ ] 4e: CONFIG hash - NOT STARTED

### S5: Tests
- [x] Determinism tests: 9/9 PASS
- [ ] Accuracy tests - BLOCKED by k-means issue

### S6: Housekeeping
- [ ] tsx pin - Already at 4.23.15
- [ ] .gitignore fixes - NOT DONE
- [ ] HEIC check - NOT DONE

### S7: Final Report
- [x] Interim report created
- [ ] Final per-slot accuracy table - BLOCKED (only baseline exists)

---

## COMMIT LOG (forgemind-backend branch)

```
b8b7e4a Add AI-PHOTO Step 2b interim report - extractor validity NOT finished
ff54374 S2/S3: Add smoke test and synthetic validity tests for outfit extractor
957ffe9 Fix test_outfit_extractor.mts: install tsx, add npm scripts
```

---

## RAW OUTPUT FILES

- `docs/ai-photo-step2b-smoke-test-output.txt` - Baseline 16.7% accuracy
- `docs/ai-photo-step2b-determinism-output.txt` - All 9 tests pass
- `docs/ai-photo-step2b-synthetic-output.txt` - All cases fail (k-means issue)

---

## FILES CHANGED

**Backend:**
```
A  forgemind-backend/tools/smoke_test_luck_voltia.mjs
A  forgemind-backend/tools/test_synthetic_validity.mjs
A  forgemind-backend/tools/debug_*.mjs (5 files)
A  forgemind-backend/docs/AI-PHOTO-STEP2B-REPORT.md
```

**Docs:**
```
A  docs/ai-photo-step2b-*.txt (3 output files)
A  docs/changes/ai-photo-step2b-NOT-FINISHED.md
```

---

## NEXT STEPS (REQUIRES APPROVAL)

### Option 1: Debug K-Means
- Investigate LAB conversion
- Check farthest-point initialization
- Add trace logging to clustering

### Option 2: Replace Clustering Algorithm
- Histogram-based dominant color detection
- Median cut algorithm
- Mode color per region (simpler, faster)

### Option 3: Accept Low Accuracy for MVP
- Document as "baseline, not production-ready"
- Proceed to Step 3 (mobile UI) with caveat
- Plan ML model replacement in future

**RECOMMENDATION:** Option 2 - Replace k-means with simpler histogram-based approach

---

## STEP 3 STATUS

**BLOCKED:** Cannot start POST /api/inventory/photos/extract-outfit endpoint until extractor achieves reasonable accuracy (target >70% per-slot)

Current 16.7% accuracy is too low for any user-facing feature.
