"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectedContextJson = void 0;
exports.parseConnectedContext = parseConnectedContext;
exports.createConnectedContextStore = createConnectedContextStore;
exports.createConnectedContextRouter = createConnectedContextRouter;
const node_crypto_1 = require("node:crypto");
const express_1 = require("express");
exports.connectedContextJson = (0, express_1.json)({ limit: '2mb' });
const repository_1 = require("./repository");
const projectDeletion_1 = require("./projectDeletion");
const invalid = () => { throw new repository_1.PlanningError(400, 'invalid_project_context'); };
const object = (v) => { if (!v || typeof v !== 'object' || Array.isArray(v))
    invalid(); return v; };
const text = (v, max = 500) => typeof v === 'string' && v.length <= max;
const alias = (v) => typeof v === 'string' && /^[a-zA-Z0-9_:-]{1,160}$/.test(v);
const date = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
const list = (v) => Array.isArray(v) && v.length <= 128 && v.every(x => text(x) && x.trim());
function parseConnectedContext(value) {
    const v = object(value), p = object(v.project), b = object(v.brief);
    if (Object.keys(v).some(k => !['brief', 'components', 'project', 'tasks', 'decisions'].includes(k)) || !alias(p.alias) || !text(p.name, 200) || !p.name.trim() || !['beginner', 'intermediate', 'advanced', 'expert'].includes(p.skill) ||
        !(p.budget_centavos === null || Number.isSafeInteger(p.budget_centavos) && p.budget_centavos >= 0 && p.budget_centavos <= 999999999999) || !date(p.start) || !(p.deadline === null || date(p.deadline)) ||
        !alias(b.alias) || !text(b.character_name, 200) || !list(b.tools) || !list(b.resources) || !list(b.preferences) || !text(b.character?.name ?? '', 200) || !text(b.character?.source ?? '', 30) ||
        !Array.isArray(v.components) || !v.components.length || v.components.length > 32 || !Array.isArray(v.tasks) || v.tasks.length > 512)
        invalid();
    const ids = new Set();
    for (const c of v.components) {
        const x = object(c), val = object(x.value);
        if (!alias(x.alias) || ids.has(x.alias) || !text(val.name, 200) || !val.name.trim() || !['wig', 'top', 'bottom', 'gloves', 'shoes', 'accessory'].includes(val.type) || !['own', 'make', 'buy', 'alter', 'commission'].includes(val.plan) || !text(val.material, 300) || !text(val.notes, 16000) || !text(val.style, 300) || !Array.isArray(val.colors) || val.colors.length > 16 || !val.colors.every((color) => typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) || !Array.isArray(x.corrections) || x.corrections.length > 256)
            invalid();
        ids.add(x.alias);
    }
    const taskIds = new Set();
    for (const t of v.tasks) {
        const x = object(t);
        if (typeof x.alias !== 'string' || !/^[-a-zA-Z0-9_:]{1,240}$/.test(x.alias) || taskIds.has(x.alias) || !text(x.title, 500) || !x.title.trim() || !Number.isSafeInteger(x.order) || x.order < 0 || !['pending', 'in-progress', 'completed', 'skipped'].includes(x.status) || !Array.isArray(x.dependencies) || x.dependencies.length > 512 || !Array.isArray(x.history) || x.history.length > 1024 || !list(x.materials) || !list(x.tools) || !(x.hours === null || Number.isFinite(x.hours) && x.hours > 0 && x.hours <= 999.99) || !(x.due === null || date(x.due)) || x.component !== null && !ids.has(x.component) || typeof x.generated !== 'boolean' || x.generated && x.component === null)
            invalid();
        object(x.metadata);
        taskIds.add(x.alias);
    }
    const visiting = new Set(), seen = new Set();
    const visit = (id) => { if (visiting.has(id) || !taskIds.has(id))
        invalid(); if (seen.has(id))
        return; visiting.add(id); v.tasks.find((t) => t.alias === id).dependencies.forEach(visit); visiting.delete(id); seen.add(id); };
    v.tasks.forEach((t) => visit(t.alias));
    // Return only known fields. Raw reference images, AI outputs and client financial
    // spending records are never stored through this endpoint.
    const decisions = v.decisions ?? [];
    if (!Array.isArray(decisions) || decisions.length > 512 || decisions.some((d) => !d || !alias(d.proposal_id) || !['accepted', 'rejected'].includes(d.status) || !text(d.reason, 4000) || !text(d.at, 40)))
        invalid();
    return { decisions: decisions.map((d) => ({ proposal_id: d.proposal_id, status: d.status, reason: d.reason, at: d.at })), project: { alias: p.alias, name: p.name, skill: p.skill, budget_centavos: p.budget_centavos, start: p.start, deadline: p.deadline },
        brief: { alias: b.alias, character_name: b.character_name, tools: b.tools, resources: b.resources, preferences: b.preferences, character: { name: b.character?.name ?? '', source: b.character?.source ?? '' } },
        components: v.components.map((c) => ({ alias: c.alias, removed: c.removed === true, value: { type: c.value.type, name: c.value.name, colors: c.value.colors, material: c.value.material, style: c.value.style, notes: c.value.notes, plan: c.value.plan, ...(c.value.resourceRequirements ? { resourceRequirements: object(c.value.resourceRequirements) } : {}), resourceReviews: Array.isArray(c.resource_reviews) ? c.resource_reviews : [] }, corrections: c.corrections })),
        tasks: v.tasks.map((t) => ({ alias: t.alias, title: t.title, order: t.order, status: t.status, component: t.component, generated: t.generated, materials: t.materials, tools: t.tools, hours: t.hours, due: t.due, history: t.history, metadata: t.metadata, dependencies: t.dependencies })) };
}
function createConnectedContextStore(transaction) {
    return {
        list: (owner) => transaction(async (client) => (await client.query('SELECT client_project_alias AS alias FROM projects WHERE user_id=$1 AND deleted_at IS NULL AND client_project_alias IS NOT NULL AND EXISTS(SELECT 1 FROM project_context_history h WHERE h.project_id=projects.project_id) ORDER BY project_id LIMIT 501', [owner])).rows),
        get: (owner, localId) => transaction(async (client) => {
            const row = (await client.query('SELECT project_id,revision,context_digest FROM projects WHERE user_id=$1 AND client_project_alias=$2 AND deleted_at IS NULL FOR SHARE', [owner, localId])).rows[0];
            if (!row)
                return null;
            const snapshot = (await client.query('SELECT connected_project_snapshot($1) AS context', [row.project_id])).rows[0].context;
            const inventory = (await client.query('SELECT attire_id,auto_categorized_type,auto_categorized_color,availability_status,version FROM owned_attire WHERE user_id=$1 ORDER BY attire_id', [owner])).rows;
            const budgets = (await client.query(`SELECT p.id,l.after_state,l.version FROM planning_plans p JOIN LATERAL (SELECT after_state,version FROM planning_ledger WHERE plan_id=p.id ORDER BY version DESC LIMIT 1) l ON true
     WHERE p.owner_user_id=$1 AND (p.project_id=$2 OR l.after_state->'resources'->>'local_project_id'=$3)`, [owner, row.project_id, localId])).rows;
            if (budgets.length > 1)
                throw new repository_1.PlanningError(409, 'ambiguous_project_budget');
            const history = (await client.query('SELECT revision,confirmed_context,created_at FROM project_context_history WHERE project_id=$1 ORDER BY revision', [row.project_id])).rows;
            return { ...row, revision: Number(row.revision), context: snapshot, history, inventory, budget: budgets[0] ?? null };
        }),
        save: (owner, value, expected) => transaction(async (client) => {
            const input = parseConnectedContext(value), digest = (0, node_crypto_1.createHash)('sha256').update(JSON.stringify(input)).digest('hex');
            await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`context:${owner}:${input.project.alias}`]);
            await (0, projectDeletion_1.assertProjectNotDeleted)(client, owner, input.project.alias);
            let row = (await client.query('SELECT project_id,revision,context_digest FROM projects WHERE user_id=$1 AND client_project_alias=$2 FOR UPDATE', [owner, input.project.alias])).rows[0];
            if (row?.context_digest === digest)
                return { project_id: row.project_id, revision: Number(row.revision), context_digest: digest };
            if (row && Number(row.revision) !== expected || !row && expected !== null)
                throw new repository_1.PlanningError(409, 'project_context_conflict');
            const p = input.project;
            if (!row)
                row = (await client.query("INSERT INTO projects(user_id,client_project_alias,project_name,stated_skill_level,start_date,target_completion_date,stated_budget) VALUES($1,$2,$3,$4,$5,$6,$7::numeric/100) RETURNING project_id,revision", [owner, p.alias, p.name, p.skill, p.start, p.deadline, p.budget_centavos])).rows[0];
            const id = row.project_id;
            await client.query('UPDATE projects SET project_name=$2,stated_skill_level=$3,start_date=$4,target_completion_date=$5,stated_budget=$6::numeric/100 WHERE project_id=$1', [id, p.name, p.skill, p.start, p.deadline, p.budget_centavos]);
            const b = input.brief;
            await client.query(`INSERT INTO project_briefs(project_id,owner_user_id,client_brief_alias,character_name,tools,available_resources,preferences,review_status,character_configuration)
    VALUES($1,$2,$3,$4,$5::jsonb,$6::jsonb,$7::jsonb,'confirmed',$8::jsonb) ON CONFLICT(project_id) DO UPDATE SET character_name=excluded.character_name,tools=excluded.tools,available_resources=excluded.available_resources,preferences=excluded.preferences,review_status='confirmed',character_configuration=excluded.character_configuration`, [id, owner, b.alias, b.character_name, JSON.stringify(b.tools), JSON.stringify(b.resources), JSON.stringify(b.preferences), JSON.stringify(b.character)]);
            const components = new Map();
            for (const c of input.components) {
                const val = c.value;
                const saved = (await client.query(`INSERT INTO project_components(project_id,client_component_alias,component_name,description,category,ownership_status,approach,materials,user_corrections,review_status,confirmed_value)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,'confirmed',$10::jsonb) ON CONFLICT(project_id,client_component_alias) DO UPDATE SET component_name=excluded.component_name,description=excluded.description,category=excluded.category,ownership_status=excluded.ownership_status,approach=excluded.approach,materials=excluded.materials,user_corrections=excluded.user_corrections,review_status='confirmed',confirmed_value=excluded.confirmed_value,removed_at=NULL RETURNING component_id`, [id, c.alias, val.name, val.notes, val.type, val.plan === 'own' ? 'owned' : 'missing', val.plan.toUpperCase(), JSON.stringify(val.material ? [val.material] : []), JSON.stringify(c.corrections), JSON.stringify(val)])).rows[0];
                components.set(c.alias, saved.component_id);
            }
            await client.query('UPDATE project_components SET removed_at=now() WHERE project_id=$1 AND removed_at IS NULL AND NOT(client_component_alias=ANY($2::text[]))', [id, input.components.filter((c) => !c.removed).map((c) => c.alias)]);
            const previous = (await client.query('SELECT client_task_alias FROM tasks WHERE project_id=$1 AND client_task_alias IS NOT NULL', [id])).rows;
            if (previous.some(t => !input.tasks.some((x) => x.alias === t.client_task_alias)))
                throw new repository_1.PlanningError(409, 'saved_tasks_must_be_preserved');
            const taskIds = new Map();
            for (const t of input.tasks) {
                const saved = (await client.query(`INSERT INTO tasks(project_id,client_task_alias,component_id,origin,task_description,task_order,status,estimated_time_hours,due_date,required_materials,required_tools,history,planning_metadata)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11::jsonb,$12::jsonb,$13::jsonb) ON CONFLICT(project_id,client_task_alias) WHERE client_task_alias IS NOT NULL DO UPDATE SET component_id=excluded.component_id,origin=excluded.origin,task_description=excluded.task_description,task_order=excluded.task_order,status=excluded.status,estimated_time_hours=excluded.estimated_time_hours,due_date=excluded.due_date,required_materials=excluded.required_materials,required_tools=excluded.required_tools,history=excluded.history,planning_metadata=excluded.planning_metadata RETURNING task_id`, [id, t.alias, t.component ? components.get(t.component) : null, t.generated ? 'generated' : 'manual', t.title, t.order, t.status, t.hours, t.due, JSON.stringify(t.materials), JSON.stringify(t.tools), JSON.stringify(t.history), JSON.stringify(t.metadata)])).rows[0];
                taskIds.set(t.alias, saved.task_id);
            }
            await client.query('DELETE FROM project_task_dependencies WHERE project_id=$1', [id]);
            for (const t of input.tasks)
                for (const dep of t.dependencies)
                    await client.query('INSERT INTO project_task_dependencies(project_id,task_id,depends_on_task_id) VALUES($1,$2,$3)', [id, taskIds.get(t.alias), taskIds.get(dep)]);
            const result = (await client.query('UPDATE projects SET context_digest=$2 WHERE project_id=$1 RETURNING project_id,revision,context_digest', [id, digest])).rows[0];
            await client.query('INSERT INTO project_context_history(project_id,revision,actor_user_id,confirmed_context) VALUES($1,$2,$3,$4::jsonb)', [id, result.revision, owner, JSON.stringify(input)]);
            return { ...result, revision: Number(result.revision) };
        }),
    };
}
function createConnectedContextRouter(options) {
    const router = (0, express_1.Router)();
    const route = (fn) => async (req, res) => {
        res.setHeader('Cache-Control', 'no-store');
        try {
            const user = await options.requireUser(req, res);
            if (user)
                await fn(req, res, user.user_id);
        }
        catch (e) {
            // Log the operation and SQLSTATE, never tokens, project contents or SQL parameters.
            if (!(e instanceof repository_1.PlanningError))
                console.error('[project-context]', JSON.stringify({ method: req.method, error: 'project_context_unavailable', database_code: typeof e?.code === 'string' && /^[A-Z0-9]{5}$/.test(e.code) ? e.code : null }));
            res.status(e instanceof repository_1.PlanningError ? e.status : 503).json({ error: e instanceof repository_1.PlanningError ? e.code : 'project_context_unavailable' });
        }
    };
    router.get('/deleted/list', route(async (req, res, owner) => { if (req.query.owner_user_id !== undefined && req.query.owner_user_id !== owner)
        throw new repository_1.PlanningError(409, 'account_changed'); if (!options.deletions)
        throw new repository_1.PlanningError(503, 'deletion_unavailable'); res.json({ aliases: await options.deletions.list(owner) }); }));
    router.delete('/:alias', route(async (req, res, owner) => { const b = object(req.body); if (!alias(req.params.alias) || b.confirm !== true)
        invalid(); if (b.owner_user_id !== owner)
        throw new repository_1.PlanningError(409, 'account_changed'); if (!options.deletions)
        throw new repository_1.PlanningError(503, 'deletion_unavailable'); await options.deletions.remove(owner, req.params.alias, b.local_only === true, typeof b.project_id === 'string' && /^[0-9a-f-]{36}$/i.test(b.project_id) ? b.project_id : undefined); res.status(204).end(); }));
    router.get('/', route(async (req, res, owner) => { const projects = await options.store.list(owner); if (projects.length > 500)
        throw new repository_1.PlanningError(409, 'recovery_requires_pagination'); res.json({ projects }); }));
    router.get('/:alias', route(async (req, res, owner) => { if (!alias(req.params.alias))
        invalid(); res.json(await options.store.get(owner, req.params.alias)); }));
    router.post('/', route(async (req, res, owner) => { const b = object(req.body); if (b.owner_user_id !== owner)
        throw new repository_1.PlanningError(409, 'account_changed'); if (b.confirmed !== true || !(b.expected_revision === null || Number.isSafeInteger(b.expected_revision) && b.expected_revision > 0))
        invalid(); res.json(await options.store.save(owner, b.context, b.expected_revision)); }));
    return router;
}
//# sourceMappingURL=connectedContext.js.map