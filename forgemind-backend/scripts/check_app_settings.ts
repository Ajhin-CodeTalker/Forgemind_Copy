import { pool } from '../src/db';

async function main() {
  const tables = await pool.query(`SELECT tablename FROM pg_tables WHERE tablename = 'app_settings'`);
  console.log('app_settings exists:', tables.rows.length > 0);
  
  if (tables.rows.length > 0) {
    const cols = await pool.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'app_settings' 
      ORDER BY ordinal_position
    `);
    console.log('Columns:', cols.rows.map(r => r.column_name));
  }
  
  await pool.end();
}

main().catch(console.error);
