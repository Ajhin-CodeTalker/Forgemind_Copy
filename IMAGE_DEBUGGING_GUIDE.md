# Image Debugging - Console Logs Added

## Comprehensive Logging Added

I've added detailed console logging to track exactly what's happening with images through the entire data flow.

## Where to Look in Console

### 1. OwnedAttireContext - Data Loading
Look for logs prefixed with `[OwnedAttire]`:

```
[OwnedAttire] Fetched X items from server
[OwnedAttire] Items with photos: X/Y
[OwnedAttire] Sample photo_urls: { attire_id, photo_count, first_photo_preview, is_data_uri, is_http }
[OwnedAttire] Using server data: X items
[OwnedAttire] Saving X items to cache
```

**What to check:**
- ✅ Are items being fetched from server?
- ✅ How many items have photos?
- ✅ Are photo URLs data URIs (`data:image/...`) or HTTP URLs?
- ✅ What's the length of the photo URL?

### 2. OwnedItemDashboard - Component Render
Look for logs prefixed with `[OwnedItemDashboard]`:

```
[OwnedItemDashboard] Render - isLoaded: true, items.length: X
[OwnedItemDashboard] Items with photos: X/Y
[OwnedItemDashboard] Sample item photo: { attire_id, photo_urls_length, first_photo_type, first_photo_is_null, first_photo_preview }
```

**What to check:**
- ✅ Is component receiving the items?
- ✅ Are photo_urls arrays populated?
- ✅ Is first_photo `null` or a string?
- ✅ Does the photo preview look valid?

### 3. Individual Item Rendering
Look for logs when each item renders:

```
[OwnedItemDashboard] Rendering item attire_xxx: { has_photo, photo_length, photo_preview, is_data_uri, is_http, has_error }
```

**What to check:**
- ✅ Does each item have a photo?
- ✅ What type of URL is it?
- ✅ Has it already errored?

### 4. Image Load Events
Look for success/error logs:

```
✅ [OwnedItemDashboard] ✅ Image loaded for attire_xxx
❌ [OwnedItemDashboard] ❌ Image error for attire_xxx: { error details }
```

**What to check:**
- ✅ Which images load successfully?
- ❌ Which images fail and why?
- Error details will show the native error from React Native

---

## Common Issues & What Logs Will Show

### Issue #1: No Photo URLs in Data
**Logs will show:**
```
[OwnedAttire] Items with photos: 0/5
[OwnedItemDashboard] Items with photos: 0/5
```
**Cause:** Photos weren't saved to server or AsyncStorage
**Fix:** Check ItemConfirmationScreen.tsx photo saving logic

### Issue #2: Photo URLs Are Null
**Logs will show:**
```
[OwnedItemDashboard] Sample item photo: { first_photo_is_null: true }
```
**Cause:** photo_urls array contains `null` instead of strings
**Fix:** Filter nulls before saving

### Issue #3: Data URI Too Large (Web)
**Logs will show:**
```
[OwnedAttire] Sample photo_urls: { is_data_uri: true, first_photo_preview: "data:image/png;base64,iVBOR..." }
[OwnedItemDashboard] ❌ Image error for attire_xxx: QuotaExceededError
```
**Cause:** AsyncStorage quota exceeded (5-10MB on web)
**Fix:** Upload photos to server instead of storing base64

### Issue #4: Invalid Data URI Format
**Logs will show:**
```
[OwnedItemDashboard] Rendering item attire_xxx: { photo_preview: "data:image/png;base64,[truncated]..." }
❌ [OwnedItemDashboard] ❌ Image error for attire_xxx
```
**Cause:** Data URI is corrupted or incomplete
**Fix:** Check ItemConfirmationScreen photo conversion logic

### Issue #5: HTTP URL No Longer Valid
**Logs will show:**
```
[OwnedItemDashboard] Rendering item attire_xxx: { is_http: true, photo_preview: "http://..." }
❌ [OwnedItemDashboard] ❌ Image error for attire_xxx: 404 Not Found
```
**Cause:** Server deleted the file or URL expired
**Fix:** Implement proper file storage with CDN

---

## Testing Steps

### Step 1: Fresh Load
1. Open My Items page
2. Check console for `[OwnedAttire]` logs
3. Verify items loaded with photos

### Step 2: Refresh Page (F5)
1. Refresh the browser
2. Check console again
3. Compare logs to see if:
   - Same number of items loaded
   - Same photo URLs
   - Images load or error

### Step 3: Identify Pattern
Look for patterns in the logs:
- Do ALL images fail after refresh? → Cache issue
- Do SOME images fail? → Specific URL issue
- Do images load then disappear? → React state issue

---

## Expected Logs (Working Scenario)

```
[OwnedAttire] Fetched 5 items from server
[OwnedAttire] Items with photos: 3/5
[OwnedAttire] Sample photo_urls: {
  attire_id: "attire-123",
  photo_count: 1,
  first_photo_preview: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...",
  is_data_uri: true,
  is_http: false
}
[OwnedAttire] Using server data: 5 items
[OwnedAttire] Saving 5 items to cache

[OwnedItemDashboard] Render - isLoaded: true, items.length: 5
[OwnedItemDashboard] Items with photos: 3/5
[OwnedItemDashboard] Sample item photo: {
  attire_id: "attire-123",
  photo_urls_length: 1,
  first_photo_type: "string",
  first_photo_is_null: false,
  first_photo_preview: "data:image/png;base64,iVBOR..."
}

[OwnedItemDashboard] Rendering item attire-123: {
  has_photo: true,
  photo_length: 15234,
  photo_preview: "data:image/png;base64,iVBOR...",
  is_data_uri: true,
  is_http: false,
  has_error: false
}

✅ [OwnedItemDashboard] ✅ Image loaded for attire-123
```

---

## What to Share with Developer

When reporting the issue, share:
1. **Full console logs** from page load to image disappearance
2. **Browser**: Chrome/Firefox/Safari + version
3. **Platform**: Web, iOS, or Android
4. **Steps to reproduce**:
   - Add item with photo
   - See image ✅
   - Refresh page (F5)
   - Image gone ❌

---

## Files Modified

1. **forgemind-mobile/src/contexts/OwnedAttireContext.tsx**
   - Added logging when fetching items
   - Added logging for photo URL inspection
   - Added logging when saving to cache

2. **forgemind-mobile/src/screens/cosplayer/OwnedItemDashboard.tsx**
   - Added render logging
   - Added photo data inspection
   - Added per-item rendering logs
   - Added Image onLoad/onError callbacks with logging

---

## Next Steps

1. **Open My Items page**
2. **Open browser console** (F12 → Console tab)
3. **Refresh the page** (F5)
4. **Look for the logs** above
5. **Share the console output** with screenshots

The logs will tell us exactly where the photos are getting lost!
