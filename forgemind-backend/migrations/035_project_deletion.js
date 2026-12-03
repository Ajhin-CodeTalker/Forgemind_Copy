exports.up=pgm=>pgm.sql(`
 ALTER TABLE projects ADD COLUMN deleted_at timestamptz;
 ALTER TABLE planning_plans ADD COLUMN deleted_at timestamptz;
 CREATE TABLE project_tombstones (
   owner_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
   client_project_alias varchar(160) NOT NULL CHECK(client_project_alias ~ '^[a-zA-Z0-9_:-]{1,160}$'),
   project_id uuid REFERENCES projects(project_id) ON DELETE RESTRICT,
   deleted_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(owner_user_id,client_project_alias)
 );
 CREATE TRIGGER project_tombstones_immutable BEFORE UPDATE OR DELETE ON project_tombstones
   FOR EACH ROW EXECUTE FUNCTION materials_history_immutable();
`);
exports.down=pgm=>pgm.sql(`
 DO $$ BEGIN IF EXISTS(SELECT 1 FROM project_tombstones) THEN RAISE EXCEPTION 'Deletion tombstones must not be removed by rollback'; END IF; END $$;
 DROP TABLE project_tombstones; ALTER TABLE planning_plans DROP COLUMN deleted_at; ALTER TABLE projects DROP COLUMN deleted_at;
`);
