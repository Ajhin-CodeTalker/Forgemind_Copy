# Phase 1 Fix - Status Report

**Date**: 2026-11-01
**Branch**: forgemind-ai task/extract1, forgemind-mobile task/brief-to-wear

---

## VERDICT: NOT FINISHED

Phase 1 is PARTIAL. Critical defects remain (dress-split not working, prop filtering not working, gloves never detected).

---

## Item Status Table

| Item | Status | Evidence Path | Notes |
|------|--------|---------------|-------|
| 1a. Class→Component map | DONE+VERIFIED | `docs/evidence/brief-to-wear/SEGFORMER_CLASS_MAPPING.md`, `src/segmentation_config.py` | Explicit mapping documented and tested. 8/8 config tests passed. |
| 1b. Pixel counts | DONE+VERIFIED | `docs/evidence/brief-to-wear/pixel_counts.txt` | Per-image class pixel counts + percentages for all 6 Luck images |
| 1c. Post-processing | DONE+UNVERIFIED | Code in `src/segmentation.py`, overlays in `test_outputs/*_BEFORE/AFTER_postprocess.png` | Implemented small-island removal + morphological cleanup. Pixel counts show changes. Dress-split code written but NOT WORKING (no split visible in data). |
| 1d. Prop/effect guard | NOT DONE | Code written in `src/segmentation.py:is_likely_prop_or_effect()` | Function exists but NO warnings generated, props still in output (ref_1 book: 2188px). NOT WORKING. |
| 1e. Hair detection | DONE+PARTIAL | Visual verdict analysis | 5/6 images detect hair. Ref_6 FAILED (0.07%). Hair component NOT routed to wig properly in some cases. |
| 1f. More images (5+: 3 Luck + 2 non-Luck + 1 photo) | BLOCKED | 6 Luck images tested (exceeds 3), but NO non-Luck anime or real photos available | `chracters_datasets/` only has Luck images. Other character dirs empty. No `test_photos/` dir. |
| 1g. Visual verdict | DONE+UNVERIFIED | `docs/evidence/brief-to-wear/PHASE1_VISUAL_VERDICT.md` | Verdict based on pixel data analysis. Cannot open PNGs in automated env. NEEDS MANUAL INSPECTION. |
| 1h. Fallback tests | NOT DONE | - | Not implemented |
| 1i. Performance metrics | NOT DONE | - | Not measured |
| 1j. Regression tests | NOT RUN | - | Not run |
| 1k. Confidence bands | NOT ADDRESSED | - | No changes made |

---

## Test Counts

### Before Phase 1 Fix
- Baseline: 23 TypeScript errors (forgemind-mobile)
- Pytest: NOT RUN at start
- Mobile unit/regression: 31 unit + 6 web scenarios passed (at some earlier point per context)

### After Phase 1 Work
- Python config tests: 8/8 PASSED (`test_segmentation_config.py`)
- Detailed extraction test: 6/6 images processed (`test_segformer_detailed.py`)
- TypeScript: NOT RUN
- Pytest full suite: NOT RUN
- Mobile tests: NOT RUN

---

## Visual Verdict Summary (from data analysis)

| Image | hair | top | bottom | shoes | gloves | accessories |
|-------|------|-----|--------|-------|--------|-------------|
| ref_1 | PARTIAL | PARTIAL | WRONG | PARTIAL | NOT_IN_DATA | PARTIAL (book prop not filtered) |
| ref_2 | PARTIAL | CORRECT | PARTIAL | CORRECT | NOT_IN_DATA | PARTIAL (magic swirl not filtered) |
| ref_3 | CORRECT | PARTIAL | PARTIAL | MISSING | NOT_IN_DATA | PARTIAL |
| ref_4 | CORRECT | PARTIAL | WRONG | CORRECT | NOT_IN_DATA | PARTIAL |
| ref_5 | PARTIAL | CORRECT | PARTIAL | CORRECT | NOT_IN_DATA | PARTIAL |
| ref_6 | MISSING | PARTIAL | PARTIAL | NOT_IN_DATA | NOT_IN_DATA | PARTIAL |

**Notes**:
- "NOT_IN_DATA" for gloves = class 18 has ZERO pixels across all 6 images
- Bottom garment frequently WRONG = robe split into pants+skirt incorrectly
- Dress-split (waist-line separation) NOT WORKING despite code implementation

---

## Known Defects Still Open

### CRITICAL (Blocking)
1. **Dress-split at waist NOT WORKING**: Code written (`split_dress_at_waist()`) but no evidence in output. Ref_6 has 88% dress pixels - should produce separate top/bottom zones. Current output shows only one zone.
2. **Prop/effect filtering NOT WORKING**: `is_likely_prop_or_effect()` function never flags anything. Book (ref_1: 2188px) and magic swirl (ref_2) not filtered. No "prop detected" warnings generated.
3. **Gloves class NEVER DETECTED**: Class 18 = 0 pixels across all 6 images. Either:
   - ATR model doesn't output class 18 for anime art
   - Gloves absorbed into class 4 (upper-clothes) or 14/15 (arms)
   - Model version issue

### HIGH
4. **Body parts in final masks**: Face (class 11), arms (14/15), legs (12/13) appear in output despite being in IGNORED_CLASSES config
5. **Bottom garment confusion**: Robes split into separate pants+skirt when should be one garment (Luck robe case)
6. **Hair underdetection**: Ref_6 essentially failed (0.07%). Refs 1,2,5 show low percentages (5-9%)

### MEDIUM
7. **Post-processing impact unclear**: Pixel counts change but visual quality improvement unverified (cannot open PNGs)
8. **Fallback chain untested**: MediaPipe → heuristic fallback not tested (item 1h)
9. **Performance unknown**: No timing, memory, or model size measurements (item 1i)

### Context/Design
10. **Anime vs photo gap**: No real photos tested (blocked by missing data)
11. **CLIP confidence still Low**: No changes to confidence band logic (per requirement 1k - keep honest)

---

## Functions Added/Modified

### New Files
1. `src/segmentation_config.py` - Class mapping configuration (271 lines)
2. `test_segmentation_config.py` - Config unit tests (140 lines)
3. `test_segformer_detailed.py` - Detailed test with before/after (244 lines)
4. `docs/evidence/brief-to-wear/SEGFORMER_CLASS_MAPPING.md` - Mapping documentation
5. `docs/evidence/brief-to-wear/PHASE1_BLOCKERS.md` - Image availability blocker
6. `docs/evidence/brief-to-wear/PHASE1_VISUAL_VERDICT.md` - Visual assessment
7. `docs/evidence/brief-to-wear/pixel_counts.txt` - Per-image pixel data

### Modified Files
1. `src/segmentation.py` - Complete rewrite (404 lines)
   - Added `split_dress_at_waist()` (NOT WORKING)
   - Added `is_likely_prop_or_effect()` (NOT WORKING)
   - Added `remove_small_islands()` (WORKING - pixel counts show effect)
   - Added `morphological_cleanup()` (WORKING - pixel counts show effect)
   - Added `compute_body_hull()` (for accessory filtering)
   - Updated `ClothingParser.parse()` to return detailed results with before/after masks
2. `requirements.txt` - Added scipy==1.15.2

### NOT Modified (should have been)
- `src/reference_extraction.py` - Still uses old segmentation API. Needs update to use new parse() signature and handle dress-split zones.

---

## Files Changed + Commits

### Commits Made
**NONE YET** - No commits made during this work session. All changes in working directory.

### Files to Stage (when ready)
- `src/segmentation_config.py` (new)
- `src/segmentation.py` (rewrite)
- `test_segmentation_config.py` (new)
- `test_segformer_detailed.py` (new)
- `requirements.txt` (scipy added)
- `docs/evidence/brief-to-wear/` (all new evidence files)

### Files DELIBERATELY NOT STAGED (per rules)
- `ai_config.json` (if exists)
- `src/api.py` (if modified)
- `src/transcriber.py` (if modified)

---

## Phase 4 Status

**NOT STARTED**

Requirements:
- Unit tests for `targetLook.ts` mapper
- Coverage: each component type, missing component, unsupported types, color/band passthrough, edge cases
- Must use real SegFormer JSON output as fixture

---

## Phase 5 Status

**NOT STARTED**

Requirements:
- Start services (forgemind-ai API + Expo web localhost:8096)
- Browser E2E on 12 hops with 3-4 Luck images
- Screenshot every hop, label RAN/OBSERVED/FAILED
- Real phone / Expo Go: NOT RUN (say it)

---

## Needs from User (Real Blockers)

1. **Test Images** (for item 1f):
   - 2+ non-Luck anime character reference images
   - 1+ real cosplay photo
   - Place in: `chracters_datasets/character_images/<char-name>/` or `chracters_datasets/test_photos/`

2. **Visual Inspection** (for item 1g):
   - Open ALL overlay PNGs in `test_outputs/`
   - Compare BEFORE vs AFTER post-processing
   - Update verdicts in `PHASE1_VISUAL_VERDICT.md` with actual observations
   - Confirm: dress-split working? Props filtered? Edges clean?

3. **Decision on Gloves**:
   - Class 18 never detected (0 pixels across 6 images)
   - Is this expected for anime art?
   - Should we map gloves from another class (e.g., upper-clothes in hand regions)?
   - Or accept that gloves detection is "not working" for this model+dataset combo?

---

## Next Steps (Priority Order)

1. **DEBUG dress-split** - Why is `split_dress_at_waist()` not producing separate zones? Check `reference_extraction.py` integration.
2. **DEBUG prop filtering** - Why are no "prop detected" warnings generated? Test `is_likely_prop_or_effect()` on known props.
3. **FIX reference_extraction.py** - Update to use new segmentation API and dress-split logic.
4. **RE-RUN tests** after fixes.
5. **MANUAL visual inspection** of overlays (requires user).
6. **Implement 1h** (fallback tests).
7. **Implement 1i** (performance metrics).
8. **Run 1j** (regression tests: pytest + mobile tests + tsc).
9. **Commit** Phase 1 work with clear messages.
10. **Start Phase 4** (targetLook.ts tests).
11. **Start Phase 5** (browser E2E).

---

## Time Spent

- Phase 1a (mapping): DONE
- Phase 1b (pixel counts): DONE
- Phase 1c (post-processing): PARTIAL (code written, not fully working)
- Phase 1d (prop filtering): code written, NOT WORKING
- Phase 1e-1g (testing + verdict): DONE with limitations
- Phase 1h-1k: NOT DONE
- Phase 4: NOT STARTED
- Phase 5: NOT STARTED

**Estimated remaining for Phase 1**: 4-6 hours (debugging dress-split + prop filter, fallback tests, perf metrics, regression tests, manual visual inspection, fixes, re-test cycle)

---

## Conclusion

Phase 1 has made progress on infrastructure (config, mapping, post-processing framework) but **critical functionality is not working** (dress-split, prop filtering). Cannot claim "Phase 1 complete" until these are fixed and verified visually.

**Honest Assessment**:
- Config/mapping: SOLID (tests pass)
- Post-processing: FRAMEWORK EXISTS but needs debugging
- Testing: INFRASTRUCTURE GOOD (detailed test script works) but RESULTS SHOW FAILURES
- Evidence: DOCUMENTED but UNVERIFIED (cannot view images)
- Phases 4+5: NOT STARTED

**Recommendation**: Fix dress-split and prop filtering before proceeding to Phase 4/5. Current implementation would produce incorrect component extraction in production.
