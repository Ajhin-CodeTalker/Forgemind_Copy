/**
 * Test: Can we insert multiple active listings with NULL item_id?
 * A proper partial index should allow this.
 */

import { pool } from '../src/db';
const cleanupCreated = require('./inventory-verification-scope.cjs').inventoryVerificationScope(pool);

async function main() {
  console.log('=== Test NULL item_id Listings ===\n');

  // Get real user
  const userRes = await pool.query(`SELECT user_id FROM users WHERE email = 'tester-a@forgemind.test'`);
  if (userRes.rows.length === 0) {
    console.error('Test user not found');
    await pool.end();
    return;
  }
  const userId = userRes.rows[0].user_id;
  const catRes = await pool.query(`SELECT category_id FROM permitted_categories LIMIT 1`);
  const category_id = catRes.rows[0].category_id;

  try {
    // Insert first active listing with NULL item_id
    const listing1 = await pool.query(`
      INSERT INTO listings (
        listing_id, seller_user_id, item_id, category_id,
        transaction_type, price, item_title, item_description,
        condition, listing_status, post_type, created_at, updated_at
      ) VALUES (gen_random_uuid(), $1, NULL, $2, 'buy', 100.00, 'Commission 1', 'Test', 'good', 'active', 'commission', NOW(), NOW())
      RETURNING listing_id
    `, [userId, category_id]);
    console.log(`✓ First NULL item_id listing: ${listing1.rows[0].listing_id}`);

    // Try second active listing with NULL item_id
    const listing2 = await pool.query(`
      INSERT INTO listings (
        listing_id, seller_user_id, item_id, category_id,
        transaction_type, price, item_title, item_description,
        condition, listing_status, post_type, created_at, updated_at
      ) VALUES (gen_random_uuid(), $1, NULL, $2, 'buy', 100.00, 'Commission 2', 'Test', 'good', 'active', 'commission', NOW(), NOW())
      RETURNING listing_id
    `, [userId, category_id]);
    console.log(`✓ Second NULL item_id listing: ${listing2.rows[0].listing_id}`);
    console.log(`\n✅ CORRECT: Both listings with NULL item_id succeeded!`);
    console.log(`    Partial index allows multiple NULLs (commission listings can coexist)`);

    // Cleanup
    await pool.query(`DELETE FROM listings WHERE listing_id IN ($1, $2)`, 
      [listing1.rows[0].listing_id, listing2.rows[0].listing_id]);
  } catch (err: any) {
    if (err.code === '23505') {
      console.log(`❌ Second NULL listing blocked (BAD - index should be partial)`);
    } else {
      console.error(`Error: ${err.message}`);
    }
  }

  await pool.end();
}

main().finally(cleanupCreated).catch(error => { console.error(error); process.exitCode = 1; });
