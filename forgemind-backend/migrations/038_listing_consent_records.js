/**
 * Migration 038: Listing Consent Records
 *
 * Implements seller consent flow for not-owned listings (Trade 2B, Section 18.5):
 * - listing_consent_records: stores seller consent when listing item/service not in inventory
 * - listings.consent_record_id: links listing to its consent record
 * - structured_offers: adds not_owned acknowledgement tracking
 * - CHECK constraints enforce: Sell-only requires owned item; Trade/Both without owned item requires consent
 *
 * This migration ADDS ONLY. The existing trade infrastructure (trades, trade_items,
 * item_ownership_history from migration 021) is already adequate.
 *
 * Section 18.8 completion handling for not-owned listings is NOT IMPLEMENTED (needs confirmation).
 */
exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    -- =======================================================================
    -- 1. LISTING_CONSENT_RECORDS (seller consent for not-owned listings)
    -- =======================================================================
    CREATE TABLE IF NOT EXISTS listing_consent_records (
      id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      listing_id                UUID NOT NULL REFERENCES listings(listing_id) 
                                  ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
      user_id                   UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      consent_version           TEXT NOT NULL,
      consent_text              TEXT NOT NULL,
      user_entered_description  TEXT NOT NULL,
      agreed_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_listing_consent_records_listing ON listing_consent_records(listing_id);
    CREATE INDEX IF NOT EXISTS idx_listing_consent_records_user ON listing_consent_records(user_id);
    CREATE INDEX IF NOT EXISTS idx_listing_consent_records_agreed_at ON listing_consent_records(agreed_at DESC);

    COMMENT ON TABLE listing_consent_records IS
      'Seller consent for listings where the item or service is not in the seller''s inventory. '
      'Immutable after creation. Required when post_type is ''trade'' or transaction_type includes ''trade'' '
      'and listings.item_id IS NULL (Section 18.5).';

    COMMENT ON COLUMN listing_consent_records.consent_version IS
      'Version identifier for the consent wording (e.g., "v1"). Allows tracking if wording changes.';
    COMMENT ON COLUMN listing_consent_records.user_entered_description IS
      'How the seller will provide the item/service (typed by seller during consent flow).';

    -- =======================================================================
    -- 2. LISTINGS.CONSENT_RECORD_ID (link to consent record)
    -- =======================================================================
    ALTER TABLE listings
      ADD COLUMN IF NOT EXISTS consent_record_id UUID NULL
        REFERENCES listing_consent_records(id) ON DELETE SET NULL;

    CREATE INDEX IF NOT EXISTS idx_listings_consent_record ON listings(consent_record_id)
      WHERE consent_record_id IS NOT NULL;

    COMMENT ON COLUMN listings.consent_record_id IS
      'FK to listing_consent_records. Non-null when seller listed an item/service not in their inventory.';

    -- =======================================================================
    -- 3. STRUCTURED_OFFERS: NOT_OWNED ACKNOWLEDGEMENT
    -- =======================================================================
    ALTER TABLE structured_offers
      ADD COLUMN IF NOT EXISTS not_owned_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS not_owned_acknowledged_at TIMESTAMPTZ NULL;

    CREATE INDEX IF NOT EXISTS idx_structured_offers_not_owned_ack ON structured_offers(not_owned_acknowledged)
      WHERE not_owned_acknowledged = TRUE;

    COMMENT ON COLUMN structured_offers.not_owned_acknowledged IS
      'Whether proposer acknowledged the "not in seller''s inventory" notice before making offer.';
    COMMENT ON COLUMN structured_offers.not_owned_acknowledged_at IS
      'When the acknowledgement was recorded. NULL if not_owned_acknowledged is FALSE.';

    -- =======================================================================
    -- 4. CONSTRAINTS: Enforce consent rules (NOT VALID - old rows not checked)
    -- =======================================================================
    -- Rule T2: Sell-only listings require an owned item (item_id NOT NULL)
    -- Note: post_type='sell' with transaction_type='buy' is a Sell-only listing
    -- Added as NOT VALID: enforced on new/updated rows only. Old rows are not checked.
    -- Run VALIDATE CONSTRAINT after fixing any old violating rows.
    ALTER TABLE listings
      ADD CONSTRAINT chk_sell_only_requires_item
        CHECK (
          NOT (post_type = 'sell' AND transaction_type = 'buy')
          OR item_id IS NOT NULL
        ) NOT VALID;

    -- Rule T4/T5: Trade listings without owned item require consent
    -- If item_id IS NULL and the listing allows trades, consent_record_id must be present
    -- Added as NOT VALID: enforced on new/updated rows only. Old rows are not checked.
    -- Run VALIDATE CONSTRAINT after fixing any old violating rows.
    ALTER TABLE listings
      ADD CONSTRAINT chk_not_owned_trade_requires_consent
        CHECK (
          item_id IS NOT NULL
          OR (post_type != 'trade' AND transaction_type NOT IN ('trade', 'both'))
          OR consent_record_id IS NOT NULL
        ) NOT VALID;

    COMMENT ON CONSTRAINT chk_sell_only_requires_item ON listings IS
      'T2: Sell-only listings (post_type=sell, transaction_type=buy) must have item_id NOT NULL. Added as NOT VALID to allow existing rows. VALIDATE CONSTRAINT after fixing old rows.';
    COMMENT ON CONSTRAINT chk_not_owned_trade_requires_consent ON listings IS
      'T4/T5: Trade listings (post_type=trade or transaction_type includes trade/both) without owned item (item_id IS NULL) require consent_record_id. Added as NOT VALID to allow existing rows. VALIDATE CONSTRAINT after fixing old rows.';
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    -- Remove in reverse order of creation
    
    -- Drop constraints from listings
    ALTER TABLE listings
      DROP CONSTRAINT IF EXISTS chk_not_owned_trade_requires_consent,
      DROP CONSTRAINT IF EXISTS chk_sell_only_requires_item;

    -- Drop columns from structured_offers
    ALTER TABLE structured_offers
      DROP COLUMN IF EXISTS not_owned_acknowledged_at,
      DROP COLUMN IF EXISTS not_owned_acknowledged;

    -- Drop consent_record_id from listings (also drops its FK and index)
    ALTER TABLE listings
      DROP COLUMN IF EXISTS consent_record_id;

    -- Drop listing_consent_records table
    DROP TABLE IF EXISTS listing_consent_records;
  `);
};
