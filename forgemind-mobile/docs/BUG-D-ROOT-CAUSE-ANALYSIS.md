# Bug D Root Cause Analysis - 2026-11-22

## The Bug

**Symptom**: After wearing items, the outfit key in localStorage contained ONLY `{"history":[...]}` with no `version`, `pieces`, or `body` fields. This caused "Saved outfit has an unsupported format" error on reload.

**Project**: proj-1794957862097-scuz27tc93  
**Account**: nell@gmail.com  
**Main key**: `@forgemind:outfit:v3:nell%40gmail.com:project:proj-1794957862097-scuz27tc93`

## Root Cause

**File**: `src/utils/savedLooks.ts`  
**Function**: `recordWornChange()`  
**Lines**: 6-9

```typescript
export function recordWornChange(previous: OutfitState, next: OutfitState): OutfitState {
  if (JSON.stringify(previous.pieces) === JSON.stringify(next.pieces)) return next;
  return { ...next, history: [...(previous.history ?? []), clone(previous.pieces)].slice(-20) };
}
```

### The Problem

Line 9 spreads `next` and then ONLY overwrites the `history` field. When `next` is an incomplete object, the result is incomplete.

**Call chain**:
1. `useOutfit.ts` line 91: `transform(outfit => recordWornChange(outfit, change(outfit)))`
2. The `change` function can return partial objects like `{ templateSelections: {...} }`
3. `recordWornChange` spreads this partial object: `{ ...{ templateSelections: {...} }, history: [...] }`
4. Result: `{ templateSelections: {...}, history: [...] }` - NO version, pieces, body
5. This incomplete object gets passed to `saveOutfit()`
6. WITHOUT a write guard, it was saved to localStorage
7. On next load, `loadOutfit()` fails version check

### Evidence from Browser

**Damaged main key**:
```json
{
  "history": [
    {...snapshot1...},
    {...snapshot2...},
    {...snapshot3...},
    {...snapshot4...}
  ]
}
```

History went from 3 to 4 snapshots, proving a SAVE operation ran.

**Backup key** (`@forgemind:outfit:v3:nell%40gmail.com:project:proj-1794957862097-scuz27tc93:backup-livephoto`):
```json
{
  "version": 3,
  "pieces": {
    "top": { "on": false, "color": "#3B82F6", "source": "user" },
    "bottom": { "on": false, "color": "#1E293B", "source": "user" },
    "shoes": { "on": false, "color": "#0F172A", "source": "user" },
    "gloves": { "on": false, "color": "#4B5563", "source": "user" },
    "wig": { "on": false, "color": "#000000", "source": "item", "itemId": "..." }
  },
  "history": [...3 snapshots...],
  "body": "male"
}
```

This is the original live-photo-outfit v3 format (missing showReferenceLook, referenceSelections, templateSelections, itemSelections).

## The Fix

### 1. Fix recordWornChange (savedLooks.ts v1.1.0)

```typescript
export function recordWornChange(previous: OutfitState, next: OutfitState): OutfitState {
  if (JSON.stringify(previous.pieces) === JSON.stringify(next.pieces)) return next;
  
  // Ensure next has all required fields from previous
  const complete: OutfitState = {
    version: next.version ?? previous.version ?? 3,
    pieces: next.pieces ?? previous.pieces,
    body: next.body ?? previous.body,
    showReferenceLook: next.showReferenceLook ?? previous.showReferenceLook,
    referenceSelections: next.referenceSelections ?? previous.referenceSelections,
    templateSelections: next.templateSelections ?? previous.templateSelections,
    itemSelections: next.itemSelections ?? previous.itemSelections,
    savedLooks: next.savedLooks ?? previous.savedLooks,
    history: [...(previous.history ?? []), clone(previous.pieces)].slice(-20)
  };
  
  return complete;
}
```

Now partial `next` objects are merged with `previous` to produce complete outfits.

### 2. Add Write Guard (outfitStore.ts v3.3.0)

```typescript
export async function saveOutfit(
  storage: StorageAdapter,
  scope: OutfitScope,
  outfit: OutfitState
): Promise<void> {
  try {
    // WRITE GUARD: Validate before saving
    validateOutfit(outfit);
    
    const key = getStorageKey(scope);
    const json = JSON.stringify(outfit);
    await storage.setItem(key, json);
  } catch (error) {
    console.error('[outfitStore] Failed to save outfit:', error);
    throw error;
  }
}
```

Added `validateOutfit()` function that checks:
- version === 3
- pieces object exists and is valid
- body type is 'male' or 'female' (if present)
- showReferenceLook is boolean (if present)
- All selection maps are valid (if present)
- All piece colors pass getColorFromName()
- All history snapshots are valid
- All savedLooks are valid

**Throws**: `OutfitValidationError` with exact failing check and field name

**Result**: **Never overwrites good data with bad data**

### 3. Improved Error Messages

**Before**:
```
Saved outfit has an unsupported format. It has not been overwritten.
```

**After**:
```
Saved outfit has an unsupported format (check: version missing or not 3). It has not been overwritten.
Saved outfit has an unsupported format (check: pieces.top.color '#INVALID' not a known color) (field: pieces.top.color). It has not been overwritten.
```

Every validation point now reports exactly what failed.

## Why It Happened

1. **No write guard**: saveOutfit() wrote whatever it received without validation
2. **Partial object propagation**: useOutfit.ts transform functions created partial objects
3. **Spread operator misuse**: recordWornChange spread partial `next`, resulting in incomplete outfit
4. **No type enforcement at runtime**: TypeScript can't prevent spreading partial objects at runtime

## Prevention

1. **Write guard**: validateOutfit() catches all incomplete objects before save
2. **Field preservation**: recordWornChange now merges partial `next` with complete `previous`
3. **Detailed errors**: All validation points report exact failure location
4. **Test coverage**: check_outfit_fixture.ts verifies write guard rejects incomplete objects

## Verification Tests

### Hex Color Support
All 5 hex colors from backup pass getColorFromName():
- #3B82F6 ✓
- #1E293B ✓
- #0F172A ✓
- #4B5563 ✓
- #000000 ✓

### Write Guard Test
History-only object `{"history":[...]}` is REJECTED by validateOutfit():
- Error: "version missing or not 3"

### Migration Test
live-photo-outfit v3 format migrates successfully:
- Adds showReferenceLook: false
- Adds referenceSelections: {}
- Adds templateSelections: {}
- Adds itemSelections: {}
- Preserves pieces, history, body

## Files Changed

1. `src/utils/outfitStore.ts` (v3.3.0)
   - Added validateOutfit() function
   - Added OutfitValidationError class
   - Modified saveOutfit() to call validateOutfit()
   - Improved all error messages with exact failure info

2. `src/utils/savedLooks.ts` (v1.1.0)
   - Fixed recordWornChange() to preserve all fields

3. `scripts/repair-damaged-outfit.ts`
   - One-time repair for proj-1794957862097-scuz27tc93

4. `scripts/check-hex-colors.ts`
   - Verifies hex color support

5. `scripts/check_outfit_fixture.ts`
   - Tests migration and write guard

## Next Steps

1. Run tsc --noEmit (report error count)
2. Test in browser:
   - Reload proj-1794957862097-scuz27tc93
   - Verify no red error
   - Verify "Worn now" shows outfit
   - Check localStorage main key starts with `{"version":3,"pieces":`
   - Tap "Wear" on item, verify it works
3. Report 3D box error from console
4. Investigate Wig5 photo_urls issue
5. Wait for go before features F1-F5

---

**Analysis Date**: 2026-11-22  
**Engineer**: Kiro AI  
**Status**: ROOT CAUSE FOUND + FIXED, awaiting browser verification
