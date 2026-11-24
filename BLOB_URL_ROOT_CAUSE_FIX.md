# Root Cause Found: blob: URLs in Database

## 🔍 Diagnosis from Console Logs

```
[OwnedItemDashboard] Sample item photo: {
  "first_photo_preview": "blob:http://localhost:8081/9b403fc4-94f2-4f80-95ff-dd893699cf25"
}

❌ Image error: Failed to load resource blob:http://localhost:8081/...
```

**Root Cause:** Photo URLs are **blob: URLs** instead of data URIs.

---

## What are blob: URLs?

`blob:` URLs are **temporary object URLs** created by the browser:
- Valid only during the current browser session
- Destroyed when page refreshes
- **Cannot be saved/persisted**

Example:
```
blob:http://localhost:8081/9b403fc4-94f2-4f80-95ff-dd893699cf25
     ↑ temporary ID, dies on refresh
```

---

## Why This Happened

### On Web Platform:
1. User picks photo from ImagePicker
2. ImagePicker returns `blob:` URL (temporary file reference)
3. **ItemConfirmationScreen should convert it to data URI**
4. **But** the blob URL got saved to database instead
5. On initial load: blob URL works (file still in memory)
6. On refresh: blob URL invalid → image fails

### Two Possible Causes:

#### Cause A: Conversion Failed Silently
```typescript
// ItemConfirmationScreen.tsx tries to convert
if (Platform.OS === 'web') {
  const response = await fetch(uri); // ← This might fail
  const blob = await response.blob();
  uri = convertToDataURI(blob); // ← Or this
}
```

If fetch or conversion fails, the catch block shows alert but the blob URL might still get added.

#### Cause B: Item Added Before Fix
The item with blob URL was added before the conversion code was in place or working properly.

---

## The Fix Applied

### 1. Enhanced Logging ✅
Added detailed logs to track conversion:
```typescript
console.log('[ItemConfirmation] Converting blob URL to data URI:', uri);
console.log('[ItemConfirmation] Photo size: X MB');
console.log('[ItemConfirmation] ✅ Converted to data URI (X chars)');
console.error('[ItemConfirmation] ❌ Failed to convert:', error);
```

### 2. Better Error Handling ✅
```typescript
catch (err) {
  console.error('[ItemConfirmation] ❌ Failed to convert blob to data URI:', err);
  alert('Failed to process photo. Please try again.');
  return; // ← Don't add blob URL to photos array
}
```

### 3. Blob URL Detection ✅
Context now detects and warns about blob URLs:
```typescript
const itemsWithBlobUrls = serverItems.filter(item => 
  item.photo_urls?.some(url => url && url.startsWith('blob:'))
);
if (itemsWithBlobUrls.length > 0) {
  console.warn(`⚠️ Found ${itemsWithBlobUrls.length} items with blob: URLs`);
}
```

---

## How to Fix Existing Items

### Option 1: Re-add Photos (Manual)
1. Go to My Items
2. Tap item with missing photo
3. Edit item
4. Remove old photo
5. Add new photo (will convert properly this time)
6. Save

### Option 2: Clear Broken Items (Quick)
If you don't need the items:
1. Delete items with broken photos
2. Add them again with photos
3. New items will have proper data URIs

### Option 3: Database Cleanup (Developer)
Run a migration script to:
1. Find all items with `blob:` URLs
2. Set their `photo_urls` to empty array `[]`
3. User can re-add photos later

```sql
-- Pseudocode (actual implementation depends on your backend)
UPDATE owned_attire 
SET photo_urls = '[]'
WHERE photo_urls LIKE '%blob:%'
```

---

## Prevention for Future

### When Adding New Items:
1. ✅ Check console logs during photo pick
2. ✅ Look for `[ItemConfirmation] ✅ Converted to data URI`
3. ✅ If you see error, photo won't save properly
4. ✅ Try again or choose smaller image

### Console Logs to Watch:
```
✅ GOOD:
[ItemConfirmation] Converting blob URL to data URI: blob:...
[ItemConfirmation] Photo size: 1.23 MB
[ItemConfirmation] ✅ Converted to data URI (45678 chars)
[ItemConfirmation] Photo URLs being saved: [{ type: 'data URI', length: 45678 }]

❌ BAD:
[ItemConfirmation] Converting blob URL to data URI: blob:...
[ItemConfirmation] ❌ Failed to convert: TypeError...
[Alert shown to user]
```

---

## Why Data URIs?

On web, we convert blob URLs to data URIs because:

| Format | Persists? | Storage | Size Limit |
|--------|-----------|---------|------------|
| blob: URL | ❌ No | In-memory only | N/A (file size) |
| data: URI | ✅ Yes | AsyncStorage/DB | ~2 MB per photo |
| http: URL | ✅ Yes | Server storage | Unlimited |

**Current approach:** data URIs (temporary solution)  
**Future approach:** Upload to server, store http URLs

---

## Technical Details

### Data URI Format:
```
data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...
     ↑ MIME type  ↑ encoding  ↑ base64 data
```

### Conversion Process:
```typescript
const response = await fetch(blobUrl); // Get blob from temporary URL
const blob = await response.blob();     // Read as Blob object
const reader = new FileReader();        // Create FileReader
reader.readAsDataURL(blob);             // Convert to base64 data URI
const dataUri = reader.result;          // Get result (persists!)
```

### Why It Works:
- Data URI contains the actual image data
- Stored as string in database
- Survives page refresh
- Can be used directly in `<Image source={{ uri: dataUri }}>`

---

## Next Steps

### Short Term:
1. ✅ **Test adding new item with photo**
   - Check console for conversion logs
   - Verify "data URI" not "blob URL" in save logs
2. ✅ **Refresh page**
   - Image should still display
   - No "Failed to load resource" error
3. ✅ **Fix existing broken items**
   - Delete and re-add with photos
   - OR edit and re-upload photos

### Long Term:
1. **Upload photos to server** (recommended)
   - POST photo to backend `/api/inventory/upload-photo`
   - Backend saves to S3/CDN
   - Returns permanent http URL
   - Store URL in database
2. **Benefits:**
   - No 2MB limit per photo
   - Faster loading (CDN)
   - Works across devices
   - No AsyncStorage quota issues

---

## Files Modified

1. **forgemind-mobile/src/screens/cosplayer/ItemConfirmationScreen.tsx**
   - Added conversion logging
   - Better error handling
   - Prevent blob URLs from being added on error

2. **forgemind-mobile/src/contexts/OwnedAttireContext.tsx**
   - Added blob URL detection
   - Warns in console when blob URLs found

---

## Status

✅ **Root cause identified:** blob: URLs in database  
✅ **Fix applied:** Better conversion + error handling  
✅ **Detection added:** Warns about existing blob URLs  
⏳ **User action needed:** Re-add photos for broken items  
🔮 **Future:** Server-side photo storage

Try adding a new item with a photo now and check the console logs!
