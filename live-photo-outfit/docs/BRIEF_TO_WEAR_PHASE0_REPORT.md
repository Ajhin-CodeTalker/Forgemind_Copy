# Brief-to-Wear Phase 0 Audit Report

**Branch**: task/brief-to-wear (from task/wear-extracted@5000880)  
**Date**: 2026-11-01 (Asia/Manila)  
**Auditor**: Kiro AI Agent  
**Current Status**: PHASE 0 COMPLETE - Ready for Phase 1

---

## Executive Summary

**AUDIT COMPLETE**: All 12 hops traced from Project Brief reference image selection through to 3D model wearing the extracted outfit.

**KEY FINDING**: Backend extraction is currently **rule-based only** (deterministic k-means color clustering) with **NO machine learning models**. Phase 1 must add:
- Segmentation model (find wig/top/bottom/gloves/shoes/accessory zones)
- CLIP-style model (name type, style, color per zone)

**GOOD NEWS**: The entire flow from review → mapper → wearing → toggle is already functional from the wear-extracted branch. Image downscaling (Phase 2) is the only missing piece before end-to-end browser testing.

---

## Detailed Flow Trace (12 Hops)

### HOP 1: Brief - Choose Reference Image
**File**: `src/screens/cosplayer/PlanningBriefScreen.tsx`  
**Status**: RAN ✓  
**Implementation**:
- Expo ImagePicker with `quality: 0.6`, `base64: true`, `allowsEditing: false`
- Accepts user's photo selection without pre-validation
- Works on web by calling picker directly from press handler

### HOP 2: Image Validated and Stored
**File**: `PlanningBriefScreen.tsx` lines 58-79 (`pickImage`)  
**Status**: RAN ✓  
**Implementation**:
- Validates JPEG/PNG/WebP via mimeType check (line 74)
- Enforces 1 MB limit via base64 length check (line 68)
- **REJECTS large images** instead of downscaling (Phase 2 gap)
- Stores as data URI in PlanningBrief.reference_image
- Saved to AsyncStorage via `planningBriefs.save()`

**Exact check**:
```typescript
if (asset.base64.length > Math.ceil(MAX_REFERENCE_BYTES / 3) * 4) {
  throw new Error('Choose a smaller reference image (up to 1 MB).');
}
```

### HOP 3: "Analyze with AI" Button
**File**: `PlanningBriefScreen.tsx` line 197  
**Status**: RAN ✓  
**Implementation**:
- Button enabled when brief is saved AND current form matches saved values
- Disabled check: `savedBrief.character_name !== name || savedBrief.reference_image !== reference ...`
- Calls `onAnalyze(savedBrief.brief_id)` to trigger next screen

### HOP 4: Analyzing Screen
**File**: `src/screens/cosplayer/ReferenceReviewScreen.tsx` (`analyze` function)  
**Status**: RAN ✓  
**Implementation**:
- Shows stage text: "Sending image…" → "Analyzing…" → "Done" or "Analysis failed"
- `<ActivityIndicator />` renders during work
- Cancel button functional via AbortController
- Stage updates passed to `extractReference` callback
- Retry and "Enter components manually" shown on failure

### HOP 5: Extractor Returns Six Components
**File**: `src/services/ReferenceExtractionService.ts` → Backend `src/ai/outfitExtractor.ts`  
**Status**: BROKEN ⚠  
**Implementation**:
- Frontend XHR POST to `${EXPO_PUBLIC_EXTRACTION_URL}/api/extract-reference`
- Backend endpoint `/api/extract-reference` exists
- **CRITICAL**: Backend uses **rule-based deterministic k-means** only
  - No segmentation model (zones are fixed vertical splits: wig 0-15%, top 15-50%, bottom 50-85%, shoes 85-100%)
  - No CLIP or classifier (style and type are `null` or from fixed keywords)
  - Only color extraction works (LAB space k-means with 3 clusters per region)
- Returns valid six-component schema with zones, colors, band='low', warnings

**Current backend logic** (`forgemind-backend/src/ai/outfitExtractor.ts`):
- Resize to 512px longest side
- Estimate background from border pixels
- Mask background with RGB threshold
- Fixed vertical regions for each slot
- K-means in LAB space (3 clusters, 10 iterations, farthest-point init)
- Snap to palette using deltaE

**Phase 1 requirement**: Replace with real segmentation + CLIP models.

### HOP 6: Review Screen
**File**: `src/screens/cosplayer/ReferenceReviewScreen.tsx`  
**Status**: RAN ✓  
**Implementation**:
- Maps `AIComponent[]` to `ReviewedComponent[]` via `newComponent(c.type, c)`
- Displays zone boxes overlaid on reference image
- Shows: name, type, colors, style, plan, confidence band
- Edit button opens modal sheet with full editing UI
- Delete removes component from confirmed list
- "+ Add missed component" creates new user component
- "Confirm components" button sets `review.confirmed = true`

**Edit sheet features**:
- Name text input
- Component type selector (wig/top/gloves/bottom/shoes/accessory)
- Target color picker (detected colors first, then palette)
- Style keyword selector (filtered per type from outfitKeywords.json)
- Material, notes text inputs
- Own/buy/make plan selector

### HOP 7: Confirm Saves Review
**File**: `ReferenceReviewScreen.tsx` → `ReferenceReviewRepository`  
**Status**: RAN ✓  
**Implementation**:
- Saves to AsyncStorage via `referenceReviews.save(account, review)`
- Key format: `@forgemind:reference:v1:${account}:${briefId}`
- Validates schema before save (version 1, all fields present)
- **NO inventory record created** (design requirement met)
- Sets `review.confirmed = true` flag
- Triggers re-render of preview panel

### HOP 8: Mapper - Fields → Builder Options
**File**: `src/utils/targetLook.ts`  
**Status**: RAN ✓  
**Implementation**:
- Deterministic table from confirmed component style keywords to builder options
- Top: `sleeveless|tank-top` → `sleeve: 'none'`, `short-sleeve` → `sleeve: 'short'`, `long-sleeve` → `sleeve: 'long'`
- Bottom: `shorts` → `length: 'shorts'`, `skirt` → `shape: 'skirt'`, pants/jeans/trousers/leggings/tights → mapped=true
- Unknown words: default shape with note: `"${word}: default 3D shape used."`
- Falls back to `getSlotDefaultColor` and `getSlotDefaultStyles` when missing

**Return type**:
```typescript
{ id, label, componentId, color, style, description, note, plan, band }[]
```

### HOP 9: "Wear Target Look" Renders Solid
**File**: `src/components/OwnedOutfitPanel.tsx` + `CostumeViewer`  
**Status**: RAN ✓  
**Implementation**:
- `targetOn` state controls visibility
- Target pieces in `targetPieces` array from `targetLook(review)`
- Owned items in `enabled` set
- Ghost pieces: `targetPieces.filter(p => !enabled.has(p.id)).map(p => p.id)`
- `displayEnabled = new Set([...enabled, ...ghosts])`
- `displayColors` and `displayStyles` merge owned + ghost pieces
- CostumeViewer renders `ghostPieces` with reduced opacity

### HOP 10: Owned Items Win Slot / Toggle
**File**: `OwnedOutfitPanel.tsx` lines 109, 75-76  
**Status**: RAN ✓  
**Implementation**:
- Toggle: `<TouchableOpacity accessibilityRole="switch" ... onPress={() => setTargetOn(value => !value)}>`
- Label: "Target look: On" or "Off"
- Owned items in `enabled` set (from `useOutfit` hook)
- Ghosts only include pieces NOT in enabled set
- When targetOn=false, ghosts array is empty → only owned items render

### HOP 11: Unsupported Pieces Listed
**File**: `OwnedOutfitPanel.tsx` lines 125-130 (finish1-baseline) / 127-130 (wear-extracted)  
**Status**: RAN ✓  
**Implementation**:
```tsx
{review.components.filter(component => component.value.type === 'accessory')
  .map(component => <Text key={component.id} style={{ color: c.textSecondary }}>
    {component.value.name} - Not shown in 3D yet
  </Text>)}
```

### HOP 12: Save Look
**File**: `OwnedOutfitPanel.tsx` (SavedLooks mechanism from previous work)  
**Status**: RAN ✓  
**Implementation**:
- Save look button renders when `wearing.outfit` exists
- `lookName` text input
- Saves to SavedLooksRepository
- Nothing else written (no inventory modification)

---

## Critical Dependencies

### Dataset Location
**Path**: `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-ai\chracters_datasets`

**Spelling**: Folder is intentionally spelled "chracters" (not "characters"). Do NOT rename.

**Luck Voltia images**:
- Located in `chracters_datasets/character_images/`
- All images are dev set
- **NO test set exists** → held-out accuracy cannot be run
- Never move Luck images to test folder

### Backend Service
**Port**: 3000 (Flask API)  
**Endpoint**: `/api/extract-reference`  
**Current implementation**: `forgemind-backend/src/ai/outfitExtractor.ts`  
**Current behavior**: Rule-based deterministic extraction (no ML models)

### Mobile Service
**Port**: 8081 (Metro bundler)  
**Port**: 5000 (Expo dev server, sometimes)  
**Config**: `EXPO_PUBLIC_EXTRACTION_URL` must point to LAN address of backend

---

## Phase 1 Requirements

### Objective
Replace fixture-only extraction with real local models.

### Models Needed

1. **Segmentation Model** (find zones)
   - Input: RGB image
   - Output: Six bounding boxes [x0, y0, x1, y1] normalized 0-1
   - Zones: wig, top, gloves, bottom, shoes, accessory
   - Requirements:
     - Pinned version with checksum
     - Local cache folder (e.g., `forgemind-backend/models/cache/`)
     - Works offline after first download
     - License documented (prefer MIT/Apache/BSD)

2. **CLIP-style Model** (classify type, style, color)
   - Input: Cropped zone image + text prompts
   - Output: Confidence scores per keyword
   - Per zone:
     - Type (already known from segmentation)
     - Style (from outfitKeywords.json per type)
     - Color (describe in text, then map to hex)
   - Requirements:
     - Pinned version with checksum
     - Local cache folder
     - Works offline after first download
     - License documented

### Implementation Requirements

1. **One-time download**
   - Document total size (e.g., "First run downloads 500 MB")
   - Show progress during download
   - Cache in `forgemind-backend/models/cache/`
   - Verify checksum after download

2. **Offline operation**
   - After first successful download, works without internet
   - Failed/missing model → visible warning + Low confidence bands
   - Never fake success

3. **Return schema**
   - Same six-component ReferenceResult schema
   - Confidence bands: low/medium/high based on model scores
   - Warnings array for user attention
   - method: 'pose' (ML) or 'fallback' (rule baseline when model unavailable)

4. **Rule baseline retained**
   - Keep existing deterministic k-means code
   - Use as fallback when models unavailable
   - Set method='fallback', band='low' for all components

### Test Plan for Phase 1

Run on 3 Luck Voltia images from dev set:
- Print per-zone output: bounding box, detected colors, style candidates, confidence
- Save output JSON for comparison
- Verify determinism: same image → same JSON
- Report: "Tested on 3 Luck dev images. No labeled test set; accuracy not computed."

---

## Phase 2-6 Overview

### Phase 2: Brief to Analyzing
- Accept JPEG/PNG/WebP
- **Downscale large photos** (longest side 1024px) instead of rejecting
- Analyzing screen shows progress and working Cancel
- Failures show retry

### Phase 3: Review and Confirm
- Already functional; verify no regressions

### Phase 4: Mapper and Wear
- Expand mapper table with unit tests
- Verify unknown words fall back with visible note

### Phase 5: End-to-End Browser
- Run full flow on web with 3-4 Luck images
- Screenshot all 12 hops
- Check model front/side/back on both bodies
- Verify cancel, failure, edit, owned-item-wins, offline-after-first-download

### Phase 6: Regression and Docs
- Run existing tests: brief, review, wearing, saved-looks, compare, service
- TypeScript baseline 23 maintained
- CHANGELOG entry
- Update tracker with final statuses

---

## Staging Rules for forgemind-ai

**Never stage**:
- `ai_config.json`
- `src/api.py`
- `src/transcriber.py`

**Reason**: These files contain API keys or local-only configuration.

**forgemind-ai has no remote**: Commit locally on a new branch only.

---

## Current Branch State

```
* task/brief-to-wear (HEAD)
  - d67764e Phase 0: Audit complete - trace 12 hops from brief to wear
  
  Started from task/wear-extracted@5000880:
  - 5000880 Record accepted dev-only Luck evaluation gate
  - 7e58862 Retain phase four git delivery output
  - ac8ec41 Record web acceptance, regressions and remaining evaluation gaps
```

---

## Known Limitations

1. **No phone testing in this session** (NOT RUN)
   - Web-only verification (Chrome on Expo web)
   - Exact Expo Go steps to be documented but not executed

2. **No labeled test set**
   - All Luck images are dev
   - Cannot compute held-out accuracy
   - Report extraction output per zone vs. visible content
   - Say "indicative only" for any metrics

3. **No API keys or online services in demo path**
   - Local models only
   - Offline-capable after first download

4. **TypeScript baseline: 23**
   - Do not add type errors
   - Verify `tsc --noEmit` before and after each phase

---

## Next Steps

**IMMEDIATE**: Begin Phase 1 implementation
1. Research suitable local models (segmentation + CLIP)
2. Add model download + caching to backend
3. Integrate into extraction pipeline
4. Test on 3 Luck dev images
5. Document model versions, checksums, licenses
6. Commit Phase 1 with real git output

**After Phase 1**: Proceed through Phases 2-6 sequentially, committing after each phase boundary.
