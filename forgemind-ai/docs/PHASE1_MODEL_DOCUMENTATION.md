# Phase 1: Extraction Runtime - Model Documentation

**Date**: 2026-11-01  
**Status**: Models already present, testing required

---

## Models Used

### 1. Segmentation: SegFormer B2 Clothes (PRIMARY)

**Purpose**: Clothing parsing - semantic segmentation of garments into classes

**Model Directory**: `models/reference/segformer_clothes/`  
**Source**: mattmdjaga/segformer_b2_clothes (Hugging Face)  
**Base Model**: nvidia/segformer-b2-finetuned-ade-512-512  
**Dataset**: ATR (Apparel Transfer Recognition)  
**License**: Apache 2.0  
**Download Size**: ~109 MB  

**Capabilities**:
- 18-class semantic segmentation: Background, Hat, Hair, Upper-clothes, Skirt, Pants, Dress, Belt, Left-shoe, Right-shoe, Face, Left-leg, Right-leg, Left-arm, Right-arm, Bag, Scarf, Gloves
- Trained specifically for clothing/human parsing
- Works on stylized/anime art better than pose detection
- Returns per-pixel class labels and bounding boxes per clothing type

**Checksum** (SHA256):
```
config.json: 55053633EA2FECEEA278998B4F0B4FECAC3929F727CEF88782FC9379E5F8CC0C
model.safetensors: 5FB2F76AFDCAF306EBC1AEBD6AA086FA78EA3B18C22D71C4A166540E44DCA0BD
```

**Model Size**: ~109 MB (safetensors format)  
**Offline Operation**: ✓ Works offline after file is present  
**Cache Location**: `forgemind-ai/models/reference/segformer_clothes/`

**Test Results**: ✓ Worked on all 3 Luck Voltia anime images (method='segmentation')

---

### 2. Segmentation (FALLBACK): MediaPipe Pose Landmarker Lite

**Purpose**: Detect person pose and segmentation mask to find clothing zones

**Model File**: `models/reference/pose_landmarker_lite.task`  
**Source**: Google MediaPipe  
**Version**: pose_landmarker_lite float16  
**License**: Apache 2.0  
**Download Size**: ~12 MB → ~580 MB (pose + CLIP totals ~586 MB)  

**Capabilities**:
- Detects pose landmarks (33 keypoints)
- Outputs segmentation mask (person vs background)
- Confidence scores per landmark
- Supports up to 2 people in frame

**Checksum** (SHA256):
```
59929E1D1EE95287735DDD833B19CF4AC46D29BC7AFDDBBF6753C459690D574A
```

**File Size**: ~5.51 MB  
**Offline Operation**: ✓ Works offline after file is present  
**Cache Location**: `forgemind-ai/models/reference/pose_landmarker_lite.task`

---

### 3. Style Classification: CLIP ViT-Base-Patch32

**Purpose**: Classify component style using text-image similarity

**Model Directory**: `models/reference/clip/`  
**Source**: OpenAI CLIP via Hugging Face Transformers  
**Model ID**: `openai/clip-vit-base-patch32`  
**License**: MIT  
**Download Size**: ~600 MB  

**Capabilities**:
- Vision-language embedding model
- Compares image crops to text descriptions
- Fixed vocabulary from outfitKeywords.json
- Confidence scores per style candidate

**Checksum** (SHA256 - pytorch_model.bin):
```
A63082132BA4F97A80BEA76823F544493BFFA8082296D62D71581A4FEFF1576F
```

**Total Size**: ~580.66 MB (all files)  
**Offline Operation**: ✓ Works offline with `local_files_only=True`  
**Cache Location**: `forgemind-ai/models/reference/clip/`

---

## Implementation

### Current Flow (reference_extraction.py)

1. **Image Decoding**:
   - Validates JPEG/PNG/WebP
   - Maximum 1 MB upload
   - Maximum 20 million pixels
   - Thumbnail to 768x1024 for processing

2. **Clothing Segmentation** (SegFormer - PRIMARY):
   - Runs SegFormer B2 clothing parser first
   - Returns per-pixel class labels (18 classes)
   - Extracts bounding boxes per clothing type (hair, top, gloves, bottom, shoes, accessory)
   - Creates mask for color extraction (excludes background/skin)
   - If successful: method='segmentation', no warnings

3. **Person Detection** (MediaPipe Pose - FALLBACK):
   - Runs only if SegFormer unavailable or failed
   - Requires 1 person with visibility > 0.6 for 9 key landmarks
   - Extracts segmentation mask
   - Computes foreground bounding box
   - Falls back to heuristic edge-based box if pose fails

4. **Zone Extraction**:
   - 6 zones: wig, top, gloves, bottom, shoes, accessory
   - Fixed proportions within detected bounding box
   - Gloves zone uses hand landmarks when available
   - Zones clamped to [0,1] and converted to pixel coordinates

5. **Color Extraction**:
   - RGB to LAB color space conversion
   - Bins pixels into 3 dominant color groups (unless baseline)
   - Filters skin pixels when mask available (conservative heuristic)
   - Snaps to palette using deltaE (CIE76)
   - Returns hex, share, palette_id

6. **Style Classification** (CLIP model):
   - Crops zone image
   - Generates text prompts: "a photo of {style} {slot}"
   - Computes image-text similarity scores
   - Returns top 3 candidates with scores
   - Confidence band: high (gap ≥ 4), medium (gap ≥ 2), low

7. **Fallback Behavior**:
   - If SegFormer unavailable: tries MediaPipe pose
   - If pose also fails or unavailable: method='fallback', all bands='low'
   - If CLIP unavailable: no style candidates, warnings added
   - If colors fail: warning added, empty colors array
   - Never fake success

---

## Testing Requirements

### Test Images
3 Luck Voltia images from dev set (chracters_datasets/character_images/)

### Expected Output Per Image
```json
{
  "schema_version": 1,
  "image": {"width": 1920, "height": 1080},
  "method": "segmentation" | "pose" | "fallback",
  "mode": "full",
  "components": [
    {
      "type": "wig",
      "zone": [x0, y0, x1, y1],
      "colors": [{"hex": "#...", "share": 0.5, "palette_id": "..."}],
      "style": "spiky" | null,
      "candidates": [{"label": "spiky", "score": 12.5}, ...],
      "band": "high" | "medium" | "low",
      "warnings": []
    },
    ...6 components total
  ],
  "warnings": []
}
```

### Metrics to Report
- Per zone: detected bounding box, dominant colors, top style candidate, confidence band
- Method: "segmentation" (SegFormer), "pose" (MediaPipe), or "fallback" (heuristic)
- Warnings: listed clearly
- Anime art limitations: stated plainly where detection fails

### No Accuracy Computation
- All Luck images are dev set
- No labeled ground truth for style/color
- Report as "tested on 3 Luck dev images, no test set, indicative only"

---

## Known Limitations

### Anime Art (UPDATED)
1. **SegFormer Clothing Parser**: ✓ WORKS on anime art (tested on 3 Luck images, all succeeded)
2. **Pose Detection**: Trained on real photos, often fails on anime/stylized art (fallback only)
3. **Color Palette**: May not capture anime-specific color choices
4. **Style Classification**: CLIP trained on photos, anime styles may score lower (bands often 'low')

### Reported Honestly
When SegFormer succeeds → method='segmentation', no warnings, zones are clothing-aware  
When pose detection fails → method='fallback', warnings added, bands='low'  
When CLIP scores are low → band='low', top candidate may not be accurate  
Never claim high confidence on uncertain outputs

---

## Next Steps

1. Run test script on 3 Luck images
2. Calculate checksums for all model files
3. Document download size (first run)
4. Show per-zone output
5. State anime limitations plainly
6. Update requirements-extraction.txt if needed
7. Commit Phase 1 with evidence


---

## Test Results - UPDATED WITH SEGFORMER

**Date**: 2026-11-01  
**Images tested**: 3 Luck Voltia dev images  
**Model**: mattmdjaga/segformer_b2_clothes  
**Results**: ✓ All 3 successful with SegFormer

### Per-Image Summary

| Image | Method | SegFormer | Pose Detection | Style Classification | Colors Extracted |
|-------|--------|-----------|----------------|---------------------|------------------|
| luck-voltia_reference_1.jpg | segmentation | ✓ Success | N/A (not tried) | ✓ Working | ✓ Working |
| luck-voltia_reference_2.jpg | segmentation | ✓ Success | N/A (not tried) | ✓ Working | ✓ Working |
| luck-voltia_reference_3.jpg | segmentation | ✓ Success | N/A (not tried) | ✓ Working | ✓ Working |

### Anime Art Results (PLAINLY STATED)

**SegFormer Clothing Parser: ✓ WORKS ON ANIME ART**:
- Successfully parsed all 3 Luck Voltia anime images
- method='segmentation', zero warnings
- Extracted proper clothing zones: hair, upper-clothes, pants/skirt, shoes
- Generated bounding boxes per clothing type
- Mask overlays saved to test_outputs/ directory

**CLIP Style Classification**:
- Worked but confidence bands mostly 'low' (expected for anime)
- Top candidates still useful: "short", "tunic", "gauntlets", "culottes", "knee-high", "armor", "hoodie", "shorts"
- Style gap too small for 'medium' or 'high' confidence on anime art

**Color Extraction**:
- RGB→LAB conversion extracted colors successfully
- 3 dominant colors per zone identified
- Palette mapping working (gray-light, gray-dark, black dominant in Luck's outfit)

### Honest Assessment

✓ **What works**: SegFormer segmentation on anime, color extraction, CLIP style hints  
✓ **What's improved**: No more "Fixed proportion zones" warnings, clothing-aware bounding boxes  
⚠ **What's still limited**: CLIP confidence bands low on anime (expected, not a failure)  
✓ **Evidence**: Mask overlays and zone boxes saved to test_outputs/

**No accuracy metrics reported** - no labeled test set, all images are dev, indicative only.

Full extraction output saved to: `docs/segformer_test_results.json`  
Mask overlays saved to: `test_outputs/*.png`
