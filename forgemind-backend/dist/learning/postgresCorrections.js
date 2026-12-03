"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postgresCorrections = void 0;
exports.createPostgresCorrections = createPostgresCorrections;
const db_1 = require("../db");
/** Parameterized owner predicates apply to every read and delete. */
function createPostgresCorrections(run = db_1.query) {
    return {
        async insert(record) {
            await run('INSERT INTO outfit_corrections (id, user_id, created_at, expires_at, data) VALUES ($1, $2, $3, $4, $5::jsonb)', [record.id, record.user_id, record.created_at, record.expires_at, JSON.stringify(record.data)]);
        },
        async list(userId, now) {
            const rows = await run('SELECT id, user_id, created_at, expires_at, data FROM outfit_corrections WHERE user_id = $1 AND expires_at > $2 ORDER BY created_at, id', [userId, now]);
            return rows.map(row => ({ ...row, created_at: row.created_at.toISOString(), expires_at: row.expires_at.toISOString() }));
        },
        async remove(userId, id) {
            const rows = await run(id ? 'DELETE FROM outfit_corrections WHERE user_id = $1 AND id = $2 RETURNING id' :
                'DELETE FROM outfit_corrections WHERE user_id = $1 RETURNING id', id ? [userId, id] : [userId]);
            return rows.length;
        },
        async purgeExpired(now) {
            return (await run('DELETE FROM outfit_corrections WHERE expires_at <= $1 RETURNING id', [now])).length;
        },
    };
}
exports.postgresCorrections = createPostgresCorrections();
//# sourceMappingURL=postgresCorrections.js.map