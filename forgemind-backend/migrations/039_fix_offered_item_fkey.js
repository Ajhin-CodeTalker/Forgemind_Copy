/**
 * Migration 039: Fix structured_offers.offered_item_id foreign key
 *
 * CAUSE: structured_offers.offered_item_id has FK to listings(listing_id), but the app
 * sends owned_attire.attire_id values (user's inventory items for trade offers).
 *
 * FIX: Drop the wrong FK, add correct FK to owned_attire(attire_id) as NOT VALID
 * (because we don't know if any existing non-NULL values would violate it).
 *
 * STATUS: NOT APPLIED (requires user approval)
 */
exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    -- Drop the incorrect foreign key to listings
    ALTER TABLE structured_offers
      DROP CONSTRAINT structured_offers_offered_item_id_fkey;

    -- Add correct foreign key to owned_attire, marked NOT VALID
    -- (any existing rows with offered_item_id NOT NULL won't be checked)
    ALTER TABLE structured_offers
      ADD CONSTRAINT structured_offers_offered_item_id_fkey
      FOREIGN KEY (offered_item_id) REFERENCES owned_attire(attire_id)
      ON DELETE SET NULL
      NOT VALID;
    
    COMMENT ON CONSTRAINT structured_offers_offered_item_id_fkey ON structured_offers IS
      'Added as NOT VALID in migration 039. To validate existing rows: ALTER TABLE structured_offers VALIDATE CONSTRAINT structured_offers_offered_item_id_fkey;';
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    -- Remove the owned_attire foreign key
    ALTER TABLE structured_offers
      DROP CONSTRAINT structured_offers_offered_item_id_fkey;

    -- Restore the original listings foreign key
    ALTER TABLE structured_offers
      ADD CONSTRAINT structured_offers_offered_item_id_fkey
      FOREIGN KEY (offered_item_id) REFERENCES listings(listing_id)
      ON DELETE SET NULL;
  `);
};
