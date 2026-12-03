/**
 * Check the exact predicate of uq_listings_item_id_active index
 */

import { pool } from '../src/db';

async function main() {
  const result = await pool.query(`
    SELECT 
      indexname,
      indexdef
    FROM pg_indexes
    WHERE tablename = 'listings'
      AND indexname = 'uq_listings_item_id_active'
  `);

  console.log('Index definition:');
  console.log(result.rows[0]?.indexdef || 'NOT FOUND');

  await pool.end();
}

main().catch(console.error);
