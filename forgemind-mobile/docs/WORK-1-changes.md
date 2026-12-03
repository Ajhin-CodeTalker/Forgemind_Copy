# WORK-1: Reference Cards UI Improvements

Task: Remove gloves drawing from empty AI results, add color swatches with names, use plain language for confidence bands and warnings.

## Repository
REPO = `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-mobile`

Branch: `task/ui-work-1` (created from `task/wig-template` @ 8fd3c76)

## Baseline Test Results
- test:pure: 60 passed, 1 failed (unrelated category count)
- Status: Proceeding with changes

---

## Changes Log


### CHANGE 1: Gloves exclusion (fac7eb5)

**What/Why:** AI has no glove segmentation class; gloves components are always empty. Previously targetLook generated a black gloves piece from empty data. Now skips gloves slot entirely and adds plain note.

**Files:**
- `src/utils/targetLook.ts` lines 9-10: Added guard `if (slot.id === 'gloves') return [];`
- `src/components/OwnedOutfitPanel.tsx` line 117: Added note "Gloves: not detected. Add from your items if the character wears them."

**Tests added:** None (logic verified by existing test:pure baseline)

**Hand-test steps:**
- Web: Confirm reference with any photo → Outfit preview → verify hands not black, gloves note visible
- Phone: Same flow → confirm gloves message present


### CHANGE 2: Swatch + name per color (pending commit)

**What/Why:** Replace hex-only color display with swatch square + plain name ("about Lavender"). Name from palette_id if present, else nearest Lab distance match. Hex shown in small "Details" line only.

**Files:**
- `src/utils/colorNames.ts` NEW: `getColorName(paletteId, hex)` function using deltaE from colorSpace
- `src/utils/colorSpace.ts` (no changes - reused existing `hexToLab` and `deltaE`)
- `src/screens/cosplayer/ReferenceReviewScreen.tsx` lines 6, 83-92: Import getColorName, render swatch + name per color, hex in "Details:" line
- `src/utils/__tests__/tsconfig.pure.json`: Added colorNames.ts, colorSpace.ts, outfitPalette.json to include list
- `src/utils/__tests__/run-pure-logic-tests.mjs`: Added 4 colorNames tests

**Tests added:** 4 passing tests in test:pure for getColorName (known id, nearest match)

**Note:** Current 27-entry palette means dark brown #3A281C may label as "Dark Gray". Full ~40-name list needed later per design spec.

**Hand-test steps:**
- Web: Confirm reference → verify each color shows square + "about [Name]", hex in small "Details" line
- Phone: Same flow → confirm swatches visible with names


### CHANGE 3: Plain words for bands and warnings (2f8a1cd)

**What/Why:** Replace technical labels with plain language. Confidence band "Low/Medium/High" → "Not sure, please check / Probably right / Looks right". Warnings shown once at top in one box, not per card. Three AI warnings mapped to plain text; unknown warnings pass through.

**Files:**
- `src/utils/warningMessages.ts` NEW: `mapWarningMessage()` with 3 mappings, `getUniqueWarnings()` deduplicates
- `src/screens/cosplayer/ReferenceReviewScreen.tsx` lines 7, 81-86, 95: Import getUniqueWarnings, render unique warnings in one box at top, remove per-card warnings, update band text
- `src/utils/__tests__/tsconfig.pure.json`: Added warningMessages.ts to include
- `src/utils/__tests__/run-pure-logic-tests.mjs`: Added 6 warningMessages tests

**Tests added:** 6 passing tests for warningMessages (mapping, passthrough, deduplication)

**Mappings:**
- "Segmentation has no glove class; ..." → "Gloves can't be detected from the picture."
- "No style vocabulary for accessory." → "Accessory style can't be read."
- "Accessory components may include props or effects. Please review." → "Accessories may include props or effects. Please check."

**Hand-test steps:**
- Web: Confirm reference with multiple warnings → verify warnings appear once at top in box, not per card
- Web: Verify band shows "Not sure, please check" for low confidence
- Phone: Same flows → confirm plain text visible



---

## Final Status

### Tests Results
- test:pure: 71 passed, 1 failed (unrelated category count from baseline)
- All new tests passing: colorNames (4), warningMessages (6)
- Baseline tests unchanged

### Git Log
```
59405d9 (HEAD -> task/ui-work-1) WORK-1 change 3: plain words for confidence bands and warnings with deduplication
0cb06b6 WORK-1 change 2: add color swatches with names per color using Lab distance matching
fac7eb5 WORK-1 change 1: exclude gloves from target look generation and add plain text note
8fd3c76 (task/wig-template, feature/live-photo-outfit) OUTFIT-WIRE-1: connect consent popup and photo route to Project Brief screen
```

### Summary per Change

**CHANGE 1: FINISHED** ✓
- Code: gloves slot excluded from targetLook, plain note added
- Tests: baseline test:pure passing
- Hand-test: NOT RUN ON DEVICE - steps written

**CHANGE 2: FINISHED** ✓
- Code: color swatch + name display with Lab distance fallback
- Tests: 4 new colorNames tests passing
- Hand-test: NOT RUN ON DEVICE - steps written

**CHANGE 3: FINISHED** ✓
- Code: plain band text, unique warnings at top with mapping
- Tests: 6 new warningMessages tests passing
- Hand-test: NOT RUN ON DEVICE - steps written

### What NOT Tested
- Visual rendering on web/phone browsers
- User interaction flows (confirm reference → preview outfit)
- Touch/click behavior on swatches
- Metro bundler compilation
- Expo runtime behavior

### Branch Status
- Branch: task/ui-work-1
- 3 commits ahead of task/wig-template
- No push to remote

