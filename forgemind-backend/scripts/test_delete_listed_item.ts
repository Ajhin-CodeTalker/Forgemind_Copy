const inventoryIdentity = require('../tests/fixtures/inventory-identity.cjs');
/**
 * Test script: delete a FREE item that has an active listing (SQL-inserted)
 */

import { config } from '../src/config';
import { pool } from '../src/db';
const cleanupCreated = require('./inventory-verification-scope.cjs').inventoryVerificationScope(pool);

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
    console.error(`Login error:`, error);
    return null;
  }
}

async function main() {
  console.log('=== Test Delete FREE Item with Active Listing ===\n');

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
    console.error(`❌ Create failed: ${createRes.status}`);
    return;
  }

  const item = (await createRes.json()) as { attire_id: string; version: number; availability_status: string };
  console.log(`✓ Created item: ${item.attire_id}, status: ${item.availability_status}`);

  // Get a category_id
  const catRes = await pool.query(`SELECT category_id FROM permitted_categories LIMIT 1`);
  if (catRes.rows.length === 0) {
    console.error('❌ No categories found');
    return;
  }
  const category_id = catRes.rows[0].category_id;

  // Insert active listing via SQL
  const listingRes = await pool.query(`
    INSERT INTO listings (
      listing_id, seller_user_id, item_id, category_id,
      transaction_type, price, item_title, item_description,
      condition, listing_status, post_type, created_at, updated_at
    ) VALUES (gen_random_uuid(), $1, $2, $3, 'buy', 100.00, 'Test listing', 'SQL test', 'good', 'active', 'sell', NOW(), NOW())
    RETURNING listing_id
  `, [userId, item.attire_id, category_id]);
  
  const listingId = listingRes.rows[0].listing_id;
  console.log(`✓ Inserted active listing: ${listingId}`);

  // Attempt to delete the item
  console.log('\nAttempting to delete item with active listing...');
  const deleteRes = await fetch(`${BASE_URL}/inventory/${item.attire_id}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });

  console.log(`Delete status: ${deleteRes.status}`);
  const deleteBody = await deleteRes.text();
  console.log(`Delete body:`, deleteBody);

  // Cleanup
  await pool.query(`DELETE FROM listings WHERE listing_id = $1`, [listingId]);
  console.log('✓ Cleaned up listing');

  if (deleteRes.ok) {
    console.log('⚠️ Delete succeeded (unexpected - should be blocked)');
  } else {
    console.log('✓ Delete blocked (expected)');
  }

  await pool.end();
}

main().finally(cleanupCreated).catch(error => { console.error(error); process.exitCode = 1; });
