# PHOTO UPLOAD BUG INVESTIGATION REPORT

**Date:** 2026-10-27  
**Issue:** Owned-item photos not showing on web (localhost:8081, PhoneFrame)  
**Status:** Diagnosis complete, fix in progress via workflow  
**Workflow ID:** wf_21d6a9ad4e51fafd

---

## SYMPTOM

My Items list on web shows T-shirt placeholder icon for items whose `entry_method` is "Photo".  
The same items show the real photo on phone in Expo Go.  
Must work on BOTH web and phone, and cross-platform (add on phone → see on web, and reverse).

---

## STEP 1 — DIAGNOSIS WITH EVIDENCE

### Photo Storage Field

**Location:** `forgemind-mobile/src/types/owned-attire.ts` line 50

```typescript
photo_urls: (string | null)[];
```

Array of photo URIs stored per owned-attire item.

### Current Photo Flow

**PhotoEntryScreen.tsx** (line 168):
```typescript
photo_urls: [photoUrl],  // Stores raw picker URI directly
```

Where `photoUrl` comes from `ImagePicker.launchImageLibraryAsync()`:
- **Web:** Returns `blob:http://localhost:8081/...` 
- **Native:** Returns `file:///path/to/photo.jpg`

**No upload code exists** — the local URI is stored directly without any server upload.

### Render Locations

**1. OwnedItemDashboard.tsx** (lines 108-116)
```typescript
<CrossPlatformImage
  uri={firstPhoto}  // firstPhoto = photo_urls[0]
  style={styles.thumbImage}
  resizeMode="cover"
  fallbackIcon={<Ionicons name="shirt-outline" size={28} color={colors.primary} />}
/>
```

**2. ProjectPlanningScreen.tsx** (line 310-314)
```typescript
<Image 
  source={{ uri: item.photo_urls[0] }} 
  style={styles.gridItemImage}
  resizeMode="cover"
/>
```

**3. ProjectPlanning2DScreen.tsx** (lines 239, 314)
```typescript
<Image
  source={{ uri: item.photo_urls[0] }}
  style={styles.slotPhoto}
  resizeMode="contain"
/>
```

### Platform Handling

**CrossPlatformImage.tsx** (lines 19-47) handles platform differences:
- Data URIs: work everywhere
- HTTP/HTTPS URLs: work everywhere  
- Blob URLs: work on native, **persist issues on web**
- File paths: platform-specific handling

**Key finding:** Component already handles fallback gracefully, but cannot fix dead URIs.

### Evidence from Seed Data

**owned-attire-seed.ts** (lines 10, 32, 54):
```typescript
photo_urls: [],  // Empty arrays for all 3 seed items
```

All seed items with `entry_method: 'photo'` have **empty photo_urls arrays**.

### Photo Categorization Service Issue

**photoCategorization.ts** (line 7):
```typescript
const FLASK_URL = 'http://localhost:5000'; // Flask AI service
```

**Problem:** Calls Flask directly, bypassing backend authentication and session management.

### Diagnosis Answers

**(a) Is the photo uploaded to the server at all?**

**NO.** Evidence:
- Line 168 in PhotoEntryScreen: `photo_urls: [photoUrl]` stores picker's raw URI
- No upload code found in codebase (searched for `upload`, `FormData`, `POST.*photo`)
- Seed data shows empty arrays

**(b) Does render code check anything platform-specific?**

**YES**, but correctly. CrossPlatformImage handles platform differences but cannot fix:
- Blob URLs expiring on web reload
- File paths from phone not existing on web

**(c) Does web image request fail?**

**BLOCKED** — Cannot check DevTools (requires running web app). However, logic dictates:
- Blob URLs: `blob:http://localhost:8081/uuid` expire when page reloads
- File URLs: `file:///Users/...` don't exist in browser context

---

## HYPOTHESIS CONFIRMED: H1

**Device-local URIs (file:// or blob:) are stored but never uploaded to server.**

### Why This Breaks

1. **Web reload:** Blob URLs become invalid when page refreshes
2. **Cross-device:** Phone's file:// path doesn't exist on web browser
3. **Persistence:** No server storage means photos exist only in device memory

### Root Cause

PhotoEntryScreen saves the image picker's temporary URI directly to the OwnedAttire record without uploading to server first.

---

## ADDITIONAL FINDINGS

### Photo Categorization Bypass

**Issue:** `photoCategorization.ts` calls Flask at `localhost:5000` directly

**Should be:** Call through backend at `/api/ai/categorize-photo` with:
- Session token authentication
- Proper error handling
- Consistent API pattern

**Impact:** 
- No auth on categorization calls
- Cannot work in production (Flask not exposed)
- Inconsistent with marketplace photo flow

---

## STEP 2 — FIX STRATEGY

### 1. Backend - Add Photo Upload Endpoint

**Create:** `/api/owned-items/photos` POST endpoint

**Pattern:** Reuse marketplace photo upload (photosRouter.ts lines 41-90)

**Implementation:**
- Accept multipart/form-data with 'photo' field
- Validate: magic bytes, size limit, MIME type
- Store in `uploads/owned-items/` directory (separate from listings)
- Return `{photo_id, url}` with full server URL
- Use multer + magic bytes verification from photoLimits.ts

### 2. Mobile - Upload Before Save

**Modify PhotoEntryScreen.tsx:**

1. Before calling `onContinue`, upload photo to backend
2. Use PhotoService pattern (PhotoService.ts lines 44-138)
3. Get server URL back: `https://api.example.com/uploads/owned-items/uuid.jpg`
4. Store **server URL** in `photo_urls` array, NOT local URI
5. Show upload progress indicator
6. Handle errors gracefully:
   - If upload fails: keep local URI for current session + show "not synced" badge
   - Don't block save if offline (degrade gracefully)

**Code location:** PhotoEntryScreen.tsx line 158-173 (onContinue handler)

### 3. Fix Categorization API Call

**Change photoCategorization.ts:**

From:
```typescript
const FLASK_URL = 'http://localhost:5000';
```

To:
```typescript
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';
// Call backend endpoint which proxies to Flask
```

**Backend:** Add `/api/ai/categorize-photo` proxy route that:
- Accepts photo upload
- Requires session token
- Forwards to Flask
- Returns categorization result

**Benefit:** Same photo upload used for BOTH categorization AND storage (one path).

### 4. CrossPlatformImage (No Changes Needed)

Component already handles:
- ✅ Server URLs (http/https)
- ✅ Fallback icon for failed loads
- ✅ Platform-specific URI normalization
- ✅ Error logging

Existing items with dead URIs will gracefully show placeholder.

### 5. Migration Strategy

**Seed data:** Already has empty `photo_urls` arrays — no migration needed

**Existing user data:** Items with dead local URIs will:
- Show placeholder icon via CrossPlatformImage fallback
- No crash, no broken image icon
- User can re-upload if needed

---

## TESTING PLAN (REQUIRED)

All tests must cover **BOTH web and phone**:

### Test 1: Web Persistence
1. Open http://localhost:8081 in browser
2. Add new item via Photo Entry
3. Save item
4. **Reload page** (Ctrl+R)
5. ✅ Photo still shows in My Items and Item Details

### Test 2: Phone Native
1. Open app in Expo Go on physical device
2. Add new item via Photo Entry
3. Save item
4. ✅ Photo shows in My Items and Item Details

### Test 3: Cross-Platform Sync
1. Add item with photo on **phone**
2. Open web app (same account)
3. ✅ Photo shows on web
4. Add item with photo on **web**
5. Open phone app (same account)
6. ✅ Photo shows on phone

### Test 4: Offline Graceful Degradation
1. Stop backend server
2. Open My Items on web
3. Open My Items on phone
4. ✅ No crash
5. ✅ Placeholder or cached image shown
6. ✅ Offline state clear to user

### Test 5: Legacy Items
1. Check the 3 existing seed items with `entry_method: 'photo'` and empty/dead URIs
2. ✅ Placeholder icon shows cleanly
3. ✅ No broken image icon
4. ✅ No console errors

### Test 6: TypeScript Compilation
```bash
cd forgemind-mobile && npx tsc --noEmit
cd forgemind-backend && npx tsc --noEmit
```
✅ Exit code 0 (no TypeScript errors)

---

## WORKFLOW LAUNCHED

**Workflow ID:** `wf_21d6a9ad4e51fafd`  
**Label:** `fix-photo-upload-owned-items`  
**Branch:** `feature/ai-core` (both repos)

### Workflow Tasks

1. Create backend upload endpoint
2. Modify PhotoEntryScreen to upload on save
3. Fix categorization to proxy through backend
4. Run all 6 tests (web + phone for each)
5. Commit both repos with evidence
6. Push and paste output

### Deliverables Expected

- ✅ Backend route: `/api/owned-items/photos` POST
- ✅ Mobile: PhotoEntryScreen uploads before save
- ✅ Mobile: photoCategorization.ts calls backend
- ✅ Test results: 6/6 PASS or BLOCKED (with reason)
- ✅ Git diff showing upload code
- ✅ Commit hashes and push output
- ✅ Terminal logs showing server URL stored (not local URI)

---

## IMPORTANT NOTES

### Do Not Overwrite Step 4 Work

**Commit 9297c63** on `feature/ai-core` already added:
- PhotoEntryScreen.tsx photo categorization integration
- photoCategorization.ts service

**Workflow must:**
- Preserve existing categorization logic
- Add upload code WITHOUT removing categorization
- Fix categorization URL while keeping the flow

### Reuse Existing Patterns

**PhotoService.ts** already has:
- Upload with FormData (web + native)
- Progress handling
- Error handling
- Server URL construction

**photosRouter.ts** already has:
- Multer configuration
- Magic bytes validation
- Size limits
- Pending photo management

**Pattern to copy, not reinvent.**

### Config Locations

**Numbers/thresholds/URLs in ONE place:**
- API_BASE_URL: environment variable
- Photo size limit: photoLimits.ts
- Upload directory: backend config

**Secrets in .env only:**
- Session tokens
- API keys

---

## FILE LOCATIONS REFERENCE

### Mobile
- Type definition: `src/types/owned-attire.ts` (line 50)
- Photo entry: `src/screens/cosplayer/PhotoEntryScreen.tsx` (line 168)
- Render (dashboard): `src/screens/cosplayer/OwnedItemDashboard.tsx` (line 108)
- Render (planning): `src/screens/cosplayer/ProjectPlanningScreen.tsx` (line 310)
- Cross-platform image: `src/components/CrossPlatformImage.tsx` (lines 19-47)
- Photo service: `src/services/PhotoService.ts` (lines 44-138)
- Categorization service: `src/services/photoCategorization.ts` (line 7)
- Seed data: `src/data/owned-attire-seed.ts` (lines 10, 32, 54)

### Backend
- Marketplace photos router: `src/marketplace/photosRouter.ts` (lines 41-90)
- Photo limits: `src/marketplace/photoLimits.ts`
- Upload directory pattern: `uploads/listings/` → `uploads/owned-items/`

---

## GIT STATUS AT START

### forgemind-mobile
- Branch: `feature/ai-core`
- HEAD: `9297c63` (feat: implement photo categorization with Flask AI)
- Uncommitted changes: Multiple files modified (theme, navigation, etc.)
- Status: Working on feature/ai-core

### forgemind-backend
- Branch: `feature/ai-core`
- Uncommitted changes: Package updates, migrations
- Status: Working on feature/ai-core

---

## SUCCESS CRITERIA

Fix is complete when:

1. ✅ New items added via Photo Entry store **server URLs** in photo_urls
2. ✅ Photos persist across web page reloads
3. ✅ Photos show on both web and phone for same account
4. ✅ Offline mode shows placeholder gracefully (no crash)
5. ✅ Old items with dead URIs show placeholder cleanly
6. ✅ TypeScript compiles with no errors
7. ✅ Code committed and pushed to feature/ai-core
8. ✅ Real test output pasted in report (not narrated)

---

## NEXT STEPS

1. Wait for workflow `wf_21d6a9ad4e51fafd` to complete
2. Review workflow report with test evidence
3. If any test BLOCKED: note what user must do
4. If tests PASS: merge to main
5. Update CAVEMAN_BUILD_FINAL_STATUS.md if this blocks AI work

---

**END OF INVESTIGATION REPORT**

Waiting for workflow completion...
