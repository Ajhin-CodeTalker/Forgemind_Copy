# MKT-WORKING-1 Implementation Plan

**Task**: Make Purchase and Trade actually work (backend + mobile, minimum viable)  
**Date**: 2025-01-19  
**Scope**: Backend validation + transaction logic, then mobile UI for item selection

---

## Pre-Implementation Context

**Database Schema** (verified from migrations 005, 007, 019, 023, 024):
- `owned_attire` table: attire_id (PK), user_id, availability_status ('free'|'committed'), ...
- `listings` table: listing_id (PK), seller_user_id, item_id (FK to owned_attire), listing_status, post_type
- `structured_offers` table: offer_id (PK), listing_id, proposer_user_id, offer_type, status, offered_item_id (NULL, text-based currently), trade_offered_item (text), proposer_confirmed_at, recipient_confirmed_at
- `inventory_item_history` table: id (PK), item_id, from_user_id, to_user_id, reason ('created'|'sale'|'trade'|'commission'), listing_id, offer_id, created_at
- Constraint: CHECK (reason IN ('created', 'sale', 'trade', 'commission'))

**Working-Tree State** (from setup.md):
- `completeOfferInternal` has edits: reason 'marketplace_sale' → 'sale', 'transferred_at' → 'created_at'
- Listing creation never sets item_id (line ~697 in listingsRouter.ts)
- Trade offers store only free text (offered_item_id is NULL)
- Migration 028 backfilled placeholder items on old listings (leave untouched)

**Port 3000 Backend**: Hot-reloading with `tsx watch`, writes to forgemind_dev. **DO NOT EDIT FILES while it's running.**

**Safety Rules**:
- Test backend runs on port 3001 with `DB_NAME=forgemind_test PORT=3001 tsx src/index.ts`
- Never touch .env, never kill port 3000 process
- No migrations without approval
- All verification must run against forgemind_test

---

## Implementation Order

### BACKEND (forgemind-backend/src/marketplace/)

#### 1. Listing Creation: Accept and Validate item_id

**File**: `listingsRouter.ts` (~line 680-750, the POST /marketplace/listings handler)

**What to do**:
- After category validation and before `parseListingInput`, read `body.item_id` if present
- For Sell/Trade listings (post_type 'sell' or 'trade'):
  - If item_id is NULL or missing: reject with 400 and clear message: "New versions of ForgeMind require an inventory item for Sell and Trade listings. Please update your app."
  - Query `owned_attire` WHERE attire_id = $1 AND user_id = $2 AND availability_status = 'free'
  - If no rows: reject with 400: "That item does not exist, does not belong to you, or is not available."
  - Query `listings` WHERE item_id = $1 AND listing_status = 'active' to check if already listed
  - If rows found: reject with 409: "This item is already on an active listing."
  - Store item_id in the INSERT statement (replace the missing column)
- For Commission listings (post_type 'commission'):
  - item_id must be NULL; if present, reject with 400: "Commission listings do not require an inventory item."
- Insert item_id into the listings table INSERT statement at line ~697

**Verification**:
```bash
# Start test backend
DB_NAME=forgemind_test PORT=3001 tsx src/index.ts

# In separate terminal, test with curl or Postman:
# - POST /marketplace/listings with post_type='sell' and no item_id → 400
# - POST with item_id not owned by caller → 400
# - POST with item_id already on active listing → 409
# - POST commission with item_id → 400
# - POST valid sell listing with owned free item_id → 201, listing created

# Query forgemind_test:
SELECT listing_id, item_id, post_type, listing_status FROM listings WHERE item_id IS NOT NULL ORDER BY created_at DESC LIMIT 5;
# Confirm item_id is stored for sell/trade, NULL for commission
```

---

#### 2. Offer Creation: Accept and Validate offered_item_id for Trades

**File**: `offersRouter.ts` (~line 30-150, the POST /marketplace/offers handler)

**What to do**:
- After validating `offer_type === 'trade'` and `trade_offered_item` (the text description), add:
  - Read `input.offered_item_id` (UUID, optional)
  - If offer_type is 'trade':
    - If offered_item_id is NULL or missing: reject with 400: "Trade offers require an inventory item. Please select an item you're offering."
    - Query `owned_attire` WHERE attire_id = $1 AND user_id = $2 (proposer) AND availability_status = 'free'
    - If no rows: reject with 400: "The item you're offering does not exist, does not belong to you, or is not available."
  - If offer_type is 'purchase' or 'commission':
    - offered_item_id must be NULL; if present, reject with 400: "Only trade offers can include an item."
- Add `offered_item_id` to the INSERT statement (column already exists from migration 007, currently unused)

**Verification**:
```bash
# With test backend still running on port 3001:
# - POST /marketplace/offers with offer_type='trade' and no offered_item_id → 400
# - POST with offered_item_id not owned by proposer → 400
# - POST with offered_item_id not free → 400
# - POST purchase with offered_item_id → 400
# - POST valid trade with owned free offered_item_id → 201

# Query forgemind_test:
SELECT offer_id, offer_type, offered_item_id, trade_offered_item FROM structured_offers WHERE offer_type='trade' ORDER BY created_at DESC LIMIT 5;
# Confirm offered_item_id is stored for trades, NULL for purchase/commission
```

---

#### 3. Offer Completion: Transaction Logic for Purchase and Trade

**File**: `offersRouter.ts`, function `completeOfferInternal` (~line 650-750)

**Current state**: Working-tree edits exist (reason 'sale', column 'created_at'), not yet proven.

**What to do**:
- At the start of `completeOfferInternal`, before any UPDATE:
  - **Validation block** (return 409 if any fail):
    - Purchase offers: `if (!attireId) throw new Error('LISTING_NO_ITEM');` → 409 "This listing has no inventory item and cannot be completed."
    - Trade offers: `if (!attireId || !offer.offered_item_id) throw new Error('TRADE_MISSING_ITEM');` → 409 "This trade is missing an item and cannot be completed."
    - **Ownership check** (both items):
      - Query `owned_attire` WHERE attire_id = $1 AND user_id = $2 for listing's item (seller must still own it)
      - Query `owned_attire` WHERE attire_id = $1 AND user_id = $2 for offered_item_id (buyer must still own it) if trade
      - If either query returns 0 rows: 409 "One of the items no longer belongs to its owner and the transaction cannot complete."
- **Transaction block** (existing `withTransaction` wrapper):
  - Purchase (offer_type='purchase'):
    - `UPDATE owned_attire SET user_id = $1, availability_status = 'free', updated_at = NOW() WHERE attire_id = $2` (buyer gets seller's item)
    - `INSERT INTO inventory_item_history (item_id, from_user_id, to_user_id, reason, listing_id, offer_id, created_at) VALUES ($1, $2, $3, 'sale', $4, $5, NOW())`
  - Trade (offer_type='trade'):
    - `UPDATE owned_attire SET user_id = $1, availability_status = 'free', updated_at = NOW() WHERE attire_id = $2` (buyer gets seller's item)
    - `UPDATE owned_attire SET user_id = $1, availability_status = 'free', updated_at = NOW() WHERE attire_id = $2` (seller gets buyer's item)
    - Two history INSERTs:
      - `INSERT ... VALUES (seller_item_id, sellerUserId, buyerUserId, 'trade', listingId, offerId, NOW())`
      - `INSERT ... VALUES (buyer_item_id, buyerUserId, sellerUserId, 'trade', listingId, offerId, NOW())`
  - Commission: no item transfer, existing logic unchanged
  - All types: existing logic for marking offer completed, listing sold, withdrawing other pending offers
- **Idempotency**: If status is already 'completed', do nothing (no error)
- **Error handling**: Catch exceptions, rollback (transaction wrapper handles this), return 500

**Verification**:
```bash
# Create two test users in forgemind_test (mark as verified manually)
# User A: create sell listing with item_id=X
# User B: create purchase offer on that listing with offered_price
# User A: accept offer → status 'awaiting_confirmation'
# User B: POST /offers/:id/confirm → recipient_confirmed_at set
# User A: POST /offers/:id/confirm → proposer_confirmed_at set, completeOfferInternal runs

# Query forgemind_test:
SELECT user_id FROM owned_attire WHERE attire_id = 'X';
# Should be User B (buyer)

SELECT * FROM inventory_item_history WHERE item_id = 'X' ORDER BY created_at DESC LIMIT 1;
# Should show from_user_id=A, to_user_id=B, reason='sale'

SELECT listing_status FROM listings WHERE listing_id = '...';
# Should be 'sold'

SELECT status FROM structured_offers WHERE listing_id = '...' AND offer_id != '...';
# Other pending offers should be 'withdrawn'

# Repeat for trade: User A has item X, User B has item Y
# Create trade listing with item_id=X, trade offer with offered_item_id=Y
# Both accept, both confirm → items swap
SELECT user_id FROM owned_attire WHERE attire_id IN ('X', 'Y');
# X owned by B, Y owned by A

SELECT COUNT(*) FROM inventory_item_history WHERE reason='trade' AND (item_id='X' OR item_id='Y');
# Should be 2 (one row per item)

# Test double-confirm: User A confirms again → no error, no duplicate history rows
# Test wrong owner: UPDATE owned_attire SET user_id = 'other' WHERE attire_id = 'X'; then try confirm → 409
# Test null item_id: UPDATE listings SET item_id = NULL; then try confirm → 409
```

---

### MOBILE (forgemind-mobile/src/)

#### 4. Create Listing: Add Item Picker for Sell/Trade

**File**: `screens/cosplayer/CreateListingScreen.tsx` (~line 150-250, form section)

**What to do**:
- Import inventory context: `import { useInventory } from '../../contexts/InventoryContext';` (verify this exists or use direct API call)
- Add state: `const [selectedItemId, setSelectedItemId] = useState<string | null>(null);`
- Add error state: `const [itemError, setItemError] = useState('');`
- Load user's inventory on mount (free items only):
  ```tsx
  const { items, isLoading: inventoryLoading } = useInventory(); // or fetch directly
  const freeItems = items.filter(item => item.availability_status === 'free');
  ```
- **Conditional picker** (after condition field, before photos):
  - If transactionType is 'buy' (sell) or 'trade': show required item picker
  - If transactionType is 'commission': hide picker, set selectedItemId to null
  - Picker UI: FlatList or dropdown showing item name/category/condition, onPress sets selectedItemId
  - Show "No available items" message if freeItems.length === 0
- **Validation** in `validateFields()`:
  - If transactionType is 'buy' or 'trade': `if (!selectedItemId) { setItemError('Select an item from your inventory'); isValid = false; }`
  - If transactionType is 'commission': selectedItemId must be null
- **Submit** in `handleSubmit()`:
  - Add `item_id: selectedItemId` to the input object (only for sell/trade)
- **Error handling**:
  - 400 "New versions require..." → show update prompt modal
  - 400 "item does not exist..." → setItemError('This item is no longer available')
  - 409 "already on active listing" → setItemError('This item is already listed')
- **Ternary rendering** (no `{cond && <View/>}`):
  ```tsx
  {(transactionType === 'buy' || transactionType === 'trade') ? (
    <View style={styles.field}>
      <Text style={styles.label}>Select Item *</Text>
      {inventoryLoading ? <ActivityIndicator /> : (
        freeItems.length === 0 ? (
          <Text style={styles.helperText}>You have no available items. Add items to your inventory first.</Text>
        ) : (
          <FlatList data={freeItems} renderItem={...} keyExtractor={item => item.id} />
        )
      )}
      {itemError ? <Text style={styles.errorText}>{itemError}</Text> : null}
    </View>
  ) : null}
  ```

**Verification**:
```bash
# Mobile type check (from workspace root)
cd forgemind-mobile
npx tsc --noEmit 2>&1 | grep -c "error TS"
# Should be 262 (baseline)
npx tsc --noEmit 2>&1 | grep CreateListingScreen
# Should be 0 errors in this file

# Existing test suites (no regression)
npm test -- core-logic.test.ts
# Should pass 92 tests
npm test -- pureUtils.test.ts
# Should pass 183 tests (1 known failure unrelated)
```

**UNVERIFIED (requires phone)**:
- User can see their inventory items in the picker
- Selecting an item enables the Create button
- Submitting a sell listing with item_id succeeds
- Submitting commission without item_id succeeds
- Error messages display correctly

---

#### 5. Make Offer (Trade): Add Item Picker

**File**: `screens/cosplayer/MakeOfferScreen.tsx` (~line 220-300, trade offer form)

**What to do**:
- Add state: `const [selectedOfferedItemId, setSelectedOfferedItemId] = useState<string | null>(null);`
- Load user's inventory (free items only) on mount
- **Conditional picker** (in `offerType === 'trade'` block, after tradeItem and tradeCondition):
  - Show required "Your item" picker (FlatList or dropdown)
  - onPress sets selectedOfferedItemId
  - Show "No available items" if freeItems.length === 0
- **Validation** in `validateFields()`:
  - If offerType is 'trade': `if (!selectedOfferedItemId) { setItemError('Select an item you're offering'); isValid = false; }`
- **Submit** in `handleSubmit()`:
  - Add `offered_item_id: offerType === 'trade' ? selectedOfferedItemId : undefined` to input
- **Error handling**:
  - 400 "require an inventory item" → setItemError('Select an item from your inventory')
  - 400 "does not belong to you" → setItemError('This item is no longer available')
- **Ternary rendering** (same pattern as CreateListingScreen)

**Verification**:
```bash
cd forgemind-mobile
npx tsc --noEmit 2>&1 | grep MakeOfferScreen
# Should be 0 errors

# Existing test suites (no regression)
npm test
```

**UNVERIFIED (requires phone)**:
- Trade offers show item picker
- Purchase and commission offers do not
- Submitting a trade with selected item_id succeeds
- Error messages display correctly

---

#### 6. Offer Completion: Refresh Inventory on Success

**File**: `screens/cosplayer/OfferDetailScreen.tsx` (or wherever confirm button lives, verify location)

**What to do**:
- After successful confirm (when status becomes 'completed'):
  - Invalidate per-account inventory cache: `queryClient.invalidateQueries(['inventory', user.email])` (or equivalent)
  - Refetch offers: `refetchOffers()` (existing)
  - Refetch listings: `refetchListings()` (existing)
  - Show success message: "Transaction complete! Check your inventory."
- **Error handling** (in existing error block):
  - 401/403: "You don't have permission to confirm this offer."
  - 404: "This offer no longer exists."
  - 409: "This transaction cannot be completed. One of the items may no longer be available."
  - Network down: "Connection failed. Please try again."
- No `Alert.alert` (use ConfirmationModal or plain Text)

**Verification**:
```bash
cd forgemind-mobile
npx tsc --noEmit 2>&1 | grep OfferDetailScreen
# Should be 0 errors (or existing baseline)
```

**UNVERIFIED (requires two phones)**:
- After both parties confirm, buyer sees item in their inventory without restart
- Seller no longer sees item
- Listing shows sold
- Error messages display for 401/403/404/409/network

---

### BACKEND BUILD AND HEALTH

**File**: `forgemind-backend/`

**Verification**:
```bash
# From backend directory
npm run build
# Should complete without errors

npm test
# Should pass 36/36 tests (last known baseline)
```

---

## Risks and Dependencies

**Risk 1: Hot-reload on port 3000**
- **Mitigation**: Verify .env unchanged (hash compare), confirm port 3000 process not touched
- **Detection**: `Get-FileHash forgemind-backend\.env`, compare to setup.md hash

**Risk 2: Item ownership race condition**
- **Mitigation**: Use `FOR UPDATE` row lock in completeOfferInternal ownership check
- **Detection**: Concurrent confirm attempts should serialize, one succeeds, one gets 409

**Risk 3: Double-confirm creating duplicate history rows**
- **Mitigation**: Idempotent check at start of completeOfferInternal (if already completed, return success)
- **Verification**: Test confirms this in step 3

**Risk 4: Mobile inventory context missing or different API**
- **Mitigation**: Verify InventoryContext exists in forgemind-mobile/src/contexts/ before implementation
- **Fallback**: Direct API call to /inventory if context unavailable

**Risk 5: Migration needed for additional constraints**
- **Mitigation**: Test against existing schema first; only propose migration if proven necessary
- **Approval**: Stop and ask user with exact SQL if schema change required

**Dependency 1: Backend before mobile**
- Mobile screens depend on backend accepting item_id and offered_item_id
- Must complete backend steps 1-3 and verify before starting mobile steps 4-6

**Dependency 2: Test database clone**
- setup.md confirms forgemind_test exists as clone of forgemind_dev
- Verify before first test: `psql -U forgemind_app -d forgemind_test -c "SELECT COUNT(*) FROM users;"`

**Dependency 3: Two verified users for testing**
- Must create/mark users in forgemind_test only (NOT forgemind_dev)
- Query: `INSERT INTO users (...) VALUES (...); UPDATE users SET verification_status='verified' WHERE email='test@example.com';`

---

## Finish Checklist

- [ ] Stop port 3001 process only (not port 3000)
- [ ] Verify .env unchanged: `Get-FileHash forgemind-backend\.env` matches setup.md hash (7AD5250E3DBAB318CF1CF75137DA5B2328AA48393521F037DDF207E8838ABF65)
- [ ] Verify port 3000 still running: `Get-Process -Id 29972` (from setup.md)
- [ ] Show `git diff --stat` (no commits, as per safety rules)
- [ ] Label all claims: EXECUTED-VERIFIED (ran command), REVIEWED (read code), UNVERIFIED (requires phone)
- [ ] Write report: `docs/reports/MKT-WORKING-1-<date>.md` with:
  - Files changed (list with line counts)
  - Test output (backend 36/36, mobile type check 262 baseline, core 92, pure 183)
  - UNVERIFIED items (all phone behavior)
  - Known limitations (no My Listings screen, no styling polish, commission unchanged)
- [ ] Update CHANGELOG.md with dated entry:
  ```md
  ## [Unreleased] - 2025-01-19
  ### Added
  - Backend: Listing creation validates and stores item_id for sell/trade listings
  - Backend: Offer creation validates and stores offered_item_id for trade offers
  - Backend: Purchase and trade completion transfers item ownership with inventory_item_history
  - Mobile: Item picker on Create Listing screen for sell/trade types
  - Mobile: Item picker on Make Offer screen for trade offers
  - Mobile: Inventory cache invalidation after offer completion
  
  ### Fixed
  - Backend: completeOfferInternal now uses correct history reason ('sale' not 'marketplace_sale')
  - Backend: Offer completion validates item ownership before transfer to prevent race conditions
  ```
- [ ] Provide exact two-phone test steps (no claims, just instructions):
  ```md
  1. Phone A: Register as alice@test.local, verify in DB, create sell listing with item from inventory
  2. Phone B: Register as bob@test.local, verify in DB, create purchase offer on Alice's listing
  3. Phone A: Accept Bob's offer in Offer Log
  4. Phone B: Confirm transaction in Offer Log → see "Confirm" prompt
  5. Phone A: Confirm transaction → see "Transaction complete"
  6. Phone B: Open Inventory screen → item should appear (without app restart)
  7. Phone A: Open Inventory screen → item should be gone
  8. Both: View listing → should show "Sold" status
  
  Repeat for trade (both select items).
  ```

---

## Estimated Effort

- Backend: 3 steps × 30-45 min = 90-135 min
- Mobile: 3 steps × 20-30 min = 60-90 min
- Verification: 45-60 min
- Report: 15-20 min
- **Total**: 3.5-5 hours

---

## Notes

- Migration 028 backfilled placeholder items on old listings (entry_method='text', notes='Backfill for migration 028'). Leave these untouched; they are historical data.
- The `offered_item_id` column in `structured_offers` was created in migration 007 but never populated. This task populates it for new trade offers only.
- Commission offers remain unchanged: no item_id on listing, no offered_item_id on offer, no item transfer on completion.
- This is minimum viable: no polish, no My Listings screen, no styling beyond existing patterns.
- Port 3000 backend hot-reloads changes to forgemind_dev; ALL testing must use port 3001 with forgemind_test.
- No git commits or pushes (as per safety rules).

