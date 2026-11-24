# Design Review: Two-Party Confirmation for Marketplace Offers

**Design Document**: offer-confirm-design.md v1.0 (Revision 3)  
**Reviewer**: Design Review Agent  
**Review Date**: 2025-01-29  
**Review Method**: Fresh evaluation without implementation context

---

## Executive Summary

**Verdict**: **CHANGES_REQUESTED**

The design contains **6 HIGH** severity findings and **3 MEDIUM** severity findings that must be resolved before implementation. The core issues involve:

1. Critical schema mismatches between design assumptions and actual database structure
2. Incorrect column names and table structures assumed by the design
3. Missing validation of item availability workflow
4. Unresolved conflicting status values in structured_offers table

---

## HIGH Severity Findings

### HIGH-1: structured_offers Table Missing Critical Columns Referenced in Design

**Location**: Section 1.1, Section 3.1.1, Section 3.1.2

**Problem**: The design assumes `structured_offers` table has columns `message` (referenced in section 4.1 type definition comments) and uses column names that don't match the actual schema. The actual table (verified in migration 007) has:
- `offer_notes` (not `message`)
- `trade_offered_item`, `trade_offered_condition`, `trade_offered_est_value` (separate columns, not just `offered_item_id`)
- `commission_description`, `commission_timeline_days` (not `commission_scope`)

The design's migration section 1.1 adds `proposer_confirmed_at` and `recipient_confirmed_at` without acknowledging these column name mismatches.

**Fix**: Update all references to use actual column names:
- Change all `commission_scope` references to `commission_description`
- Acknowledge that trade offers use `trade_offered_item` (text description) not `offered_item_id` (UUID FK)
- Update the CREATE offer example in section 3 to match actual schema

---

### HIGH-2: owned_attire.availability_status Constraint Conflict

**Location**: Section 3.1.3, Section 3.2, Section 5.2

**Problem**: The design claims items with `availability_status = 'committed'` are acceptable for marketplace listing/confirmation. However, the semantic meaning of 'committed' (per migration 005) is "committed to a project" which should logically PREVENT marketplace sale. The design needs to clarify:
1. Should committed items be tradeable?
2. If yes, does project commitment persist after ownership transfer?
3. If no, the accept endpoint validation logic is wrong

Migration 025 added 'reserved' status specifically for trade locking. The design should use:
- 'free' = tradeable
- 'reserved' = locked in active trade (not tradeable)
- 'committed' = project-locked (needs explicit rule)

**Fix**: 
```typescript
// In accept endpoint, replace:
availability_status IN ('free', 'committed')

// With explicit policy decision:
availability_status = 'free'  // Only free items tradeable
// OR document why committed items can be sold and how project link is handled
```

---

### HIGH-3: Item Linking Path Incorrect for Offer Flow

**Location**: Section 1.3, Section 3.1.3, Section 3.2

**Problem**: The design states "accept endpoint will query the item via existing JOIN path" and shows:
```sql
SELECT oa.attire_id, oa.user_id, oa.availability_status
  FROM owned_attire oa
  JOIN listings l ON l.item_id = oa.attire_id
 WHERE l.listing_id = $1
```

But the accept endpoint receives `offer_id` as path parameter (`:offer_id`), not `listing_id`. The correct query path must be:
```sql
structured_offers (offer_id) 
  → listings (listing_id from offer) 
  → owned_attire (item_id from listing)
```

The design's SQL snippets omit the first join and assume `$1` is listing_id when it's actually offer_id.

**Fix**: Rewrite accept endpoint logic (Section 3.1.3) step 2:
```typescript
// Step 1: Load offer and listing together
const offerRow = await client.query(`
  SELECT o.*, l.seller_user_id, l.item_id, l.listing_status
    FROM structured_offers o
    JOIN listings l ON l.listing_id = o.listing_id
   WHERE o.offer_id = $1
     FOR UPDATE OF o
`, [offerId]);

// Step 2: If commission, early return
if (offerRow.offer_type === 'commission') {
  // Set status='accepted', no item query
  return;
}

// Step 3: If purchase/trade, query item using listing.item_id
if (!offerRow.item_id) {
  throw new Error('no_inventory_item');
}

const itemRow = await client.query(`
  SELECT attire_id, user_id, availability_status
    FROM owned_attire
   WHERE attire_id = $1
     FOR UPDATE
`, [offerRow.item_id]);

// Continue with validation...
```

---

### HIGH-4: No Mechanism to Set owned_attire_id Referenced in State Diagram

**Location**: Section 2.1 (state diagram comment), Section 3.1.3

**Problem**: The state diagram shows transition comment "set owned_attire_id" when moving to awaiting_confirmation, but:
1. `structured_offers` table has no `owned_attire_id` column (verified in migration 007)
2. The design never adds this column in migration 026
3. No code in accept endpoint sets this value

The design appears to confuse the conceptual "we now know which item this refers to" with storing it. Since listings.item_id already provides the link, this may be:
- A documentation error (remove from diagram), OR
- An intentional denormalization (add column to migration 026)

**Fix**: Choose one:

**Option A (Recommended)**: Remove "set owned_attire_id" from state diagram. The item is already linked via listings.item_id. Access it via JOIN when needed.

**Option B**: Add to migration 026:
```sql
ALTER TABLE structured_offers
  ADD COLUMN owned_attire_id UUID NULL 
    REFERENCES owned_attire(attire_id) ON DELETE SET NULL;
```
And set it in accept endpoint before transitioning to awaiting_confirmation.

---

### HIGH-5: Status Enum Extension Missing 'completed' in Check Constraint

**Location**: Section 1.2

**Problem**: Migration 026 extends status constraint to:
```sql
CHECK (status IN ('pending', 'accepted', 'awaiting_confirmation', 'completed', 'declined', 'withdrawn'))
```

This creates a conflict: the design states that `'accepted'` is the terminal state for commissions (Section 2.2), but now `'completed'` also exists. The state machine doesn't specify:
1. Do commission offers ever reach 'completed'?
2. If not, when do purchase/trade offers use 'completed' vs 'accepted'?
3. The transition table (Section 2.2) says 'accepted' is for commissions only, but the original schema has 'accepted' as a valid status for ALL offer types

The design needs to clarify backward compatibility: what happens to existing offers in 'accepted' status after migration 026 deploys? Do they stay there forever?

**Fix**: Add explicit rules to Section 2.2:
```
Status Usage After Migration 026:

'accepted': 
  - Legacy terminal state for purchase/trade offers created before M2 deploy
  - Current terminal state for commission offers
  - Read-only (no new purchase/trade offers will use this status)

'completed':
  - Terminal state for purchase/trade offers after dual confirmation
  - Never used for commission offers
  
'awaiting_confirmation':
  - Intermediate state for purchase/trade offers only
  - Requires both parties to confirm before reaching 'completed'
```

And update Section 7.2 to document migration of existing 'accepted' offers:
```sql
-- Optional data migration (run after deploy if desired)
UPDATE structured_offers
   SET status = 'awaiting_confirmation'
 WHERE status = 'accepted'
   AND offer_type IN ('purchase', 'trade')
   AND responded_at > NOW() - INTERVAL '7 days';  -- Only recent accepts
```

---

### HIGH-6: completeOfferInternal Parameter List Inconsistent With Actual Data Flow

**Location**: Section 3.2

**Problem**: The function signature requires:
```typescript
async function completeOfferInternal(
  client: PoolClient, 
  offerId: string, 
  attireId: string,      // From listings.item_id
  listingId: string,     
  sellerUserId: string,  
  buyerUserId: string    
): Promise<void>
```

But the confirm endpoints (3.1.1 and 3.1.2) query this data:
```sql
SELECT o.*, l.seller_user_id, l.item_id
  FROM structured_offers o
  JOIN listings l ON l.listing_id = o.listing_id
 WHERE o.offer_id = $1
   FOR UPDATE OF o;
```

This query returns:
- `o.listing_id` (available)
- `l.item_id` (this is attire_id - but needs null check!)
- `l.seller_user_id` (available)
- `o.proposer_user_id` (this is buyer_user_id - available)

The design doesn't show error handling if `l.item_id IS NULL` (commission listing). This case should be impossible (commission offers don't reach confirmation flow), but defensive coding requires the check.

**Fix**: Add to Section 3.1.1 and 3.1.2, before calling completeOfferInternal:
```typescript
// Defensive check (should be impossible for confirmed offers)
if (!offer.item_id) {
  throw new Error('Cannot complete offer: listing has no inventory item');
}

await completeOfferInternal(
  client,
  offer.offer_id,
  offer.item_id,        // attireId
  offer.listing_id,
  offer.seller_user_id,
  offer.proposer_user_id  // buyerUserId
);
```

---

## MEDIUM Severity Findings

### MEDIUM-1: Cascade Deletion Policy Incomplete for Edge Case

**Location**: Section 5.3

**Problem**: The design states "offer row is deleted" via CASCADE when listing is deleted during awaiting_confirmation. But structured_offers also has CASCADE on proposer_user_id (Section 5.4 acknowledges this). This creates ambiguity:

If seller deletes their listing → offer deleted → buyer's "sent offers" view shows offer missing
If buyer deletes their account → offer deleted → seller's "received offers" view shows offer missing

The design accepts this as "404 on next action" but doesn't specify:
1. Should the OTHER party receive a notification before deletion?
2. Should deletion be prevented if offers are in awaiting_confirmation state?
3. What happens to the locked `availability_status='reserved'` item when offer CASCADE deletes?

This is MEDIUM not HIGH because the database won't corrupt, but UX could be jarring.

**Fix**: Add to Section 5.3 and 5.4:
```
Mitigation Strategy (Future Enhancement):
1. Add BEFORE DELETE trigger on listings:
   - If listing has offers in 'awaiting_confirmation', set their status to 'withdrawn' before deletion
   - This preserves offer row for audit trail while signaling cancellation

2. Add BEFORE DELETE trigger on users:
   - Withdraw all their pending/awaiting offers before cascade

3. Or: Change FK to ON DELETE SET NULL and add 'cancelled_by_system' status
```

Current design: CASCADE deletion is acceptable for MVP but should be revisited for production.

---

### MEDIUM-2: Incomplete Migration 025 Conflict Resolution

**Location**: Section 9 (Dependencies note on MEDIUM-5)

**Problem**: The design acknowledges Migration 025 creates `app_settings` table with a schema that conflicts with Migration 021. The note says "this design does NOT use the app_settings table" to avoid the conflict.

But Migration 025 already exists and has already run (verified - it contains the availability_status='reserved' addition that the design relies on). The conflict note is misleading because:

1. If Migration 021 already created app_settings, then Migration 025's `CREATE TABLE IF NOT EXISTS` succeeds silently (no-op)
2. If Migration 021 did NOT create app_settings, then Migration 025 creates it and there's no conflict

The actual conflict is only if both migrations try to CREATE TABLE without IF NOT EXISTS, which requires checking Migration 021.

**Fix**: Verify Migration 021's app_settings schema. If it uses IF NOT EXISTS, there's no conflict. If it doesn't, Migration 025 should be:
```sql
DROP TABLE IF EXISTS app_settings;
CREATE TABLE app_settings (...);  -- Migration 025 schema wins
```

Update Section 9 with actual resolution:
```
Migration 021 creates app_settings with schema X.
Migration 025 recreates app_settings with schema Y.
Since migrations run in order, Migration 025's schema is the active one.
This design uses Migration 025's schema (keys: tradable_item_statuses, etc.).
```

---

### MEDIUM-3: Audit Event Entity Type Not Constrained

**Location**: Section 3.1.1, Section 3.2 step 8

**Problem**: The design adds new audit_events.action values ('confirm_buyer', 'confirm_seller', 'complete') but never verifies the entity_type constraint allows 'offer'. 

Looking at migration 010, audit_events.entity_type is VARCHAR(50) with NO CHECK constraint. This means any string is valid, which is actually fine for extensibility. But the design should acknowledge this explicitly rather than assuming it.

Also, the design uses `entity_type='offer'` but the actual table PK is `offer_id` in structured_offers. Should entity_type be 'structured_offer' for consistency? (NIT, but worth noting)

**Fix**: Add note to Section 3.1.1:
```
Audit Events Configuration:
- entity_type uses 'offer' (short form, not 'structured_offer' table name)
- No schema change needed (entity_type has no constraint)
- entity_id stores offer_id UUID
- action constraint extended in migration 026 (see Section 1.2)
```

---

## NIT Severity Findings

### NIT-1: TypeScript Interface Comment Claims 'Buyer confirmation' But Column Name is 'proposer_confirmed_at'

**Location**: Section 4.1

**Problem**: 
```typescript
export interface Offer {
  proposer_confirmed_at: string | null;  // Buyer confirmation
  recipient_confirmed_at: string | null;  // Seller confirmation
}
```

The comment is technically correct (proposer is the buyer in marketplace context), but in trade system the proposer could be either party. This naming may confuse future developers working on unified trade/offer flows.

**Fix**: Clarify comment:
```typescript
proposer_confirmed_at: string | null;  // Offer proposer (buyer) confirmation
recipient_confirmed_at: string | null; // Listing owner (seller) confirmation
```

---

### NIT-2: Incomplete Error Format Example

**Location**: Section 4.4 (formatConfirmError function)

**Problem**: The function shows error code `'already_confirmed'` but no endpoint returns this code. Section 3.1.1 says "return 200 with current offer state" for idempotent retries, not a 409 error.

**Fix**: Remove 'already_confirmed' case from formatConfirmError or change endpoint to return 409 (less RESTful).

---

### NIT-3: Section Numbering Inconsistency

**Location**: Section 5.6 appears twice (Confirmation Window Timeout and Simultaneous Withdrawal)

**Fix**: Renumber second 5.6 to 5.7.

---

### NIT-4: Migration File Number Mismatch in Section Title

**Location**: Section title of migration 024_marketplace_inventory.js says "Migration 023"

**Problem**: This is a pre-existing error in the actual migration file, not the design document. The design correctly references it as migration 024.

**Fix**: No design change needed. File comment is wrong but out of scope for this review.

---

## Verified Assumptions

✅ **listings.item_id column exists**: Confirmed in migration 023  
✅ **item_id references owned_attire(attire_id)**: Confirmed in migration 023  
✅ **owned_attire.availability_status has 'reserved' value**: Confirmed in migration 025  
✅ **inventory_item_history table exists**: Confirmed in migration 024  
✅ **inventory_item_history has columns**: item_id, from_user_id, to_user_id, reason, listing_id, offer_id - all confirmed  
✅ **trades table has proposer_confirmed_at and recipient_confirmed_at**: Confirmed in migration 021  
✅ **structured_offers has CHECK constraint on status (not ENUM)**: Confirmed in migration 007  
✅ **audit_events.action has CHECK constraint**: Confirmed in migration 010  
✅ **structured_offers.listing_id has ON DELETE CASCADE**: Confirmed in migration 007  

---

## Unverified/Wrong Assumptions

❌ **structured_offers has 'message' column**: WRONG - actual column is 'offer_notes'  
❌ **structured_offers has 'commission_scope'**: WRONG - actual column is 'commission_description'  
❌ **Accept endpoint receives listing_id as $1**: WRONG - receives offer_id as path param  
❌ **State diagram 'set owned_attire_id' step**: Column doesn't exist in schema  
❌ **Committed items are tradeable**: UNVERIFIED - semantic contradiction needs policy decision  
❌ **formatOffer() currently returns confirmation fields**: WRONG - actual implementation doesn't have these columns yet  
❌ **Migration 021 app_settings conflict**: UNVERIFIED - need to check actual migration 021 content  

---

## Recommendations for Revision

### Critical Path (Must Fix Before Implementation):

1. **HIGH-3**: Rewrite accept endpoint query logic to correctly chain offer_id → listing_id → item_id
2. **HIGH-4**: Remove owned_attire_id reference from state diagram OR add column to migration
3. **HIGH-5**: Define clear status value usage rules (accepted vs completed)
4. **HIGH-1**: Update all column name references to match actual schema
5. **HIGH-2**: Define explicit policy for 'committed' status tradeability

### Important But Deferrable:

6. **HIGH-6**: Add defensive null checks for item_id in confirm endpoints
7. **MEDIUM-1**: Document deletion cascade behavior as "acceptable for MVP"
8. **MEDIUM-2**: Verify Migration 021 app_settings schema and document resolution

### Polish:

9. Fix section numbering (NIT-3)
10. Remove unused error codes (NIT-2)

---

## Conclusion

The design demonstrates good architectural thinking (following trades pattern, idempotent endpoints, proper locking) but makes critical assumptions about schema structure that don't match the actual database. The column name mismatches and query path errors would cause immediate implementation failure.

After addressing the HIGH findings, the design will be implementable. The MEDIUM findings are edge cases that can be documented as "known limitations" for MVP.

**Estimated Revision Time**: 2-4 hours to fix HIGH findings and update affected sections.

---

**Review Complete**
