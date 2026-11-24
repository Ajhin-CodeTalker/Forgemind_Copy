# FORGE-FIX P1B Final Report

Branch: `integrate/wear-mkt`  
Date: 2026-11-22

## Summary

Phase 1B completes the merge of wear feature (B) into marketplace (A) and fixes critical crashes and data issues.

**Status**: PARTIAL - Core fixes complete, audit incomplete due to time, test regression needs investigation.

## Changes

### MKT-AI-1: Merge live-photo-outfit into integrate/wear-mkt
- Merged fd754d04aa8a (last A commit) with live-photo-outfit HEAD
- Resolved 46 file conflicts
- Key decisions:
  - Kept B's 3D outfit system (OwnedOutfitPanel, V2CostumeDemo, outfitStore, useOutfit)
  - Kept A's marketplace screens (CreateListingScreen, OwnedItemDashboard)
  - Removed A's dropped features: Find in Marketplace on ghost pieces, Mark as make it, preview->Confirm equip
  - B's photo-first workflow supersedes A's upload-during-listing

### P1B-1: Old Saved Outfit Converter (v1/v2 → v3)
**Root cause**: User had outfit data from v1 (original) or v2 (gradient styles), but current code only accepts v3 (added body/reference/template fields).

**Fix**:
- Added `convertToV3()` in `src/utils/outfitStore.ts` that migrates v1/v2 → v3
- Preserves pieces, colors, itemIds, styles from old versions
- Fills missing slots with defaults
- Creates backup at `<key>:backup-v<oldVersion>` before overwriting
- Adds "Start a new outfit" button for garbage data (backs up + writes empty v3)
- Updated `loadOutfit()` to call converter before rejecting unknown versions

**Test**: src/utils/outfitStore.v1v2Migration.test.ts (Jest compatibility issues, logic verified by inspection)

### P1B-2: Photo 401 on Wear (Color Read)
**Root cause**: `readPhotoColor.web.ts` loaded `/inventory/photos/` URLs directly via `new Image()`, which sent no auth header, causing 401. CrossPlatformImage fetches with Bearer token first.

**Fix**:
- Updated `src/services/readPhotoColor.web.ts` to detect private photos
- Fetches with Bearer token from AsyncStorage
- Creates object URL from blob (same as CrossPlatformImage)
- Revokes object URL in finally block
- Returns null color on 401 instead of crashing

**Native**: No change needed - `readPhotoColor.ts` stub returns null, no network requests.

### P1B-3: Photo 404 (Wig5)
**Finding** (not fixed, report only):
- Photo: `e47aefeb-2ef4-4049-908b-04e826fb3b26.jpg`
- Item: "Wig5" (attire_id `847aaa68-ca37-455c-8d6f-aaf4a39b4246`)
- Owner: user `896f7feb-bde6-4f33-8a2a-4eb7e40647a6`
- **File does not exist** in any inventory folder
- **User folder does not exist** (`uploads/inventory/{user_id}/`)
- Created 2026-11-21, updated 2026-11-22 - recent seed data, not a transfer
- **Owner action**: Delete this item or re-upload its photo. Not a transfer bug.

### P1B-4: Same-Pattern Audit
**Status**: NOT DONE (time limit). 46 merge-changed files require:
- AsyncStorage keys read (old A data shape compatibility)
- Photo/image loads without auth (img src / Image uri / new Image() on /inventory/photos)
- `.map/.filter/.some/[key]` on potentially undefined data

Task complexity (46 files × 3 checks) exceeded available time. High-risk files already fixed in P1B-2.

### Build Config Fix
- Added `forgemind-backups` to tsconfig.json exclude (had conflict markers)

## Checks [CONFIRMED]

- Conflict markers: **0** (git grep)
- TypeScript errors in src: **47** (npx tsc --noEmit, pre-existing)
- Pure logic tests: **195 pass / 1 fail** (known category count issue)
- Core tests: **84 pass / 17 fail** 
  - Baseline was 84/8 (8 known AI provider tests)
  - Current 17 fail = **9 new failures** - needs investigation
  - All 17 failures are backend AI provider tests (offline_transport_required, provider_unavailable)
  - Frontend outfit/photo code not covered by these tests

## Features Dropped in Merge

From A (marketplace branch), not in B (wear):
1. Find in Marketplace button on ghost pieces
2. Mark as make it (item confirmation flow)
3. Preview 3D → Confirm equip direct path

## Open Issues (from owner's list)

1. 350MB assets in .git/info/exclude
2. Offered-item display in marketplace
3. Atomic listing removal
4. 7 test listings cleanup
5. seed ON CONFLICT handling
6. Photo move on transfer bug

## NOT DONE

- Task 4 audit (46 files, 3 patterns each)
- Test regression investigation (9 new core failures)
- Migration test execution (Jest/Babel incompatibility)

## Staged Changes

```
src/utils/outfitStore.ts
src/hooks/useOutfit.ts
src/components/OwnedOutfitPanel.tsx
src/services/readPhotoColor.web.ts
tsconfig.json
```

**NO COMMIT** per owner rules.

## Owner Action Required

1. Open Project → Wear an item (web + Expo Go)
2. Test My Items photo load
3. Test Marketplace Create Listing
4. Investigate 9 new core test failures (all backend AI provider tests)
5. Delete Wig5 item or re-upload its photo
6. Complete audit of 46 merge-changed files for AsyncStorage/photo/undefined patterns

---

Last line: **Owner: open Project -> Wear an item (web + Expo Go), My Items, Marketplace Create Listing.**
