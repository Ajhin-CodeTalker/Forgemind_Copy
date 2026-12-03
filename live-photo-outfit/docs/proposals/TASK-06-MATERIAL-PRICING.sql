-- PROPOSED ONLY. Not a migration. Not executed. Requires owner design/application approval.
-- Independent pricing observations; never rewrite historical planning_ledger snapshots.
-- Stable IDs reference the existing backend JSON catalog IDs, validated in application code.
CREATE TABLE proposed_material_price_observations (
  observation_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES users(user_id),
  material_catalog_id varchar(100) NOT NULL,
  material_name varchar(200) NOT NULL,
  category varchar(100) NOT NULL,
  unit varchar(40) NOT NULL,
  price_centavos bigint NOT NULL CHECK(price_centavos >= 0 AND price_centavos <= 9007199254740991),
  currency char(3) NOT NULL CHECK(currency = 'PHP'),
  source varchar(500) NOT NULL CHECK(length(btrim(source)) > 0),
  price_status varchar(20) NOT NULL CHECK(price_status IN ('estimate','supplier_quote','verified_purchase')),
  verified_on date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK(price_status = 'estimate' OR verified_on IS NOT NULL)
);
-- API ownership must come from sessions. No current application writes depend on this table.
-- Proposed relationship: ledger snapshots retain observation ID, date, unit, currency and price
-- used when the user approves a budget estimate. Changing a catalog observation must not
-- update those snapshots or any actual expenses. No existing data backfill is proposed.
-- Rollback before adoption: DROP the empty proposed table in an approved transaction.
-- After adoption: export/preserve observations and referencing snapshots; application rollback
-- is preferred. Do not drop populated price history. No migration file has been created.
