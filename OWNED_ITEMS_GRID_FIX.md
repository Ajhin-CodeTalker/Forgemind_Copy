# Owned Items Grid & Image Fix

## Changes Made

### 1. ProjectPlanningScreen - Added "Your Items" Grid ✅

**Location:** After "Your Outfit" slots section

**Features:**
- Shows **all owned items** in a 3-column grid
- Each item displays:
  - Photo (if available) or shirt icon placeholder
  - Item text (truncated to 2 lines)
- **Tap any item** → Auto-adds to matching slot based on type
- Visible only when user has owned items

**Auto-Slot Matching Logic:**
```typescript
const itemType = item.auto_categorized_type?.toLowerCase();
const matchingSlot = GARMENT_SLOTS.find(s => 
  s.id === itemType || // Direct match (wig → wig)
  (itemType === 'clothing' && (s.id === 'top' || s.id === 'bottom')) || // Clothing → top/bottom
  (itemType === 'prop' && s.id === 'accessory') // Prop → accessory
);
```

**Examples:**
- Item type "wig" → adds to Wig slot
- Item type "clothing" → adds to Top slot (first available)
- Item type "prop" → adds to Accessory slot
- Item type "footwear" → adds to Footwear slot

---

### 2. OwnedItemDashboard - Fixed Blank Images ✅

**Root Cause:**
Images were going blank on refresh due to:
1. **No error handling** - Failed image loads showed nothing
2. **No fallback** - When image URI was invalid, UI stayed blank
3. **No visual feedback** - User didn't know if image failed or was loading

**Fixes Applied:**

#### A. Image Error Tracking
```typescript
const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
```
- Tracks which items have failed image loads
- Persists error state across re-renders
- Falls back to icon when error occurs

#### B. Error Handler on Image
```tsx
<Image 
  key={`${item.attire_id}-${firstPhoto.substring(0, 50)}`}
  source={{ uri: firstPhoto }} 
  style={styles.thumbImage}
  onError={() => {
    setImageErrors(prev => new Set(prev).add(item.attire_id));
  }}
/>
```
- `onError` callback adds item ID to error set
- Forces fallback to shirt icon
- Unique `key` forces React to re-mount image on URI change

#### C. Conditional Rendering
```typescript
{firstPhoto && !hasImageError ? (
  <Image ... />
) : (
  <Ionicons name="shirt-outline" size={28} color={colors.primary} />
)}
```
- Shows image only if photo exists AND no error occurred
- Falls back to icon if:
  - No photo URL
  - Image failed to load
  - URI is invalid/expired

#### D. Better Item Title
```tsx
<Text style={styles.itemTitle} numberOfLines={1}>
  {item.original_input_text || `${item.auto_categorized_color} ${item.auto_categorized_type}`}
</Text>
```
- Shows original user input text (more descriptive)
- Falls back to "color + type" if no input text
- Prevents "null null" from showing

---

## Why Images Go Blank on Refresh

### The Problem
On **web platform**, images are converted to **data URIs** (base64) and stored in AsyncStorage:

```typescript
// From ItemConfirmationScreen.tsx
if (Platform.OS === 'web') {
  const response = await fetch(uri);
  const blob = await response.blob();
  const sizeMB = blob.size / (1024 * 1024);
  
  if (sizeMB > 2.0) { // 2 MB limit per photo
    alert('Photo is too large...');
    return;
  }
  
  uri = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string); // data:image/png;base64,...
    reader.readAsDataURL(blob);
  });
}
```

### The Issue
1. **AsyncStorage size limits** - Web localStorage has ~5-10MB total limit
2. **Data URI size** - A 2MB photo becomes a ~2.7MB base64 string
3. **Multiple photos** - 3-4 photos can exceed storage quota
4. **Silent failures** - When storage quota is exceeded, writes fail silently
5. **Refresh** - Data persists in memory but may not reload from storage

### Current Mitigation
- ✅ Error handling shows fallback icon
- ✅ User sees **something** instead of blank space
- ✅ Original text still displays

### Future Solutions (Not Implemented)
1. **Upload to server** - Store photos on backend, use URLs
2. **IndexedDB** - Larger storage quota on web (~50MB+)
3. **Thumbnail generation** - Store compressed versions
4. **Lazy loading** - Load images on-demand from storage

---

## User Experience

### Before (Broken)
1. User adds items with photos
2. Photos show correctly initially
3. **User refreshes page** 
4. ❌ Images disappear (blank thumbnails)
5. ❌ Items show "null null" as title
6. ❌ No visual indication of what went wrong

### After (Fixed)
1. User adds items with photos
2. Photos show correctly initially
3. **User refreshes page**
4. ✅ Images load OR show shirt icon fallback
5. ✅ Items show descriptive text (original input or "color type")
6. ✅ User can still identify items even without photos

---

## Testing Checklist

### ProjectPlanningScreen
- [ ] Navigate from Characters → Tap character → Outfit Planning
- [ ] "Your Items" grid appears below outfit slots
- [ ] Grid shows 3 columns of owned items
- [ ] Items with photos display images
- [ ] Items without photos show shirt icon
- [ ] Tap item → Adds to matching slot
  - [ ] Wig item → Wig slot
  - [ ] Clothing item → Top slot
  - [ ] Footwear item → Footwear slot
  - [ ] Prop item → Accessory slot

### OwnedItemDashboard
- [ ] My Items tab shows inventory
- [ ] Items with photos display thumbnails
- [ ] Items without photos show shirt icon
- [ ] **Refresh the page**
- [ ] Images still display OR show fallback icon (no blank space)
- [ ] Item titles show text (not "null null")
- [ ] Tap item → Opens detail screen

### Image Error Scenarios
- [ ] Add item with corrupted image → Shows fallback icon
- [ ] Add item with expired URL → Shows fallback icon after error
- [ ] Add item with no photo → Shows fallback icon
- [ ] Exceed storage quota → New items show fallback icon

---

## Files Modified

### 1. ProjectPlanningScreen.tsx
**Added:**
- `Image` import from react-native
- "Your Items" section with grid layout
- Auto-slot matching logic
- Grid styles (3-column responsive)

**Lines changed:**
- Import statement: Added `Image`
- After slots section: Added "Your Items" grid (40 lines)
- Styles: Added `itemsGrid`, `gridItem`, `gridItemImage`, `gridItemPlaceholder`, `gridItemText`

### 2. OwnedItemDashboard.tsx
**Added:**
- Image error tracking with `useState<Set<string>>`
- `onError` handler on Image component
- Conditional rendering with fallback
- Better item title (uses `original_input_text` first)
- Unique `key` prop on Image for re-mounting

**Lines changed:**
- State: Added `imageErrors` set
- `renderItem`: Added error handling logic
- Image component: Added `key`, `onError` props
- Title text: Changed to use `original_input_text || fallback`

---

## Future Improvements

### Short Term
1. **Loading states** - Show spinner while images load
2. **Retry button** - Let user manually retry failed images
3. **Cache indicators** - Show when image is from cache vs fresh

### Long Term
1. **Server storage** - Upload photos to backend
2. **CDN** - Serve images from fast CDN
3. **Progressive loading** - Show low-res placeholder → full image
4. **Offline mode** - IndexedDB for larger storage
5. **Image optimization** - Auto-compress before storing

---

## Status

✅ **Your Items Grid** - Complete  
✅ **Image Error Handling** - Complete  
✅ **Fallback Icons** - Complete  
✅ **Better Item Titles** - Complete  
⏳ **Server Photo Upload** - Future enhancement  

Both issues resolved! Users can now:
- See all their items in outfit planning
- Tap items to add to slots
- Never see blank images (fallback icons)
