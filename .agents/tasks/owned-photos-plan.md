# Implementation Plan: Fix Owned-Item Photos Not Showing on Web

## Context

**DIAGNOSIS CONFIRMED (H1)**: Photos stored as device-local URIs (blob:/file:/data:), never uploaded to server. Web reload loses blob URLs, cross-device viewing fails.

**CURRENT BRANCH**: feature/ai-core (both repos)

**IMPORTANT**: Step 4 (photo categorization) already committed on feature/ai-core (9297c63). Do NOT overwrite PhotoEntryScreen.tsx or photoCategorization.ts.

## Architecture Overview

Photos must be uploaded to the backend and stored as server paths, NOT local URIs. The fix requires:

1. Backend endpoint to receive photo uploads for owned items
2. Mobile service to upload photos before saving items
3. Backend proxy route for photo categorization (Flask must be called through backend with session token, not directly from mobile)
4. CrossPlatformImage already handles fallback gracefully (no changes needed)

## Exploration Findings

### Backend Structure
- **Location**: `c:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-backend`
- **Photo upload pattern**: `src/marketplace/photosRouter.ts` (POST /marketplace/photos)
  - Uses multer with memory storage
  - Magic bytes validation (JPEG/PNG/WebP)
  - 5 MB limit (MAX_PHOTO_BYTES)
  - Saves to `uploads/listings/` directory
  - Returns `{photo_id, path}` with relative path like `listings/<uuid>.jpg`
- **Inventory routes**: `src/inventory/inventoryRouter.ts` (GET/POST/PATCH/DELETE /inventory)
- **Build command**: `npm run build` (tsc)
- **Test command**: `npm run typecheck` (tsc --noEmit)

### Mobile Structure
- **Location**: `c:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-mobile`
- **PhotoService pattern**: `src/services/PhotoService.ts` lines 44-138
  - `uploadPhoto(uri, filename?, mimeType?)` returns `{success, photo_id, url, error}`
  - Handles web (converts blob to File) and native (file URI) differently
  - Uses FormData with session token
  - Maps server path to full URL: `${API_BASE_URL}/uploads/${path}`
- **Photo categorization**: `src/services/photoCategorization.ts`
  - **PROBLEM**: Calls Flask directly at `http://localhost:5000/api/ai/categorize-photo`
  - **MUST FIX**: Route through backend with session token
- **PhotoEntryScreen**: `src/screens/cosplayer/PhotoEntryScreen.tsx`
  - Line 48: `handlePhotoUri` calls `categorizePhoto(uri)` with local URI
  - Line 91: `onContinue` passes `photo_urls: [photoUrl]` with LOCAL URI
- **ItemConfirmationScreen**: `src/screens/cosplayer/ItemConfirmationScreen.tsx`
  - Lines 94-129: Converts blob URLs to data URIs for web persistence
  - **PROBLEM**: Never uploads to server, stores local URIs in AsyncStorage
- **CrossPlatformImage**: `src/components/CrossPlatformImage.tsx`
  - Lines 27-56: Handles blob/file/http URIs with fallback icon
  - Already shows placeholder on dead URIs (no changes needed)
- **OwnedItemDashboard**: Lines 108-113 render first photo
- **OwnedItemDetail**: Lines 54+ render item photos
- **API_BASE_URL**: `src/config/api.ts` - resolves to backend URL (http://localhost:3000)
- **Test command**: No test suite, use `npx tsc --noEmit`

## Implementation Plan

### PHASE 1: Backend Photo Upload Endpoint

- [ ] **1.1** Create owned-items photo upload route in backend
  - **Files**: 
    - Create `forgemind-backend/src/inventory/photosRouter.ts` (new file)
    - Modify `forgemind-backend/src/index.ts` to mount router
  - **What**: 
    - Copy pattern from `src/marketplace/photosRouter.ts` (lines 1-123)
    - POST `/inventory/photos` - upload single photo, return `{photo_id, url}`
    - Change upload directory to `uploads/owned-items/` (not `listings`)
    - Same validation: multer memory storage, magic bytes, 5 MB limit
    - Store reference in a new `owned_item_photos` table OR directly in `owned_attire.photo_urls` as server paths
    - Return full URL using `${process.env.API_BASE_URL || 'http://localhost:3000'}/uploads/owned-items/${filename}`
    - Require session authentication (requireSession middleware)
  - **Verify**: 
    - `npm run typecheck` in backend passes
    - Manual curl test: `curl -X POST -H "Authorization: Bearer <token>" -F "photo=@test.jpg" http://localhost:3000/inventory/photos` returns `{photo_id, url}`

- [ ] **1.2** Add backend proxy route for photo categorization
  - **Files**: 
    - Create `forgemind-backend/src/ai/photoCategorization.ts` (new file)
    - Modify `forgemind-backend/src/ai/matcherRouter.ts` to export router properly or create separate router
    - Modify `forgemind-backend/src/index.ts` to mount `/api/ai/categorize-photo` route
  - **What**:
    - POST `/api/ai/categorize-photo` - receives multipart photo upload from mobile
    - Requires session authentication
    - Proxies to Flask at `http://localhost:5000/api/ai/categorize-photo` with photo data
    - Returns Flask response unchanged: `{category, slot, dominant_colors, style_tags, confidence, source}`
    - 8 second timeout (same as matcherRouter)
  - **Verify**: 
    - `npm run typecheck` in backend passes
    - Manual curl test with session token returns categorization result

- [ ] **1.3** Ensure uploads directory exists
  - **Files**: 
    - Modify `forgemind-backend/src/inventory/photosRouter.ts` (created in 1.1)
  - **What**: 
    - Add directory creation logic at router initialization: `if (!fs.existsSync(UPLOADS_DIR)) { fs.mkdirSync(UPLOADS_DIR, { recursive: true }); }`
    - Path: `path.join(__dirname, '../../uploads/owned-items')`
  - **Verify**: 
    - Start backend, check that `forgemind-backend/uploads/owned-items/` directory is created

### PHASE 2: Mobile Photo Upload Integration

- [ ] **2.1** Create OwnedItemPhotoService for owned-items uploads
  - **Files**: 
    - Create `forgemind-mobile/src/services/OwnedItemPhotoService.ts` (new file)
  - **What**:
    - Copy PhotoService pattern from `src/services/PhotoService.ts` lines 10-220
    - Change endpoint from `/marketplace/photos` to `/inventory/photos`
    - Same `uploadPhoto(uri, filename?, mimeType?)` signature
    - Same platform handling (web: blob→File, native: file URI)
    - Return `{success, photo_id, url, error, errorCode}`
    - Helper `mapPhotoUrl(path)` returns `${API_BASE_URL}/uploads/${path}`
  - **Verify**: 
    - `npx tsc --noEmit` in mobile passes

- [ ] **2.2** Update PhotoEntryScreen to upload photo on save
  - **Files**: 
    - Modify `forgemind-mobile/src/screens/cosplayer/PhotoEntryScreen.tsx`
  - **What**:
    - Import OwnedItemPhotoService
    - In `handlePhotoUri` (line 48): AFTER categorization succeeds, upload photo to backend
    - Store BOTH local URI (for preview) and server URL (for persistence)
    - Update state to track upload status: `{localUri, serverUrl, uploading, uploadError}`
    - On `onContinue` (line 91): pass `photo_urls: [serverUrl || localUri]` (server URL preferred, local as fallback)
    - Show upload progress indicator during upload (ActivityIndicator)
    - If upload fails: show "not synced" badge, keep local URI as fallback for current session
    - **IMPORTANT**: Do NOT modify categorization logic (already committed in 9297c63)
  - **Verify**: 
    - `npx tsc --noEmit` in mobile passes
    - Manual test: pick photo, verify upload request sent to `/inventory/photos`, server URL stored

- [ ] **2.3** Update photoCategorization service to call backend proxy
  - **Files**: 
    - Modify `forgemind-mobile/src/services/photoCategorization.ts`
  - **What**:
    - Change endpoint from `http://localhost:5000/api/ai/categorize-photo` to `${API_BASE_URL}/api/ai/categorize-photo`
    - Add session token to request: `Authorization: Bearer ${sessionToken}`
    - Same FormData photo upload
    - Return type unchanged: `PhotoCategorizationResult | null`
  - **Verify**: 
    - `npx tsc --noEmit` in mobile passes
    - Check that categorization now goes through backend (inspect network logs)

- [ ] **2.4** Update ItemConfirmationScreen to NOT convert photos to data URIs
  - **Files**: 
    - Modify `forgemind-mobile/src/screens/cosplayer/ItemConfirmationScreen.tsx`
  - **What**:
    - Remove blob→data URI conversion logic (lines 94-129)
    - Photos from PhotoEntryScreen already have server URLs (from step 2.2)
    - Additional photos picked in ItemConfirmation: upload to backend BEFORE adding to array
    - In `pickPhoto` (lines 78-131): after picker succeeds, call `OwnedItemPhotoService.uploadPhoto(uri)`, store server URL
    - Show upload progress, handle errors with fallback
    - In `handleSave` (line 137): photos array contains server URLs, pass directly to `addItem`
  - **Verify**: 
    - `npx tsc --noEmit` in mobile passes
    - Manual test: add photo in confirmation, verify upload happens before save

### PHASE 3: Verification and Cross-Platform Testing

- [ ] **3.1** Test photo upload on web
  - **Commands**:
    - Start backend: `cd forgemind-backend && npm run dev`
    - Start mobile: `cd forgemind-mobile && npx expo start --web`
  - **Steps**:
    1. Open web app (localhost:8081)
    2. Add new item via Photo entry
    3. Pick photo, wait for upload progress
    4. Save item
    5. Reload page (Ctrl+R)
    6. Navigate to My Items - verify photo shows
    7. Open Item Details - verify photo shows
  - **Expected**: Photo persists across reload, no broken image icons
  - **Verify**: PASS / FAIL / BLOCKED

- [ ] **3.2** Test photo upload on phone (Expo Go)
  - **Commands**:
    - Backend already running from 3.1
    - Mobile: `cd forgemind-mobile && npx expo start` (scan QR with Expo Go)
  - **Steps**:
    1. Open app in Expo Go
    2. Add new item via Photo entry
    3. Pick photo from gallery
    4. Save item
    5. Close and reopen app
    6. Navigate to My Items - verify photo shows
  - **Expected**: Photo persists, shows on My Items and Item Details
  - **Verify**: PASS / FAIL / BLOCKED

- [ ] **3.3** Test cross-device viewing (phone → web)
  - **Steps**:
    1. Add item with photo on phone (same account as 3.2)
    2. Open web app on same account
    3. Navigate to My Items
    4. Verify photo added on phone shows on web
  - **Expected**: Photo shows on web, full URL resolves
  - **Verify**: PASS / FAIL / BLOCKED

- [ ] **3.4** Test cross-device viewing (web → phone)
  - **Steps**:
    1. Add item with photo on web (same account as 3.1)
    2. Pull to refresh My Items on phone
    3. Verify photo added on web shows on phone
  - **Expected**: Photo shows on phone
  - **Verify**: PASS / FAIL / BLOCKED

- [ ] **3.5** Test offline/backend-down scenario
  - **Steps**:
    1. Stop backend: `cd forgemind-backend && npm run stop`
    2. Open My Items on web and phone
    3. Verify no crash, placeholder or cached images shown
    4. Verify offline state is clear (no infinite spinners)
  - **Expected**: Graceful degradation, no crashes
  - **Verify**: PASS / FAIL / BLOCKED

- [ ] **3.6** Test existing items with dead URIs
  - **Steps**:
    1. Check items created before this fix (have blob: or file: URIs)
    2. Open My Items and Item Details for those items
    3. Verify placeholder icon shows (T-shirt icon from CrossPlatformImage fallback)
    4. Verify no broken-image icon, no crash
  - **Expected**: Clean placeholder, no errors
  - **Verify**: PASS / FAIL / BLOCKED

- [ ] **3.7** Test photo categorization goes through backend
  - **Steps**:
    1. Backend running with Flask also running (port 5000)
    2. Add item via Photo entry
    3. Check browser DevTools Network tab (web) or Metro logs (native)
    4. Verify categorization request goes to `http://localhost:3000/api/ai/categorize-photo`, NOT `http://localhost:5000`
  - **Expected**: Backend proxy used, session token included
  - **Verify**: PASS / FAIL / BLOCKED

- [ ] **3.8** Typecheck both repos
  - **Commands**:
    - Backend: `cd forgemind-backend && npm run typecheck`
    - Mobile: `cd forgemind-mobile && npx tsc --noEmit`
  - **Expected**: Exit code 0 for both
  - **Verify**: PASS / FAIL / BLOCKED

### PHASE 4: Commit and Push

- [ ] **4.1** Stage and commit backend changes
  - **Commands**:
    ```powershell
    cd forgemind-backend
    git add src/inventory/photosRouter.ts
    git add src/ai/photoCategorization.ts
    git add src/index.ts
    git commit -m "feat: add owned-items photo upload endpoint and categorization proxy

- POST /inventory/photos - upload photos to uploads/owned-items/
- POST /api/ai/categorize-photo - proxy to Flask with session auth
- Magic bytes validation, 5 MB limit
- Returns full server URLs for cross-device photo persistence"
    ```
  - **Verify**: Paste commit hash and git status output

- [ ] **4.2** Stage and commit mobile changes
  - **Commands**:
    ```powershell
    cd forgemind-mobile
    git add src/services/OwnedItemPhotoService.ts
    git add src/services/photoCategorization.ts
    git add src/screens/cosplayer/PhotoEntryScreen.tsx
    git add src/screens/cosplayer/ItemConfirmationScreen.tsx
    git commit -m "fix: upload owned-item photos to server for cross-device persistence

- Upload photos to /inventory/photos before saving items
- Store server URLs instead of local blob:/file: URIs
- Route photo categorization through backend proxy (not Flask directly)
- Show upload progress and 'not synced' badge on upload failure
- Fixes photos not showing on web reload or cross-device viewing"
    ```
  - **Verify**: Paste commit hash and git status output

- [ ] **4.3** Push both repos
  - **Commands**:
    ```powershell
    cd forgemind-backend
    git push origin feature/ai-core
    cd ../forgemind-mobile
    git push origin feature/ai-core
    ```
  - **Expected**: Both pushes succeed, no conflicts
  - **Verify**: Paste real push output

## Key Decisions

1. **Photo storage location**: `uploads/owned-items/` separate from marketplace `listings/` to allow different retention policies
2. **No new table**: Store photo URLs directly in `owned_attire.photo_urls` array as server paths (e.g., `["owned-items/uuid.jpg"]`)
3. **Backend proxy for categorization**: Mobile must call backend, which proxies to Flask with timeout handling and error mapping
4. **Same photo for categorization and storage**: Upload ONCE after categorization succeeds, use server URL for both display and storage
5. **Graceful degradation**: Upload failure keeps local URI as fallback for current session, shows "not synced" indicator
6. **No migration**: Existing items with dead URIs show placeholder via CrossPlatformImage (already implemented)

## File Changes Summary

### Backend (forgemind-backend)
- **New**: `src/inventory/photosRouter.ts` - owned-items photo upload
- **New**: `src/ai/photoCategorization.ts` - Flask categorization proxy
- **Modified**: `src/index.ts` - mount new routers

### Mobile (forgemind-mobile)
- **New**: `src/services/OwnedItemPhotoService.ts` - upload service
- **Modified**: `src/services/photoCategorization.ts` - use backend proxy
- **Modified**: `src/screens/cosplayer/PhotoEntryScreen.tsx` - upload after categorization
- **Modified**: `src/screens/cosplayer/ItemConfirmationScreen.tsx` - upload additional photos

## Dependencies
- Backend: multer, form-data (already installed)
- Mobile: expo-image-picker, fetch (already used)
- No new packages needed

## Rollback Plan
If tests fail:
1. Revert mobile commits first (keeps old local-only behavior)
2. Backend endpoints are additive (no breaking changes to existing routes)
3. Photo upload failures fall back to local URIs (backward compatible)

## Success Criteria
- [ ] Photo picked on phone shows on web
- [ ] Photo picked on web shows on phone
- [ ] Photos persist across app reload (web and native)
- [ ] Categorization goes through backend with session token
- [ ] No crashes on offline/dead URIs
- [ ] `npx tsc --noEmit` passes in both repos
- [ ] Commits pushed to feature/ai-core

---
**READY FOR IMPLEMENTATION**
