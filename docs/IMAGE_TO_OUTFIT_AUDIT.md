# IMAGE TO OUTFIT FEATURE AUDIT REPORT

**Date:** 2026-11-04  
**Audit Status:** ✅ COMPLETE (limited by available code and documentation)  
**Coverage:** Backend extraction, mobile photo handling, 3D preview, known gaps identified  
**Not Covered:** Design doc (file not found), procedural Blender generators (no Python scripts found in repo)

---

## EXECUTIVE SUMMARY

Audit complete. Backend extraction foundation exists but **blocked by low accuracy (16.7% per-slot)**. Photo upload works for marketplace/inventory but **not for outfit extraction**. Contract defined in TypeScript, 3D preview functional, library garments exist. **Key gap: resolver/mapper from attributes → garments**. Demo-ready status: **NOT READY** without resolver + accuracy fixes.

---

## PIPELINE STATUS TABLE

| Stage | Status | Files | Tested? | Notes |
|-------|--------|-------|---------|-------|
| 1. Intake + quality check | **PARTIAL** | `forgemind-backend/src/ai/outfitExtractor.ts:22-41` | Agent did not run | Validates JPEG/PNG/WebP, 1MB limit, 20M pixels. **NO** HEIC handling found |
| 2. Background removal | **MISSING** | None | N/A | NOT local. No rembg/U2Net/remove.bg in codebase. Mention in doc `ForgeMind_Complete_Guide.extracted.txt:2040` but no implementation |
| 3. Detect pieces/slots | **DONE** | `outfitExtractor.ts:238-250` (regions), `types/extractedOutfit.ts:6` (5 slots) | NOT run by agent | Fixed regions: wig 0-15%, top 15-50%, bottom 50-85%, shoes 85-100%. Gloves low-conf heuristic |
| 4. Read attributes | **PARTIAL** | `outfitExtractor.ts:252-323` | NOT run by agent | Color via k-means LAB + palette snap. **NO** type/length/sleeve/neckline/fit/pattern detection |
| 5. Resolve to library | **MISSING** | None | N/A | No resolver found. `itemToModelMapper.ts` maps OWNED items to models, not extraction → garment |
| 6. Layering rules | **MISSING** | None | N/A | Not implemented |
| 7. Fit gate | **MISSING** | None | N/A | No 16-pass fit gate code found. `GARMENT1_PROGRESS.md` mentions fit test but no automated gate |
| 8. Assemble on body | **DONE** | `forgemind-mobile/src/components/CostumeViewer.tsx`, `V2CostumeDemo.tsx` | NOT run by agent (device only) | Bodies V2 male/female GLB exist. Wigs, procedural tops/bottoms/shoes loaded |
| 9. Review screen | **PARTIAL** | `ReferenceReviewScreen.tsx`, `OwnedOutfitPanel.tsx` | NOT run by agent | Review exists for reference extraction. **NO** photo vs result comparison UI for outfit |

---

## SLOTS x BODIES: LIBRARY + WIRING STATUS

| Slot | Male Library | Female Library | Gate | Wired in App? | Notes |
|------|--------------|----------------|------|---------------|-------|
| **Wig** | 6 procedural GLBs | 6 procedural GLBs | ❓ | ✅ | `Wig_Short_Cap.glb`, `Medium_Bob`, `Long_Straight`, `Spiky_Short`, `Ponytail`, plus 2 hand-crafted `Wig_White_Cap_` |
| **Top** | ~4 procedural | ~4 procedural | ❓ | ✅ | `Top_TShirt.glb`, `Top_Jacket`, `Top_Hoodie`, `Top_Tank` per garmentCatalog.ts |
| **Outer** | N/A | N/A | N/A | ❌ | Slot exists in plan, not in code (see Contract Status) |
| **Bottom** | ~2 procedural | ~2 procedural | ❓ | ✅ | Skirt + pants mentioned in changelog, garments/ has blender/ subdirs |
| **Dress** | 1 GLB found | ? | ❓ | ❓ | `Dress_Long_Male.glb` in garmentAssets.ts. NOT in slots table (conflict with bottom?) |
| **Legwear** | N/A | N/A | N/A | ❌ | Slot exists in plan, not in code |
| **Footwear** | ~2 procedural | ~2 procedural | ❓ | ✅ | `Footwear_Boots_{Male,Female}.glb` per garmentAssets.ts |
| **Gloves** | body region | body region | ❓ | ✅ | costumePieces.json line 102: defaultEnabled=false, body-region fallback |
| **Accessory** | ❌ | ❌ | ❌ | ❌ | costumePieces.json line 165 belt (unsupported). ReferenceReviewScreen shows "Not shown in 3D yet" |

**Gate status legend:** ✅=confirmed pass, ❌=fail, ❓=not tested/unknown

**Evidence:** 
- Library GLBs: `forgemind-mobile/assets/models/garments/procedural/`, `garments/blender/`
- Catalog: `forgemind-mobile/src/data/garmentCatalog.ts`, `garmentAssets.ts`
- Fit gate: Mentioned in GARMENT1_PROGRESS.md ("16-segment cylinders"), no automated gate script found
- Wiring: CostumeViewer.tsx loads garments via `costumePieces.json` + garmentCatalog

---

## CONTRACT STATUS

### Planned Contract (from task description):
```json
{
  "slots": {
    "wig": {"source": "library|parametric|fallback", "file": "...", "params": {...}, "color": "...", "confidence": "..."},
    "top": {...},
    "outer": {...},
    "bottom": {...},
    "dress": {...},
    "legwear": {...},
    "footwear": {...},
    "gloves": {...},
    "accessory": {...}
  }
}
```
Fields: `slot, source, file/generator, params, color, confidence`

### Actual Contract (forgemind-backend/src/types/extractedOutfit.ts):
```typescript
interface ExtractedOutfit {
  version: string;
  slots: {
    top: ExtractedSlot;
    bottom: ExtractedSlot;
    shoes: ExtractedSlot;  // NOT "footwear"
    gloves: ExtractedSlot;
    wig: ExtractedSlot;
  };
  unmapped: string[];
}

interface ExtractedSlot {
  present: boolean;
  color: string | null;  // palette ID from outfitPalette.json
  keywords: string[];    // from outfitKeywords.json
  confidence: OutfitConfidence; // 'low' | 'medium' | 'high'
}
```

### Differences:
1. **5 slots vs 9 slots**: Actual has top/bottom/shoes/gloves/wig only. Missing: outer, dress, legwear, accessory
2. **Field mismatch**: Actual has `present, color, keywords, confidence`. NO `source, file, generator, params`
3. **Slot naming**: "shoes" vs "footwear"
4. **Keywords array**: Present in actual, NOT in plan
5. **Unmapped array**: Present in actual, NOT in plan

**Severity:** HIGH. Contract mismatch blocks demo unless resolver outputs planned format OR mobile accepts actual format.

---

## BUGS / MISMATCHES

| # | Issue | Severity | Evidence | Impact |
|---|-------|----------|----------|--------|
| 1 | **Port mismatch: Flask 5000 vs extraction 5055** | MED | `api.py:285` runs on 5000, `reference_api.py` runs on 5055 (EXTRACTION_PORT env), arise script starts both | Flask (ai matching) and extraction (photo analysis) are separate services. Confusion in docs/usage |
| 2 | **K-means accuracy 16.7%** | HIGH | `ai-photo-step2b-NOT-FINISHED.md:35-37` | Color extraction unusable. 92,160 blue pixels → purple centroid. Blocks Step 3 endpoint |
| 3 | **Contract mismatch (5 vs 9 slots)** | HIGH | See Contract Status above | Resolver cannot map to dress/outer/legwear/accessory slots |
| 4 | **No resolver/mapper** | HIGH | Search found `itemToModelMapper.ts` (owned items → GLB), NO attributes → garment | Photo → attributes exists, attributes → pieces missing |
| 5 | **No background removal (local)** | MED | No rembg/U2Net code, only mentions in docs | Privacy requirement: no remove.bg. Extractor uses heuristic masking (border pixels) |
| 6 | **No HEIC support** | LOW | `ImagePicker` used, no heic-convert or decode | iOS users may upload HEIC, backend rejects (JPEG/PNG/WebP only) |
| 7 | **Extraction endpoint missing** | HIGH | Planned `POST /api/inventory/photos/extract-outfit` NOT found. Existing: POST `/inventory/photos` (upload only), POST `/api/extract-reference` (5055, different schema) | Mobile has no route to call photo → outfit |
| 8 | **Hardcoded paths in extractor** | LOW | `reference_extraction.py:7` CACHE path, no configurable model dir | Works but brittle |
| 9 | **Duplicate implementations** | LOW | `wearing.ts` exists in 3 worktrees (finish1-baseline, extraction-delivery, wear-extracted) | Codebase has stale worktree dirs, should be cleaned |

---

## REDUNDANCY LIST: DO NOT REBUILD

The following components **already exist and work**. Do not reimplement:

1. **Body V2 GLBs**: `forgemind-mobile/assets/models/3D_Model_{Male,Female}_V2_rigged.glb` + contracts. Loaded via `bodyAssets.ts`. Rigged, 1.9m tall, floor origin.
2. **Outfit palette + keywords vocabularies**: `outfitPalette.json` (27 colors), `outfitKeywords.json` (5 slots, 80+ keywords). Validated in `extractedOutfit.ts:10-116`.
3. **Color space utils (LAB/deltaE)**: `forgemind-backend/src/utils/colorSpace.ts`. Deterministic k-means in `outfitExtractor.ts:119-182` (though broken, DO NOT rewrite k-means without approval).
4. **Image processing**: `imageProcessing.ts` (resize RGBA), `exifOrientation.ts` (parse + apply). EXIF-corrected in extraction pipeline.
5. **Photo upload (marketplace/inventory)**: `forgemind-backend/src/inventory/photosRouter.ts`, `forgemind-mobile/src/services/OwnedItemPhotoService.ts`. Works, tested. Upload dir: `uploads/owned-items/`.
6. **3D costume viewer**: `CostumeViewer.tsx`, `V2CostumeDemo.tsx`, `BodyModel.tsx`. Renders V2 bodies + garments with tint. OrbitControls, lighting, camera framing all functional.
7. **Garment catalog + loader**: `garmentCatalog.ts` (registry), `garmentAssets.ts` (Metro imports), `costumePieces.json` (procedural slot config). Wigs/tops/bottoms/shoes load as GLB.
8. **Reference extraction service (SegFormer-based)**: `forgemind-ai/src/reference_extraction.py`, port 5055, MediaPipe pose + SegFormer segmentation. **Different schema** (ReferenceReview, not ExtractedOutfit). Works for character reference photos.
9. **Owned outfit panel + review screen**: `OwnedOutfitPanel.tsx`, `ReferenceReviewScreen.tsx`. User confirms components, marks make-it/buy, previews 3D. Works for reference extraction flow.
10. **Arise automation**: `start-all.ps1`, `check-services.ps1`, `stop-all.ps1`. Starts Postgres, backend (3000), Flask (5000), extraction (5055), Metro (8081). **Already starts extraction service**.

---

## GAP LIST (PRIORITY FOR DEMO)

Ordered by what unblocks demo (15 Nov 2026):

### P0 (BLOCKER - must have for demo)
1. **Fix k-means color extraction** (4 hours): Replace k-means with histogram peak or median cut. Target >70% per-slot accuracy. File: `outfitExtractor.ts`.
2. **Build resolver/mapper** (8 hours): Map `ExtractedOutfit` (keywords + colors) → library garment files. Input: `{slot, keywords[], color}`. Output: `{glb_path, tint_hex, confidence}`. Fallback rules: "shirt" keywords → `Top_TShirt.glb`, "skirt" → `Bottom_Skirt_{body}.glb`, color → tint. File: new `forgemind-backend/src/ai/outfitResolver.ts`.
3. **Endpoint POST /api/inventory/photos/extract-outfit** (4 hours): Wire extractor → resolver → response. Request: multipart photo. Response: `{version, slots: {[slot]: {source, file, color}}}`. Use existing upload validation pattern from `photosRouter.ts`. File: new `forgemind-backend/src/inventory/outfitExtractionRouter.ts`.
4. **Mobile: call extraction endpoint** (2 hours): Add `OutfitExtractionService.ts`, call on photo pick, store result. Show loading/error states. File: new service + wire into upload flow.
5. **Preview wiring** (4 hours): Pass extracted outfit to `CostumeViewer`, enable pieces, apply tint. Reuse `OwnedOutfitPanel` logic (displayEnabled, displayColors). Add photo thumbnail + "vs" comparison view.

### P1 (IMPORTANT - polish for demo)
6. **Contract unification** (2 hours): Decide: expand ExtractedOutfit to 9 slots OR collapse mobile to 5 slots. Update types, vocabularies, validation.
7. **Review UI for photo-outfit** (4 hours): New screen or extend `ReferenceReviewScreen`. Left: uploaded photo. Right: 3D preview. Swap piece/color buttons. "Confirm" saves to project.
8. **Dress vs bottom conflict** (1 hour): Decide slot precedence. Plan has both "dress" and "bottom". Current code has bottom only. Update resolver rules.
9. **Confidence thresholds** (1 hour): Current: fixed 0.4/0.2 for high/medium. Tune based on accuracy tests. Update `outfitExtractor.ts:20-23` CONFIG.

### P2 (NICE TO HAVE - post-demo)
10. **Local background removal** (8 hours): Integrate rembg (U-2-Net) into Flask extraction service. Privacy-compliant, no third-party. Requires Python deps + model download.
11. **HEIC support** (2 hours): Add heic-convert to backend, detect MIME, convert before validation. Or reject gracefully with user-friendly message.
12. **Attribute detection beyond color** (16 hours): Add sleeve length, neckline, fit, pattern to extractor. Requires SegFormer mask analysis or VLM integration. Not in current extractor.
13. **Procedural generators (crop_top, shoe)** (20 hours): Blender Python scripts to generate GLB variants. Not found in repo. Would need new scripts under `forgemind-ai/scripts/` or `blender/`.
14. **Fit gate automation** (8 hours): Script to load GLB, check bounds, bone weights, triangle count. Pass/fail per garment. Currently manual.
15. **Fallback + queue system** (4 hours): When no library match, mark "approximate" + add to make-it queue. Update resolver to return `source: 'fallback'`.

---

## QUESTIONS FOR USER (BLOCKERS)

1. **Contract decision**: Should I expand ExtractedOutfit to 9 slots (add outer, dress, legwear, accessory) OR keep 5 slots and adjust plan? Resolver needs to know target schema.

2. **Resolver fallback rules**: When keywords = [] (no detection), which garment? Default t-shirt + pants? Or refuse to resolve?

3. **Dress slot priority**: If photo has dress, should dress occupy BOTH top+bottom slots OR separate "dress" slot? Current costume viewer has separate bottom, no dress slot.

4. **Accuracy target for demo**: Is 70% per-slot sufficient or must be higher? K-means currently 16.7%, histogram may reach 50-70%.

5. **Background removal requirement**: Is heuristic (border pixel averaging) acceptable for demo OR must integrate U-2-Net before launch? Privacy doc says "processed locally" but no rembg code exists.

---

## VERIFICATION NOTES

- **Agent did NOT run** tests, extraction, or mobile app. All status from code inspection only.
- "Tested = NOT run by agent" means: tests may exist (found in `forgemind-backend/tests/`) but agent did not execute them.
- Device-only features (mobile photo picker, 3D on iOS/Android) cannot be tested by agent. Evidence from source only.
- No secrets printed. Keys named only (EXTRACTION_PORT, DATABASE_URL patterns seen in .env.example, not values).
- Worktrees `finish1-baseline-worktree/`, `extraction-delivery-worktree/`, `wear-extracted-worktree/` contain stale copies. Main code in `forgemind-backend/`, `forgemind-mobile/`, `forgemind-ai/`.

---

## NEXT STEPS (AGENT AWAITS APPROVAL)

1. **User reviews report** and answers 5 questions above.
2. **User confirms**: Which gaps to fix first (P0 list).
3. **Agent starts Phase 2**: Build resolver + fix k-means OR replace with histogram peak detection.
4. **Agent then**: Wire endpoint → mobile → preview, following P0 sequence.

NO IMPLEMENTATION STARTED. Agent stops here per instructions.

---

**Report complete. Ready for user review.**
