"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMaterial = validateMaterial;
exports.createMaterialCatalogStore = createMaterialCatalogStore;
exports.createMaterialCatalogRouter = createMaterialCatalogRouter;
const express_1 = require("express");
const repository_1 = require("../planning/repository");
const materials_1 = require("../ai/materials");
function validateMaterial(value, id) {
    const v = value;
    if (!v || Object.keys(v).sort().join(',') !== 'craft_note,cues,id,name,relative_cost,uses' || v.id !== id ||
        typeof v.name !== 'string' || !v.name.trim() || v.name.length > 200 || typeof v.craft_note !== 'string' || !v.craft_note.trim() || v.craft_note.length > 2000 ||
        !['low', 'medium', 'high'].includes(v.relative_cost) || !Array.isArray(v.cues) || !v.cues.length || v.cues.some(c => !materials_1.MATERIAL_CUES.includes(c)) || new Set(v.cues).size !== v.cues.length ||
        !Array.isArray(v.uses) || !v.uses.length || v.uses.some(s => !materials_1.MATERIAL_SLOTS.includes(s)) || new Set(v.uses).size !== v.uses.length)
        throw new repository_1.PlanningError(400, 'invalid_material_record');
    return structuredClone(v);
}
function createMaterialCatalogStore(transaction) {
    const permitted = async (client, owner) => !!(await client.query('SELECT user_id FROM materials_catalog_reviewers WHERE user_id=$1 FOR SHARE', [owner])).rows.length;
    return {
        async list(owner, review) {
            return transaction(async (client) => {
                const can_review = await permitted(client, owner);
                if (review && !can_review)
                    throw new repository_1.PlanningError(403, 'catalog_review_forbidden');
                const rows = await client.query(`SELECT material_id,record,status,version FROM materials_catalog ${review ? '' : "WHERE status='approved'"} ORDER BY material_id`);
                return { can_review, entries: rows.rows };
            });
        },
        async revise(owner, id, version, action, value, reason) {
            return transaction(async (client) => {
                if (!await permitted(client, owner))
                    throw new repository_1.PlanningError(403, 'catalog_review_forbidden');
                const row = (await client.query('SELECT * FROM materials_catalog WHERE material_id=$1 FOR UPDATE', [id])).rows[0];
                if (!row)
                    throw new repository_1.PlanningError(404, 'material_not_found');
                if (row.version !== version)
                    throw new repository_1.PlanningError(409, 'version_conflict');
                if (!['edit', 'approve', 'reject'].includes(action) || typeof reason !== 'string' || !reason.trim() || reason.length > 2000)
                    throw new repository_1.PlanningError(400, 'invalid_review');
                // Editing an approved record revokes approval; edited content needs fresh review.
                const record = action === 'edit' ? validateMaterial(value, id) : validateMaterial(row.record, id);
                const status = action === 'edit' ? 'draft' : action === 'approve' ? 'approved' : 'rejected';
                await client.query('UPDATE materials_catalog SET record=$2::jsonb,status=$3,version=version+1,reviewed_by=$4,reviewed_at=now(),updated_at=now() WHERE material_id=$1', [id, JSON.stringify(record), status, owner]);
                await client.query('INSERT INTO materials_catalog_history(material_id,version,actor_user_id,previous_record,next_record,previous_status,next_status,reason) VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8)', [id, version + 1, owner, JSON.stringify(row.record), JSON.stringify(record), row.status, status, reason.trim()]);
                return { material_id: id, record, status, version: version + 1 };
            });
        },
        async history(owner, id) {
            return transaction(async (client) => {
                if (!await permitted(client, owner))
                    throw new repository_1.PlanningError(403, 'catalog_review_forbidden');
                return (await client.query('SELECT * FROM materials_catalog_history WHERE material_id=$1 ORDER BY version', [id])).rows;
            });
        },
    };
}
function createMaterialCatalogRouter(options) {
    const router = (0, express_1.Router)();
    router.use(async (req, res, next) => { res.setHeader('Cache-Control', 'no-store'); try {
        const user = await options.requireUser(req, res);
        if (user) {
            res.locals.owner = user.user_id;
            next();
        }
    }
    catch {
        res.status(503).json({ error: 'catalog_unavailable' });
    } });
    const route = (fn) => (req, res) => { void fn(req, res).catch((error) => { res.status(error instanceof repository_1.PlanningError ? error.status : 503).json({ error: error instanceof repository_1.PlanningError ? error.code : 'catalog_unavailable' }); }); };
    router.get('/catalog', route(async (req, res) => { res.json(await options.store.list(res.locals.owner, req.query.review === 'true')); }));
    router.post('/', route(async (req, res) => {
        const input = (0, materials_1.parseMaterialRequest)(req.body);
        if (!input)
            throw new repository_1.PlanningError(400, 'invalid_material_request');
        const { entries } = await options.store.list(res.locals.owner, false);
        res.json((0, materials_1.suggestMaterials)(input, { version: 1, status: 'approved_records_only', materials: entries.map(e => e.record) }));
    }));
    router.post('/catalog/:id/review', route(async (req, res) => {
        const body = req.body;
        if (!body || typeof body !== 'object' || !/^[-a-z0-9]{1,80}$/.test(req.params.id))
            throw new repository_1.PlanningError(400, 'invalid_review');
        res.json(await options.store.revise(res.locals.owner, req.params.id, (0, repository_1.expectedVersion)(body.expected_version), body.action, body.record, body.reason));
    }));
    router.get('/catalog/:id/history', route(async (req, res) => { res.json(await options.store.history(res.locals.owner, req.params.id)); }));
    return router;
}
//# sourceMappingURL=materialCatalog.js.map