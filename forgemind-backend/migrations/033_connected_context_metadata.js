exports.up=pgm=>pgm.sql(`
 ALTER TABLE projects ADD COLUMN context_digest text CHECK(context_digest IS NULL OR context_digest ~ '^[0-9a-f]{64}$');
 ALTER TABLE project_briefs ADD COLUMN character_configuration jsonb NOT NULL DEFAULT '{}' CHECK(connected_object(character_configuration,16000));
 ALTER TABLE project_components DROP CONSTRAINT project_components_approach_check;
 ALTER TABLE project_components ADD CONSTRAINT project_components_approach_check CHECK(approach IN ('OWN','MAKE','BUY','ALTER','COMMISSION'));
 ALTER TABLE project_components ADD COLUMN confirmed_value jsonb NOT NULL DEFAULT '{}' CHECK(connected_object(confirmed_value,65536));
 ALTER TABLE tasks ADD COLUMN planning_metadata jsonb NOT NULL DEFAULT '{}' CHECK(connected_object(planning_metadata,65536));
`);
exports.down=pgm=>pgm.sql(`
 DO $$ BEGIN IF EXISTS(SELECT 1 FROM project_components WHERE approach='OWN') THEN RAISE EXCEPTION 'Cannot remove OWN support while owned components exist'; END IF; END $$;
 ALTER TABLE tasks DROP COLUMN planning_metadata;
 ALTER TABLE project_components DROP COLUMN confirmed_value;
 ALTER TABLE project_components DROP CONSTRAINT project_components_approach_check;
 ALTER TABLE project_components ADD CONSTRAINT project_components_approach_check CHECK(approach IN ('MAKE','BUY','ALTER','COMMISSION'));
 ALTER TABLE project_briefs DROP COLUMN character_configuration;
 ALTER TABLE projects DROP COLUMN context_digest;
`);
