# STEP 0 - PREFLIGHT REPORT
**Date:** 2026-10-23  
**Task:** ForgeMind Marketplace Completion (M1-M6)

## WHAT ALREADY EXISTS

### Backend Structure

**Migrations (Current: 022)**
- Migration 005: `owned_attire` table exists (user_id, entry_method, entry_language, original_input_text, photo_urls, auto_categorized_type, auto_categorized_color, auto_categorized_style, flexibility_tag, condition_rating, condition_photo_history, availability_status, committed_to_project_id, acquired_date, acquisition_cost, notes)
  - Status values: 'free', 'committed'
  - No `reserved` status yet (added in 021 but for trades, not marketplace)
- Migration 021: Added M1 trade system with app_settings, extended owned_attire with `slot` and `reserved_trade_id`, added `reserved` status
  - Created: app_settings, item_ownership_history, trades, trade_items, trade_events
  - Note: This is a **separate trade system** (user-to-user swaps), NOT the structured_offers marketplace system

**Listings Table**
- Fields: listing_id, seller_user_id, item_title, item_description, category_id, transaction_type (legacy), post_type ('sell' | 'trade' | 'commission'), price, condition, listing_status, screening_result, screening_reason, appeal_status, etc.
- Status values: 'active', 'removed', others likely exist
- **NO inventory_item_id column** - listings currently cannot be tied to an inventory item

**Structured Offers Table** (migration 019)
- Fields: offer_id, listing_id, proposer_user_id, offer_type ('purchase' | 'trade' | 'commission'), status ('pending' | 'accepted' | 'declined' | 'withdrawn'), offered_price, trade_offered_item (text description), trade_offered_condition, trade_offered_est_value, commission_description, commission_timeline_days, offer_notes, listing_title, listing_price, proposer_display_name, seller_display_name
- **NO offered_inventory_item_id** - trade offers use text descriptions, not inventory FKs
- Accept endpoint exists in `src/marketplace/offersRouter.ts` with transaction locking

**Authentication**
- `requireSession()` returns `SessionUser` with user_id, email, display_name, organizer_role, etc.
- Session token from Authorization: Bearer header, validated against sessions.refresh_token_hash
- All routes use `const session = await requireSession(req, res); if (!session) return;`
- Caller is identified via `session.user_id`

**Routers**
- `/marketplace/offers` - CREATE, GET sent/received, GET by ID, accept, decline, withdraw
- Accept logic:
  - Seller only, pending only
  - For purchase/trade: uses `withTransaction` + `FOR UPDATE` lock on listings table
  - Checks for existing accepted offer before accepting
  - Commission: multiple accepts allowed
  - **NO inventory movement** - acceptance just changes offer status

### Mobile Structure

**OwnedAttire Storage**
- Type definition: `src/types/owned-attire.ts` with all fields matching migration 005
- Context: `src/contexts/OwnedAttireContext.tsx` 
  - AsyncStorage key: `'@forgemind:owned_attire'`
  - **NOT KEYED PER USER** - Bug: account A can see account B's items
  - Methods: addItem, updateItem, deleteItem, setCommitment, getItemById
  - Seeded with `ownedAttireSeed` on first load
  - All operations are local-only; no API calls

**Screens Using Owned Attire**
1. `ItemConfirmationScreen.tsx` - calls `addItem()` to save after AI categorization
2. `MatchResultsScreen.tsx` - reads `items` to match against character
3. `OwnedItemDashboard.tsx` - reads `items` to display inventory list
4. `OwnedItemDetail.tsx` - uses getItemById, updateItem, deleteItem, setCommitment

**Offer/Listing Context**
- No mobile code yet for linking listings to inventory items
- No mobile code for selecting inventory items when creating listings
- No mobile code for selecting inventory items when making trade offers

## CONFLICTS & ISSUES

### Migration 021 Confusion
- Migration 021 added a **separate trade system** (`trades`, `trade_items`, `item_ownership_history`) for direct user-to-user swaps
- This is **NOT the same** as marketplace structured_offers
- Migration 021 extended `owned_attire` with `slot` and `reserved_trade_id` for the trades system
- **Decision needed:** Should marketplace use the same inventory tracking or create separate `inventory_items` table?
  - **Recommendation:** Reuse `owned_attire` table, add new columns for marketplace usage

### Current State: Two Separate Systems
1. **Trades System (021):** Direct user swaps, reservation-based, state machine
2. **Marketplace System (structured_offers):** Listing-based, offer-based, no inventory tracking

### AsyncStorage Bug
- Current storage key is NOT user-specific
- When user A logs out and user B logs in, B sees A's items
- **Fix required:** Key must be `@forgemind:owned_attire:${user_id}` or similar

### No Server Inventory Yet
- `owned_attire` table exists but has NO server API endpoints
- Mobile context is the only implementation
- All data is local-only

### Listing-Inventory Link Missing
- Listings table has no FK to owned_attire
- Cannot currently link "sell this specific item I own"
- Cannot track which inventory item was sold via a listing

### Accept Logic Incomplete
- Accept endpoint changes offer status but doesn't move items
- No inventory creation for the buyer
- No history tracking
- No auto-decline of other pending offers (for trades)

### Category/Rule Configuration
- Categories and rules are hard-coded in `src/marketplace/offerRules.ts` (CATEGORY_ALLOWED_TYPES map)
- Backend validation reads from this code, not from database

### Screener Mode
- Currently rule-based only
- Classifier exists but not integrated (Flask service)
- No config setting to switch modes

## FIELDS TO MIGRATE (owned_attire → inventory_items)

**Recommendation:** Extend `owned_attire` instead of creating new table.

**New columns needed:**
- `status` - enum: 'free' | 'committed' | 'commissioned' (rename/extend availability_status)
- `version` - integer for optimistic locking
- `created_by_listing_id` - UUID nullable, FK to listings (for items created by purchase)
- `created_by_offer_id` - UUID nullable, FK to structured_offers (for items created by trade/commission)

**Keep existing:**
- All current fields (entry_method, photos, categorization, condition, etc.)
- user_id as owner_user_id
- attire_id as the primary key

**New table needed:**
- `inventory_item_history` (separate from item_ownership_history in trades system)
  - id, item_id, from_user_id, to_user_id, reason (created | sale | trade | commission), listing_id, offer_id, created_at

## CAN LISTING BE TIED TO INVENTORY ITEM?

**Current Answer:** NO

**What's needed:**
1. Add `inventory_item_id` column to listings table (nullable FK to owned_attire)
2. Mobile UI: "Pick from my inventory" button when creating listing
3. Server validation: item must be free status, owned by seller, not already listed

**Validation required:**
- Item status must be 'free' (not committed/commissioned)
- Item must belong to the listing creator
- Item cannot be in another active listing
- On listing removal/cancel: clear the link, keep the item

## NEXT MIGRATION NUMBER

**Next migration:** 023

**Files to create:**
- `migrations/023_inventory_api_schema.js` (M1)
- `migrations/024_marketplace_inventory_links.js` (M2)
- `migrations/025_config_tables.js` (M4)

## SUMMARY

✅ **Existing:**
- owned_attire table with all needed fields
- structured_offers with accept logic
- Session authentication working
- Mobile inventory context (local-only)

❌ **Missing:**
- Server inventory API endpoints
- Listing ↔ inventory linkage
- Offer ↔ inventory linkage
- Item transfer logic on accept
- History tracking
- Per-user AsyncStorage keys
- Config tables for categories/rules
- Classifier integration

⚠️ **Conflicts:**
- Two separate systems (trades vs marketplace) 
- Hard-coded category rules
- AsyncStorage not user-scoped

## STEP 0 COMPLETE - AWAITING "continue"
