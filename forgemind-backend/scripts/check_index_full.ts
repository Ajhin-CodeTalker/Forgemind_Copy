/**
 * Check the full index definition including predicate from pg_index
 */

import { pool } from '../src/db';

async function main() {
  const result = await pool.query(`
    SELECT 
      i.relname as index_name,
      pg_get_indexdef(i.oid) as full_definition,
      pg_get_expr(ix.indpred, ix.indrelid) as predicate
    FROM pg_class t
    JOIN pg_index ix ON t.oid = ix.indrelid
    JOIN pg_class i ON i.oid = ix.indexrelid
    WHERE t.relname = 'listings'
      AND i.relname = 'uq_listings_item_id_active'
  `);

  if (result.rows.length > 0) {
    console.log('Index:', result.rows[0].index_name);
    console.log('\nFull definition:');
    console.log(result.rows[0].full_definition);
    console.log('\nPredicate:');
    console.log(result.rows[0].predicate || '(none)');
  } else {
    console.log('Index not found');
  }

  await pool.end();
}

main().catch(console.error);
