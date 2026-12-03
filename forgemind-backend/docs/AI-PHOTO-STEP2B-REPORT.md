# AI-PHOTO-1 Step 2b: Outfit Extractor Validity - INTERIM REPORT

## STATUS: NOT FINISHED

Progress halted due to k-means clustering issue. Root cause identified but fix incomplete.

---

## S1: SEARCH SCOPE ✓ DONE

### Files Found
- JSON: `forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/luck-voltia_black-bulls.json`
- 6 reference images: `forgemind-ai/chracters_datasets/character_images/luck voltia - black clover/luck-voltia_reference_{1-6}.jpg`
- 9 cosplay photos: 3 per variant folder (variant-1-standard-uniform, variant-2-battle-ready, variant-3-casual-look)
- `forgemind-ai/datasets/` folder: **ABSENT** Luck Voltia files

### Ground Truth from JSON `costume_requirements.primary_colors`
```json
wig:      ["#c0c0c0", "#e8e8e8"]  // Silver, Light Gray
top:      ["#000000", "#808080"]  // Black, Gray
bottom:   ["#000000", "#2c2c2c"]  // Black, Dark Gray
footwear: ["#000000", "#4a4a4a"]  // Black, Dark Gray
```

### Reference Images vs Black Bulls Uniform

| Image | Shows Black Bulls Uniform? | Notes |
|-------|---------------------------|-------|
| reference_1.jpg | ✓ YES | Black cape/vest over mint tunic, dark teal pants, tan boots |
| reference_2.jpg | ✓ YES | Black vest over mint tunic, action pose with lightning |
| reference_3.jpg | ✗ NO | Shirtless in blue swim shorts - NOT uniform |
| reference_4.jpg | ✓ YES | Full body standing, black cape/vest over mint tunic |
| reference_5.jpg | ✓ YES | Black vest with gold trim, brown boots variant |
| reference_6.jpg | ✗ NO | All-black outfit (turtleneck + pants) - DIFFERENT outfit |

**OBSERVATION:** References 3 and 6 show different outfits and will cause false negatives if scored against Black Bulls uniform colors.

---

## S2: SMOKE TEST ✓ DONE

### File Created
- `forgemind-backend/tools/smoke_test_luck_voltia.mjs`

### Shared Function
```javascript
function hexToPaletteColor(hex) {
  const inputLab = hexToLab(hex);
  // Find closest palette color by deltaE in LAB space
  // Returns { id, name, hex }
}
```

### Baseline Results (Pre-Fix)
```
Overall Match Rate: 16.7% (4/24 slots)

Per-Slot Accuracy:
wig    : 1/6 (16.7%)
top    : 2/6 (33.3%)
bottom : 1/6 (16.7%)
shoes  : 0/6 (0.0%)
```

### Sample Failures
```
luck-voltia_reference_1.jpg:
  wig: got Tan, expected [Silver OR Light Gray]
  top: got Silver, expected [Black OR Gray]
  bottom: got Light Gray, expected [Black OR Dark Gray]
  shoes: got Silver, expected [Black OR Dark Gray]
```

**CONFIRMED:** Low accuracy = valid result, reported honestly. No circular "ground truth from palette" lines.

---

## S3: SYNTHETIC VALIDITY ✓ DONE

### File Created
- `forgemind-backend/tools/test_synthetic_validity.mjs`

### Test Cases
1. Light background (white)
2. Dark background (black)
3. Mid background (gray)
4. 15% padding all sides
5. Cropped (top half only)

### Results (All Cases Failed)
```
TRUE band colors: wig=RED, top=GREEN, bottom=BLUE, shoes=YELLOW
EXTRACTED: wig/top=Red, bottom/shoes=Purple (all backgrounds)
```

### Additional Debug Tests
- `debug_clustering.mjs`: Simple red/blue vertical split → top=RED ✓, bottom=PURPLE ✗
- `debug_regions.mjs`: Confirmed regions DON'T overlap (top ends at y=256, bottom starts at y=256)
- `debug_background.mjs`: Background estimated as purple (average of red+blue border)
- `debug_kmeans_input.mjs`: Bottom region contains 100% BLUE pixels (92,160 blue, 0 red)

**CONFIRMED ROOT CAUSE:** k-means clustering is producing PURPLE centroids from 100% BLUE input pixels. This is not a background estimation, masking, or region overlap issue.

### Failing Stage
**File:** `forgemind-backend/src/ai/outfitExtractor.ts`  
**Function:** `kMeansLab` + `extractRegionColors`  
**Issue:** k-means with k=3 clusters is returning wrong centroids, even for single-color regions

---

## S4: FIX ORDER - PARTIAL

### 4a: Background estimation + mask ✓ NOT THE ISSUE
- Tested across light/dark/mid backgrounds → identical failures
- Background masking working correctly (not removing figure pixels)

### 4b: Figure bbox - NOT STARTED
- Regions correctly capture non-overlapping bands
- Issue is not in region definition

### 4c: Real confidence - CODE WRITTEN, NOT TESTED
- Changed `extractRegionColors` to return `{ rgb, count, share }`
- Changed slot creation to use `wigColors[0].share` instead of hardcoded 0.5/0.6
- **NOT COMMITTED:** Changes reverted due to k-means issue blocking testing

### 4d: Gloves - NOT STARTED
- Type `ExtractedSlot` does NOT have `status` field
- Cannot add without schema change

### 4e: CONFIG hash - NOT STARTED

---

## S5: TESTS - EXISTING TESTS PASS

### Test Counts
- Determinism tests: **9/9 PASS** (`tests/test_outfit_extractor.mts`)
- Smoke test: Created, baseline established
- Synthetic tests: Created, all fail (expected given root cause)

### NOT DONE
- Accuracy tests (blocked by k-means issue)

---

## S6: HOUSEKEEPING - NOT STARTED

- tsx pin: NOT DONE (already at 4.23.15)
- .gitignore: NOT DONE
- HEIC check: NOT DONE

---

## S7: FINAL STATUS

### UP FRONT: NOT FINISHED

**BLOCKERS:**
1. K-means clustering produces wrong centroids (purple from 100% blue input)
2. Root cause unclear - possibly LAB color space conversion or k-means initialization
3. Cannot proceed with accuracy improvements until clustering is fixed

### Per-Step Status

| Step | Status | Evidence |
|------|--------|----------|
| S1 Search | ✓ DONE | Files found, JSON parsed, references analyzed |
| S2 Smoke Test | ✓ DONE | Baseline: 16.7% accuracy, failures documented |
| S3 Synthetic | ✓ DONE | Root cause: k-means clustering issue |
| S4a Background | ✓ DONE | NOT the issue (tested all backgrounds) |
| S4b Bbox | NOT STARTED | Blocked by S4c |
| S4c Confidence | PARTIAL | Code written, not tested due to k-means issue |
| S4d Gloves | NOT STARTED | Schema limitation |
| S4e CONFIG hash | NOT STARTED | |
| S5 Tests | PARTIAL | 9 determinism tests pass, new tests created |
| S6 Housekeeping | NOT STARTED | |

### Per-Slot Accuracy (Baseline)
```
wig    : 1/6  (16.7%)  - 5 failures
top    : 2/6  (33.3%)  - 4 failures  
bottom : 1/6  (16.7%)  - 5 failures
shoes  : 0/6  (0.0%)   - 6 failures
```

### What Extractor CAN and CANNOT Do

**CAN:**
- ✓ Deterministic (byte-identical JSON on identical input)
- ✓ Validates against fixed vocabularies
- ✓ Handles varied image sizes
- ✓ Background estimation (averages border pixels)
- ✓ Region-based extraction (fixed vertical bands)

**CANNOT (Current Limitations):**
- ✗ Accurate color extraction (k-means produces wrong centroids)
- ✗ Distinguish similar colors (purple vs blue issue)
- ✗ Real confidence scores (hardcoded 0.5/0.6)
- ✗ Hand/glove detection (not implemented)
- ✗ Adaptive regions (fixed 0-15%, 15-50%, 50-85%, 85-100%)

**FUNDAMENTAL ISSUE:** Rule-based k-means is a baseline approach, NOT a finished AI system. Current accuracy (16.7%) is too low for production use.

### Files Changed
```
M  forgemind-backend/src/ai/outfitExtractor.ts  (changes reverted)
A  forgemind-backend/tools/smoke_test_luck_voltia.mjs
A  forgemind-backend/tools/test_synthetic_validity.mjs
A  forgemind-backend/tools/debug_clustering.mjs
A  forgemind-backend/tools/debug_background.mjs
A  forgemind-backend/tools/debug_regions.mjs
A  forgemind-backend/tools/debug_kmeans_input.mjs
A  forgemind-backend/tools/debug_full_pipeline.mjs
A  forgemind-backend/tools/test_cluster_output.mjs
```

### Not-Tested List
- Real confidence calculation (code written, not committed)
- Figure bounding box detection
- Glove detection (not implemented)
- CONFIG hash generation
- HEIC handling on web/desktop

---

## NEXT STEPS (Requires Approval)

1. **Debug k-means:** Investigate why k-means produces purple from 100% blue pixels
   - Check LAB color space conversion
   - Check k-means initialization (farthest-point)
   - Consider simpler approach (histogram-based dominant color)

2. **Alternative Approach:** Replace k-means with median cut or histogram peak detection

3. **Step 3 Blocked:** POST /api/inventory/photos/extract-outfit cannot start until extractor produces reasonable accuracy (target: >70% per-slot)

---

## COMMIT LOG
```
ff54374 S2/S3: Add smoke test and synthetic validity tests for outfit extractor
```
