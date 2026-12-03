SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
LOCK TABLE projects,tasks,project_briefs,project_components,project_change_decisions,project_task_dependencies IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM project_briefs) OR EXISTS(SELECT 1 FROM project_components)
 OR EXISTS(SELECT 1 FROM project_change_decisions) OR EXISTS(SELECT 1 FROM project_task_dependencies)
 OR EXISTS(SELECT 1 FROM projects WHERE character_id IS NULL OR variant_id IS NULL OR client_project_alias IS NOT NULL OR revision<>1)
 OR EXISTS(SELECT 1 FROM tasks WHERE client_task_alias IS NOT NULL OR component_id IS NOT NULL OR origin<>'legacy' OR task_type IS NOT NULL OR due_date IS NOT NULL OR required_materials<>'[]' OR required_tools<>'[]' OR superseded_at IS NOT NULL OR superseded_reason IS NOT NULL OR history<>'[]' OR revision<>1)
 THEN RAISE EXCEPTION '031 down refused: connected project data exists; preserve data and roll back application only'; END IF;
END $$;
DROP TRIGGER connected_decision_complete ON project_change_decisions;
DROP TRIGGER connected_decision_before ON project_change_decisions;
DROP TRIGGER connected_dependency_guard ON project_task_dependencies;
DROP TRIGGER connected_task_revision ON tasks;
DROP TRIGGER connected_component_revision ON project_components;
DROP TRIGGER connected_brief_revision ON project_briefs;
DROP TRIGGER connected_project_revision ON projects;
DROP FUNCTION connected_decision_complete();
DROP FUNCTION connected_decision_before();
DROP FUNCTION connected_changed_ids(jsonb,jsonb,text,text);
DROP FUNCTION connected_project_snapshot(uuid);
DROP FUNCTION connected_dependency_guard();
DROP FUNCTION connected_child_revision();
DROP FUNCTION connected_project_revision();
DROP TABLE project_change_decisions;
DROP TABLE project_task_dependencies;
ALTER TABLE tasks DROP CONSTRAINT tasks_component_project_fkey;
DROP TABLE project_components;
DROP TABLE project_briefs;
DROP INDEX tasks_component_idx;
DROP INDEX tasks_project_client_alias_key;
ALTER TABLE tasks DROP CONSTRAINT tasks_id_project_key,
 DROP COLUMN client_task_alias,DROP COLUMN component_id,DROP COLUMN origin,DROP COLUMN task_type,
 DROP COLUMN due_date,DROP COLUMN required_materials,DROP COLUMN required_tools,
 DROP COLUMN superseded_at,DROP COLUMN superseded_reason,DROP COLUMN history,DROP COLUMN revision;
ALTER TABLE planning_plans DROP CONSTRAINT planning_plans_project_owner_fkey;
DROP INDEX planning_plans_project_key;
ALTER TABLE projects DROP CONSTRAINT projects_variant_character_fkey,
 DROP CONSTRAINT projects_variant_requires_character,
 DROP CONSTRAINT projects_id_owner_key;
ALTER TABLE variants DROP CONSTRAINT variants_id_character_key;
DROP INDEX projects_owner_client_alias_key;
ALTER TABLE projects DROP COLUMN client_project_alias,DROP COLUMN revision,
 ALTER COLUMN character_id SET NOT NULL,ALTER COLUMN variant_id SET NOT NULL;
DROP FUNCTION connected_reference(jsonb);
DROP FUNCTION connected_task_history(jsonb);
DROP FUNCTION connected_edits(jsonb);
DROP FUNCTION connected_object(jsonb,integer);
DROP FUNCTION connected_history_prefix(jsonb,jsonb);
DROP FUNCTION connected_text_list(jsonb,integer,integer);
