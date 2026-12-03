// Acceptance-only server: actual current planning router, sessions and PostgreSQL.
// No migrations, seed data, model calls or unrelated startup jobs.
import express from 'express';
import { config } from '../src/config';
import { withTransaction, pool } from '../src/db';
import { createPlanningRepository } from '../src/planning/repository';
import { createPlanningRouter } from '../src/planning/router';
if (config.nodeEnv !== 'development' || !['127.0.0.1', 'localhost', '::1'].includes(config.db.host) || !/_dev$|_test$/.test(config.db.database)) throw new Error('Local development database required');
const app = express();
app.use(express.json());
app.use('/planning', createPlanningRouter({ store: createPlanningRepository(withTransaction) }));
const server = app.listen(0, '127.0.0.1', () => console.log(`TASK03_PLANNING_PORT=${(server.address() as any).port}`));
process.on('SIGINT', () => { server.close(); void pool.end(); });
