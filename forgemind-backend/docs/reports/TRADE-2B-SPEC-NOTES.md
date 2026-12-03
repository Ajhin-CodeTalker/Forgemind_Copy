# TRADE 2B Backend Implementation Notes

## T1-T13 Test Cases (from Master System Framework v2, Section 18.12)

| # | Test Description | Success Criteria |
|---|------------------|------------------|
| T1 | Owned item, Sell, publish | Listing is published; item shows Listed |
| T2 | Not-owned item, Sell only | Blocked with message; nothing saved |
| T3 | Not-owned item, Trade, user cancels consent | Nothing saved |
| T4 | Not-owned item, Trade, user agrees | Consent record saved; listing published with notice badge |
| T5 | Not-owned item, Both, user agrees | Same as T4 |
| T6 | Other user opens a not-owned listing | Notice and badge are shown; offer is blocked until acknowledgement is ticked |
| T7 | B's offer picker | Shows only B's own inventory items |
| T8 | Both confirm a swap of X and Y | X is only in B's inventory and Y is only in A's inventory; transfer record saved |
| T9 | Force failure during the swap | Both inventories unchanged; both users told |
| T10 | Try to list or offer an item already Listed or In trade | Blocked |
| T11 | Decline or cancel an offer | Locked items return to Available |
| T12 | Two users confirm swaps on one listing at the same time | Only one swap succeeds |
| T13 | Unverified user tries to list | Blocked |

## API Transaction Order for Not-Owned Trade/Both Listings

**CRITICAL:** When creating a not-owned Trade or Both listing, the API must use this exact order to satisfy the foreign key constraint and avoid circular dependency:

1. **Pre-generate the listing UUID** (using gen_random_uuid() or equivalent)
2. **BEGIN transaction**
3. **INSERT into listing_consent_records** with the pre-generated listing_id
4. **INSERT into listings** with consent_record_id from step 3
5. **COMMIT**

The listing_id foreign key in listing_consent_records is `DEFERRABLE INITIALLY DEFERRED`, so PostgreSQL checks it at COMMIT time rather than immediately at INSERT. This allows the consent record to reference a listing that doesn't exist yet in the same transaction.

**DO NOT** insert the listing first then the consent record - the NOT NULL constraint on consent_record_id (enforced by the CHECK constraint) would block the listing insert.

## Constraint Validation Status

Both CHECK constraints (`chk_sell_only_requires_item` and `chk_not_owned_trade_requires_consent`) were added as `NOT VALID`:
- Enforced on all new INSERT and UPDATE operations
- Existing rows are NOT checked
- To validate old rows later: `ALTER TABLE listings VALIDATE CONSTRAINT <constraint_name>;`
- Current violating rows: 1 (listing_id `14163920-7136-5e7b-90a8-a6a045ac0696`, trade listing with no item_id)

## Key Spec Requirements

### Both-Sides Confirmation (Section 18.6)
- After Accept, **both users confirm the final swap** in the app
- Step 7: The backend runs one all-or-nothing transaction
- A's listed item removed from A's inventory and added to B's inventory
- B's offered item removed from B's inventory and added to A's inventory
- If any step fails, everything rolls back

### Atomic Swap (Section 18.6 & 18.7)
- Items **swap places** in a single transaction
- Before: A has X (Listed), B has Y (In trade)
- After: A has Y (Available), B has X (Available)
- Ownership transfer records saved for both items
- Listing closed, items reset to Available under new owners

### Seller Consent Form (Section 18.5)
**When it appears:** Only when lister chooses service/item not in their inventory, AND listing type is Trade or Both

**Form must contain:**
- Exact item/service being listed (lister's words)
- Plain statement: "This item or service is not in my ForgeMind inventory. I agree that I am offering it, and I understand other users will be told this before they buy or trade."
- How lister will provide it (typed by lister)
- Required "I agree" action and "Cancel" action (no pre-checked box)

**System stores:**
- Which user, which listing, exact consent wording and version, user-entered text, date/time
- Never edited after saved
- Use project's existing consent screen pattern (NOT Alert.alert on web)

**Other users see:**
- Badge on listing card: "Not in seller's inventory. Seller consent on file."
- On listing page: seller's description of how they'll provide it
- Before offer/purchase: must tick acknowledgement "I understand this item or service is not in the seller's inventory"

### Section 18.8: "Needs owner approval" Path - BLOCKED
**Status:** PROPOSED ONLY, needs confirmation before implementation

The spec proposes:
- B's offered owned item moves to A's inventory only after B confirms A delivered
- Physical item received creates new inventory record marked "received by trade"
- Service creates completed-service record, no inventory record
- Until B confirms, B's offered item stays In trade (locked)

**DO NOT IMPLEMENT** this completion handling without explicit user confirmation.

### Trade Expiry (Section 18.9 & app_settings)
- States: proposed, accepted, completed, declined, cancelled, expired
- Expiry values from app_settings table:
  - trade.offer_expiry_hours (default 72)
  - trade.confirm_window_hours (default 48)
  - trade.reminder_hours_before_expiry (default 12)
  - trade.expiry_sweep_minutes (default 5)

## Existing Schema Analysis

### Tables Already Exist (from migration 021_m1_trade_system.js)

**app_settings:**
- key, value (JSONB), value_type, description, min_value, max_value, version, updated_by, updated_at
- Already seeded with trade.* settings

**owned_attire (extended):**
- slot VARCHAR(50) NULL
- reserved_trade_id UUID NULL → FK to trades(id)
- availability_status CHECK: 'free', 'committed', 'reserved'

**item_ownership_history:**
- id, item_id → owned_attire, from_user_id, to_user_id, trade_id, transferred_at
- Immutable log of every transfer

**trades:**
- id, listing_id → listings, proposer_id, recipient_id
- type: 'swap' or 'sale'
- state: 'proposed', 'accepted', 'completed', 'declined', 'cancelled', 'expired'
- proposer_confirmed_at, recipient_confirmed_at, accepted_at, expires_at
- note, version, created_at, updated_at

**trade_items:**
- id, trade_id → trades, item_id → owned_attire, from_user_id, to_user_id
- UNIQUE (trade_id, item_id)

**trade_events:**
- id, trade_id → trades, actor_id, from_state, to_state, note, created_at
- Immutable audit trail

### Also Exist (marketplace infrastructure)
- listings (from earlier migrations)
- structured_offers (offer table, different from trades)
- holder_verification_records (Holder identity verification)
- transaction_milestones (milestone tracking)
- listing_photos
- chat_threads, chat_messages

## Gap Analysis: Existing vs Spec Needs (VERIFIED via information_schema queries)

| Table | Exists? | Spec Needs | Schema Status |
|-------|---------|------------|---------------|
| app_settings | Yes (021) | Configuration values | ✅ Adequate (trade.* settings seeded) |
| owned_attire | Yes (extended in 021) | slot, reserved_trade_id, availability_status | ✅ Adequate |
| item_ownership_history | Yes (021) | Transfer audit trail | ✅ Adequate |
| trades | Yes (021) | State machine, confirmations, expiry | ✅ Adequate |
| trade_items | Yes (021) | Many-to-many items in trade | ✅ Adequate |
| trade_events | Yes (021) | State transition audit | ✅ Adequate |
| listings | Yes (earlier) | Inventory link, listing type | ✅ Has `item_id` FK to owned_attire, `post_type` ('sell','trade','commission'), `transaction_type` ('buy','trade','both'). NO `consent_record_id` column yet. |
| structured_offers | Yes | Both-party confirmations | ✅ Has `proposer_confirmed_at`, `recipient_confirmed_at`. NO `not_owned_acknowledged*` columns yet. |
| **listing_consent_records** | **NO** | Store seller consent for not-owned listings | ❌ **MISSING - MIGRATION 038 CREATES THIS** |
| holder_verification_records | Yes | Verification status (T13) | ✅ Adequate |

## T1-T13 Test Case Mapping to Schema (VERIFIED)

| # | Test | Checks | Supported By | MISSING |
|---|------|--------|--------------|---------|
| T1 | Owned item, Sell, publish | Listing published, item status | listings.item_id → owned_attire.attire_id, owned_attire.availability_status | None |
| T2 | Not-owned item, Sell only | Blocked, nothing saved | listings.post_type, listings.item_id IS NULL check | ✅ Logic only (no missing columns) |
| T3 | Not-owned Trade, cancel consent | Nothing saved | UI flow (no DB write) | None |
| T4 | Not-owned Trade, agree | Consent saved, listing with badge | **listing_consent_records** (new table), listings.item_id IS NULL | ❌ **listing_consent_records** |
| T5 | Not-owned Both, agree | Same as T4 | Same as T4 | ❌ **listing_consent_records** |
| T6 | View not-owned listing | Notice shown, ack required | listing_consent_records, **structured_offers.not_owned_acknowledged** | ❌ **structured_offers ack columns** |
| T7 | B's offer picker | Shows only B's inventory | owned_attire WHERE user_id = B | None |
| T8 | Swap X and Y confirmed | Items moved, transfer logged | trades, trade_items, item_ownership_history, **owned_attire.user_id** (owner column) | None |
| T9 | Swap failure | Both unchanged, rollback | Transaction rollback | None |
| T10 | List/offer item already in use | Blocked | owned_attire.availability_status, reserved_trade_id | None |
| T11 | Decline/cancel offer | Items return to Available | trades.state, owned_attire.availability_status | None |
| T12 | Two swaps same listing | Only one succeeds | trades concurrency, listings.listing_status | None |
| T13 | Unverified user lists | Blocked | holder_verification_records | None |

## Decisions Made (where spec was silent)

1. **Consent table name:** listing_consent_records
2. **Consent version tracking:** Separate version column to handle consent wording updates
3. **Acknowledgement storage:** Will add acknowledgement fields to existing structured_offers table (simpler than new table)
4. **Listing type column:** If missing, add as ENUM or VARCHAR CHECK constraint
5. **Status history:** Reuse trade_events table (already exists for state transitions)
6. **Configuration:** All expiry/limit values already in app_settings (no hard-coding)

## What Migration 038 Must Add (VERIFIED based on actual schema)

1. **listing_consent_records** table (CREATE TABLE):
   - id UUID PRIMARY KEY
   - listing_id UUID NOT NULL → listings(listing_id)
   - user_id UUID NOT NULL → users(user_id)
   - consent_version TEXT NOT NULL (e.g., "v1")
   - consent_text TEXT NOT NULL (the exact wording shown)
   - user_entered_description TEXT NOT NULL (how lister will provide it)
   - agreed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   - Indexes on listing_id and user_id

2. **listings table** (ALTER TABLE ADD COLUMN):
   - consent_record_id UUID NULL → listing_consent_records(id)
   - Index on consent_record_id WHERE consent_record_id IS NOT NULL

3. **structured_offers table** (ALTER TABLE ADD COLUMN):
   - not_owned_acknowledged BOOLEAN NOT NULL DEFAULT FALSE
   - not_owned_acknowledged_at TIMESTAMPTZ NULL
   - Index on not_owned_acknowledged WHERE not_owned_acknowledged = TRUE

4. **NO new listing_type column** - listings.post_type and listings.transaction_type already exist and cover this

5. **NO new inventory_item_id column** - listings.item_id already exists and serves this purpose

6. **Constraints (CHECK):****
   - listings: if item_id IS NULL AND (post_type = 'trade' OR transaction_type IN ('trade','both')), THEN consent_record_id IS NOT NULL
   - listings: if post_type = 'sell' AND transaction_type = 'buy', THEN item_id IS NOT NULL (Sell-only requires owned item)

7. **DOWN migration:**
   - DROP the consent_record_id FK and column from listings
   - DROP the not_owned_* columns from structured_offers
   - DROP TABLE listing_consent_records
   - DROP the new CHECK constraints

## Section 18.8 Decision Needed

The spec proposes that not-owned listings complete differently:
- Buyer confirms delivery before item moves
- Creates new inventory record for physical items
- Service listings create completed-service record

**This needs user confirmation before implementation in 038.**

## Implementation Status

- ✅ Safety commit (b4364a7)
- ✅ Read spec and extract T1-T13
- ✅ Schema audit via information_schema queries (owned_attire.user_id confirmed as owner column)
- ✅ Migration 037 written (assistant_feedback table)
- ✅ Migration 038 written and revised (listing_consent_records, CHECK constraints as NOT VALID, DEFERRABLE FK)
- ⏳ Scratch-schema copy test (NEXT)
- ⏳ Apply 037 and 038 to dev DB
- ⏳ Verify with typecheck
- ⏳ Update CHANGELOG and commit

---

