exports.up=pgm=>pgm.sql(`
 CREATE TABLE project_context_history (
   project_id uuid NOT NULL REFERENCES projects(project_id) ON DELETE RESTRICT,
   revision bigint NOT NULL CHECK(revision>0),
   actor_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
   confirmed_context jsonb NOT NULL CHECK(connected_object(confirmed_context,1048576)),
   created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(project_id,revision)
 );
 CREATE TRIGGER project_context_history_immutable BEFORE UPDATE OR DELETE ON project_context_history
   FOR EACH ROW EXECUTE FUNCTION materials_history_immutable();
`);
exports.down=pgm=>pgm.sql('DROP TABLE project_context_history;');
