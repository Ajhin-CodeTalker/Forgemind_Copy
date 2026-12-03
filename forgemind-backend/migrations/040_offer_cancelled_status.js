/** Add a truthful terminal state for offers cancelled with a listing. */
exports.shorthands = undefined;
exports.up = (pgm) => pgm.sql(`
  ALTER TABLE structured_offers DROP CONSTRAINT structured_offers_status_check;
  ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check
    CHECK (status IN ('pending', 'accepted', 'awaiting_confirmation', 'completed', 'declined', 'withdrawn', 'cancelled'));
`);
exports.down = (pgm) => pgm.sql(`
  ALTER TABLE structured_offers DROP CONSTRAINT structured_offers_status_check;
  ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check
    CHECK (status IN ('pending', 'accepted', 'awaiting_confirmation', 'completed', 'declined', 'withdrawn'));
`);
