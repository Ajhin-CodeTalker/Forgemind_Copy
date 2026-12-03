/**
 * Check M2a database state: migrations applied, indexes, FK constraints
 */

import { pool } from '../src/db';

async function main() {
  console.log('=== M2a Database State Check ===\n');

  // 1. Check which migrations are applied
  console.log('1. Applied migrations (023, 024):');
  const migrations = await pool.query(`
    SELECT id, name FROM pgmigrations 
    WHERE name LIKE '%023%' OR name LIKE '%024%' 
    ORDER BY id
  `);
  migrations.rows.forEach(r => console.log(`  ${r.id}: ${r.name}`));

  // 2. Check for uq_listings_item_id_active index
  console.log('\n2. Unique index on listings.item_id:');
  const indexes = await pool.query(`
    SELECT 
      indexname, 
      indexdef 
    FROM pg_indexes 
    WHERE tablename = 'listings' 
      AND indexname LIKE '%item_id%'
  `);
  indexes.rows.forEach(r => {
    console.log(`  ${r.indexname}:`);
    console.log(`    ${r.indexdef}`);
  });

  // 3. Check FK constraint on listings.item_id
  console.log('\n3. FK constraint on listings.item_id:');
  const fk = await pool.query(`
    SELECT 
      conname,
      pg_get_constraintdef(oid) as definition
    FROM pg_constraint
    WHERE conrelid = 'listings'::regclass
      AND conname LIKE '%item_id%'
  `);
  fk.rows.forEach(r => {
    console.log(`  ${r.conname}:`);
    console.log(`    ${r.definition}`);
  });

  // 4. Check if any listings currently have item_id populated
  console.log('\n4. Listings with item_id:');
  const withItems = await pool.query(`
    SELECT COUNT(*) as count FROM listings WHERE item_id IS NOT NULL
  `);
  console.log(`  ${withItems.rows[0].count} listings have item_id set`);

  // 5. Check for duplicate active listings on same item_id
  console.log('\n5. Duplicate active listings (same item_id):');
  const duplicates = await pool.query(`
    SELECT item_id, COUNT(*) as count
    FROM listings
    WHERE listing_status = 'active' AND item_id IS NOT NULL
    GROUP BY item_id
    HAVING COUNT(*) > 1
  `);
  if (duplicates.rows.length > 0) {
    console.log(`  Found ${duplicates.rows.length} items with multiple active listings:`);
    duplicates.rows.forEach(r => console.log(`    item_id ${r.item_id}: ${r.count} active listings`));
  } else {
    console.log(`  No duplicates found`);
  }

  await pool.end();
}

main().catch(console.error);
