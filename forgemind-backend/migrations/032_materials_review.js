exports.up = pgm => {
  pgm.sql(`
    CREATE TABLE materials_catalog_reviewers (
      user_id uuid PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
      granted_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE materials_catalog (
      material_id text PRIMARY KEY CHECK(material_id ~ '^[a-z0-9-]{1,80}$'),
      record jsonb NOT NULL CHECK(jsonb_typeof(record)='object'),
      status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','approved','rejected')),
      version integer NOT NULL DEFAULT 1 CHECK(version>0),
      reviewed_by uuid REFERENCES users(user_id), reviewed_at timestamptz,
      updated_at timestamptz NOT NULL DEFAULT now(),
      CHECK(status='draft' OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL))
    );
    CREATE TABLE materials_catalog_history (
      material_id text NOT NULL REFERENCES materials_catalog(material_id),
      version integer NOT NULL, actor_user_id uuid NOT NULL REFERENCES users(user_id),
      previous_record jsonb NOT NULL, next_record jsonb NOT NULL,
      previous_status text NOT NULL, next_status text NOT NULL,
      reason text NOT NULL CHECK(length(btrim(reason))>0), at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY(material_id,version)
    );
    CREATE FUNCTION materials_history_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'material review history is immutable'; END $$;
    CREATE TRIGGER materials_history_immutable BEFORE UPDATE OR DELETE ON materials_catalog_history
      FOR EACH ROW EXECUTE FUNCTION materials_history_immutable();
  `);
  // Existing authoring data is explicitly DRAFT. No reviewer is implicitly granted.
  for(const material of require('../src/data/materials.json').materials) {
    const json=JSON.stringify(material).replace(/'/g,"''");
    pgm.sql(`INSERT INTO materials_catalog(material_id,record,status) VALUES ('${material.id}','${json}'::jsonb,'draft')`);
  }
};
exports.down = pgm => pgm.sql(`DROP TABLE materials_catalog_history; DROP FUNCTION materials_history_immutable(); DROP TABLE materials_catalog; DROP TABLE materials_catalog_reviewers;`);
