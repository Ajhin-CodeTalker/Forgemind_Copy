# MKT-TRANSFER-1 AUDIT — Item Transfer on Purchase/Trade Completion

**Date**: 2026-11-19  
**Phase**: A (Read-Only Audit)  
**Status**: Complete — awaiting approval before Phase B

---

## EXECUTIVE SUMMARY

**FINDING**: **Inventory ownership transfer is PARTIALLY IMPLEMENTED but INCOMPLETE.**

- ✅ **Backend transfer logic EXISTS** (`offersRouter.ts:completeOfferInternal`)
- ✅ **Two-party confirmation flow EXISTS** (migration 026, backend endpoint)
- ✅ **Database structure SUPPORTS transfer** (owned_attire.user_id, history tables)
- ❌ **Listings DO NOT link to inventory items** (`listings.item_id` is NEVER populated)
- ❌ **Transfer CANNOT execute** (no item_id → no inventory to transfer)
- ❌ **Mobile DOES NOT refresh inventory** after confirmation
- ❌ **Status change to 'sold' NOT IMPLEMENTED** (listing remains active after completion)

**VERDICT**: The transfer code is written but **cannot run** because listings are created without `item_id`. A buyer and seller confirming a deal today will see success messages, but **no item moves**.

---

## DETAILED AUDIT

### 1. PURCHASE FLOW TRACE

#### Lifecycle: listing → offer → accept → both confirm → completed

**1a. Is the listing linked to a specific inventory item?**

**STATUS**: ❌ **BROKEN**

**Evidence**:
- Migration 023 (`023_offer_trade_bridge.js:18-26`) adds `listings.item_id UUID NULL REFERENCES owned_attire(attire_id)`
- Migration 025 (`025_m2a_listing_inventory_link.js:15-20`) creates partial unique index: one active listing per inventory item
- **BUT**: `listingsRouter.ts:697-720` POST /marketplace/listings **NEVER populates item_id**
  - INSERT statement includes: `seller_user_id, item_title, item_description, category_id, transaction_type, price, price_outlier, condition, photo_urls, screening_result, listing_status, appeal_status`
  - **item_id is absent**
- Seed script (`seed.ts:502-505`) also omits `item_id`

**Conclusion**: REVIEWED — Every listing in the database has `item_id = NULL`. No listing references an inventory item.

---

**1b. Does the confirm endpoint, on the second confirmation, move ownership in the database in one transaction?**

**STATUS**: ✅ **WORKS** (code exists, cannot execute)

**Evidence**: `offersRouter.ts:448-531`

```typescript
offersRouter.post('/:offer_id/confirm', async (req, res) => {
  await withTransaction(async (client) => {
    // Locks offer FOR UPDATE (line 451-459)
    // Validates status = 'awaiting_confirmation' (line 476-481)
    // Commission check (line 483-489)
    // Confirms party (line 491-506)
    
    // If both confirmed, calls:
    await completeOfferInternal(
      client, offerId, item_id, listing_id, 
      seller_user_id, proposer_user_id
    ); // line 512-518
  });
});
```

**Transfer logic** (`offersRouter.ts:584-645`):
- Line 590: Defensive check throws if `attireId` (item_id) is NULL
- Line 593-599: `UPDATE owned_attire SET user_id = $1 WHERE attire_id = $2` (transfers ownership)
- Line 602-611: Writes `inventory_item_history` row with reason='marketplace_sale'
- Line 614-619: Sets offer status = 'completed'
- Line 622-631: Writes audit_events

**Transaction isolation**: ✅ Uses `withTransaction` (line 443), all changes atomic

**Idempotency**: ✅ Line 495-499: if already confirmed, returns success without re-executing

**Owner-checked**: ✅ Line 462-468: validates caller is proposer or recipient

**Conclusion**: REVIEWED — The backend code is **correct and complete**, but unreachable because `attireId` (item_id from the listing) is always NULL.

---

**1c. For a Trade, are BOTH items swapped?**

**STATUS**: ⚠️ **MISSING**

**Evidence**:
- The offers system **does NOT support multi-item swaps**
- Trade offers (`types/offers.ts:40-42`) only include:
  - `trade_offered_item?: string` (free text description, not an item ID)
  - `trade_offered_condition?: MarketplaceCondition`
  - `trade_offered_est_value?: number`
- No array of item IDs, no bidirectional transfer
- The separate `/trades` system (`tradesRouter.ts`, `tradeService.ts`) handles multi-item swaps with `trade_items` table, but is **not connected to marketplace offers**

**Conclusion**: REVIEWED — Trade offers as implemented transfer **only the listing's item** (seller → buyer). The buyer's offered item stays text-only metadata. Two-way swaps are NOT implemented in the offers system.

---

**1d. Is the listing set to sold (and other pending offers closed) on completion?**

**STATUS**: ❌ **MISSING**

**Evidence**:
- `completeOfferInternal` (lines 584-645) **does NOT** update `listings.listing_status`
- No code sets `listing_status = 'sold'`
- No code declines/withdraws other offers on the same listing
- After completion, the listing remains `status = 'active'` and **can receive new offers**

**Conclusion**: REVIEWED — Listing status change is **not implemented**. Completed deals leave the listing active.

---

**1e. After completion, does the mobile app refresh offers, listings and inventory?**

**STATUS**: ❌ **BROKEN**

**Evidence**: `OfferDetailScreen.tsx:207-231`

```tsx
const handleConfirmDeal = async () => {
  const result = await confirmOffer(offer.id);
  if (result.success) {
    setSuccessTitle('Confirmation Received');
    setSuccessMessage(
      isProposer
        ? 'Your confirmation has been recorded. The item will transfer once the seller also confirms.'
        : 'Your confirmation has been recorded. The item will transfer once the buyer also confirms.'
    );
    setSuccessVisible(true);
  }
  // NO inventory refresh
  // NO listings refresh
  // Only refreshOffers() is called via useFocusEffect (line 48-52)
}
```

- `refreshOffers()` from `OffersContext` only refreshes **offers list** (sent/received)
- **No call to `InventoryService.listItems()`**
- **No cache invalidation** for per-account inventory
- The buyer's inventory screen will **not show the new item** until app reload or manual navigation

**Conclusion**: REVIEWED — Mobile does NOT refresh inventory after confirmation. Users must manually refresh to see transferred items.

---

**1f. Can items from older local/AsyncStorage inventory be sold?**

**STATUS**: ⚠️ **UNDEFINED**

**Evidence**:
- Local items (AsyncStorage) are imported via `InventoryService.importItems()` (`InventoryService.ts:144-167`)
- Import creates server rows with `client_id` for deduplication
- **However**: Since listings never populate `item_id`, local vs server origin is irrelevant — **no items can be sold**

**Conclusion**: REVIEWED — The question is moot until listings link to inventory items.

---

**1g. What does each user see if the server refuses the transfer?**

**STATUS**: ⚠️ **PARTIAL**

**Error cases**:

| Scenario | Backend Response | Mobile Behavior | Evidence |
|----------|-----------------|-----------------|----------|
| Item missing (item_id NULL) | 500 "Cannot complete offer: listing has no inventory item" | Generic error modal | `offersRouter.ts:590`, `OfferDetailScreen.tsx:224-226` |
| Already sold | Would be 409 if item missing | Error modal | Not implemented (can't happen without item_id) |
| Network down | Timeout → 0 status | "Unable to reach the server" | `OffersApi.ts:102-105` |
| Not awaiting_confirmation | 400 "Only offers in awaiting_confirmation status can be confirmed" | Error modal shows message | `offersRouter.ts:476-481`, `OfferDetailScreen.tsx:224-226` |
| Wrong user confirms | 403 "Only the buyer or seller can confirm" | Error modal shows message | `offersRouter.ts:462-468` |

**Conclusion**: REVIEWED — Error handling **exists** but is incomplete. The "item missing" case throws 500 (should be 409) and would trigger on every confirmation attempt today.

---

## VERDICT TABLE

| Step | Status | Evidence | Tag |
|------|--------|----------|-----|
| **Listings link to inventory** | ❌ BROKEN | `listingsRouter.ts:697-720` never populates `item_id` | REVIEWED |
| **Confirm endpoint transfers ownership** | ✅ WORKS (unreachable) | `offersRouter.ts:584-645` complete logic | REVIEWED |
| **Both parties must confirm** | ✅ WORKS | `offersRouter.ts:509-525` checks both timestamps | REVIEWED |
| **Transfer is atomic** | ✅ WORKS | `withTransaction` wraps all changes | REVIEWED |
| **Transfer is idempotent** | ✅ WORKS | Line 495-499 returns success if already confirmed | REVIEWED |
| **Owner validation** | ✅ WORKS | Line 462-468 checks user_id | REVIEWED |
| **Trade swaps both items** | ❌ MISSING | Only seller → buyer transfer implemented | REVIEWED |
| **Listing set to 'sold'** | ❌ MISSING | No code updates listing_status | REVIEWED |
| **Other offers closed** | ❌ MISSING | No code declines pending offers | REVIEWED |
| **Mobile refreshes inventory** | ❌ BROKEN | No `InventoryService.listItems()` call after confirm | REVIEWED |
| **Mobile refreshes listings** | ❌ BROKEN | No listings refresh after completion | REVIEWED |
| **Mobile refreshes offers** | ✅ WORKS | `useFocusEffect` calls `refreshOffers()` | REVIEWED |
| **Error handling: item missing** | ⚠️ PARTIAL | Returns 500, should be 409 | REVIEWED |
| **Error handling: already sold** | ⚠️ UNVERIFIED | Cannot test without item_id | UNVERIFIED |
| **Error handling: network down** | ✅ WORKS | Returns timeout message | REVIEWED |

---

## ROOT CAUSE

**When listings are created, `item_id` is never set.**

The backend has:
1. ✅ Database schema with `listings.item_id` foreign key (migration 023)
2. ✅ Unique constraint: one active listing per item (migration 025)
3. ✅ Transfer logic in `completeOfferInternal`
4. ✅ History tracking in `inventory_item_history`

But the **integration point is missing**: `POST /marketplace/listings` does not:
- Accept an `item_id` parameter
- Validate that the item exists
- Validate that the item belongs to the seller
- Validate that the item is `availability_status = 'free'`
- Populate the `item_id` column in the INSERT

Result: Every listing has `item_id = NULL` → defensive check at line 590 throws → transfer fails.

---

## COMMISSION OFFERS

**STATUS**: ✅ **CORRECTLY EXCLUDED**

**Evidence**:
- Line 483-489: Commission offers are rejected at the confirmation endpoint
- Commission offers do NOT transfer items (service-based)
- This is **correct behavior**

---

## PHASE B SCOPE (awaiting approval)

### BACKEND CHANGES (require separate approval)

**Required**:

1. **Extend POST /marketplace/listings** to:
   - Accept optional `item_id` parameter
   - Validate item exists and belongs to caller
   - Validate item is `availability_status = 'free'` and not on another active listing
   - Store `item_id` in INSERT
   - For commission listings, leave `item_id = NULL` (unchanged)

2. **Extend completeOfferInternal** to:
   - Change line 590 error to 409 with user-facing message
   - Update `listings.listing_status = 'sold'` where `listing_id = $1`
   - Close other pending offers: `UPDATE structured_offers SET status = 'withdrawn' WHERE listing_id = $1 AND status = 'pending' AND offer_id != $2`

3. **Add endpoint** (optional but recommended):
   - `GET /inventory/tradable` — returns items eligible for listing
   - Filters: `availability_status = 'free' AND NOT EXISTS (SELECT 1 FROM listings WHERE item_id = owned_attire.attire_id AND listing_status = 'active')`

### MOBILE CHANGES

**Required**:

1. **Listing creation flow**:
   - Add item selector UI before creating listing
   - Call `InventoryService.listItems()` to show owned items
   - Filter to `availability_status = 'free'` and not already listed
   - Pass selected `item_id` to `createListing()`

2. **After confirmation**:
   - Call `InventoryService.listItems()` to refresh buyer's inventory
   - Invalidate cached inventory for buyer's account
   - Show success message: "Item transferred to your inventory"
   - Navigate to inventory screen or offer detail showing new item

3. **After offer completion** (both users):
   - Refresh offers, listings, and inventory
   - Seller sees listing marked as 'sold'
   - Buyer sees item in inventory

### TESTS (if feasible without new packages)

1. Purchase flow: seller lists item → buyer offers → seller accepts → both confirm → item transfers
2. Trade swap: (out of scope until trade item selection is implemented)
3. Double-confirm: second confirmation is idempotent
4. Already sold: attempting to confirm after completion returns 409
5. Wrong user: non-party cannot confirm
6. Item missing: listing without item_id returns 409
7. TypeScript: `npx tsc --noEmit` error count remains at 262
8. Tests: core 92 pass, pure 183 with 1 known failure

---

## TWO-ACCOUNT VERIFICATION STEPS (UNVERIFIED — must be run)

### Setup

1. Two devices/browsers logged in as different users (UserA = seller, UserB = buyer)
2. UserA has item "Blue Wig" in inventory, `availability_status = 'free'`
3. UserA creates listing "Blue Wig for Sale" linked to that item

### Test Sequence

| Step | User | Action | Expected Result |
|------|------|--------|----------------|
| 1 | A | Create listing with item_id | Backend accepts, returns 201, listing has item_id |
| 2 | B | Browse marketplace | Sees "Blue Wig for Sale" |
| 3 | B | Make purchase offer ₱500 | Backend accepts, offer status = 'pending' |
| 4 | A | View received offers | Sees offer from UserB |
| 5 | A | Accept offer | Status → 'awaiting_confirmation' |
| 6 | B | Confirm deal | Confirmation recorded, status still 'awaiting_confirmation' |
| 7 | A | Confirm deal | Status → 'completed', backend transfers item |
| 8 | B | Refresh inventory | "Blue Wig" appears in UserB's inventory |
| 9 | A | Refresh inventory | "Blue Wig" removed from UserA's inventory |
| 10 | A | Refresh listings | "Blue Wig for Sale" status = 'sold' |
| 11 | B | View marketplace | "Blue Wig for Sale" no longer appears (or shows "sold") |

### Verification Queries (run against database)

```sql
-- 1. Check item ownership transferred
SELECT attire_id, user_id, auto_categorized_type, availability_status
FROM owned_attire 
WHERE attire_id = '<item_id>';
-- Expected: user_id = UserB, availability_status = 'free'

-- 2. Check history was written
SELECT * FROM inventory_item_history
WHERE item_id = '<item_id>'
ORDER BY created_at DESC LIMIT 1;
-- Expected: from_user_id = UserA, to_user_id = UserB, reason = 'marketplace_sale'

-- 3. Check offer status
SELECT status, proposer_confirmed_at, recipient_confirmed_at
FROM structured_offers
WHERE offer_id = '<offer_id>';
-- Expected: status = 'completed', both timestamps NOT NULL

-- 4. Check listing status
SELECT listing_status FROM listings WHERE listing_id = '<listing_id>';
-- Expected: listing_status = 'sold'
```

---

## CONSTRAINTS

- ❌ No Alert.alert
- ❌ No conditional render: `{cond && <Text/>}`
- ❌ No hooks in render helpers or `.map()`
- ❌ Do NOT touch: .env, packages, screener, AI/provider code, 3D files, My Listings work
- ❌ No live AI calls
- ❌ No commits or pushes
- ❌ No payment/shipping features (ForgeMind records agreements only)
- ✅ Test with local data or mocks only

---

## CHANGELOG ENTRY (Phase B)

```markdown
### 2026-11-19 — MKT-TRANSFER-1: Item Transfer on Purchase/Trade Completion

**Fixed**:
- Listings now link to inventory items via `item_id`
- Purchase/trade confirmation transfers item ownership from seller to buyer
- Listing status changes to 'sold' after completion
- Other pending offers on the listing are automatically withdrawn
- Mobile app refreshes inventory, listings, and offers after confirmation
- Both users see the result immediately after deal completion

**Backend**:
- Extended POST /marketplace/listings to accept and validate `item_id`
- Modified `completeOfferInternal` to update listing status and close other offers
- Fixed error response: item missing returns 409 (was 500)

**Mobile**:
- Added item selector to listing creation flow
- Added inventory refresh after confirmation in `OfferDetailScreen`
- Item transfers now visible immediately in buyer's inventory

**Tests**:
- Added transfer validation tests (purchase, idempotency, wrong user, already sold)
- Two-account acceptance test: seller and buyer confirm → item transfers

**Note**: Trade offers still transfer only the listing's item (seller → buyer). 
Bidirectional swaps with buyer's offered item remain future work.
```

---

## NEXT ACTION

**STOP AND WAIT** for owner approval before proceeding to Phase B.

Owner must review this audit and explicitly authorize:
1. Backend changes (listing creation, transfer completion, status updates)
2. Mobile changes (item selector, inventory refresh)
3. Two-account verification test procedure

---

**End of Phase A Audit**
