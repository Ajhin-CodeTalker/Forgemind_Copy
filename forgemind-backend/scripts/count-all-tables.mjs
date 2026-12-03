import dotenv from 'dotenv';
import pkg from 'pg';
const { Pool } = pkg;

dotenv.config();

function configDb() {
  const required = (name) => {
    const v = process.env[name];
    if (!v || v.trim() === '') {
      throw new Error(`Missing required environment variable ${name}.`);
    }
    return v;
  };
  return {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 5432),
    database: required('DB_NAME'),
    user: required('DB_USER'),
    password: required('DB_PASSWORD'),
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

const pool = new Pool(configDb());

async function main() {
  try {
    const tables = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    
    console.log('Table row counts:');
    for (const { table_name } of tables.rows) {
      const res = await pool.query(`SELECT COUNT(*) AS cnt FROM public.${table_name}`);
      console.log(`  ${table_name}: ${res.rows[0].cnt}`);
    }
    
    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
