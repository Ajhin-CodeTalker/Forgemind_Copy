# Ionicons & Type Errors - Fixed

## Root Cause

Two issues were causing the error:

### 1. Wrong Type Import ❌
```typescript
import type { OwnedItem } from '../../types/owned-item';
```
**Problem:** `useOwnedAttire()` returns `OwnedAttire[]`, not `OwnedItem[]`

### 2. Wrong Field Names ❌
```typescript
key={item.id}  // ❌ OwnedAttire has no 'id' field
```
**Problem:** `OwnedAttire` uses `attire_id`, not `id`

---

## Fixes Applied

### Fix #1: Correct Type Import ✅
```typescript
import type { OwnedAttire } from '../../types/owned-attire';
```

### Fix #2: Correct State Type ✅
```typescript
const [selectedSlots, setSelectedSlots] = useState<Record<string, OwnedAttire | null>>({
  wig: null,
  accessory: null,
  top: null,
  bottom: null,
  footwear: null,
});
```

### Fix #3: Correct Field Names ✅
```typescript
// Changed from item.id to item.attire_id
key={item.attire_id}

// Added null check for photo_urls array element
{item.photo_urls && item.photo_urls.length > 0 && item.photo_urls[0] ? (
  <Image source={{ uri: item.photo_urls[0] }} ... />
) : (
  <View style={styles.gridItemPlaceholder}>
    <Ionicons name="shirt-outline" size={24} color={colors.textSecondary} />
  </View>
)}
```

### Fix #4: Removed Invalid defaultSource ✅
Removed `defaultSource={require('../../../assets/icon.png')}` because:
- It's not supported on web
- We have a proper fallback with the placeholder View
- Added extra null check for `item.photo_urls[0]`

---

## OwnedAttire Type Structure

```typescript
export interface OwnedAttire {
  attire_id: string;        // ✅ Unique ID (not "id")
  user_id: string;
  original_input_text: string;
  photo_urls: (string | null)[];  // ✅ Array can contain nulls
  auto_categorized_type: AttireCategory;
  auto_categorized_color: string;
  auto_categorized_style: string;
  availability_status: AvailabilityStatus;
  condition_rating: number;
  // ... more fields
}
```

---

## Why "Ionicons is not defined" Appeared

Even though Ionicons was imported correctly, **TypeScript compilation failed** due to the type mismatch (`OwnedItem` vs `OwnedAttire`), which caused the bundler to skip processing the file properly, making Ionicons appear undefined at runtime.

Sequence of errors:
1. Wrong type import → TypeScript error
2. Bundle continues with errors → Runtime breaks
3. Ionicons reference in broken code → "not defined"

---

## Status

✅ **All Fixes Applied**
- Correct type: `OwnedAttire`
- Correct field: `attire_id`
- Null checks: `item.photo_urls[0]`
- Ionicons import: Present and working
- Metro should rebuild successfully

App should now load without errors!
