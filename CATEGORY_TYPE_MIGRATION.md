# Category Type Migration Report

**Date:** 2026-10-26  
**Status:** ✅ COMPLETE

## Summary

Updated the item categorization system to align auto-categorization types with outfit planning slots, eliminating the mismatch where items could be categorized but not used in outfits.

## Changes Made

### 1. Type Definition Updates

**File:** `forgemind-mobile/src/types/owned-attire.ts`

**Old Types:**
```typescript
export type AttireCategory =
  | 'wig'
  | 'clothing'      // ❌ Too broad - split needed
  | 'footwear'
  | 'accessory'
  | 'armor'         // ❌ No corresponding outfit slot
  | 'weapon'        // ❌ No corresponding outfit slot  
  | 'prop'          // ❌ No corresponding outfit slot
  | 'fabric'
  | 'material'
  | 'other';
```

**New Types:**
```typescript
export type AttireCategory =
  | 'wig'
  | 'top'           // ✅ Matches outfit slot directly
  | 'bottom'        // ✅ Matches outfit slot directly
  | 'footwear'
  | 'accessory'     // ✅ Now includes armor/weapon/prop
  | 'fabric'
  | 'material'
  | 'other';
```

### 2. UI Updates

**File:** `forgemind-mobile/src/screens/cosplayer/ItemConfirmationScreen.tsx`

Updated the Type selection buttons to show only the new types:
- Removed: Clothing, Armor, Weapon, Prop
- Added: Top, Bottom
- Kept: Wig, Footwear, Accessory, Fabric, Material, Other

### 3. Mock Categorizer Updates

**File:** `forgemind-mobile/src/utils/mockCatalog.ts`

Updated keyword mapping to categorize items correctly:

```typescript
const TYPE_KEYWORDS = [
  // Tops - jackets, shirts, coats, upper body wear
  { keywords: ['jacket', 'shirt', 'coat', ...], type: 'top' },
  
  // Bottoms - pants, skirts, shorts, lower body wear
  { keywords: ['skirt', 'pants', 'shorts', ...], type: 'bottom' },
  
  // Accessories - NOW includes props, armor, weapons
  { keywords: ['accessory', 'armor', 'weapon', 'prop', ...], type: 'accessory' },
];
```

### 4. Backend Slot Mapping

**Files:** 
- `forgemind-backend/src/ai/slotMapping.ts`
- `forgemind-backend-offer-trade/src/ai/slotMapping.ts`

Updated the TYPE_TO_SLOT mapping:

```typescript
const TYPE_TO_SLOT: Partial<Record<string, FlaskSlot>> = {
  'wig': 'wig',
  'top': 'top',           // ✅ Direct mapping
  'bottom': 'bottom',     // ✅ Direct mapping
  'footwear': 'footwear',
  'accessory': 'accessory',
};
```

### 5. Database Migration

**Files:**
- `forgemind-backend/migrations/005_domain_5_owned_attire.js`
- `forgemind-backend-offer-trade/migrations/005_domain_5_owned_attire.js`

Updated CHECK constraint to include BOTH old and new types for backward compatibility:

```sql
auto_categorized_type VARCHAR(30) NOT NULL
  CHECK (auto_categorized_type IN
    ('wig', 'top', 'bottom', 'footwear', 'accessory',
     'fabric', 'material', 'other',
     'clothing', 'armor', 'weapon', 'prop'))  -- Legacy types allowed
```

### 6. Model Mapper Updates

**File:** `forgemind-mobile/src/utils/itemToModelMapper.ts`

Added backward compatibility for legacy types:

```typescript
// Handle "clothing" as fallback to top
if (itemType === 'clothing') {
  return mapTopModel(item);
}

// Handle legacy types: prop, weapon, armor → accessory
if (itemType === 'accessory' || itemType === 'prop' || 
    itemType === 'weapon' || itemType === 'armor') {
  return mapAccessoryModel(item);
}
```

## Backward Compatibility

### Database Level
- Old types ('clothing', 'armor', 'weapon', 'prop') are still **valid in the database**
- CHECK constraint includes both old and new types
- Existing data with old types will continue to work

### Application Level
- **ItemToModelMapper** handles legacy types gracefully:
  - `'clothing'` → mapped to `'top'` (default fallback)
  - `'armor'`, `'weapon'`, `'prop'` → mapped to `'accessory'`
- **GarmentMatcher** already has compatibility logic for these mappings
- **Flask slot mapping** uses keyword-based detection as primary strategy

### User Experience
- **New items** will be categorized with new types (top/bottom/accessory)
- **Existing items** with old types will:
  - Display correctly in inventory
  - Still be usable in outfit planning (via mapper fallbacks)
  - Can be manually re-categorized by editing the item

## Testing Recommendations

1. **New Item Entry:**
   - Add jacket → should categorize as "top"
   - Add pants → should categorize as "bottom"
   - Add sword → should categorize as "accessory"

2. **Outfit Planning:**
   - Select items with new types → should fit in correct slots
   - Top items → should appear in "Top" slot
   - Bottom items → should appear in "Bottom" slot
   - Accessory items → should appear in "Accessory" slot

3. **Legacy Data:**
   - Items with "clothing" type → should still work in outfit planning
   - Items with "weapon" type → should still render in 3D (as accessory)

## Migration Path for Existing Data

If you want to migrate existing data from old types to new types:

```sql
-- Migrate clothing to top/bottom based on keywords
UPDATE owned_attire 
SET auto_categorized_type = 'top'
WHERE auto_categorized_type = 'clothing'
  AND (original_input_text ILIKE '%jacket%' 
    OR original_input_text ILIKE '%shirt%'
    OR original_input_text ILIKE '%hoodie%'
    OR original_input_text ILIKE '%coat%');

UPDATE owned_attire 
SET auto_categorized_type = 'bottom'
WHERE auto_categorized_type = 'clothing'
  AND (original_input_text ILIKE '%pants%' 
    OR original_input_text ILIKE '%skirt%'
    OR original_input_text ILIKE '%shorts%');

-- Default remaining clothing to top
UPDATE owned_attire 
SET auto_categorized_type = 'top'
WHERE auto_categorized_type = 'clothing';

-- Migrate weapon/armor/prop to accessory
UPDATE owned_attire 
SET auto_categorized_type = 'accessory'
WHERE auto_categorized_type IN ('weapon', 'armor', 'prop');
```

## Files Modified

### Mobile (TypeScript/React Native)
1. `src/types/owned-attire.ts` - Type definition
2. `src/screens/cosplayer/ItemConfirmationScreen.tsx` - UI selection
3. `src/screens/cosplayer/PhotoEntryScreen.tsx` - Mock types
4. `src/utils/mockCatalog.ts` - Keyword categorizer
5. `src/utils/itemToModelMapper.ts` - Backward compatibility

### Backend (TypeScript)
1. `forgemind-backend/src/ai/slotMapping.ts` - Slot mapping
2. `forgemind-backend-offer-trade/src/ai/slotMapping.ts` - Slot mapping
3. `forgemind-backend/migrations/005_domain_5_owned_attire.js` - DB schema
4. `forgemind-backend-offer-trade/migrations/005_domain_5_owned_attire.js` - DB schema

## Benefits

✅ **Type-Slot Alignment:** Every categorization type now has a corresponding outfit slot  
✅ **Better UX:** Users can categorize items knowing they'll be usable in outfit planning  
✅ **Clearer Intent:** "Top" and "Bottom" are more specific than "Clothing"  
✅ **Backward Compatible:** Existing data continues to work  
✅ **Future-Proof:** New categorization system is sustainable long-term  

## Known Limitations

1. **Legacy data in database** still has old types - migration script available if needed
2. **3D models** for accessories are limited - weapons/armor/props share same models
3. **Fabric and Material** types still don't have outfit slots (intentional - they're crafting supplies)

## Conclusion

The migration successfully aligns the categorization system with outfit planning slots while maintaining backward compatibility. All new items will use the clearer, more specific type system, and existing items will continue to function correctly through mapper fallbacks.
