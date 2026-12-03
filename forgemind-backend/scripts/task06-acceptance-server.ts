// Actual current application routers with real auth/PostgreSQL. No migrations or startup cleanup.
import express from 'express';
import { config } from '../src/config';
import { pool, withTransaction } from '../src/db';
import { authRouter } from '../src/auth/router';
import { requireSession } from '../src/auth/session';
import { createPlanningRouter } from '../src/planning/router';
import { createPlanningRepository } from '../src/planning/repository';
import { createLearningRouter } from '../src/learning/router';
import { postgresCorrections } from '../src/learning/postgresCorrections';
if(config.nodeEnv!=='development'||!['127.0.0.1','localhost'].includes(config.db.host)||!/_dev$/.test(config.db.database))throw Error('Local development database required');
const app=express(); app.use(express.json({limit:'1mb'}));
app.use('/auth',authRouter);
app.use('/planning',createPlanningRouter({store:createPlanningRepository(withTransaction)}));
app.use('/api/outfit',createLearningRouter({requireUser:requireSession,store:postgresCorrections}));
const server=app.listen(0,'127.0.0.1',()=>console.log(`TASK06_ACCEPTANCE_PORT=${(server.address() as any).port}`));
process.on('SIGINT',()=>{server.close();void pool.end();});
