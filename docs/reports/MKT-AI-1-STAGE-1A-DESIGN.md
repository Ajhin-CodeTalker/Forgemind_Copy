# MKT-AI-1 Stage 1a — revised marketplace audit and design

**Status: ARCHITECTURE APPROVED; revised 040 SQL below is a proposal for Stage 1b-2.** No production code or migration was changed in Stage 1a. No migration was run against `forgemind_dev`. Part A remains paused. This report proposes Stage 1b; do not implement until the owner approves it.

## Decision: extend offers

| Choice | Benefits | Costs / decision |
|---|---|---|
| A. Extend `structured_offers` | Reuses existing seller acceptance, two confirmations, offer IDs, mobile views and inventory history; one canonical status. Fewer joins and no deal/offer status synchronization. | Must guard every transition transactionally and reconcile legacy `accepted` / `awaiting_confirmation` rows. **Recommended.** |
| B. Add `marketplace_deals` | Separates an accepted deal from a proposal and can isolate future deal types. | Duplicates lifecycle state and participant/listing references, requires a bridge and dual-write reconciliation. No concrete need established today. Not recommended. |

Use **one new offer reservation table** for marketplace item reservations and **`inventory_item_history`** as the sole ownership-history writer for all new marketplace completions. Keep existing `item_ownership_history` as read-only historical legacy data; never erase or silently merge history. Freeze new uses of legacy `/trades` and route marketplace transactions through offers. Audit all server callers and existing accepted/reserved trades before disabling their endpoints; existing legacy reservations require reconciliation and must continue to block offer acceptance. Database locks and shared guard checks must prevent a legacy item being claimed until the legacy path is retired. **REVIEWED:** `rg -n -i '(/trades|tradesapi|tradeservice|accepttrade|confirmtrade)' src scripts` in `forgemind-mobile` returned no hits, so no mobile screen call was found; this is a scoped source search, not proof about external clients.

## Isolated baseline and 039

**EXECUTED-VERIFIED:** The development connection was confirmed read-only at `127.0.0.1`, database `forgemind_dev`. The existing application role lacks `CREATEDB`, and a database named `forgemind_test` already exists on the owner's server; neither was changed. A fresh `pg_dump -Fc --no-owner --no-acl` produced a 572,813-byte snapshot. A separate PostgreSQL cluster bound to `127.0.0.1:55439` was initialized and used to restore a copy as `forgemind_mkt_test`; a separate copy of the compiled backend ran at `127.0.0.1:3109`, with isolated upload paths. No owner service was restarted. Both temporary servers were stopped after the checks. The dump, restore SQL, cluster files and copied backend remain in the current user's temporary directory; the dump/cluster contain copied development data and must be protected as sensitive. They were not deleted.

The first ordinary `pg_restore` had five errors because restored PL/pgSQL checks could not resolve unqualified helper functions under the restore's empty `search_path`. A separate new database was then restored from the same dump with the restore script's `search_path` set to `public`; `psql -X -v ON_ERROR_STOP=1` completed with exit 0. This is a usable test copy for these targeted checks, not proof that all production behavior or all data has been validated.

Two synthetic users each returned **register 201**, **login 200**, and **marketplace registration 200**; their buyer/seller verification was set in the isolated DB only. Captured response bodies were sanitized: registration returned a user object and ID, login returned a user object, session token and expiry (token redacted), and marketplace registration returned a registration object and `pending`. The two users successfully authenticated, but generated credentials were not retained, so recreate test accounts for later browser acceptance. These successful calls do not recover the response from the previous failed verification run; **the original failure's status, response body and root cause remain UNVERIFIED**. The old script's `Register` helper (`scripts/verify_marketplace.ps1:66-76`) collapses registration and login failures into `null`; instrument it on an isolated server and capture sanitized responses before relying on it. The six-listing assertion is stale: 12 listings were observed in the development database in the previous audit.

**EXECUTED-VERIFIED:** On the isolated copy, inserting a pending trade offer with a valid owned-attire ID that was not a listing ID failed with PostgreSQL **23503** at `structured_offers_offered_item_id_fkey`. Applying migration 039's actual `up` SQL within the test transaction made the same insert succeed; after rolling back that fixture, its `down` SQL succeeded. All schema/fixture changes were rolled back. This demonstrates the database constraint failure; an end-to-end HTTP trade offer remains UNVERIFIED. Before Stage 1b-1 the live schema pointed to `listings(listing_id)` and 039 was unrecorded. The owner approved migration 039 and it was subsequently applied; see the Stage 1b-1 report. Its down migration fails if newly created offered-item IDs do not also identify listings; clean disposable data or reconcile before rollback.

## Current state — reviewed source and read-only database evidence

| Area | Evidence and status |
|---|---|
| Listings | `forgemind-backend/src/marketplace/listingsRouter.ts:487, :561, :608` validates post type/category and screens. Browse currently filters active at `:372`; `listings.listing_status` allows active/sold/cancelled/blocked. Reserved visibility is not implemented. |
| Offers / accept | `src/marketplace/offersRouter.ts:85, :137, :144` validates active listing and no self-offer. At `:405-489`, purchase/trade acceptance locks the listing and writes `awaiting_confirmation`, but pending-state validation occurs outside the transaction and the update is unconditional. Listing stays active; no inventory reservation is created. Commission accepts multiple. `forgemind-mobile/src/contexts/OffersContext.tsx:127-135` replaces the returned state with optimistic `accepted`. |
| Completion / history | `offersRouter.ts:602-705, :734-874` confirms two parties and, within a transaction, updates inventory ownership and `inventory_item_history`, then marks listing sold. It currently requires linked inventory, so owner-approved non-inventory agreement completion needs implementation. |
| Legacy trades | `src/trades/tradeService.ts:277-390, :519-620` independently reserves via `owned_attire.reserved_trade_id`, requires both confirmations and writes `item_ownership_history`; `:632-663` expires trades. Migration `021_m1_trade_system.js:48-57, :69-78, :92-102, :168-172` defines these structures. Live copy had zero trade rows and zero legacy reservations at audit time; recheck before rollout. |
| Commissions | Multiple accepted offers are allowed (`offersRouter.ts:485`). `forgemind-mobile/src/contexts/CommissionMilestonesContext.tsx:21, :64-86` stores milestones in device-global AsyncStorage; `src/screens/cosplayer/CommissionProgressScreen.tsx:233-236` derives a displayed name from email. Neither is appropriate as the authoritative multi-user lifecycle. |
| Chat | One thread per listing/buyer; rules and participant intent are documented in `src/marketplace/chatRouter.ts:4-13`, creation at `:46`, send-time rule screen at `:415`. Message content and previews are stored; source says no post-send AI analysis. |
| Photos | `src/marketplace/photoLimits.ts:6-8` sets five photos, 5 MiB, JPEG/PNG/WebP. Upload writes the original buffer (`photosRouter.ts:26-43, :76-83`), with no EXIF stripping there. Legacy URL parser allows eight (`src/marketplace/listings.ts:68, :203-208`). |
| Screener | Backend uses rule-based `checkListingContent` (`listingsRouter.ts:24-26, :608`); `forgemind-mobile/src/utils/listingScreener.ts` also exists. Human appeal remains. |
| Reviews | No marketplace rating/review table found in the targeted `pg_tables` search and no marketplace/trades endpoint found in the scoped source search. Proposed reviews are rating-only. |

## Stage 1b plan — early fixes first

1. Establish new isolated, verified seller/buyer accounts and capture sanitized register/login bodies. Preserve the existing test fixtures and get an owner-approved backup and migration plan. Apply and verify 039 only after separate approval. Inventory trade insert failed with the old FK in the isolated test above.
2. Fix accept race: in a single transaction lock listing and offer, then check seller, listing status and offer pending under those locks; use `UPDATE ... WHERE offer_id = $1 AND status = 'pending' RETURNING ...`, verify one row affected, and lock/check/reserve inventory before commit. Use deterministic item lock order; guard all competing legacy paths. Update the mobile `OffersContext` from the server's returned object, not a fabricated `accepted` state.
3. Make commission milestones server-backed and scoped by authenticated `user_id`; expose permitted actions via the same offer lifecycle. Replace email-derived identity displays with approved display names and IDs; never trust email for authorization.
4. Add lifecycle, one reservation table, event history, dispute handling, ratings and top-up, using the revised SQL proposal below. Existing `accepted`/`awaiting_confirmation` offers need a reviewed explicit migration/reconciliation plan; no guessed deadlines or ownership movement. The existing active listing item uniqueness index must cover `reserved` as well.
5. Update listing browse to return active and reserved screened listings, with a Reserved badge and no new offers for reserved; adjust manually-sold/remove endpoints to respect reservations. Encourage inventory linking at listing creation, but allow non-inventory listings to complete as recorded agreements without inventory movement.

## State transitions and owner defaults

`pending` means offered/requested. The seller/provider can accept or decline; the proposer can withdraw. **7 days** after creation without response → `expired`. For a purchase/trade, accept reserves listing and any inventory items; after **7 days without either party confirming** → `expired` and release reservation. One confirmation starts a new **7-day** window; expiry with one confirmation → `disputed`, keeping reservations. Both parties' confirmations complete a purchase or trade atomically; trade enters `in_handover` when the first party confirms. Before either confirms, either party may cancel; after one confirms, use mutual cancellation or dispute. A no-show is reported, not inferred as fact.

Commission: `pending → accepted → in_progress → delivered → completed`; provider starts and marks delivered, requester confirms completed. Both parties may cancel before work starts; after start use mutual cancellation or dispute. Accepted commissions with no work started expire after 7 days; started or delivered work does not auto-complete on timeout. Multiple commission offers remain possible. The seven-day rule and consent/notification wording must be tested and shown to users.

Either party can open a dispute, freezing the agreement and any reservation. An authorized Head Organizer records `resolved_by`, a resolution and `resolved_at`; closed outcomes must follow explicit supported actions, such as cancellation/release or restoration to the prior state. The Head does not declare physical handover or payment complete; completion still requires required party confirmations. No counteroffers or wanted listings. Trade cash top-up is an agreed non-negative peso amount and payer direction, not a payment; no money moves in ForgeMind.

Acceptance and completion must lock listing, offer and inventory rows in a common order, recheck identity/ownership/free and legacy reservation states under lock, and commit reservation/status/history changes atomically. Non-inventory agreement completion records the event and marks the listing sold but writes no fictitious inventory history. Offer expiry, cancel, resolution and completion must be idempotent, preserve all-or-nothing behavior and release reservations only at the permitted state. Application authorization remains mandatory; SQL checks alone are insufficient. Owner-approved report review is not mediation and the app cannot verify handover.

Reviews contain only a 1–5 rating, one per participant per completed offer. Server must verify author and subject are opposite parties, reject self/third-party reviews, and enforce completion; unique and check constraints are defense in depth.

## Proposed migration SQL — not written as a repository migration

**EXECUTED-VERIFIED:** `gen_random_uuid()` is available in the development database. The previous version of 040 up/down SQL, with the existing 039 up/down, ran in a transaction against the isolated restored copy: 039 up, 040 up, timestamp trigger, duplicate item-reservation rejection, 040 down and 039 down all passed; changes were rolled back. This is a smoke test of the previous version only. The revised SQL below has NOT been run; test it with the real migration runner on a fresh isolated restore. It is not a concurrency test, data migration proof or implementation acceptance. Before a real migration, review 039 and 040, restore a fresh backup to an isolated environment, test actual node-pg-migrate ordering and rollback, and obtain explicit approval. The `updated_at` trigger covers database updates to offers; application code still supplies expiry timestamps and enforces state/actor rules. Down is destructive and fails if new states or reserved listings remain; preserve/reconcile data first.

### Draft 040 UP

```sql
ALTER TABLE listings DROP CONSTRAINT listings_listing_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_listing_status_check CHECK (listing_status IN ('active','reserved','sold','cancelled','blocked'));
DROP INDEX uq_listings_item_id_active;
CREATE UNIQUE INDEX uq_listings_item_id_active ON listings(item_id) WHERE listing_status IN ('active','reserved') AND item_id IS NOT NULL;
ALTER TABLE structured_offers DROP CONSTRAINT structured_offers_status_check;
ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check CHECK (status IN ('pending','accepted','awaiting_confirmation','in_handover','in_progress','delivered','completed','declined','withdrawn','cancelled','disputed','expired'));
ALTER TABLE structured_offers ADD CONSTRAINT offer_type_status_check CHECK (
  (offer_type = 'purchase' AND status IN ('pending','awaiting_confirmation','completed','declined','withdrawn','cancelled','disputed','expired')) OR
  (offer_type = 'trade' AND status IN ('pending','awaiting_confirmation','in_handover','completed','declined','withdrawn','cancelled','disputed','expired')) OR
  (offer_type = 'commission' AND status IN ('pending','accepted','in_progress','delivered','completed','declined','withdrawn','cancelled','disputed','expired'))
) NOT VALID;
ALTER TABLE structured_offers ADD COLUMN expires_at timestamptz, ADD COLUMN completed_at timestamptz, ADD COLUMN top_up_amount numeric(12,2), ADD COLUMN top_up_payer text, ADD COLUMN resolved_by uuid REFERENCES users(user_id) ON DELETE RESTRICT, ADD COLUMN resolution text, ADD COLUMN resolution_outcome text CHECK (resolution_outcome IN ('cancelled_released','restored_prior_state')), ADD COLUMN resolved_at timestamptz;
ALTER TABLE structured_offers ADD CONSTRAINT offer_top_up_check CHECK ((top_up_amount IS NULL AND top_up_payer IS NULL) OR (offer_type='trade' AND top_up_amount > 0 AND top_up_payer IN ('proposer','seller') AND top_up_payer IS NOT NULL));
ALTER TABLE structured_offers ADD CONSTRAINT offer_resolution_check CHECK ((resolved_by IS NULL AND resolution IS NULL AND resolution_outcome IS NULL AND resolved_at IS NULL) OR (resolved_by IS NOT NULL AND resolution IS NOT NULL AND length(btrim(resolution)) > 0 AND resolution_outcome IS NOT NULL AND resolved_at IS NOT NULL));
CREATE UNIQUE INDEX uq_open_item_offer ON structured_offers(listing_id) WHERE offer_type IN ('purchase','trade') AND status IN ('accepted','awaiting_confirmation','in_handover','disputed');
CREATE TABLE marketplace_offer_reservations (item_id uuid PRIMARY KEY REFERENCES owned_attire(attire_id) ON DELETE RESTRICT, offer_id uuid NOT NULL REFERENCES structured_offers(offer_id) ON DELETE RESTRICT, from_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT, to_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT, CHECK(from_user_id <> to_user_id));
CREATE INDEX idx_offer_reservations_offer ON marketplace_offer_reservations(offer_id);
CREATE TABLE marketplace_offer_events (event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), offer_id uuid NOT NULL REFERENCES structured_offers(offer_id) ON DELETE RESTRICT, actor_user_id uuid REFERENCES users(user_id) ON DELETE RESTRICT, from_state text, to_state text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX idx_marketplace_offer_events_offer ON marketplace_offer_events(offer_id);
CREATE TABLE marketplace_reviews (review_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), offer_id uuid NOT NULL REFERENCES structured_offers(offer_id) ON DELETE RESTRICT, author_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT, subject_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT, rating smallint NOT NULL CHECK(rating BETWEEN 1 AND 5), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(offer_id,author_user_id), CHECK(author_user_id<>subject_user_id));
CREATE INDEX idx_marketplace_reviews_subject ON marketplace_reviews(subject_user_id);
CREATE FUNCTION marketplace_touch_offer_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
CREATE TRIGGER marketplace_offer_touch_updated BEFORE UPDATE ON structured_offers FOR EACH ROW EXECUTE FUNCTION marketplace_touch_offer_updated_at();
```

### Draft 040 DOWN — only on a reconciled, backed-up database

```sql
DROP TRIGGER marketplace_offer_touch_updated ON structured_offers;
DROP FUNCTION marketplace_touch_offer_updated_at();
DROP TABLE marketplace_reviews;
DROP TABLE marketplace_offer_events;
DROP TABLE marketplace_offer_reservations;
DROP INDEX uq_open_item_offer;
ALTER TABLE structured_offers DROP CONSTRAINT offer_resolution_check, DROP CONSTRAINT offer_top_up_check, DROP CONSTRAINT offer_type_status_check;
ALTER TABLE structured_offers DROP COLUMN resolved_at, DROP COLUMN resolution_outcome, DROP COLUMN resolution, DROP COLUMN resolved_by, DROP COLUMN top_up_payer, DROP COLUMN top_up_amount, DROP COLUMN completed_at, DROP COLUMN expires_at;
ALTER TABLE structured_offers DROP CONSTRAINT structured_offers_status_check;
ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check CHECK (status IN ('pending','accepted','awaiting_confirmation','completed','declined','withdrawn'));
DROP INDEX uq_listings_item_id_active;
CREATE UNIQUE INDEX uq_listings_item_id_active ON listings(item_id) WHERE listing_status='active' AND item_id IS NOT NULL;
ALTER TABLE listings DROP CONSTRAINT listings_listing_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_listing_status_check CHECK (listing_status IN ('active','sold','cancelled','blocked'));
```

These tables do not encode review eligibility, allowed transitions, authorized Head roles, offer ownership consistency, or cross-check `reserved_trade_id`; the service must enforce them transactionally. A one-open-offer index protects a listing, and the reservation primary key prevents two *new* offer reservations for the same item; retiring legacy `/trades` and checking any remaining legacy reservations are required to make that protection complete. The trigger avoids stale offer `updated_at` values. `resolved_by/resolution/resolved_at` record dispute outcomes, with authorization and outcome semantics enforced by the service. Top-up is optional and allowed only on trade offers; enforce the project's maximum currency amount in validation. Expiry columns have no defaults so historical records are not silently assigned deadlines.

## APIs, screens and validation

Change offer create/accept/decline/withdraw/confirm and add authorized cancel/dispute/Head resolution, commission start/deliver/complete and rating endpoints. Responses include server status, deadlines, confirmation and reservation state. Update `OffersApi`, `OffersContext`, `MarketplaceScreen`, `ListingDetailScreen`, `MakeOfferScreen`, `OfferDetailScreen`, `OfferLogScreen`, `CommissionProgressScreen`, `CommissionMilestonesContext`, and related types; use shared network and money utilities, user IDs and existing confirmation modals. Add Head review and rating-only UI. Direct sale uses a purchase offer at the listed price and the same completion flow.

Stage 1b tests: all allowed/disallowed actor/state transitions including deadline boundaries, no-show and disputes; two simultaneous accepts; offer-vs-legacy reservation contention; concurrent double confirmation, idempotency and injected transaction failure; two-sided ownership/history exactly once; non-inventory completion without history; authorization/IDOR and review uniqueness; 039 and 040 migration up/down on a fresh isolated restore; seller and buyer Expo Web end-to-end sale, trade, top-up, commission, expiry, dispute and inventory history at 320/360/390 widths. Physical-device and browser acceptance remain **UNVERIFIED**. No AI/provider calls are needed.

## Thesis alignment and next decision

This design supports recorded marketplace agreements and future evaluation of completed transactions, but it does not establish AI accuracy or prove a handover/payment. The thesis must state that ForgeMind records users' agreement and confirmation, does not process payment or shipping, and provides human report review without mediation. Preserve historical ownership records and define retention before collecting ratings/dispute outcomes.

**Owner decision:** structured-offers architecture is approved. Migration 040 on development remains subject to separate approval.

## Owner-approved revisions and rollout preflight

| Offer type | Allowed statuses |
|---|---|
| purchase | pending, awaiting_confirmation, completed, declined, withdrawn, cancelled, disputed, expired |
| trade | purchase statuses plus in_handover |
| commission | pending, accepted, in_progress, delivered, completed, declined, withdrawn, cancelled, disputed, expired |

Accepted purchase/trade remains awaiting_confirmation; accepted commission remains accepted. No legacy row is converted automatically. The type/status constraint is NOT VALID to preserve historical mismatches until explicitly reconciled, while enforcing new writes. Before validation or rollout, investigate mismatches; do not assume historical accepted purchase rows are disposable.

Expiry will use the existing trade expiry-sweep pattern: startup plus periodic processing, and a deadline check on every offer action under the same transaction and locks. 7-day expiry and dispute rules above apply.

EXECUTED-VERIFIED: read-only preflight found one accepted purchase and zero awaiting_confirmation offers and zero legacy reserved_trade_id values. The proposer did not match the tested synthetic email patterns; its provenance is UNVERIFIED, so do not label it test data or set a deadline without owner review. For confirmed test data only, the proposed deadline is migration time plus seven days. Migrations 036, 037 and 038 were recorded, and 039 was the only migration file not recorded before Stage 1b-1.
