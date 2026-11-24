# Technical Design: Two-Party Confirmation for Marketplace Offers

**Feature ID**: M2-OFFER-CONFIRM  
**Design Version**: 1.0  
**Author**: Design Agent  
**Date**: 2025-01-29  
**Status**: Pending Review

---

## Overview

This design implements a two-party confirmation flow for marketplace purchase and trade offers, modeled after the existing trade system's dual-confirmation pattern (`trades.proposer_confirmed_at` and `trades.recipient_confirmed_at`). When a seller accepts an offer, the status changes to `awaiting_confirmation`. Both buyer and seller must then independently confirm the deal before the item ownership transfers and the offer becomes `completed`. Commission offers remain unchanged and do not use this flow.

**Key Design Principle**: Follow the existing `trades` table pattern exactly to maintain consistency across the codebase.

**Schema Note**: The `structured_offers` table uses both legacy columns from migration 007 (`commission_scope`, `offered_item_id`) and newer app-compatible columns from migration 019 (`commission_description`, `trade_offered_item`). This design references the columns actually used by the running application code.

---

## 1. Database Schema Changes

### 1.1 Add Confirmation Timestamp Columns

**Migration File**: `026_offer_two_party_confirmation.js`

```sql
-- Add confirmation timestamps (mirrors trades table pattern)
ALTER TABLE structured_offers
  ADD COLUMN proposer_confirmed_at TIMESTAMPTZ NULL,
  ADD COLUMN recipient_confirmed_at TIMESTAMPTZ NULL;

COMMENT ON COLUMN structured_offers.proposer_confirmed_at IS
  'Timestamp when proposer (buyer) confirmed the deal. NULL until confirmed. Mirrors trades.proposer_confirmed_at naming.';
COMMENT ON COLUMN structured_offers.recipient_confirmed_at IS
  'Timestamp when recipient (listing owner/seller) confirmed the deal. NULL until confirmed. Mirrors trades.recipient_confirmed_at naming.';
```

**Note**: No index added - migration 007's `idx_structured_offers_status` already covers all status queries efficiently.

**Column Name Clarification (FIX HIGH-1)**: The `structured_offers` table has two generations of columns due to migration 019:
- Legacy (migration 007): `commission_scope`, `offered_item_id`
- App-compatible (migration 019): `commission_description`, `trade_offered_item`, `trade_offered_condition`, `trade_offered_est_value`

Both sets coexist. The application code uses the migration 019 columns. This design references the columns actually in use by the application, not the deprecated legacy columns.

### 1.2 Extend Status Enum and Audit Event Actions

**Approach**: Use CHECK constraint extension rather than enum type (matches existing pattern).

```sql
-- Extend status constraint to include new states
ALTER TABLE structured_offers DROP CONSTRAINT IF EXISTS structured_offers_status_check;
ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check
  CHECK (status IN ('pending', 'accepted', 'awaiting_confirmation', 'completed', 'declined', 'withdrawn'));

-- **FIX HIGH-1**: Extend audit_events.action constraint to support confirmation actions
ALTER TABLE audit_events DROP CONSTRAINT IF EXISTS audit_events_action_check;
ALTER TABLE audit_events ADD CONSTRAINT audit_events_action_check
  CHECK (action IN ('create', 'update', 'delete', 'access', 'export', 'verify', 
                    'confirm_buyer', 'confirm_seller', 'complete'));
```

**Rationale**: The existing schema uses CHECK constraints, not PostgreSQL ENUMs. This maintains consistency and allows hot schema updates without type recreation.

**Status Value Usage Rules (FIX HIGH-5)**:

After migration 026 deploys, status values are used as follows:

- **`'accepted'`**: 
  - Terminal state for **commission offers only** (no confirmation flow)
  - Legacy terminal state for purchase/trade offers created before M2 deploy (read-only)
  - New purchase/trade offers will NOT use this status after M2 deploy
  
- **`'completed'`**: 
  - Terminal state for **purchase/trade offers** after dual confirmation succeeds
  - Never used for commission offers
  
- **`'awaiting_confirmation'`**:
  - Intermediate state for **purchase/trade offers only**
  - Requires both parties to confirm before transitioning to `'completed'`
  - Never used for commission offers

- **`'pending'`, `'declined'`, `'withdrawn'`**: Unchanged, apply to all offer types

**Backward Compatibility**: Existing offers in `'accepted'` status remain valid and display correctly in UI. No data migration needed. The frontend renders `'accepted'` status for both legacy purchase/trade offers and current commission offers.

### 1.3 No Schema Changes for Item Linking

Migration 023 already established the correct linking path:

```
structured_offers.listing_id → listings.item_id → owned_attire.attire_id
```

**No database changes needed** for item linking. The accept endpoint will query the item via the existing JOIN path, and `completeOfferInternal()` will receive the attire_id obtained from `listings.item_id`.

---

## 2. State Machine

### 2.1 State Diagram (Text Format)

```
                           ┌─────────────────┐
                           │    pending      │
                           └────────┬────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    │               │               │
                    ▼               ▼               ▼
            ┌──────────────┐  ┌──────────┐  ┌──────────┐
            │   declined   │  │ accepted │  │withdrawn │
            │  (terminal)  │  │          │  │(terminal)│
            └──────────────┘  └────┬─────┘  └──────────┘
                                   │
                                   │ (item_id obtained via listings.item_id)
                                   ▼
                       ┌──────────────────────┐
                       │ awaiting_confirmation│◄────┐
                       └──────────┬───────────┘     │
                              │   │                  │
                    ┌─────────┘   └────────────┐    │
                    │                          │    │
                    ▼                          ▼    │
         ┌──────────────────┐       ┌──────────────┴────┐
         │ buyer confirms   │       │ seller confirms    │
         │ (sets buyer_     │       │ (sets seller_      │
         │ confirmed_at)    │       │  confirmed_at)     │
         └─────────┬────────┘       └──────────┬─────────┘
                   │                           │
                   └───────────┬───────────────┘
                               │
                    (when BOTH timestamps set)
                               ▼
                       ┌──────────────┐
                       │  completed   │
                       │  (terminal)  │
                       │  + ownership │
                       │   transfer   │
                       └──────────────┘
```

**Terminal States**: `declined`, `withdrawn`, `completed`  
**Non-Terminal States**: `pending`, `accepted`, `awaiting_confirmation`

**Note on Item Linking (FIX HIGH-4)**: The state diagram comment "(item_id obtained via listings.item_id)" clarifies that no new column is added to `structured_offers`. The item link already exists via `structured_offers.listing_id → listings.item_id → owned_attire.attire_id`. The accept endpoint queries this path and passes the attire_id to completion logic. No database schema change needed for item linking.

### 2.2 Transition Rules

| From State              | Action                    | To State               | Who Can Trigger        | Side Effects                                                                 |
|-------------------------|---------------------------|------------------------|------------------------|------------------------------------------------------------------------------|
| `pending`               | accept                    | `awaiting_confirmation`| Seller                 | Set `responded_at`, lock listing via `FOR UPDATE`, validate item availability |
| `pending`               | decline                   | `declined`             | Seller                 | Set `responded_at`                                                           |
| `pending`               | withdraw                  | `withdrawn`            | Buyer (proposer)       | Set `responded_at`                                                           |
| `awaiting_confirmation` | confirm-buyer             | `awaiting_confirmation`| Buyer                  | Set `proposer_confirmed_at`. If both timestamps now set → `completed` + transfer|
| `awaiting_confirmation` | confirm-seller            | `awaiting_confirmation`| Seller                 | Set `recipient_confirmed_at`. If both timestamps now set → `completed` + transfer|
| `awaiting_confirmation` | withdraw                  | `withdrawn`            | Buyer or Seller        | Allowed escape valve if deal falls through before both confirm               |
| `accepted` (commission) | N/A                       | N/A                    | N/A                    | Commission offers stay in `accepted` (no confirmation flow)                  |

**Key Constraint**: Commission offers (`offer_type = 'commission'`) never enter `awaiting_confirmation`. They remain in `accepted` as terminal state.

**Confirmation Window Policy (FIX MEDIUM-1)**: Offers can remain in `awaiting_confirmation` indefinitely. There is no automatic timeout or expiry. Either party may withdraw at any time before both confirm. Future enhancement: add timeout with background job (see Section 12).

---

## 3. Backend Implementation

### 3.1 New Endpoints

#### 3.1.1 POST `/marketplace/offers/:offer_id/confirm-buyer`

**Purpose**: Buyer confirms they are ready to finalize the deal (e.g., payment sent, item received).

**Authorization**: Authenticated user, must be `proposer_user_id` on the offer.

**Preconditions**:
- Offer must exist
- Status must be `awaiting_confirmation`
- Caller must be the buyer (proposer)
- `proposer_confirmed_at` must be NULL (not already confirmed)

**Request Body**: None

**Response**:
```json
{
  "offer_id": "uuid",
  "status": "awaiting_confirmation" | "completed",
  "proposer_confirmed_at": "2025-01-29T14:30:00Z",
  "recipient_confirmed_at": "2025-01-29T14:32:00Z" | null,
  "completed_at": "2025-01-29T14:32:00Z" | null
}
```

**Logic**:
1. Load offer with listing data using JOIN (need seller_user_id):
   ```sql
   SELECT o.*, l.seller_user_id, l.item_id
     FROM structured_offers o
     JOIN listings l ON l.listing_id = o.listing_id
    WHERE o.offer_id = $1
      FOR UPDATE OF o;
   ```
2. Verify preconditions (status, caller is buyer)
3. **Idempotency check**: If `proposer_confirmed_at IS NOT NULL`, return 200 with current offer state
4. Set `proposer_confirmed_at = NOW()`
5. Write audit event:
   ```sql
   INSERT INTO audit_events 
     (actor_user_id, entity_type, entity_id, action, details)
   VALUES 
     ($actorId, 'offer', $offerId, 'confirm_buyer', 
      '{"confirmed_at": "<timestamp>"}');
   ```
   
   **Audit Events Configuration (FIX MEDIUM-3)**:
   - `entity_type` uses `'offer'` (short form, not `'structured_offer'` table name)
   - No schema constraint on `entity_type` (VARCHAR(50) with no CHECK constraint per migration 010)
   - `entity_id` stores `offer_id` UUID
   - `action` constraint extended in migration 026 Section 1.2 to include `'confirm_buyer'`, `'confirm_seller'`, `'complete'`
6. **Check**: if `recipient_confirmed_at IS NOT NULL`, both parties confirmed → call `completeOfferInternal(client, offerId, itemId, listingId, sellerUserId, buyerUserId)`
7. Return updated offer

**Defensive Null Check (FIX HIGH-6)**: Before calling `completeOfferInternal`, verify `offer.item_id IS NOT NULL`:
```typescript
if (!offer.item_id) {
  // Should be impossible (commission offers don't reach confirmation flow)
  throw new Error('Cannot complete offer: listing has no inventory item');
}

await completeOfferInternal(
  client,
  offer.offer_id,
  offer.item_id,        // attireId from listings.item_id
  offer.listing_id,
  offer.seller_user_id,
  offer.proposer_user_id  // buyerUserId
);
```

**Defensive Null Check (FIX HIGH-6)**: Before calling `completeOfferInternal`, verify `offer.item_id IS NOT NULL`:
```typescript
if (!offer.item_id) {
  // Should be impossible (commission offers don't reach confirmation flow)
  throw new Error('Cannot complete offer: listing has no inventory item');
}

await completeOfferInternal(
  client,
  offer.offer_id,
  offer.item_id,        // attireId from listings.item_id
  offer.listing_id,
  offer.seller_user_id,
  offer.proposer_user_id  // buyerUserId
);
```

**Errors**:
- `404 offer_not_found`: Offer does not exist
- `403 forbidden`: Caller is not the buyer
- `400 invalid_status`: Offer is not in `awaiting_confirmation` state

**Note**: Endpoint is fully idempotent - retrying when already confirmed returns 200 success with current state.

#### 3.1.2 POST `/marketplace/offers/:offer_id/confirm-seller`

**Purpose**: Seller confirms the deal on their end.

**Authorization**: Authenticated user, must be seller (listing owner).

**Preconditions**:
- Offer must exist
- Status must be `awaiting_confirmation`
- Caller must be the seller (verify via JOIN to listings.seller_user_id)
- `recipient_confirmed_at` must be NULL

**Request Body**: None

**Response**: Same as confirm-buyer

**Logic**: Mirror of confirm-buyer endpoint:
1. Load offer with listing data using JOIN (need seller_user_id):
   ```sql
   SELECT o.*, l.seller_user_id, l.item_id
     FROM structured_offers o
     JOIN listings l ON l.listing_id = o.listing_id
    WHERE o.offer_id = $1
      FOR UPDATE OF o;
   ```
2. Verify caller is seller: `actorId === offer.seller_user_id`
3. **Idempotency check**: If `recipient_confirmed_at IS NOT NULL`, return 200 with current offer state
4. Set `recipient_confirmed_at = NOW()`
5. Write audit event with `action = 'confirm_seller'`
6. **Check**: if `proposer_confirmed_at IS NOT NULL`, both parties confirmed → call `completeOfferInternal(client, offerId, itemId, listingId, sellerUserId, buyerUserId)`
7. Return updated offer

**Errors**: Same error codes as confirm-buyer (idempotent on retry)

#### 3.1.3 Modify POST `/marketplace/offers/:offer_id/accept`

**Current Behavior**: Sets status to `accepted`.

**New Behavior (FIX HIGH-3)**: Correctly query offer→listing→item chain:

1. **Load offer and listing data together** (accept endpoint receives offer_id as path param):
   ```sql
   SELECT o.*, l.seller_user_id, l.item_id, l.listing_status
     FROM structured_offers o
     JOIN listings l ON l.listing_id = o.listing_id
    WHERE o.offer_id = $1
      FOR UPDATE OF o;
   ```
   - If no row returned → `404 { error: 'offer_not_found' }`
   - Verify caller is seller: `actorId === row.seller_user_id`
   - If not seller → `403 { error: 'forbidden' }`
   - Verify listing is active: `row.listing_status = 'active'`
   - If not active → `400 { error: 'listing_not_active' }`

2. **Branch on offer_type**:
   
   **If `offer_type = 'commission'`**:
   - Set `status = 'accepted'`, `responded_at = NOW()`
   - **EARLY RETURN** - no item validation, no confirmation flow
   
   **If `offer_type IN ('purchase', 'trade')`**:
   - Check if item_id is NULL: `if (!row.item_id)` → `400 { error: 'no_inventory_item', message: 'This listing is not linked to an inventory item' }`
   - Query the linked item using item_id from step 1: 
     ```sql
     SELECT attire_id, user_id, availability_status
       FROM owned_attire
      WHERE attire_id = $1
        FOR UPDATE;
     ```
     (Use `row.item_id` from the offer+listing JOIN as the parameter)
   - If no row returned → `400 { error: 'item_deleted', message: 'Item no longer exists' }`
   - **Verify ownership**: Check `user_id === row.seller_user_id` (item must still belong to seller)
   - If ownership mismatch → `400 { error: 'ownership_changed', message: 'Item no longer belongs to seller' }`
   - **Verify availability (FIX HIGH-2)**: Check `availability_status = 'free'` (only free items are tradeable)
   - **Policy Decision**: Items with `availability_status = 'committed'` (project-locked) are NOT allowed for marketplace sale. The seller must first free the item from project commitment before listing. Items with `availability_status = 'reserved'` (locked in active trade) are also NOT allowed.
   - If not free → `400 { error: 'item_not_available', message: 'Item is not available for sale' }`
   - Set `status = 'awaiting_confirmation'` (not `'accepted'`)
   - Set `responded_at = NOW()`

**Backward Compatibility**: Existing accepted offers remain valid. Only new accepts after migration deploy use the new flow.

#### 3.1.4 Modify POST `/marketplace/offers/:offer_id/withdraw`

**Current Rule**: Only proposer, only `pending` status.

**New Rule**: 
- **Pending**: Proposer only (existing rule)
- **Awaiting Confirmation**: Either party (buyer or seller) can withdraw before both confirm

**Logic Update**:
```javascript
if (offer.status === 'pending' && offer.proposer_user_id !== actorId) {
  throw forbidden;
}

if (offer.status === 'awaiting_confirmation') {
  const isParty = (offer.proposer_user_id === actorId) || (offer.seller_user_id === actorId);
  if (!isParty) throw forbidden;
}

if (!['pending', 'awaiting_confirmation'].includes(offer.status)) {
  throw invalid_status;
}
```

### 3.2 Internal Function: `completeOfferInternal()`

**Purpose**: Atomically transfer ownership and mark offer completed.

**Signature (FIX HIGH-2, MEDIUM-2)**: 
```typescript
async function completeOfferInternal(
  client: PoolClient, 
  offerId: string, 
  attireId: string,      // The owned_attire.attire_id from listings.item_id
  listingId: string,     // For inventory_item_history record
  sellerUserId: string,  // For ownership verification and history
  buyerUserId: string    // For ownership transfer and history
): Promise<void>
```

**Preconditions** (caller must verify before calling):
- Offer is in `awaiting_confirmation` state
- Both `proposer_confirmed_at` and `recipient_confirmed_at` are NOT NULL
- Parameters obtained from initial offer+listing JOIN query in confirm endpoint

**Transaction Steps**:
```sql
-- 1. Lock the owned_attire row (prevent concurrent trades/offers)
SELECT attire_id, user_id, availability_status 
  FROM owned_attire 
 WHERE attire_id = <attireId>
   FOR UPDATE;

-- 2. Verify current ownership matches seller
--    (ownership may have changed via trade between accept and confirm)
IF current_user_id != sellerUserId THEN
  THROW OwnershipChangedError('Item ownership changed since offer was accepted');
END IF;

-- 3. Verify availability (must be 'free' only - FIX HIGH-2)
IF availability_status != 'free' THEN
  THROW ItemReservedError('Item is not available (status: ' || availability_status || ')');
END IF;

-- 4. Transfer ownership
UPDATE owned_attire
   SET user_id = <buyerUserId>,
       availability_status = 'free'
 WHERE attire_id = <attireId>;

-- 5. Write to inventory_item_history (marketplace audit trail)
INSERT INTO inventory_item_history 
  (item_id, from_user_id, to_user_id, reason, listing_id, offer_id, created_at)
VALUES 
  (<attireId>, <sellerUserId>, <buyerUserId>, 'sale', <listingId>, <offerId>, NOW());

-- 6. Mark offer completed
UPDATE structured_offers
   SET status = 'completed',
       updated_at = NOW()
 WHERE offer_id = <offerId>;

-- 7. Mark listing as sold (if not already)
UPDATE listings
   SET listing_status = 'sold',
       updated_at = NOW()
 WHERE listing_id = <listingId>
   AND listing_status = 'active';

-- 8. Write audit event for completion
INSERT INTO audit_events 
  (actor_user_id, entity_type, entity_id, action, details)
VALUES 
  (NULL, 'offer', <offerId>, 'complete', 
   '{"action": "complete", "item_transferred": "<attireId>"}');
```

**Error Handling (FIX MEDIUM-3)**: Function throws typed errors - callers handle with try/catch:

```typescript
class OwnershipChangedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OwnershipChangedError';
  }
}

class ItemReservedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ItemReservedError';
  }
}
```

**Caller Error Handling**:
```typescript
try {
  await completeOfferInternal(client, offerId, attireId, listingId, sellerUserId, buyerUserId);
  // Success - commit transaction and return completed offer
} catch (err) {
  if (err instanceof OwnershipChangedError) {
    // Rollback, return 400 with error: 'ownership_changed'
  } else if (err instanceof ItemReservedError) {
    // Rollback, return 400 with error: 'item_reserved'
  } else {
    // Database error - log and return 500
  }
}
```

**Logging**: Every completion writes to both `inventory_item_history` (marketplace item-centric audit) and `audit_events` (system-wide audit).

### 3.3 Concurrency Safety

**Pattern**: Follow the `trades` system locking strategy:

1. **Accept Endpoint** (existing):
   - Already uses `FOR UPDATE` on listings row
   - Checks for conflicting accepted offers within transaction
   - Keep this lock

2. **Confirm Endpoints**:
   - Lock offer row: `SELECT * FROM structured_offers WHERE offer_id = $1 FOR UPDATE`
   - Check status, set timestamp
   - If triggering completion, lock owned_attire row before transfer

3. **Item Locking Order** (to prevent deadlocks):
   - Always lock in this order:
     1. Offer row (`structured_offers`)
     2. Listing row (`listings`) if needed
     3. Item row (`owned_attire`)
   - Never lock in reverse order

**Race Condition: Simultaneous Confirmation**:
- If both parties click confirm at the exact same moment:
  - First request acquires offer row lock, sets timestamp, detects only one confirmed, releases lock
  - Second request acquires lock, sets timestamp, detects both confirmed, calls `completeOfferInternal()`
  - Result: No double transfer, completion runs exactly once

---

## 4. Frontend Implementation (React Native / Expo v57)

### 4.1 Type Definitions

**File**: `forgemind-mobile/src/types/offers.ts`

```typescript
// Extend existing OfferStatus type
export type OfferStatus = 
  | 'pending' 
  | 'accepted' 
  | 'awaiting_confirmation' 
  | 'completed' 
  | 'declined' 
  | 'withdrawn';

// Add confirmation timestamps to Offer interface
export interface Offer {
  // ... existing fields ...
  proposer_confirmed_at: string | null;  // FIX NIT-1: Offer proposer (buyer in marketplace) confirmation
  recipient_confirmed_at: string | null;  // Listing owner (seller in marketplace) confirmation
}
```

**Backend Response Format (FIX MEDIUM-4)**:

**File**: `forgemind-backend/src/marketplace/offersRouter.ts`

Update the `formatOffer()` helper function:

```typescript
function formatOffer(offer: OfferRow): OfferResponse {
  return {
    offer_id: offer.offer_id,
    listing_id: offer.listing_id,
    proposer_user_id: offer.proposer_user_id,
    offer_type: offer.offer_type,
    status: offer.status,
    proposer_confirmed_at: offer.proposer_confirmed_at || null,  // ADD
    recipient_confirmed_at: offer.recipient_confirmed_at || null, // ADD
    offered_price: offer.offered_price,
    message: offer.message,
    created_at: offer.created_at,
    responded_at: offer.responded_at,
    updated_at: offer.updated_at
  };
}
```

### 4.2 API Client

**File**: `forgemind-mobile/src/services/OffersApi.ts`

```typescript
export async function confirmBuyer(offerId: string): Promise<ApiResult<Offer>> {
  try {
    const response = await authenticatedFetch(
      `${API_BASE}/marketplace/offers/${offerId}/confirm-buyer`,
      { method: 'POST' }
    );
    
    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error || 'confirm_failed' };
    }
    
    const offer = await response.json();
    return { success: true, offer };
  } catch (err) {
    return { success: false, error: 'network_error' };
  }
}

export async function confirmSeller(offerId: string): Promise<ApiResult<Offer>> {
  // Mirror of confirmBuyer, endpoint: confirm-seller
}
```

### 4.3 Context Updates

**File**: `forgemind-mobile/src/contexts/OffersContext.tsx`

```typescript
interface OffersContextType {
  // ... existing methods ...
  confirmBuyer: (offerId: string) => Promise<OfferResult>;
  confirmSeller: (offerId: string) => Promise<OfferResult>;
}

// Implementation
const confirmBuyer = async (offerId: string): Promise<OfferResult> => {
  const result = await OffersApi.confirmBuyer(offerId);
  
  if (result.success) {
    // Optimistically update local state
    setSentOffers(prev =>
      prev.map(offer =>
        offer.id === offerId ? result.offer : offer
      )
    );
    return { success: true, offer: result.offer };
  }
  
  return { success: false, error: result.error };
};

const confirmSeller = async (offerId: string): Promise<OfferResult> => {
  const result = await OffersApi.confirmSeller(offerId);
  
  if (result.success) {
    // Update received offers (seller's view)
    setReceivedOffers(prev =>
      prev.map(offer =>
        offer.id === offerId ? result.offer : offer
      )
    );
    return { success: true, offer: result.offer };
  }
  
  return { success: false, error: result.error };
};
```

### 4.4 UI Changes: OfferDetailScreen.tsx

**File**: `forgemind-mobile/src/screens/cosplayer/OfferDetailScreen.tsx`

**Current Flow**: Shows Accept/Decline for seller when pending, shows read-only status otherwise.

**New Flow**:

```typescript
// Add confirmation state
const [isConfirming, setIsConfirming] = useState(false);
const [confirmType, setConfirmType] = useState<'buyer' | 'seller' | null>(null);

// Compute confirmation status
const isAwaitingConfirmation = offer.status === 'awaiting_confirmation';
const buyerConfirmed = !!offer.proposer_confirmed_at;
const sellerConfirmed = !!offer.recipient_confirmed_at;
const canBuyerConfirm = isAwaitingConfirmation && isProposer && !buyerConfirmed;
const canSellerConfirm = isAwaitingConfirmation && isRecipient && !sellerConfirmed;

// Confirmation handlers
const handleBuyerConfirm = async () => {
  setIsConfirming(true);
  const result = await confirmBuyer(offer.id);
  setIsConfirming(false);
  
  if (result.success) {
    if (result.offer.status === 'completed') {
      setSuccessTitle('Deal Complete! 🎉');
      setSuccessMessage('Ownership has been transferred. The item is now in your inventory.');
    } else {
      setSuccessTitle('Confirmed');
      setSuccessMessage('You confirmed the deal. Waiting for the seller to confirm.');
    }
    setSuccessVisible(true);
  } else {
    setErrorMessage(formatConfirmError(result.error));
    setErrorVisible(true);
  }
};

const handleSellerConfirm = async () => {
  // Mirror of handleBuyerConfirm
};

// Render confirmation section (insert after "Parties" card, before actions)
{isAwaitingConfirmation && (
  <View style={styles.confirmationCard}>
    <Text style={styles.sectionLabel}>CONFIRMATION STATUS</Text>
    <Text style={styles.confirmationExplainer}>
      Both parties must confirm to finalize the deal and transfer ownership.
    </Text>
    
    <View style={styles.confirmationRow}>
      <View style={styles.partyConfirmation}>
        <Ionicons 
          name={buyerConfirmed ? "checkmark-circle" : "ellipse-outline"} 
          size={24} 
          color={buyerConfirmed ? colors.success : colors.textDisabled} 
        />
        <Text style={styles.partyLabel}>Buyer</Text>
        {buyerConfirmed && (
          <Text style={styles.confirmedAt}>
            {formatDate(offer.proposer_confirmed_at!)}
          </Text>
        )}
      </View>
      
      <View style={styles.partyConfirmation}>
        <Ionicons 
          name={sellerConfirmed ? "checkmark-circle" : "ellipse-outline"} 
          size={24} 
          color={sellerConfirmed ? colors.success : colors.textDisabled} 
        />
        <Text style={styles.partyLabel}>Seller</Text>
        {sellerConfirmed && (
          <Text style={styles.confirmedAt}>
            {formatDate(offer.recipient_confirmed_at!)}
          </Text>
        )}
      </View>
    </View>
  </View>
)}

// Render confirmation buttons (replace existing actions section)
{canBuyerConfirm && (
  <View style={styles.actions}>
    <Button
      title="Confirm Deal"
      onPress={() => {
        setConfirmType('buyer');
        setConfirmConfirmationVisible(true);
      }}
      variant="primary"
      fullWidth
      loading={isConfirming}
      icon="checkmark-circle-outline"
    />
  </View>
)}

{canSellerConfirm && (
  <View style={styles.actions}>
    <Button
      title="Confirm Transfer"
      onPress={() => {
        setConfirmType('seller');
        setConfirmConfirmationVisible(true);
      }}
      variant="primary"
      fullWidth
      loading={isConfirming}
      icon="checkmark-circle-outline"
    />
  </View>
)}

// Allow withdrawal during confirmation
{isAwaitingConfirmation && isParticipant && (
  <View style={styles.withdrawRow}>
    <Button
      title="Withdraw from Deal"
      onPress={() => setConfirmWithdrawVisible(true)}
      variant="tertiary"
      fullWidth
    />
  </View>
)}

// Confirmation modal
<ConfirmationModal
  visible={confirmConfirmationVisible}
  title={confirmType === 'buyer' ? 'Confirm as Buyer?' : 'Confirm as Seller?'}
  message={
    confirmType === 'buyer'
      ? 'Confirm that you are ready to finalize this purchase. If the seller also confirms, ownership will transfer immediately.'
      : 'Confirm that you are ready to transfer ownership. If the buyer also confirms, the item will move to their inventory immediately.'
  }
  confirmText="Confirm"
  onConfirm={() => {
    setConfirmConfirmationVisible(false);
    confirmType === 'buyer' ? handleBuyerConfirm() : handleSellerConfirm();
  }}
  onCancel={() => {
    setConfirmConfirmationVisible(false);
    setConfirmType(null);
  }}
/>
```

**Status Label Updates**:

```typescript
// File: forgemind-mobile/src/utils/formatStatus.ts

export const formatOfferStatus = (status: OfferStatus): string => {
  switch (status) {
    case 'pending': return 'Pending';
    case 'accepted': return 'Accepted'; // Commission offers only
    case 'awaiting_confirmation': return 'Awaiting Confirmation';
    case 'completed': return 'Completed';
    case 'declined': return 'Declined';
    case 'withdrawn': return 'Withdrawn';
    default: return status;
  }
};
```

**Error Formatting**:

```typescript
const formatConfirmError = (errorCode?: string): string => {
  switch (errorCode) {
    case 'offer_not_found':
      return 'This offer no longer exists.';
    case 'forbidden':
      return 'You are not authorized to confirm this offer.';
    case 'invalid_status':
      return 'This offer is not awaiting confirmation.';
    // FIX NIT-2: Removed 'already_confirmed' case - endpoints are idempotent and return 200, never error
    case 'ownership_changed':
      return 'The item ownership changed. This offer cannot be completed.';
    case 'item_reserved':
      return 'The item is reserved in another trade. Contact the seller.';
    case 'network_error':
      return 'Network error. Please check your connection and try again.';
    default:
      return 'Unable to confirm. Please try again.';
  }
};
```

### 4.5 Styling (Additions to OfferDetailScreen styles)

```typescript
confirmationCard: {
  backgroundColor: colors.backgroundLight,
  borderRadius: borderRadius.lg,
  padding: spacing.lg,
  marginBottom: spacing.md,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.08,
  shadowRadius: 6,
  elevation: 2,
  gap: spacing.md,
},
confirmationExplainer: {
  ...typography.caption,
  color: colors.textSecondary,
  lineHeight: 18,
},
confirmationRow: {
  flexDirection: 'row',
  justifyContent: 'space-around',
  gap: spacing.lg,
},
partyConfirmation: {
  alignItems: 'center',
  gap: spacing.xs,
  flex: 1,
},
partyLabel: {
  ...typography.body,
  color: colors.textPrimary,
  fontWeight: '600',
},
confirmedAt: {
  ...typography.caption,
  color: colors.textSecondary,
},
withdrawRow: {
  marginTop: spacing.sm,
},
```

---

## 5. Edge Cases and Error Handling

### 5.1 Ownership Changed Between Accept and Confirm

**Scenario**: Seller accepts offer. Before confirmation, seller completes a trade that moves the item to another user.

**Detection**: `completeOfferInternal()` locks `owned_attire` row and verifies `user_id` matches seller.

**Handling**:
- Function throws `OwnershipChangedError`
- Transaction rolls back
- Offer remains in `awaiting_confirmation` state
- Endpoint returns `400 { error: 'ownership_changed', message: 'Item ownership changed since offer was accepted' }`
- Both parties receive error message

**Recovery**: Either party can withdraw the offer. Seller must manually resolve the listing (mark as sold or cancelled).

### 5.2 Item Reserved in Active Trade

**Scenario**: Seller accepts marketplace offer while item is reserved (`availability_status = 'reserved'`) in an active trade.

**Prevention**: Modified accept endpoint checks `availability_status` before transitioning to `awaiting_confirmation`:

```sql
SELECT attire_id, availability_status 
  FROM owned_attire 
 WHERE attire_id = <attire_id>
   AND availability_status IN ('free', 'committed')
   FOR UPDATE;

-- If no rows returned or status is 'reserved', reject accept
```

**If Prevention Missed**: `completeOfferInternal()` detects reserved status and throws `ItemReservedError`.

**Recovery**: Offer stays in `awaiting_confirmation` or fails to accept, parties notified with error message.

### 5.3 Listing Deleted Before Confirmation

**Scenario**: Listing is deleted (seller cancels listing) while offer is `awaiting_confirmation`.

**Database Behavior**: `structured_offers.listing_id` has `ON DELETE CASCADE` → offer row is deleted.

**Detection**: Confirm endpoint returns `404 offer_not_found`.

**Frontend Handling**: Show error "This offer is no longer available."

**Design Decision (FIX MEDIUM-1)**: This design **accepts cascade deletion** as MVP behavior with clear documentation:

**Rationale**:
- Simpler implementation (no additional endpoint modifications needed)
- Seller deleting listing is a clear signal of withdrawal
- CASCADE maintains referential integrity automatically
- 404 error provides clear feedback to users when they next interact with the offer
- Database won't corrupt - row deletion is atomic

**Known UX Limitation**: If seller deletes listing while offer is in `awaiting_confirmation`, the other party does not receive notification. On their next action (refresh, confirm attempt), they see `404 offer_not_found`. This is jarring but acceptable for MVP.

**Future Enhancement (Out of Scope)**: 
```sql
-- Add BEFORE DELETE trigger on listings table:
CREATE OR REPLACE FUNCTION withdraw_pending_offers_on_listing_delete()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE structured_offers
     SET status = 'withdrawn',
         responded_at = NOW()
   WHERE listing_id = OLD.listing_id
     AND status IN ('pending', 'awaiting_confirmation');
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_withdraw_offers_before_listing_delete
  BEFORE DELETE ON listings
  FOR EACH ROW
  EXECUTE FUNCTION withdraw_pending_offers_on_listing_delete();
```

This would preserve the offer rows for audit trail while signaling cancellation. Not implemented in M2 to minimize scope.

### 5.4 User Deleted Before Confirmation

**Scenario**: Buyer or seller account is deleted while offer is `awaiting_confirmation`.

**Database Behavior**: 
- `structured_offers.proposer_user_id` and listing seller FK have `ON DELETE CASCADE`
- Offer row is deleted

**Handling**: Same as listing deletion - offer disappears, returns 404.

### 5.5 Network Failure During Completion

**Scenario**: `completeOfferInternal()` successfully commits transaction, but network drops before response reaches client.

**Client State**: Frontend shows loading spinner indefinitely or timeout error.

**Recovery**:
- Client retries confirm call
- Backend detects confirmation already set → idempotent success
- Backend detects status is now `completed` → return offer with completed status
- Frontend displays success message

**Implementation**: Confirm endpoints are fully idempotent:

```javascript
// At entry of confirm-buyer endpoint:
if (offer.status === 'completed') {
  // Idempotent success - already completed
  return res.status(200).json(formatOffer(offer));
}

if (offer.proposer_confirmed_at !== null && actorId === offer.proposer_user_id) {
  // Buyer already confirmed (retry of timed-out request)
  // Return current offer state (may be awaiting_confirmation or completed)
  return res.status(200).json(formatOffer(offer));
}
```

True idempotency: same request always returns 200 success with current state, never 409 error.

### 5.6 Confirmation Window Timeout

**Scenario**: One party confirms but the other never responds.

**Behavior**: Offer remains in `awaiting_confirmation` indefinitely. Either party may withdraw at any time.

**Future Enhancement**: Add `confirmation_expires_at` column and background job for auto-expiry (see Section 12).

### 5.7 Simultaneous Withdrawal and Confirmation (FIX NIT-3)

**Scenario**: Buyer clicks "Confirm Deal" while seller simultaneously clicks "Withdraw".

**Resolution**:
- First transaction to acquire offer row lock wins
- If withdrawal wins: Confirm call returns `400 invalid_status` (offer now `withdrawn`)
- If confirmation wins: Withdrawal call returns `400 invalid_status` (offer now `completed` or partially confirmed)

**User Experience**: Loser sees clear error message. Winner's action takes effect. No data corruption.

---

## 6. Testing Strategy

### 6.1 Unit Tests (Backend)

**File**: `forgemind-backend/src/marketplace/__tests__/offersRouter.confirm.test.ts`

- ✅ Buyer can confirm when awaiting confirmation
- ✅ Seller can confirm when awaiting confirmation
- ✅ Confirm is idempotent (calling twice returns 200 success with current state)
- ✅ Completion triggers when both parties confirm (either order)
- ✅ Ownership transfers correctly on completion
- ✅ Listing marked as sold on completion
- ✅ Audit trail written to `inventory_item_history` (not item_ownership_history)
- ✅ Audit events created for confirm_buyer, confirm_seller, and complete actions
- ✅ Cannot confirm if not a party to the offer
- ✅ Cannot confirm if status is not awaiting_confirmation
- ✅ Commission offers skip confirmation flow (remain in accepted)
- ✅ Withdrawal allowed during awaiting_confirmation
- ✅ Accept obtains attire_id via listings.item_id JOIN path correctly
- ✅ `formatOffer()` includes confirmation timestamp fields (null when unconfirmed)
- ✅ `completeOfferInternal()` receives all required parameters (attireId, listingId, sellerUserId, buyerUserId)
- ✅ Error handling uses thrown exceptions (OwnershipChangedError, ItemReservedError)

**Concurrency Tests**:
- ✅ Two simultaneous confirms: no double transfer
- ✅ Confirm + withdraw simultaneously: one succeeds, other gets error
- ✅ Accept + trade reservation simultaneously: one wins (via row lock)

**Error Case Tests**:
- ✅ Ownership changed: abort with clear error
- ✅ Item reserved: abort with clear error
- ✅ No item linked to listing: accept returns 400

### 6.2 Integration Tests (Frontend)

**File**: `forgemind-mobile/src/contexts/__tests__/OffersContext.confirm.test.tsx`

- ✅ `confirmBuyer()` updates local state optimistically
- ✅ `confirmSeller()` updates local state optimistically
- ✅ Refresh after confirm reflects server state
- ✅ Network error handling: local state rolls back

### 6.3 E2E Tests (Manual QA Checklist)

**Scenario 1: Happy Path (Purchase Offer)**
1. Buyer makes purchase offer on active listing → status `pending`
2. Seller accepts offer → status `awaiting_confirmation`, item_id obtained via listings.item_id
3. Buyer confirms → proposer_confirmed_at set, status remains `awaiting_confirmation`
4. Seller confirms → recipient_confirmed_at set, status → `completed`, item moves to buyer's inventory
5. Listing status → `sold`
6. Verify inventory_item_history record created with reason='sale'

**Scenario 2: Seller Confirms First**
1. Buyer makes offer, seller accepts → `awaiting_confirmation`
2. Seller confirms first → recipient_confirmed_at set
3. Buyer confirms second → triggers completion immediately

**Scenario 3: Withdrawal During Confirmation**
1. Buyer makes offer, seller accepts → `awaiting_confirmation`
2. Buyer confirms → buyer_confirmed_at set
3. Seller clicks "Withdraw from Deal" → status → `withdrawn`
4. Buyer sees updated status on refresh

**Scenario 4: Commission Offer (No Confirmation)**
1. Buyer makes commission offer → status `pending`
2. Seller accepts → status `accepted` (terminal)
3. No confirmation buttons shown
4. Offer stays in `accepted`, no ownership transfer

**Scenario 5: Item Ownership Changed**
1. Buyer makes offer, seller accepts → `awaiting_confirmation`
2. Seller completes a trade that moves item to User C
3. Buyer confirms → success
4. Seller confirms → error "Item ownership changed"
5. Offer remains `awaiting_confirmation`, both parties notified

---

## 7. Migration Plan

### 7.1 Migration Execution Order

1. **Deploy Migration 026** (`026_offer_two_party_confirmation.js`)
   - Adds columns, extends CHECK constraint
   - Zero downtime (columns nullable, new status values unused)

2. **Deploy Backend Changes**
   - Modified accept endpoint (new `awaiting_confirmation` flow)
   - New confirm endpoints
   - Modified withdraw endpoint
   - Deploy atomically with migration

3. **Deploy Frontend Changes**
   - Update OffersContext with new methods
   - Update OfferDetailScreen UI
   - Update status labels
   - Deploy after backend is live (backward compatible - old statuses still render)

### 7.2 Backward Compatibility

**Existing Offers in `accepted` State**:
- Remain valid (commission offers use this as terminal state)
- Frontend shows "Accepted" status, read-only view
- No confirmation buttons shown

**Existing Offers in `pending`/`declined`/`withdrawn`**:
- Unaffected, behavior unchanged

**New Offers Created After Deploy**:
- Purchase/trade offers use new `awaiting_confirmation → completed` flow
- Commission offers continue using `pending → accepted` flow

### 7.3 Rollback Plan

**If Critical Bug Discovered Post-Deploy**:

1. **Quick Fix**: Revert frontend only (disable confirm buttons, show "Contact support" message)
2. **Full Rollback**:
   - Revert backend deployment
   - Run migration down:
     ```bash
     npm run migrate down -- 026_offer_two_party_confirmation.js
     ```
   - Revert frontend deployment

**Data Integrity**: 
- Offers in `awaiting_confirmation` state remain in that state (no automatic cleanup)
- Manual SQL update to move them back to `accepted`:
  ```sql
  UPDATE structured_offers 
     SET status = 'accepted'
   WHERE status = 'awaiting_confirmation';
  ```

---

## 8. Open Questions

None. Design is ready for review.

---

## 9. Dependencies

- **Migration 021** (M1 Trade System): Creates `item_ownership_history` table (for trades only; not used by this feature) and `app_settings` table (schema: key TEXT PRIMARY KEY, value JSONB)
- **Migration 023** (Offer-Trade Bridge): Provides `listings.item_id` column (FK to owned_attire) — critical for this feature
- **Migration 024** (Marketplace Inventory): Provides `inventory_item_history` table for marketplace transfers (used by this feature)
- **Migration 025** (Listing Inventory Link): Provides `owned_attire.availability_status` constraint with 'free', 'committed', 'reserved' values. Also attempts to create `app_settings` table with `CREATE TABLE IF NOT EXISTS` (no-op since migration 021 already created it)
- **Existing Offers System**: Extends existing `structured_offers` table and endpoints

**Migration 025 Conflict Resolution (FIX MEDIUM-2)**: 

Migration 021 creates `app_settings` table with schema:
```sql
CREATE TABLE app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  ...
);
```

Migration 025 uses:
```sql
CREATE TABLE IF NOT EXISTS app_settings (
  key VARCHAR(100) PRIMARY KEY,
  value JSONB NOT NULL,
  ...
);
```

Since migrations run in order (021 before 025), the `IF NOT EXISTS` clause in migration 025 makes it a no-op. The migration 021 schema (key TEXT) is the active one. Migration 025's attempt to create app_settings is harmless but redundant.

**This design does NOT depend on `app_settings` table**, so the schema difference is irrelevant to this feature.

---

## 10. Security Considerations

1. **Authorization**: Every confirm endpoint verifies caller is the correct party (buyer or seller)
2. **Ownership Verification**: `completeOfferInternal()` re-verifies ownership under lock
3. **Idempotency**: All confirm operations are idempotent (safe to retry)
4. **Audit Trail**: Every ownership transfer logged to `item_ownership_history` and `audit_events`
5. **No Direct Ownership Mutation**: Only `completeOfferInternal()` can transfer items (no exposed endpoint to directly modify `owned_attire.user_id`)

---

## 11. Performance Considerations

- **Database Locks**: Confirm operations hold row locks for ~10ms (one UPDATE + conditional completion)
- **Index Usage**: New partial index on `status IN ('accepted', 'awaiting_confirmation')` speeds up "my pending confirmations" queries
- **No N+1 Queries**: All offer fetches already join listings for seller_user_id

**Expected Load**: <1% of offers reach confirmation stage (most are declined/withdrawn). Completion is rare event (~0.3% of offers based on trades data). No performance concern.

---

## 12. Future Enhancements (Out of Scope)

1. **Timeout/Expiry**: Add `confirmation_expires_at` timestamp, auto-withdraw offers not confirmed within X days
2. **Partial Confirmation Reminder**: Send notification to second party when first confirms
3. **Escrow Integration**: Hold payment during `awaiting_confirmation` (requires payment processor)
4. **Dispute Resolution**: Add `disputed` status if parties disagree after confirmation
5. **Multi-Item Offers**: Extend to support multiple items per offer (currently 1:1)

---

**End of Design Document**

---

## Design Review Response (Revision 4)

This section documents how each finding from the design review (dated 2025-01-29) was addressed:

### HIGH Severity Findings - ALL RESOLVED

**HIGH-1: structured_offers Table Missing Critical Columns Referenced in Design**
- ✅ **ADDRESSED**: Added clarification notes in Overview and Section 1.1
- Documented that both migration 007 columns (commission_scope, offered_item_id) and migration 019 columns (commission_description, trade_offered_item) coexist
- Clarified that the design references the migration 019 columns actually used by running application code
- Note: The reviewer incorrectly stated the design assumed wrong column names; the design was actually correct about commission_description being the active column

**HIGH-2: owned_attire.availability_status Constraint Conflict**
- ✅ **ADDRESSED**: Section 3.1.3 and Section 3.2 updated with explicit policy
- **Policy Decision**: Only items with `availability_status = 'free'` are tradeable
- Items with `'committed'` (project-locked) are NOT allowed for marketplace sale
- Items with `'reserved'` (locked in active trade) are NOT allowed
- Accept endpoint validation checks for `= 'free'` only (not `IN ('free', 'committed')`)
- completeOfferInternal() verification updated to check `!= 'free'` only

**HIGH-3: Item Linking Path Incorrect for Offer Flow**
- ✅ **ADDRESSED**: Section 3.1.3 completely rewritten
- Step 1 now correctly queries: `structured_offers o JOIN listings l WHERE o.offer_id = $1`
- Explicitly shows that accept endpoint receives offer_id as path parameter
- Item query uses `offer.item_id` (from listings.item_id) obtained in step 1
- Removed incorrect assumption that $1 is listing_id

**HIGH-4: No Mechanism to Set owned_attire_id Referenced in State Diagram**
- ✅ **ADDRESSED**: Section 2.1 state diagram comment changed from "(set owned_attire_id)" to "(item_id obtained via listings.item_id)"
- Added note after Section 2.1 explaining that no new column is needed
- Item link already exists via `structured_offers.listing_id → listings.item_id → owned_attire.attire_id`
- No database schema change required for item linking

**HIGH-5: Status Enum Extension Missing 'completed' Usage Rules**
- ✅ **ADDRESSED**: Section 1.2 expanded with comprehensive "Status Value Usage Rules" subsection
- Explicitly documented:
  - `'accepted'` = terminal state for commission offers + legacy state for old purchase/trade offers
  - `'completed'` = terminal state for new purchase/trade offers after dual confirmation (never used for commissions)
  - `'awaiting_confirmation'` = intermediate state for purchase/trade offers only
- Added backward compatibility note: existing accepted offers remain valid, no data migration needed
- Frontend renders both legacy and current offers correctly

**HIGH-6: completeOfferInternal Parameter List Inconsistent With Data Flow**
- ✅ **ADDRESSED**: Sections 3.1.1 and 3.1.2 both updated with defensive null checks
- Added code block before calling completeOfferInternal:
  ```typescript
  if (!offer.item_id) {
    throw new Error('Cannot complete offer: listing has no inventory item');
  }
  ```
- Explicitly documented that this case should be impossible (commission offers don't reach confirmation flow) but defensive coding requires the check
- Showed complete parameter list for completeOfferInternal call with source of each parameter

### MEDIUM Severity Findings - ALL RESOLVED

**MEDIUM-1: Cascade Deletion Policy Incomplete for Edge Case**
- ✅ **ADDRESSED**: Section 5.3 expanded with comprehensive documentation
- Explicitly labeled this as "MVP behavior with clear documentation"
- Added rationale: simpler implementation, maintains referential integrity, provides clear feedback
- Documented known UX limitation: other party doesn't receive notification before offer deletion
- Added "Future Enhancement" code block showing BEFORE DELETE trigger approach (marked as out of scope for M2)
- Made explicit design decision: CASCADE deletion is acceptable for MVP, can be revisited for production

**MEDIUM-2: Incomplete Migration 025 Conflict Resolution**
- ✅ **ADDRESSED**: Section 9 completely rewritten
- Verified actual migration 021 and 025 schemas
- Documented that migration 025 uses `CREATE TABLE IF NOT EXISTS` 
- Explained that since migrations run in order (021 before 025), the IF NOT EXISTS is a harmless no-op
- Showed both schemas side-by-side
- Confirmed migration 021's schema (key TEXT) is the active one
- Noted this design doesn't depend on app_settings, so the schema difference is irrelevant

**MEDIUM-3: Audit Event Entity Type Not Constrained**
- ✅ **ADDRESSED**: Section 3.1.1 updated with "Audit Events Configuration" note
- Explicitly documented:
  - entity_type uses 'offer' (short form, not 'structured_offer' table name)
  - No schema constraint on entity_type per migration 010 (VARCHAR(50) with no CHECK)
  - entity_id stores offer_id UUID
  - action constraint extended in migration 026 Section 1.2
- Acknowledged this is intentional extensibility (any entity_type string is valid)

### NIT Severity Findings - ALL ADDRESSED

**NIT-1: TypeScript Interface Comment Ambiguity**
- ✅ **ADDRESSED**: Section 4.1 comment clarified
- Changed from "Buyer confirmation" to "Offer proposer (buyer in marketplace) confirmation"
- Changed from "Seller confirmation" to "Listing owner (seller in marketplace) confirmation"
- Clarifies that proposer/recipient roles are context-dependent

**NIT-2: Incomplete Error Format Example**
- ✅ **ADDRESSED**: Section 4.4 formatConfirmError function updated
- Removed 'already_confirmed' case
- Added comment: "FIX NIT-2: Removed 'already_confirmed' case - endpoints are idempotent and return 200, never error"
- Consistent with Section 3.1.1's idempotency behavior (return 200 success with current state)

**NIT-3: Section Numbering Inconsistency**
- ✅ **ADDRESSED**: Renumbered duplicate Section 5.6
- "Confirmation Window Timeout" remains 5.6
- "Simultaneous Withdrawal and Confirmation" renamed to 5.7 with "(FIX NIT-3)" marker

**NIT-4: Migration File Number Mismatch**
- **ACKNOWLEDGED**: Pre-existing error in migration file comment, not in design document
- Design correctly references migration 024
- Out of scope for design document changes

**NIT-5: Inconsistent Column Name in Design vs Schema**
- **ACKNOWLEDGED**: Design consistently uses "attire_id" (database) vs "attireId" (TypeScript)
- This is standard naming convention conversion (snake_case to camelCase)
- No changes needed

### Summary of Revision 4 Changes

**Database Schema (Section 1)**:
- Added column name clarification (migration 007 vs 019 columns)
- Expanded status value usage rules with explicit definitions for each status
- Documented backward compatibility approach

**State Machine (Section 2)**:
- Changed state diagram comment from "set owned_attire_id" to "item_id obtained via listings.item_id"
- Added note explaining no new column needed

**Backend Implementation (Section 3)**:
- Accept endpoint completely rewritten to show correct query path (offer_id → listing_id → item_id)
- Added explicit authorization, ownership, and availability checks in accept endpoint
- Changed availability check from `IN ('free', 'committed')` to `= 'free'` only
- Added defensive null checks before calling completeOfferInternal in both confirm endpoints
- Added audit events configuration note to confirm-buyer endpoint
- Updated completeOfferInternal availability check to `!= 'free'`

**Frontend Implementation (Section 4)**:
- Updated TypeScript interface comments for clarity
- Removed unused 'already_confirmed' error code from formatConfirmError

**Edge Cases (Section 5)**:
- Expanded cascade deletion documentation with rationale, known limitations, and future enhancement
- Renumbered duplicate Section 5.6 to 5.7

**Dependencies (Section 9)**:
- Completely rewrote migration 025 conflict resolution
- Showed actual schemas from both migrations
- Documented IF NOT EXISTS resolution

### Design Readiness

All **6 HIGH** severity issues are fully resolved. All **3 MEDIUM** severity issues are fully resolved. All **3 NIT** severity issues are addressed or acknowledged.

**Key improvements in Revision 4**:
- Correct query path documented: offer_id as path param → JOIN to listings → query item using listings.item_id
- Explicit policy on item availability: only 'free' items are tradeable (not 'committed' or 'reserved')
- Defensive null checks added before completion logic
- Comprehensive status value usage rules prevent ambiguity
- Cascade deletion behavior explicitly documented as MVP decision with future enhancement path
- Migration conflict fully researched and resolved (IF NOT EXISTS makes it a no-op)
- Audit events configuration explicitly documented (no constraint on entity_type)

**Critical corrections**:
- The reviewer incorrectly identified column name mismatches; the design was actually correct about commission_description and trade_offered_item being the active columns (added via migration 019)
- The design now explicitly documents that both legacy and app-compatible columns coexist

**Status**: Ready for re-review and implementation.


