/**
 * Check REAL availability_status and reserved_trade_id values
 * for inventory items (nell@gmail.com)
 */

import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'forgemind_dev',
  user: 'postgres',
  password: 'postgres',
});

async function checkInventoryStatus() {
  const client = await pool.connect();
  try {
    // Get distinct values for nell@gmail.com
    const result = await client.query(`
      SELECT DISTINCT 
        availability_status,
        reserved_trade_id IS NOT NULL as has_reserved_trade_id,
        COUNT(*) as count
      FROM owned_attire
      WHERE owner_email = 'nell@gmail.com'
      GROUP BY availability_status, reserved_trade_id IS NOT NULL
      ORDER BY availability_status, has_reserved_trade_id;
    `);

    console.log('\n=== DISTINCT availability_status VALUES (nell@gmail.com) ===\n');
    console.log('availability_status | has_reserved_trade_id | count');
    console.log('-------------------|-----------------------|------');
    
    for (const row of result.rows) {
      console.log(`${row.availability_status.padEnd(18)} | ${String(row.has_reserved_trade_id).padEnd(21)} | ${row.count}`);
    }

    // Get sample items for each status
    console.log('\n=== SAMPLE ITEMS BY STATUS ===\n');
    const samples = await client.query(`
      SELECT 
        attire_id,
        original_input_text,
        auto_categorized_type,
        availability_status,
        reserved_trade_id,
        committed_to_project_id,
        received_origin
      FROM owned_attire
      WHERE owner_email = 'nell@gmail.com'
      ORDER BY availability_status, created_at DESC
      LIMIT 20;
    `);

    for (const item of samples.rows) {
      console.log(`\nItem: ${item.attire_id.substring(0, 8)}`);
      console.log(`  Name: ${item.original_input_text || item.auto_categorized_type}`);
      console.log(`  Status: ${item.availability_status}`);
      console.log(`  Reserved trade ID: ${item.reserved_trade_id || 'null'}`);
      console.log(`  Committed project: ${item.committed_to_project_id || 'null'}`);
      console.log(`  Received origin: ${item.received_origin ? JSON.stringify(item.received_origin) : 'null'}`);
    }

    // Count by filter conditions
    console.log('\n=== FILTER RESULTS ===\n');
    
    const freeOnly = await client.query(`
      SELECT COUNT(*) as count
      FROM owned_attire
      WHERE owner_email = 'nell@gmail.com'
        AND availability_status = 'free'
        AND reserved_trade_id IS NULL;
    `);
    console.log(`Filter: availability_status = 'free' AND reserved_trade_id IS NULL`);
    console.log(`Result: ${freeOnly.rows[0].count} items\n`);

    const freeAny = await client.query(`
      SELECT COUNT(*) as count
      FROM owned_attire
      WHERE owner_email = 'nell@gmail.com'
        AND availability_status = 'free';
    `);
    console.log(`Filter: availability_status = 'free' (ignore reserved_trade_id)`);
    console.log(`Result: ${freeAny.rows[0].count} items\n`);

    const allItems = await client.query(`
      SELECT COUNT(*) as count
      FROM owned_attire
      WHERE owner_email = 'nell@gmail.com';
    `);
    console.log(`No filter (all items):`);
    console.log(`Result: ${allItems.rows[0].count} items\n`);

  } finally {
    client.release();
    await pool.end();
  }
}

checkInventoryStatus().catch(console.error);
