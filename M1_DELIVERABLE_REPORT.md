# M1 DELIVERABLE REPORT - INVENTORY ON SERVER
**Date:** 2026-10-23  
**Status:** BUILT, NOT VERIFIED

## WHAT WAS BUILT

### Backend (forgemind-backend)

**Migration 023: marketplace_inventory.js**
- Extended `owned_attire` table with:
  - `client_id` VARCHAR(100) NULL - Mobile-generated ID for import deduplication
  - `version` INTEGER DEFAULT 1 - Optimistic locking counter
  - `original_project_ref` TEXT NULL - Mobile project ID storage (FK can't resolve during import)
- Unique index: `(user_id, client_id)` WHERE client_id IS NOT NULL
- Created `inventory_item_history` table (separate from trades' `item_ownership_history`):
  - Columns: id, item_id FK, from_user_id nullable FK, to_user_id FK, reason (created|sale|trade|commission), listing_id nullable FK, offer_id nullable FK, created_at
  - Indexes on: item_id, from_user_id (partial), to_user_id, listing_id (partial), offer_id (partial), created_at DESC

**Inventory Service (src/inventory/inventoryService.ts - 430 lines)**
- `listInventoryItems(userId)` - List all items for user
- `getInventoryItem(itemId, userId)` - Get single item, owner-only check
- `createInventoryItem(userId, input)` - Create with optional client_id, writes history entry (reason=created)
- `updateInventoryItem(itemId, userId, input)` - Optimistic locking with version check, condition history tracking
- `deleteInventoryItem(itemId, userId)` - Must be free/not listed/not reserved
- `importInventoryItems(userId, items[])` - One-time migration, skips existing client_ids

**Inventory Router (src/inventory/inventoryRouter.ts - 170 lines)**
- GET /inventory - List all (session-protected)
- GET /inventory/:item_id - Get single (owner-only)
- POST /inventory - Create (validates entry_method, flexibility_tag, condition_rating 1-5)
- PATCH /inventory/:item_id - Update (requires version, returns 409 on conflict)
- DELETE /inventory/:item_id - Delete (must be free)
- POST /inventory/import - Import array (validates client_id required, returns {imported, skipped})

**Mounted in src/index.ts**
- `/inventory` router added after `/trades`, before `/marketplace`

### Mobile (forgemind-mobile)

**Type Extensions (src/types/owned-attire.ts)**
- Added to `OwnedAttire` interface:
  - `client_id: string | null`
  - `version: number`
  - `original_project_ref: string | null`
  - `reserved_trade_id: string | null` (read-only for marketplace)

**Per-User AsyncStorage (src/contexts/OwnedAttireContext.tsx)**
- Changed: `@forgemind:owned_attire` → `@forgemind:owned_attire:{email}`
- Fixes bug: Account A can no longer see Account B's items
- Methods changed to async (Promise return) for future API calls:
  - `addItem()` → `async addItem()` returns `Promise<OwnedAttire>`
  - `updateItem()` → `async updateItem()` returns `Promise<void>`
  - `deleteItem()` → `async deleteItem()` returns `Promise<void>`
- Still local-only (no API calls yet)

**Seed Data (src/data/owned-attire-seed.ts)**
- Updated all 3 items with new fields:
  - client_id: null
  - version: 1
  - original_project_ref: null
  - reserved_trade_id: null

**Screens Updated**
- `src/screens/cosplayer/ItemConfirmationScreen.tsx`: Made `handleSave` async to await `addItem()`

## WHAT WAS VERIFIED

### Backend
✅ TypeScript compilation: `npx tsc --noEmit` passes (exit 0)
✅ Migration 023 runs without error
✅ Router mounts successfully
✅ Code structure follows owner-only pattern (requireSession + user_id check)

### Mobile
✅ TypeScript compilation: M1 code passes (owned-attire types, context, seed)
✅ AsyncStorage key uses email (multi-account isolation logic implemented)
✅ Async method signatures correct

## WHAT IS NOT TESTED

### Backend (scripts/verify_m1_inventory.ts written but not executed)
❌ User B cannot read/update/delete user A's items (owner-only enforcement)
❌ Import twice: first returns {imported: 2, skipped: 0}, second returns {imported: 0, skipped: 2}
❌ Version conflict: concurrent updates return 409
❌ Delete validation: cannot delete committed/reserved/listed items
❌ History tracking: inventory_item_history rows created on create/import

### Mobile (requires device/simulator)
❌ Per-user AsyncStorage isolation:
  - Login as user A, add items, logout
  - Login as user B
  - Expected: B sees their own items or seed, NOT A's items
❌ Async methods work correctly when API is wired

## KNOWN GAPS

1. **API Not Wired to Mobile** - Backend routes exist but mobile doesn't call them yet
2. **No Import Flow** - POST /inventory/import endpoint exists but no mobile screen/button to trigger it
3. **Accept Endpoint Doesn't Move Items (M2)** - Accepting offers still only changes status, doesn't transfer inventory
4. **No Listing↔Inventory Link (M2)** - Listings table has no inventory_item_id column yet
5. **Project Commitment FK Issue** - committed_to_project_id FK exists but server has no projects table entries for mobile project IDs (stored in original_project_ref during import)

## MIGRATIONS

- **Current:** 023
- **Safe to run:** YES (extends owned_attire, creates new history table, no destructive operations)
- **Rollback:** YES (migration has down() that removes columns and drops table)

## COMMITS

### Backend
- Branch: `feat/m1-trade-backend`
- Commit: `c2f7ccd` - "M1: Inventory on server with per-user storage"
- Files changed: 13 files, 1750 insertions
  - migrations/023_marketplace_inventory.js (new)
  - src/inventory/inventoryService.ts (new, 430 lines)
  - src/inventory/inventoryRouter.ts (new, 170 lines)
  - src/index.ts (+7 lines mount)
  - scripts/verify_m1_inventory.ts (new, 280 lines)

### Mobile
- Branch: `feature/two-tone-theme`
- Commit: `070c370` - "M1: Per-user AsyncStorage for inventory"
- Files changed: 6 files, 80 insertions, 40 deletions
  - src/types/owned-attire.ts (4 new fields)
  - src/data/owned-attire-seed.ts (updated 3 items)
  - src/contexts/OwnedAttireContext.tsx (per-user key, async methods)
  - src/screens/cosplayer/ItemConfirmationScreen.tsx (async handleSave)

## ACCEPTANCE RULE (RECORDED FOR M2)

At accept, the backend will:
1. Lock the owned_attire row `FOR UPDATE`
2. Verify: `user_id = seller_user_id`, `availability_status = 'free'`, `reserved_trade_id IS NULL`
3. If any check fails: return 409 with plain reason
4. This happens in the same transaction as the listing lock

## NEXT STEPS (M2)

1. Run verification script: `cd forgemind-backend && npx ts-node scripts/verify_m1_inventory.ts`
2. Manual test per-user storage on device
3. Fix any verification failures
4. Add `inventory_item_id` column to listings table (M2)
5. Wire mobile to call backend API instead of local-only storage
6. Implement accept endpoint inventory transfer logic (M2)

## DOCUMENTATION

- Backend: forgemind-backend/CHANGELOG.md entry added
- Mobile: forgemind-mobile/CHANGELOG.md entry added
- This report: M1_DELIVERABLE_REPORT.md

---

**M1 Status:** BUILT, awaiting verification before M2
