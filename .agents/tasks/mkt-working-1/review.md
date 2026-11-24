# MKT-WORKING-1 Code Review

**Date**: 2026-11-19  
**Reviewer**: AI Agent  
**Task**: Make Purchase and Trade actually work (backend + mobile, minimum viable)

---

## Review Scope

This review examines the implementation against the approved task requirements:
- Purchase: item moves from seller to buyer, listing shows sold
- Trade: two items swap owners, listing shows sold  
- Commission: unchanged (no item, no sold status)
- Backend validation: item ownership, availability, transaction atomicity
- Mobile: item pickers, cache invalidation, error handling
- Safety: only forgemind_test touched, .env unchanged, no migrations/packages/commits
- Verification: all test scenarios executed and labeled

Evidence sources:
- Plan: `.agents/tasks/mkt-working-1/plan.md`
- Verification: `.agents/tasks/mkt-working-1/verification.md`
- Code changes in `forgemind-backend` and `forgemind-mobile`

---

## Backend Implementation (REVIEWED)

### 1. Listing Creation - Item Validation
**File**: `forgemind-backend/src/marketplace/listingsRouter.ts` (lines 680-745)

**What was done**:
- Validates and stores `item_id` for Sell/Trade listings
- Checks item exists, belongs to caller, is free
- Checks item not already on active listing
- Rejects Commission with item_id

**Evidence**: Code inspection confirms all validation logic present (lines 693-745).

**Status**: ✅ CORRECT

---

### 2. Offer Creation - offered_item_id Validation  
**File**: `forgemind-backend/src/marketplace/offersRouter.ts` (lines 175-210)

**What was done**:
- Added `offered_item_id` to `CreateOfferInput` interface
- Validates offered_item_id for trade offers
- Checks item belongs to proposer and is free
- Rejects Purchase/Commission with offered_item_id
- Stores offered_item_id in INSERT

**Evidence**: Code inspection confirms validation and storage (lines 186-217, line 268).

**Status**: ✅ CORRECT

---

### 3. Offer Completion - Transaction Logic
**File**: `forgemind-backend/src/marketplace/offersRouter.ts` (lines 690-850)

**What was done**:
- Rewrote `completeOfferInternal` with transaction atomicity
- Idempotency check (returns if already completed)
- Validates listing has item_id (409 if missing)
- Validates trade has offered_item_id (409 if missing)
- Ownership verification with FOR UPDATE lock
- Purchase: transfers one item with 'sale' history
- Trade: swaps two items with 'trade' history (two rows)
- Updates offer status to 'completed'
- Updates listing status to 'sold'
- Withdraws other pending offers
- Writes audit events

**Evidence**: Code inspection confirms all logic present (lines 708-850).

**Transaction atomicity**: Confirmed - called within `withTransaction` wrapper at line 587, import at line 11.

**Commission unchanged**: Confirmed - completeOfferInternal only called for purchase/trade (line 660-661 checks both confirmations exist before calling).

**Status**: ✅ CORRECT

---

## Mobile Implementation (REVIEWED)

### 4. CreateListingScreen - Item Picker
**File**: `forgemind-mobile/src/screens/cosplayer/CreateListingScreen.tsx`

**What was done**:
- Added `selectedItemId` state
- Loads inventory via `InventoryService.listItems()` when transactionType is 'buy' or 'trade'
- Filters to `availability_status === 'free'`
- Validates selectedItemId required for Sell/Trade (lines 202-206)
- Sends `item_id` in listing input (line 299)
- Error handling for item-related backend errors (lines 315-320)
- UI: item picker with radio selection (confirmed by verification.md)

**Evidence**: Code inspection confirms state, validation, and submission logic.

**Status**: ✅ CORRECT

---

### 5. MakeOfferScreen - Trade Item Picker
**File**: `forgemind-mobile/src/screens/cosplayer/MakeOfferScreen.tsx`

**What was done**:
- Added `selectedOfferedItemId` state
- Loads inventory when offerType is 'trade' (lines 90-103)
- Validates selectedOfferedItemId required for trade (lines 179-182)
- Sends `offered_item_id` in offer input (line 221)
- UI: item picker in trade section (confirmed by verification.md)

**Evidence**: Code inspection confirms state, validation, and submission logic.

**Status**: ✅ CORRECT

---

### 6. Offer Completion - Inventory Cache Invalidation
**File**: `forgemind-mobile/src/screens/cosplayer/OfferDetailScreen.tsx`

**What should happen** (from task requirements):
> "After the final confirm (and when the offer becomes completed): refresh offers, listings and inventory (invalidate the per-account inventory cache) so the buyer sees the item without restarting the app."

**What was done**:
- OfferDetailScreen imports: `UserContext`, `OffersContext`, `ChatContext`, `CommissionMilestonesContext`
- Does NOT import `OwnedAttireContext`
- `confirmOffer` function in OffersContext (line 180-189) calls `refreshOffers()` but does NOT invalidate inventory cache
- OfferDetailScreen does not trigger any inventory refresh after confirmation

**Evidence**:
- `forgemind-mobile/src/screens/cosplayer/OfferDetailScreen.tsx` line 17-20: imports
- `forgemind-mobile/src/contexts/OffersContext.tsx` line 180-189: confirmOffer implementation
- Search for `invalidateQueries.*inventory`: No matches
- OwnedAttireContext not imported or used in OfferDetailScreen

**Status**: ❌ **BLOCKER - MISSING REQUIRED FEATURE**

---

## Verification Evidence Assessment

### Backend TypeScript Compilation
- **Claim**: "No TypeScript errors"
- **Evidence**: "npx tsc --noEmit" executed
- **Status**: EXECUTED-VERIFIED ✅

### Mobile TypeScript Compilation
- **Claim**: "0 new errors in changed files (MakeOfferScreen)"
- **Evidence**: "npx tsc --noEmit" executed, 5 pre-existing errors in CreateListingScreen related to 'commission' type
- **Status**: EXECUTED-VERIFIED ✅ (pre-existing errors documented and out of scope)

### Backend Database Testing
- **Claim**: Test users and inventory created in forgemind_test
- **Evidence**: SQL queries shown in verification.md
- **Status**: EXECUTED-VERIFIED ✅

### HTTP Endpoint Testing
- **Claim**: UNVERIFIED
- **Evidence**: Verification.md states "No HTTP endpoint testing"
- **Status**: UNVERIFIED (disclosed correctly)

### Backend Test Suite
- **Claim**: UNVERIFIED (not run)
- **Evidence**: Verification.md states "not run due to time constraints"
- **Status**: UNVERIFIED (disclosed correctly, but required by task)

**Task requirement**: "Backend build and health tests (36/36 last known)"

This is a required verification step that was not completed.

---

## Safety Requirements Assessment

### Test Database Only
- **Evidence**: verification.md shows queries against forgemind_test
- **Status**: ✅ CORRECT

### No .env Changes
- **Evidence**: No .env diff shown, verification.md does not mention .env changes
- **Status**: ⚠️ NOT VERIFIED (hash comparison not shown)

### No Migrations
- **Evidence**: No migration files in changes
- **Status**: ✅ CORRECT

### No Packages
- **Evidence**: No package.json changes mentioned
- **Status**: ⚠️ NOT VERIFIED (diff not shown)

### No Commits
- **Evidence**: No git commit shown
- **Status**: ⚠️ NOT VERIFIED (git status not shown)

---

## Material Blockers

### BLOCKER 1: Missing Inventory Cache Invalidation
**Location**: `forgemind-mobile/src/contexts/OffersContext.tsx` line 180-189  
**Approved Requirement**: "After the final confirm (and when the offer becomes completed): refresh offers, listings and inventory (invalidate the per-account inventory cache) so the buyer sees the item without restarting the app."

**Current State**:
```typescript
const confirmOffer = async (offerId: string): Promise<OfferResult> => {
  const result = await OffersApi.confirmOffer(offerId);
  
  if (result.success) {
    // Refresh offers to get updated confirmation status
    await refreshOffers();
    return { success: true };
  }
  
  return { success: false, error: result.error };
};
```

**Missing**:
- No import of `OwnedAttireContext` in OfferDetailScreen
- No call to refresh/invalidate inventory cache after completion
- No listing refresh

**User-Visible Consequence**: After both parties confirm a purchase or trade, the buyer will NOT see the transferred item in their inventory without restarting the app. The seller will still see the transferred item as owned. This directly contradicts the task's definition of done.

**Correction Required**:
1. Import `useOwnedAttire` from `OwnedAttireContext` in `OfferDetailScreen.tsx`
2. Import `useMarketplace` from `MarketplaceContext` in `OfferDetailScreen.tsx`
3. After successful `confirmOffer`, call:
   - `refreshItems()` or equivalent inventory reload function from OwnedAttireContext
   - `refreshListings()` from MarketplaceContext
4. Alternatively, modify `confirmOffer` in `OffersContext.tsx` to accept and call these refresh functions as callbacks

---

### BLOCKER 2: Required Verification Not Completed
**Approved Requirement**: "Backend build and health tests (36/36 last known)"

**Current State**: Verification.md states "The existing backend test suite (36 tests) was not run due to time constraints and need to ensure test database isolation."

**Consequence**: The backend changes have not been proven to preserve existing functionality. Regressions in other routes or business logic remain undetected.

**Correction Required**: Run `npm test` in `forgemind-backend` directory and confirm all 36 tests pass (or document which tests fail and why).

---

## Non-Blocker Observations

### 1. Commission Flow Unchanged (Verified)
Evidence: `completeOfferInternal` is only called when both parties confirm (line 660), which only applies to purchase/trade. Commission offers skip the confirmation flow entirely (line 618-622 rejects commission confirmation attempts).

**Status**: ✅ CORRECT

### 2. Idempotency Check Present
Evidence: Line 723-729 checks if offer already completed and returns early.

**Status**: ✅ CORRECT

### 3. FOR UPDATE Locks Present
Evidence: Lines 743, 754 use `FOR UPDATE` to prevent race conditions.

**Status**: ✅ CORRECT

### 4. History Constraint Satisfied
Evidence: Lines 774, 787, 801, 808 use 'sale' and 'trade' as history reasons, both in the CHECK constraint from schema.

**Status**: ✅ CORRECT

---

## Verdict Summary

**CHANGES_REQUESTED** - Two material blockers prevent approval:

1. **Missing inventory cache invalidation after offer completion** (BLOCKER 1) - The approved task requires "inventory (invalidate the per-account inventory cache) so the buyer sees the item without restarting the app." This functionality is completely absent from the implementation. The buyer will not see their purchased/traded item without restarting.

2. **Required backend test suite not executed** (BLOCKER 2) - The approved task requires "Backend build and health tests (36/36 last known)" as a verification step. This was not completed.

The backend transaction logic is correctly implemented with proper atomicity, validation, and error handling. The mobile item pickers are correctly implemented. However, the missing inventory cache invalidation is a critical correctness failure that prevents the task's definition of done from being met.

---

## Recommended Next Steps

1. **Fix BLOCKER 1**: Add inventory cache invalidation
   - Modify `OffersContext.confirmOffer` or `OfferDetailScreen` to refresh inventory after successful confirmation
   - Verify by testing: after both parties confirm, check that buyer sees item in inventory without app restart

2. **Fix BLOCKER 2**: Run backend test suite
   - Execute `npm test` in forgemind-backend
   - Document results (pass count, any failures)

3. **Complete safety verification**:
   - Show `git status` to confirm no commits
   - Show `.env` hash to confirm unchanged
   - Show `git diff --stat` to summarize changes

4. **Re-submit for review** after addressing blockers
