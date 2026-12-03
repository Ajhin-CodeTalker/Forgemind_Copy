import 'dotenv/config';
import pg from 'pg';
import { config } from '../dist/config.js';

const { Pool } = pg;

const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
  ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
});

(async () => {
  const client = await pool.connect();
  
  try {
    const result = await client.query(`
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name LIKE 'trade2b_fix_%'
    `);
    
    for (const row of result.rows) {
      await client.query(`DROP SCHEMA ${row.schema_name} CASCADE`);
      console.log('✅ Dropped:', row.schema_name);
    }
    
    console.log(`\n✅ Cleaned up ${result.rows.length} scratch schema(s)`);
  } finally {
    client.release();
    await pool.end();
  }
})().catch(err => {
  console.error(err);
  process.exit(1);
});
