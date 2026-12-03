exports.shorthands = undefined;
exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE outfit_corrections (
      id UUID PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL CHECK (expires_at > created_at),
      data JSONB NOT NULL CHECK (
        jsonb_typeof(data) = 'object' AND
        data @> '{"schema_version":1,"confirmed":true,"consent":true,"consent_version":"labels-only-v1"}'::jsonb
      )
    );
    CREATE INDEX idx_outfit_corrections_owner ON outfit_corrections(user_id, created_at, id);
    CREATE INDEX idx_outfit_corrections_expiry ON outfit_corrections(expires_at);
  `);
};
exports.down = (pgm) => { pgm.sql('DROP TABLE outfit_corrections'); };
