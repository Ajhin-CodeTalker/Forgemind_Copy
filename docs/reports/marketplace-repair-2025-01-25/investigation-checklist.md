# FORGEMIND Marketplace Repair Investigation Checklist
**Date:** 2025-01-25  
**Priority:** P1 — Critical  
**Status:** Investigation Phase

---

## 1. Database Schema Verification

### Tables to Inspect
- [ ] `owned_attire` — inventory items table
  - [ ] Verify `attire_id`, `user_id`, `availability_status`, `reserved_trade_id` columns
  - [ ] Check existing data and constraints
  - [ ] Identify items with `availability_status = 'free'` and `reserved_trade_id IS NULL`
  
- [ ] `listings` — marketplace listings table
  - [ ] Verify relationship to `owned_attire`
  - [ ] Check `listing_photos` and `photo_ids` implementation
  - [ ] Verify foreign key constraints
  
- [ ] `structured_offers` — trade offers table
  - [ ] **CRITICAL:** Verify `offered_item_id` foreign key target
  - [ ] Check if it references `listings` or `owned_attire`
  - [ ] Identify mismatch with actual trade submissions
  
- [ ] `photos` or image-related tables
  - [ ] Verify image storage schema
  - [ ] Check path storage and retrieval logic

### Migration Status
- [ ] Check if migration `039_fix_offered_item_fkey.js` has been applied
- [ ] Review all recent migrations for pending changes
- [ ] Verify transaction safety for trade acceptance

### Data Integrity
- [ ] Verify no orphaned records
- [ ] Check foreign key constraints are properly enforced
- [ ] Confirm ownership transfer logic preserves references

---

## 2. Image Storage and 404 Errors

### Failing Image Requests (from browser console)
- [ ] `ba91a9e7-4bd5-4f21-bf15-8eb6b0f6faa4.jpg` — HTTP 404
- [ ] `c927a368-5393-4575-a25d-2b8533e44c6b.jpg` — HTTP 404

### Investigation Steps
- [ ] Check if these UUIDs exist in the database
- [ ] Verify actual file existence on disk
- [ ] Check image storage path configuration
- [ ] Review backend image serving route (`/api/images/:id` or similar)
- [ ] Check file permissions and accessibility
- [ ] Verify upload service wrote files correctly
- [ ] Check for path construction errors (absolute vs relative)

### Working Images
- [ ] Identify which inventory images ARE loading successfully
- [ ] Compare working vs failing image records
- [ ] Document the difference in storage or retrieval

### Backend Services to Review
- [ ] Image upload service/controller
- [ ] Image retrieval/serving endpoint
- [ ] File storage configuration (local vs cloud)
- [ ] Image path resolution logic

---

## 3. Frontend Component Analysis

### CreateListingScreen.tsx
- [ ] Line ~555: Verify inventory filter logic
  - Current filter: `availability_status === 'free' && !reserved_trade_id`
- [ ] Check inventory loading state handling
- [ ] Verify item selection UI implementation
- [ ] Check image display for inventory items
- [ ] Review temporary POST body logging (needs removal)
- [ ] Verify listing photo upload implementation

### OwnedAttireContext.tsx
- [ ] Check inventory fetch implementation
- [ ] Verify loading state management
- [ ] Check error handling
- [ ] Verify refresh mechanism
- [ ] Check if context delays inventory display

### CrossPlatformImage.tsx
- [ ] Review image loading logic
- [ ] Check fallback/error state handling
- [ ] Verify path construction
- [ ] Check if it handles missing images correctly

### Marketplace Screens
- [ ] Marketplace listing display
- [ ] Listing detail view
- [ ] Image rendering in listings

### Trade Screens
- [ ] Make Offer screen — verify both item images display
- [ ] Trade Details screen — verify image preservation
- [ ] Trade History — verify completed trade images
- [ ] Trade comparison interface

---

## 4. Backend API Endpoints

### Inventory Endpoints
- [ ] GET `/api/inventory` or `/api/owned-attire`
- [ ] Verify response includes image URLs
- [ ] Check availability filtering on backend
- [ ] Verify proper error responses

### Listing Endpoints
- [ ] POST `/api/listings` — create listing
- [ ] GET `/api/listings/:id` — get listing details
- [ ] Verify listing photo handling
- [ ] Check relationship to inventory items

### Trade Endpoints
- [ ] POST `/api/trades` or `/api/offers` — create offer
- [ ] GET `/api/trades/:id` — get trade details
- [ ] PUT `/api/trades/:id/accept` — accept trade
- [ ] Check image data in responses
- [ ] Verify offered item reference (listing vs owned_attire)

### Image Endpoints
- [ ] GET `/api/images/:id` — serve image
- [ ] POST `/api/images/upload` — upload image
- [ ] Check error handling for missing images

---

## 5. Current Filter Logic

### Known Issues
- **Database state:**
  - 19 items: `availability_status = 'free'`
  - 2 items: `availability_status = 'committed'`
  - All 19 free items: `reserved_trade_id IS NULL`

- **Applied filter:**
  - Location: `CreateListingScreen.tsx`, line ~555
  - Logic: `availability_status === 'free' && !reserved_trade_id`

- **Browser verification status:** NOT COMPLETED

### Investigation Tasks
- [ ] Verify filter is actually applied in runtime
- [ ] Check if 19 free items are visible in Create Listing UI
- [ ] Confirm filter doesn't hide available items due to loading state
- [ ] Test with actual user account in browser
- [ ] Check if "committed" items are properly excluded
- [ ] Verify reserved items are excluded from listings

---

## 6. React Native Web Errors

### Reported Issues
- **Unexpected text nodes inside View components**

### Investigation Steps
- [ ] Review browser console for exact error messages
- [ ] Identify which components are throwing warnings
- [ ] Check for improper component nesting
- [ ] Review CreateListingScreen for text node violations
- [ ] Check marketplace and trade screens for similar issues
- [ ] Verify all text is wrapped in `<Text>` components
- [ ] Check for whitespace or newlines inside `<View>`

---

## Additional Investigation Areas

### Code Quality
- [ ] Remove temporary logging code
- [ ] Verify no hardcoded test image paths remain
- [ ] Check for proper error boundaries
- [ ] Verify loading states are properly implemented

### User Experience Issues
- [ ] "Overflowing, disorganized, unfriendly interfaces" — document specific problems
- [ ] Check responsive layout issues
- [ ] Review form organization in Create Listing
- [ ] Check trade comparison interface clarity

### Testing Requirements
- [ ] Document end-to-end workflow to test
- [ ] Identify test data needed
- [ ] Plan verification steps for each fix

---

## Next Steps

1. Complete all investigation tasks in this checklist
2. Document findings in `investigation-findings.md`
3. Create detailed repair plan in `repair-plan.md`
4. Execute repairs with verification at each step
5. Test complete workflow from inventory → listing → trade → completion

---

**Investigation Start:** [Timestamp TBD]  
**Investigation Complete:** [Timestamp TBD]  
**Repair Start:** [Timestamp TBD]  
**Repair Complete:** [Timestamp TBD]
