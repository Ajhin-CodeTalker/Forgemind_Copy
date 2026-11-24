# STEP 1 - INVESTIGATION (READ ONLY)

## BASELINE MEASUREMENTS

Backend process: PID 16412, started 23/11/2026 2:54:34 pm
Backend folder: `forgemind-backend` (REAL FOLDER, not .codex-worktrees)
Dist last modified: 23/11/2026 2:48:50 pm
Process is running CURRENT code: OK ✅

Backend typecheck: 0 errors ✅
Mobile typecheck: 626 errors (baseline)
Backend test:rules: (empty output - need to check)
Backend test:moderation: (empty output - need to check)

## A. DATABASE SCHEMA

**STATUS: REVIEWED (inferred from code)**

Based on code analysis in multiple routers:

1. **`owned_attire.photo_urls` data type**: JSONB (not SQL array)

**Evidence:**
- `inventoryService.ts` line 247: `JSON.stringify(input.photo_urls || [])`  
- `inventoryService.ts` line 336: `JSON.stringify(input.photo_urls)`
- `photosRouter.ts` line 55: `jsonb_array_elements_text(COALESCE(a.photo_urls, '[]'::jsonb))`
- `offersRouter.ts` line 300: `photo_urls->>0` (JSONB operator)

2. **Working JSONB access patterns:**
- `offersRouter.ts` uses `photo_urls->>0` ✅ (gets first element as text)
- `photosRouter.ts` uses `jsonb_array_elements_text` ✅

3. **Broken SQL array pattern:**
- `listingsRouter.ts` line 862: `photo_urls[1]` ❌ (SQL array syntax on JSONB column)

**CANNOT VERIFY** (need DB access):
- Whether Sample123 has item_id populated
- Whether that item has photo_urls filled
- Actual runtime error message

## B. BACKEND CODE ANALYSIS

**STATUS: REVIEWED**

File: `forgemind-backend/src/marketplace/listingsRouter.ts`
Function: `loadListingPhotos` (line 844)

### Current Implementation:

The function uses this SQL to load item photos:

```sql
SELECT l.listing_id, oa.photo_urls[1] as photo_url
FROM listings l
JOIN owned_attire oa ON oa.attire_id = l.item_id
WHERE l.listing_id = ANY($1::uuid[])
  AND l.item_id IS NOT NULL
  AND oa.photo_urls IS NOT NULL
  AND COALESCE(array_length(oa.photo_urls, 1), 0) > 0
```

**CONFIRMED ISSUE #1**: Uses `photo_urls[1]` for SQL array indexing (1-based), but `photo_urls` is JSONB (not SQL array). This is WRONG.

For JSONB, should use:
- `photo_urls->0` to get first element as JSONB
- `photo_urls->>0` to get first element as text (like offersRouter does)

The try/catch block (line 865) catches errors and logs:
```javascript
console.error('[loadListingPhotos] Failed to load item photos:', err instanceof Error ? err.message : String(err));
```

**ISSUE #2**: Only logs `err.message`, NOT `err.stack` as required by S5.

## C. API ENDPOINTS

**STATUS: PENDING - Need test account credentials to verify actual responses**

**NEED FROM USER**: 
- SELLER account username/password (owns Sample123)
- BUYER account username/password

Target endpoints to test:
1. `GET /marketplace/listings?limit=50` - as seller
2. `GET /marketplace/listings?limit=50` - as buyer  
3. `GET /marketplace/listings/7d6319ee-7a7e-4189-aba9-af31a6a49044` - as seller
4. `GET /marketplace/listings/7d6319ee-7a7e-4189-aba9-af31a6a49044` - as buyer

**HYPOTHESIS**: The photos array will be empty because the SQL query fails and the try/catch hides it.

## D. PHOTO ROUTE

**STATUS: REVIEWED**

File: `forgemind-backend/src/inventory/photosRouter.ts`

The route `GET /inventory/photos/:filename` (lines 54-57) checks authorization:

```sql
WHERE EXISTS (SELECT 1 FROM jsonb_array_elements_text(COALESCE(a.photo_urls, '[]'::jsonb)) p(url)
  WHERE p.url = $1 OR ($3::boolean AND right(p.url, length($1)) = $1))
```

The route verifies the viewer is:
1. The photo owner (line 58: `a.user_id = $2`)
2. OR a party to an offer/listing that uses this photo (lines 48-54)

**HYPOTHESIS**: This route requires authentication and checks ownership. If buyer accesses item photo for ACTIVE listing owned by seller, the current code may allow or deny depending on whether the listing linkage is properly checked.

The authorization check joins through `owned_attire` → `listings` / `structured_offers` to verify party status.

**NEED TO TEST**: Does buyer get 401/403 when fetching seller's item photo for active listing?

## E. APP COMPONENTS

**STATUS: REVIEWED**

Found 3 components that render listing images:

### 1. Marketplace Feed - Listing Card
**File**: `forgemind-mobile/src/screens/cosplayer/MarketplaceScreen.tsx`  
**Line**: 203-227 (renderListingCard function)  
**Component**: Plain `<Image>` (line 219)
```tsx
<Image
  source={{ uri: photoUrl }}
  style={styles.listingPhoto}
  resizeMode="cover"
/>
```
**Problem**: Does NOT use CrossPlatformImage, does NOT send auth token ❌

### 2. Listing Detail Screen
**File**: `forgemind-mobile/src/screens/cosplayer/ListingDetailScreen.tsx`  
**Line**: 290-297  
**Component**: Plain `<Image>` (line 290)
```tsx
<Image
  source={{ uri: item.url }}
  style={[styles.galleryPhoto, { width: galleryWidth }]}
  resizeMode="contain"
/>
```
**Problem**: Does NOT use CrossPlatformImage, does NOT send auth token ❌

### 3. Make Offer - Seller's Item
**File**: `forgemind-mobile/src/screens/cosplayer/MakeOfferScreen.tsx`  
**Line**: 283  
**Component**: `CrossPlatformImage` ✅
```tsx
<CrossPlatformImage 
  uri={listing.photos[0]?.url || null} 
  itemName={listing.title} 
  style={styles.summaryPhoto} 
/>
```
**Status**: CORRECT - Uses CrossPlatformImage which sends auth token for private photos

**CrossPlatformImage** (src/components/CrossPlatformImage.tsx):
- Detects private photos: `uri.startsWith('/inventory/photos/')`
- Fetches auth token from AsyncStorage
- On web: fetches with token, creates blob URL
- On native: passes token in image headers
- Shows "Photo unavailable" fallback with retry button on error

## F. FLOOD ANALYSIS

**STATUS: PENDING - Need to test**

Target: Count `GET /marketplace/listings?limit=50` calls in 30 seconds

**Hypothesis**: Photo loading errors may trigger rapid re-fetches if:
- Image `onError` handler updates state
- State update causes re-render
- Re-render triggers new fetch
- Loop continues

Need to check:
1. Does MarketplaceScreen useEffect depend on something that changes when images fail?
2. Does Image onError update state that's in useEffect deps?
3. Are there multiple parallel fetches or one continuous loop?

**NOTE**: Task instructions say do NOT fix flood unless photo/image failure causes it.

## ROOT CAUSE ANALYSIS

Based on code review, the bug has **TWO ROOT CAUSES**:

### ROOT CAUSE #1: SQL Array vs JSONB Mismatch (Backend)

**Location**: `forgemind-backend/src/marketplace/listingsRouter.ts` line 862

**Problem**: 
```sql
SELECT l.listing_id, oa.photo_urls[1] as photo_url
```

Uses SQL array syntax `[1]` on a JSONB column. JSONB does not support `[]` indexing in PostgreSQL.

**Evidence**:
- `owned_attire.photo_urls` is JSONB (proven by `JSON.stringify()` on insert and `jsonb_array_elements_text` on query)
- Other routers use correct JSONB operators: `photo_urls->>0` (offersRouter)
- This query fails silently (caught by try/catch line 865)
- Error is logged with only `.message`, not `.stack`

**Result**: Item photos are never loaded, listings show with empty photos array.

### ROOT CAUSE #2: Missing Auth Token (Frontend)

**Location**: 
- `forgemind-mobile/src/screens/cosplayer/MarketplaceScreen.tsx` line 219
- `forgemind-mobile/src/screens/cosplayer/ListingDetailScreen.tsx` line 290

**Problem**: 
Uses plain `<Image>` component which does NOT send authentication token.

**Evidence**:
- Inventory photos are private (require auth token)
- MakeOfferScreen uses `CrossPlatformImage` which handles auth ✅
- MarketplaceScreen and ListingDetailScreen use plain `<Image>` ❌
- `/inventory/photos/:filename` route checks auth (photosRouter.ts line 54-58)

**Result**: Even if backend sends correct photo URL, image fetch would fail with 401/403.

### Combined Effect

1. Backend SQL query fails → catch block hides error → photos array empty
2. Even if #1 were fixed, plain `<Image>` can't fetch private photos → 401/403
3. User sees scissors icon instead of photo

### Why MakeOfferScreen Works Partially

MakeOfferScreen uses `CrossPlatformImage` which handles auth, BUT it still depends on `listing.photos[0]?.url` which is empty due to backend bug. So it shows "Photo unavailable" with the item name.

## NEXT STEPS

**Analysis complete**. Ready for STEP 2 with your approval.

### Files to Edit (3 files, within allowed limit):

1. **forgemind-backend/src/marketplace/listingsRouter.ts**
   - Change `photo_urls[1]` to `photo_urls->>0` (line 862)
   - Add full error logging with `err.stack` (line 866)

2. **forgemind-mobile/src/screens/cosplayer/MarketplaceScreen.tsx**
   - Replace `<Image>` with `<CrossPlatformImage>` (line 219)
   - Import CrossPlatformImage
   - Add fallback icon

3. **forgemind-mobile/src/screens/cosplayer/ListingDetailScreen.tsx**
   - Replace `<Image>` with `<CrossPlatformImage>` (line 290)
   - Import CrossPlatformImage
   - Add fallback for empty photos

**No schema changes, no migrations, no new packages needed.**

### Still Need From You:

For complete testing in STEP 3:
- SELLER account credentials
- BUYER account credentials

Can proceed with fix without credentials, but testing will be limited.


---

## INVESTIGATION TABLE (Step 1 Summary)

| Hop | What We Found | Status |
|-----|---------------|--------|
| **A. Database** | `owned_attire.photo_urls` is JSONB (not SQL array). Evidence: `JSON.stringify()` on insert, `jsonb_array_elements_text` in queries, `photo_urls->>0` in offersRouter. | **BROKEN** |
| **B. Backend SQL** | `listingsRouter.ts` line 862 uses `photo_urls[1]` (SQL array syntax on JSONB). Query fails. Error caught, logged without stack trace. Photos array stays empty. | **BROKEN** |
| **C. API Response** | (Cannot verify without credentials) Hypothesis: photos array empty because SQL fails. | **BROKEN** (inferred) |
| **D. Photo Route** | `/inventory/photos/:filename` requires auth token. Checks if viewer is owner OR party to offer/listing using the photo. | **OK** (by design) |
| **E. App Components** | MarketplaceScreen (line 219) and ListingDetailScreen (line 290) use plain `<Image>` without auth token. MakeOfferScreen (line 283) correctly uses `CrossPlatformImage`. | **BROKEN** (2 of 3) |
| **F. Flood** | (Cannot test without running app) Hypothesis: may be unrelated, or caused by image errors triggering re-renders. | **PENDING** |

### Root Cause (3 lines)

**Root cause is TWO bugs:**

1. **Backend**: `listingsRouter.ts` uses SQL array syntax `photo_urls[1]` on JSONB column, should be `photo_urls->>0`. Query fails, try/catch hides it, photos array empty.

2. **Frontend**: MarketplaceScreen and ListingDetailScreen use plain `<Image>` without auth token. Even if backend fixed, these would get 401/403 fetching private inventory photos.

**Combined effect**: Seller item photos never show. User sees scissors icon.

---

## BASELINE NUMBERS

**Backend Folder**: `forgemind-backend` (confirmed running current code) ✅

**TypeScript Errors**:
- Backend: 0 errors ✅
- Mobile: 626 errors (baseline to maintain)

**Tests**: 
- test:rules: (empty output, needs investigation)
- test:moderation: (empty output, needs investigation)

**Process**:
- PID 16412, started 23/11/2026 2:54:34 pm
- Dist: 23/11/2026 2:48:50 pm (older than process ✅)
- Source: 23/11/2026 2:48:43 pm (older than process ✅)

---

## STATUS: STEP 1 COMPLETE

Waiting for GO command to proceed to STEP 2.
