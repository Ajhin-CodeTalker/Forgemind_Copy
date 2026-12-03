"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertProjectNotDeleted = assertProjectNotDeleted;
exports.createProjectDeletionStore = createProjectDeletionStore;
const repository_1 = require("./repository");
async function assertProjectNotDeleted(client, owner, alias) {
    if ((await client.query('SELECT 1 FROM project_tombstones WHERE owner_user_id=$1 AND client_project_alias=$2', [owner, alias])).rows.length)
        throw new repository_1.PlanningError(410, 'project_deleted');
}
function createProjectDeletionStore(transaction) {
    return {
        list: (owner) => transaction(async (client) => (await client.query('SELECT client_project_alias FROM project_tombstones WHERE owner_user_id=$1 ORDER BY client_project_alias', [owner])).rows.map(r => r.client_project_alias)),
        remove: (owner, alias, localOnly, projectId) => transaction(async (client) => {
            await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [`context:${owner}:${alias}`]);
            const prior = (await client.query('SELECT 1 FROM project_tombstones WHERE owner_user_id=$1 AND client_project_alias=$2', [owner, alias])).rows;
            if (prior.length)
                return;
            const project = (await client.query('SELECT project_id FROM projects WHERE user_id=$1 AND (client_project_alias=$2 OR (project_id::text=$3 AND client_project_alias IS NULL)) FOR UPDATE', [owner, alias, projectId ?? null])).rows[0];
            if (!project && !localOnly)
                throw new repository_1.PlanningError(404, 'project_not_found');
            // The alias is owner-scoped. Local-only tombstones prevent delayed first uploads
            // from recreating a project that was deleted before its initial synchronization.
            await client.query('INSERT INTO project_tombstones(owner_user_id,client_project_alias,project_id) VALUES($1,$2,$3)', [owner, alias, project?.project_id ?? null]);
            if (project) {
                await client.query('UPDATE projects SET deleted_at=now() WHERE project_id=$1', [project.project_id]);
                await client.query("UPDATE owned_attire SET committed_to_project_id=NULL,availability_status='free' WHERE user_id=$1 AND committed_to_project_id=$2 AND reserved_trade_id IS NULL", [owner, project.project_id]);
            }
            // Ledger, completed tasks, confirmed components and immutable audit snapshots
            // are retained for audit, but normal project/plan APIs no longer expose them.
            await client.query(`UPDATE planning_plans p SET deleted_at=now() WHERE p.owner_user_id=$1 AND (p.project_id=$2 OR EXISTS(SELECT 1 FROM planning_ledger l WHERE l.plan_id=p.id AND l.version=1 AND l.after_state->'resources'->>'local_project_id'=$3))`, [owner, project?.project_id ?? null, alias]);
        }),
    };
}
//# sourceMappingURL=projectDeletion.js.map