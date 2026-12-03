-- Run transactionally through node-pg-migrate. Never rewrites legacy identities.
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
LOCK TABLE projects, tasks, variants, planning_plans IN SHARE ROW EXCLUSIVE MODE;
DO $$ BEGIN
 IF EXISTS (SELECT 1 FROM projects p JOIN variants v USING(variant_id) WHERE p.character_id<>v.character_id) THEN
  RAISE EXCEPTION '031: unresolved project character/variant relationship';
 END IF;
 IF EXISTS (SELECT 1 FROM planning_plans b JOIN projects p USING(project_id) WHERE b.owner_user_id<>p.user_id) THEN
  RAISE EXCEPTION '031: unresolved budget ownership';
 END IF;
 IF EXISTS (SELECT project_id FROM planning_plans WHERE project_id IS NOT NULL GROUP BY project_id HAVING count(*)>1) THEN
  RAISE EXCEPTION '031: duplicate canonical project budgets require owner review';
 END IF;
 -- Local correlations are inspected but not mapped, indexed as canonical, or guessed.
END $$;

CREATE FUNCTION connected_text_list(v jsonb, items integer DEFAULT 128, chars integer DEFAULT 500)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE STRICT AS $$
DECLARE e jsonb;
BEGIN
 IF jsonb_typeof(v)<>'array' OR octet_length(v::text)>65536 THEN RETURN false; END IF;
 IF jsonb_array_length(v)>items THEN RETURN false; END IF;
 FOR e IN SELECT value FROM jsonb_array_elements(v) LOOP
  IF jsonb_typeof(e)<>'string' OR length(e#>>'{}')>chars OR length(btrim(e#>>'{}'))=0 THEN RETURN false; END IF;
 END LOOP;
 RETURN true;
END $$;
CREATE FUNCTION connected_object(v jsonb, bytes integer DEFAULT 65536)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT AS $$ SELECT jsonb_typeof(v)='object' AND octet_length(v::text)<=bytes $$;
CREATE FUNCTION connected_history_prefix(previous jsonb,proposed jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE STRICT AS $$
BEGIN
 IF jsonb_typeof(previous)<>'array' OR jsonb_typeof(proposed)<>'array' THEN RETURN false; END IF;
 RETURN NOT EXISTS(SELECT 1 FROM jsonb_array_elements(previous) WITH ORDINALITY e(value,n)
  WHERE proposed->(n::integer-1) IS DISTINCT FROM value);
END $$;
CREATE FUNCTION connected_edits(v jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE STRICT AS $$
DECLARE e jsonb;
BEGIN
 IF jsonb_typeof(v)<>'array' OR octet_length(v::text)>262144 THEN RETURN false; END IF;
 IF jsonb_array_length(v)>256 THEN RETURN false; END IF;
 FOR e IN SELECT value FROM jsonb_array_elements(v) LOOP
  IF NOT connected_object(e) OR NOT connected_object(e->'previous') OR NOT connected_object(e->'proposed')
    OR coalesce(jsonb_typeof(e->'at')<>'string',true) OR NOT (e ?& ARRAY['previous','proposed','at']) THEN RETURN false; END IF;
  IF NOT (e->>'at' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$') THEN RETURN false; END IF;
  BEGIN PERFORM (e->>'at')::timestamptz; EXCEPTION WHEN OTHERS THEN RETURN false; END;
 END LOOP;
 RETURN true;
END $$;
CREATE FUNCTION connected_task_history(v jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE STRICT AS $$
DECLARE e jsonb;
BEGIN
 IF jsonb_typeof(v)<>'array' OR octet_length(v::text)>262144 THEN RETURN false; END IF;
 IF jsonb_array_length(v)>1024 THEN RETURN false; END IF;
 FOR e IN SELECT value FROM jsonb_array_elements(v) LOOP
  IF NOT connected_object(e) OR NOT (e ?& ARRAY['status','at','reason'])
    OR coalesce(e->>'status' NOT IN ('pending','in-progress','completed','skipped'),true)
    OR coalesce(jsonb_typeof(e->'reason')<>'string',true) OR length(e->>'reason')>2000
    OR coalesce(jsonb_typeof(e->'at')<>'string',true)
    OR NOT (e->>'at' ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$') THEN RETURN false; END IF;
  BEGIN PERFORM (e->>'at')::timestamptz; EXCEPTION WHEN OTHERS THEN RETURN false; END;
 END LOOP;
 RETURN true;
END $$;
CREATE FUNCTION connected_reference(v jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE STRICT AS $$
BEGIN
 IF NOT connected_object(v,4096) OR NOT (v ?& ARRAY['schema_version','storage'])
   OR v->'schema_version'<>'1'::jsonb OR coalesce(v->>'storage' NOT IN ('none','device_only'),true)
   OR v - ARRAY['schema_version','storage','mime_type','width','height','byte_length','sha256'] <> '{}'::jsonb THEN RETURN false; END IF;
 IF v ? 'mime_type' AND coalesce(v->>'mime_type' NOT IN ('image/jpeg','image/png','image/webp'),true) THEN RETURN false; END IF;
 IF v ? 'sha256' AND coalesce(v->>'sha256' !~ '^[0-9a-f]{64}$',true) THEN RETURN false; END IF;
 IF EXISTS (SELECT 1 FROM jsonb_each(v) WHERE key IN ('width','height','byte_length') AND
   (jsonb_typeof(value)<>'number' OR value::text !~ '^[1-9][0-9]{0,8}$')) THEN RETURN false; END IF;
 RETURN true;
END $$;

ALTER TABLE projects
 ALTER COLUMN character_id DROP NOT NULL,
 ALTER COLUMN variant_id DROP NOT NULL,
 ADD COLUMN client_project_alias varchar(160),
 ADD COLUMN revision bigint NOT NULL DEFAULT 1 CHECK (revision>0),
 ADD CONSTRAINT projects_client_alias_check CHECK (client_project_alias IS NULL OR client_project_alias ~ '^[a-zA-Z0-9_:-]{1,160}$'),
 ADD CONSTRAINT projects_id_owner_key UNIQUE(project_id,user_id),
 ADD CONSTRAINT projects_variant_requires_character CHECK (variant_id IS NULL OR character_id IS NOT NULL);
CREATE UNIQUE INDEX projects_owner_client_alias_key ON projects(user_id,client_project_alias) WHERE client_project_alias IS NOT NULL;
ALTER TABLE variants ADD CONSTRAINT variants_id_character_key UNIQUE(variant_id,character_id);
ALTER TABLE projects ADD CONSTRAINT projects_variant_character_fkey FOREIGN KEY(variant_id,character_id) REFERENCES variants(variant_id,character_id) ON DELETE RESTRICT;

CREATE TABLE project_briefs (
 brief_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id uuid NOT NULL UNIQUE REFERENCES projects(project_id) ON DELETE RESTRICT,
 owner_user_id uuid NOT NULL,
 client_brief_alias varchar(160) NOT NULL CHECK(client_brief_alias ~ '^[a-zA-Z0-9_:-]{1,160}$'),
 character_name varchar(200) NOT NULL DEFAULT '',
 character_description text NOT NULL DEFAULT '' CHECK(octet_length(character_description)<=16000),
 tools jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(tools)),
 available_resources jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(available_resources)),
 preferences jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(preferences)),
 reference_metadata jsonb NOT NULL DEFAULT '{"schema_version":1,"storage":"none"}' CHECK(connected_reference(reference_metadata)),
 review_status text NOT NULL DEFAULT 'draft' CHECK(review_status IN ('draft','confirmed')),
 review_metadata jsonb NOT NULL DEFAULT '{"schema_version":1}' CHECK(connected_object(review_metadata,4096) AND review_metadata @> '{"schema_version":1}' AND review_metadata-ARRAY['schema_version','note']='{}'::jsonb AND (NOT review_metadata ? 'note' OR jsonb_typeof(review_metadata->'note')='string')),
 revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(owner_user_id,client_brief_alias),
 FOREIGN KEY(project_id,owner_user_id) REFERENCES projects(project_id,user_id) ON DELETE RESTRICT,
 CHECK(brief_id<>project_id)
);
CREATE TABLE project_components (
 component_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 project_id uuid NOT NULL REFERENCES projects(project_id) ON DELETE RESTRICT,
 client_component_alias varchar(160) NOT NULL CHECK(client_component_alias ~ '^[a-zA-Z0-9_:-]{1,160}$'),
 component_name varchar(200) NOT NULL CHECK(length(btrim(component_name))>0),
 description text NOT NULL DEFAULT '' CHECK(octet_length(description)<=16000),
 category varchar(30) NOT NULL CHECK(length(btrim(category))>0),
 ownership_status text NOT NULL CHECK(ownership_status IN ('owned','missing')),
 approach text NOT NULL CHECK(approach IN ('MAKE','BUY','ALTER','COMMISSION')),
 materials jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(materials)),
 tools jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(tools)),
 user_corrections jsonb NOT NULL DEFAULT '[]' CHECK(connected_edits(user_corrections)),
 review_status text NOT NULL DEFAULT 'draft' CHECK(review_status IN ('draft','confirmed')),
 revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
 removed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(project_id,client_component_alias), UNIQUE(component_id,project_id)
);
CREATE INDEX project_components_project_active_idx ON project_components(project_id) WHERE removed_at IS NULL;

ALTER TABLE tasks
 ADD COLUMN client_task_alias varchar(240),
 ADD COLUMN component_id uuid,
 ADD COLUMN origin text NOT NULL DEFAULT 'legacy' CHECK(origin IN ('legacy','manual','generated')),
 ADD COLUMN task_type varchar(30),
 ADD COLUMN due_date date,
 ADD COLUMN required_materials jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(required_materials)),
 ADD COLUMN required_tools jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(required_tools)),
 ADD COLUMN superseded_at timestamptz,
 ADD COLUMN superseded_reason text CHECK(octet_length(superseded_reason)<=2000),
 ADD COLUMN history jsonb NOT NULL DEFAULT '[]' CHECK(connected_task_history(history)),
 ADD COLUMN revision bigint NOT NULL DEFAULT 1 CHECK(revision>0),
 ADD CONSTRAINT tasks_client_alias_check CHECK(client_task_alias IS NULL OR client_task_alias ~ '^[a-zA-Z0-9_:-]{1,240}$'),
 ADD CONSTRAINT tasks_id_project_key UNIQUE(task_id,project_id),
 ADD CONSTRAINT tasks_component_project_fkey FOREIGN KEY(component_id,project_id) REFERENCES project_components(component_id,project_id) ON DELETE RESTRICT,
 ADD CONSTRAINT tasks_generated_component_check CHECK(origin<>'generated' OR component_id IS NOT NULL),
 ADD CONSTRAINT tasks_supersession_check CHECK((superseded_at IS NULL AND superseded_reason IS NULL) OR (superseded_at IS NOT NULL AND superseded_reason IS NOT NULL AND length(btrim(superseded_reason))>0 AND status='skipped'));
CREATE UNIQUE INDEX tasks_project_client_alias_key ON tasks(project_id,client_task_alias) WHERE client_task_alias IS NOT NULL;
CREATE INDEX tasks_component_idx ON tasks(project_id,component_id) WHERE component_id IS NOT NULL;
CREATE TABLE project_task_dependencies (
 project_id uuid NOT NULL,
 task_id uuid NOT NULL,
 depends_on_task_id uuid NOT NULL,
 PRIMARY KEY(task_id,depends_on_task_id),
 CHECK(task_id<>depends_on_task_id),
 FOREIGN KEY(task_id,project_id) REFERENCES tasks(task_id,project_id) ON DELETE RESTRICT,
 FOREIGN KEY(depends_on_task_id,project_id) REFERENCES tasks(task_id,project_id) ON DELETE RESTRICT
);
CREATE INDEX project_task_dependencies_project_idx ON project_task_dependencies(project_id);
CREATE INDEX project_task_dependencies_reverse_idx ON project_task_dependencies(depends_on_task_id);

CREATE UNIQUE INDEX planning_plans_project_key ON planning_plans(project_id) WHERE project_id IS NOT NULL;
ALTER TABLE planning_plans ADD CONSTRAINT planning_plans_project_owner_fkey FOREIGN KEY(project_id,owner_user_id) REFERENCES projects(project_id,user_id) ON DELETE SET NULL(project_id);

-- Every child write locks and versions its parent. This also serializes graph edits.
CREATE FUNCTION connected_project_revision() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF NEW.project_id<>OLD.project_id OR NEW.user_id<>OLD.user_id OR (OLD.client_project_alias IS NOT NULL AND NEW.client_project_alias IS DISTINCT FROM OLD.client_project_alias) THEN
  RAISE EXCEPTION 'canonical project owner and client identity are immutable';
 END IF;
 NEW.revision:=OLD.revision+1; NEW.updated_at:=clock_timestamp(); RETURN NEW;
END $$;
CREATE TRIGGER connected_project_revision BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION connected_project_revision();
CREATE FUNCTION connected_child_revision() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE p uuid;
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'project planning history requires soft deletion'; END IF;
 p:=NEW.project_id;
 IF TG_OP='UPDATE' THEN
  IF NEW.project_id<>OLD.project_id OR (to_jsonb(NEW)->TG_ARGV[0]) IS DISTINCT FROM (to_jsonb(OLD)->TG_ARGV[0]) THEN
   RAISE EXCEPTION 'project child identity is immutable';
  END IF;
  IF TG_TABLE_NAME='project_components' THEN
   IF NEW.client_component_alias IS DISTINCT FROM OLD.client_component_alias THEN RAISE EXCEPTION 'component client alias is immutable'; END IF;
   IF NOT connected_history_prefix(OLD.user_corrections,NEW.user_corrections) THEN RAISE EXCEPTION 'component corrections are append only'; END IF;
  ELSIF TG_TABLE_NAME='project_briefs' THEN
   IF NEW.client_brief_alias IS DISTINCT FROM OLD.client_brief_alias OR NEW.owner_user_id<>OLD.owner_user_id THEN RAISE EXCEPTION 'brief owner/client identity is immutable'; END IF;
  ELSIF TG_TABLE_NAME='tasks' THEN
   IF OLD.client_task_alias IS NOT NULL AND NEW.client_task_alias IS DISTINCT FROM OLD.client_task_alias THEN RAISE EXCEPTION 'task client alias is immutable'; END IF;
   IF NOT connected_history_prefix(OLD.history,NEW.history) THEN RAISE EXCEPTION 'task history is append only'; END IF;
  END IF;
  IF TG_TABLE_NAME IN ('project_components','project_briefs','tasks') THEN
   NEW.revision:=OLD.revision+1;NEW.updated_at:=clock_timestamp();
  END IF;
 END IF;
 UPDATE projects SET revision=revision WHERE project_id=p;
 IF NOT FOUND THEN RAISE EXCEPTION 'parent project not found'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER connected_brief_revision BEFORE INSERT OR UPDATE OR DELETE ON project_briefs FOR EACH ROW EXECUTE FUNCTION connected_child_revision('brief_id');
CREATE TRIGGER connected_component_revision BEFORE INSERT OR UPDATE OR DELETE ON project_components FOR EACH ROW EXECUTE FUNCTION connected_child_revision('component_id');
CREATE TRIGGER connected_task_revision BEFORE INSERT OR UPDATE OR DELETE ON tasks FOR EACH ROW EXECUTE FUNCTION connected_child_revision('task_id');
CREATE FUNCTION connected_dependency_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 UPDATE projects SET revision=revision WHERE project_id=coalesce(NEW.project_id,OLD.project_id);
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 IF EXISTS(WITH RECURSIVE reach(id) AS (
  SELECT NEW.depends_on_task_id UNION
  SELECT d.depends_on_task_id FROM project_task_dependencies d JOIN reach r ON d.task_id=r.id WHERE d.project_id=NEW.project_id
 ) SELECT 1 FROM reach WHERE id=NEW.task_id) THEN RAISE EXCEPTION 'cyclic task dependency'; END IF;
 IF TG_OP='UPDATE' THEN RAISE EXCEPTION 'replace dependency using explicit remove/add'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER connected_dependency_guard BEFORE INSERT OR UPDATE OR DELETE ON project_task_dependencies FOR EACH ROW EXECUTE FUNCTION connected_dependency_guard();

-- Snapshot covers all planning records, including records outside a proposal's diff.
-- Server timestamps excluded; IDs, versions, history and every business field included.
CREATE FUNCTION connected_project_snapshot(p uuid) RETURNS jsonb LANGUAGE sql STABLE SET TimeZone='UTC' AS $$
 SELECT jsonb_build_object(
  'project',(SELECT to_jsonb(x)-ARRAY['created_at','updated_at'] FROM projects x WHERE project_id=p),
  'brief',(SELECT to_jsonb(x)-ARRAY['created_at','updated_at'] FROM project_briefs x WHERE project_id=p),
  'components',coalesce((SELECT jsonb_agg(to_jsonb(x)-ARRAY['created_at','updated_at'] ORDER BY component_id) FROM project_components x WHERE project_id=p),'[]'),
  'tasks',coalesce((SELECT jsonb_agg(to_jsonb(x)-ARRAY['created_at','updated_at'] ORDER BY task_id) FROM tasks x WHERE project_id=p),'[]'),
  'dependencies',coalesce((SELECT jsonb_agg(to_jsonb(x) ORDER BY task_id,depends_on_task_id) FROM project_task_dependencies x WHERE project_id=p),'[]'))
$$;
CREATE TABLE project_change_decisions (
 decision_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 proposal_id varchar(160) NOT NULL CHECK(proposal_id ~ '^[a-zA-Z0-9_:-]{1,160}$'),
 project_id uuid NOT NULL,
 actor_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
 affected_component_ids jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(affected_component_ids,256,36)),
 affected_task_ids jsonb NOT NULL DEFAULT '[]' CHECK(connected_text_list(affected_task_ids,512,36)),
 previous_values jsonb NOT NULL CHECK(connected_object(previous_values,1048576)),
 proposed_values jsonb NOT NULL CHECK(connected_object(proposed_values,1048576)),
 reason text NOT NULL CHECK(length(btrim(reason)) BETWEEN 1 AND 2000),
 base_project_revision bigint NOT NULL CHECK(base_project_revision>0),
 status text NOT NULL CHECK(status IN ('accepted','rejected')),
 decided_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(project_id,proposal_id),
 FOREIGN KEY(project_id,actor_user_id) REFERENCES projects(project_id,user_id) ON DELETE RESTRICT
);
CREATE INDEX project_change_decisions_project_time_idx ON project_change_decisions(project_id,decided_at,decision_id);
CREATE FUNCTION connected_changed_ids(b jsonb,a jsonb,section text,id_key text) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
 SELECT coalesce(jsonb_agg(id ORDER BY id),'[]') FROM (
  SELECT coalesce(x.value->>id_key,y.value->>id_key) AS id
  FROM jsonb_array_elements(b->section) x FULL JOIN jsonb_array_elements(a->section) y ON x.value->>id_key=y.value->>id_key
  WHERE x.value IS DISTINCT FROM y.value
 ) changes
$$;
CREATE FUNCTION connected_decision_before() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE v bigint;
BEGIN
 IF TG_OP<>'INSERT' THEN RAISE EXCEPTION 'proposal decisions are immutable'; END IF;
 SELECT revision INTO v FROM projects WHERE project_id=NEW.project_id AND user_id=NEW.actor_user_id FOR UPDATE;
 IF v IS DISTINCT FROM NEW.base_project_revision THEN RAISE EXCEPTION 'stale or foreign project proposal'; END IF;
 IF connected_project_snapshot(NEW.project_id) IS DISTINCT FROM NEW.previous_values THEN RAISE EXCEPTION 'previous proposal values do not match current project'; END IF;
 IF NEW.proposed_values-ARRAY['project','brief','components','tasks','dependencies']<>'{}'::jsonb
 OR NOT (NEW.proposed_values ?& ARRAY['project','brief','components','tasks','dependencies'])
 OR jsonb_typeof(NEW.proposed_values->'project')<>'object'
 OR jsonb_typeof(NEW.proposed_values->'components')<>'array'
 OR jsonb_typeof(NEW.proposed_values->'tasks')<>'array'
 OR jsonb_typeof(NEW.proposed_values->'dependencies')<>'array' THEN RAISE EXCEPTION 'invalid proposal snapshot shape'; END IF;
 IF NEW.affected_component_ids IS DISTINCT FROM connected_changed_ids(NEW.previous_values,NEW.proposed_values,'components','component_id')
 OR NEW.affected_task_ids IS DISTINCT FROM connected_changed_ids(NEW.previous_values,NEW.proposed_values,'tasks','task_id') THEN
  RAISE EXCEPTION 'affected IDs must exactly match the reviewed diff, sorted by UUID';
 END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.previous_values->'tasks') b
  WHERE (b->>'status'='completed' OR b->>'origin' IN ('manual','legacy'))
   AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.proposed_values->'tasks') a WHERE a=b)) THEN
  RAISE EXCEPTION 'planning proposals must preserve completed manual and legacy task records';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER connected_decision_before BEFORE INSERT OR UPDATE OR DELETE ON project_change_decisions FOR EACH ROW EXECUTE FUNCTION connected_decision_before();
CREATE FUNCTION connected_decision_complete() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE actual jsonb;
BEGIN
 actual:=connected_project_snapshot(NEW.project_id);
 IF NEW.status='rejected' AND actual IS DISTINCT FROM NEW.previous_values THEN RAISE EXCEPTION 'rejected proposal changed project'; END IF;
 IF NEW.status='accepted' AND (actual IS DISTINCT FROM NEW.proposed_values OR (actual->'project'->>'revision')::bigint<=NEW.base_project_revision) THEN
  RAISE EXCEPTION 'accepted proposal and exact approved project changes must commit together';
 END IF;
 RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER connected_decision_complete AFTER INSERT ON project_change_decisions DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION connected_decision_complete();
