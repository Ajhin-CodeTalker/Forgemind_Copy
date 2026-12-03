const inventoryIdentity = require('../tests/fixtures/inventory-identity.cjs');
/**
 * Test: Can we insert two active listings for the same item_id?
 * This reproduces TEST 7's duplicate listing case.
 */

import { pool } from '../src/db';
const cleanupCreated = require('./inventory-verification-scope.cjs').inventoryVerificationScope(pool);
import { config } from '../src/config';

const BASE_URL = `http://localhost:${config.port}`;

const USER_A = {
  email: 'tester-a@forgemind.test',
  password: 'test123456',
};

async function login(email: string, password: string): Promise<string | null> {
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { session_token: string };
    return data.session_token;
  } catch (error) {
    return null;
  }
}

async function main() {
  console.log('=== Test Duplicate Active Listing ===\n');

  const token = await login(USER_A.email, USER_A.password);
  if (!token) {
    console.error('❌ Failed to log in');
    return;
  }

  // Get user_id
  const meRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const meData = (await meRes.json()) as { user: { user_id: string } };
  const userId = meData.user.user_id;

  // Create item
  const createRes = await fetch(`${BASE_URL}/inventory`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ...inventoryIdentity,
      entry_method: 'text',
      auto_categorized_type: 'prop',
      flexibility_tag: 'as-is-only',
      condition_rating: 4,
    }),
  });

  if (!createRes.ok) {
    console.error(`❌ Create failed`);
    return;
  }

  const item = (await createRes.json()) as { attire_id: string };
  console.log(`✓ Created item: ${item.attire_id}`);

  // Get category
  const catRes = await pool.query(`SELECT category_id FROM permitted_categories LIMIT 1`);
  const category_id = catRes.rows[0].category_id;

  // Insert first active listing
  try {
    const listing1 = await pool.query(`
      INSERT INTO listings (
        listing_id, seller_user_id, item_id, category_id,
        transaction_type, price, item_title, item_description,
        condition, listing_status, post_type, created_at, updated_at
      ) VALUES (gen_random_uuid(), $1, $2, $3, 'buy', 100.00, 'First listing', 'Test', 'good', 'active', 'sell', NOW(), NOW())
      RETURNING listing_id
    `, [userId, item.attire_id, category_id]);
    console.log(`✓ Inserted first active listing: ${listing1.rows[0].listing_id}`);
  } catch (err: any) {
    console.error(`❌ First listing failed: ${err.message}`);
    return;
  }

  // Try to insert second active listing for SAME item_id
  try {
    const listing2 = await pool.query(`
      INSERT INTO listings (
        listing_id, seller_user_id, item_id, category_id,
        transaction_type, price, item_title, item_description,
        condition, listing_status, post_type, created_at, updated_at
      ) VALUES (gen_random_uuid(), $1, $2, $3, 'buy', 100.00, 'Second listing', 'Test', 'good', 'active', 'sell', NOW(), NOW())
      RETURNING listing_id
    `, [userId, item.attire_id, category_id]);
    console.log(`⚠️  Second active listing SUCCEEDED: ${listing2.rows[0].listing_id}`);
    console.log(`    (This means the unique index is NOT working properly)`);
    
    // Cleanup both listings
    await pool.query(`DELETE FROM listings WHERE item_id = $1`, [item.attire_id]);
  } catch (err: any) {
    if (err.code === '23505') {
      console.log(`✓ Second active listing BLOCKED by unique constraint`);
      console.log(`  (Index is working correctly)`);
    } else {
      console.error(`❌ Second listing failed with unexpected error: ${err.message}`);
    }
    // Cleanup first listing
    await pool.query(`DELETE FROM listings WHERE item_id = $1`, [item.attire_id]);
  }

  // Cleanup item
  await fetch(`${BASE_URL}/inventory/${item.attire_id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });

  await pool.end();
}

main().finally(cleanupCreated).catch(error => { console.error(error); process.exitCode = 1; });
