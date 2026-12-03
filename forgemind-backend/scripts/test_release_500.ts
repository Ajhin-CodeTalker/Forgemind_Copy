const inventoryIdentity = require('../tests/fixtures/inventory-identity.cjs');
import { pool } from '../src/db';
const cleanupCreated = require('./inventory-verification-scope.cjs').inventoryVerificationScope(pool);
/**
 * Test script to reproduce release 500 error
 * Create item → commit → release
 */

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

    if (!res.ok) {
      console.error(`Login failed: ${res.status}`);
      return null;
    }

    const data = (await res.json()) as { session_token: string };
    return data.session_token;
  } catch (error) {
    console.error(`Login error:`, error);
    return null;
  }
}

async function main() {
  console.log('=== Test Release 500 ===\n');

  const token = await login(USER_A.email, USER_A.password);
  if (!token) {
    console.error('❌ Failed to log in');
    return;
  }

  // Step 1: Create item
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
    const body = await createRes.text();
    console.error(body);
    return;
  }

  const item = (await createRes.json()) as { attire_id: string; version: number };
  console.log(`✓ Created item: ${item.attire_id}, version ${item.version}`);

  // Step 2: Commit item
  const commitRes = await fetch(`${BASE_URL}/inventory/${item.attire_id}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version: item.version,
      availability_status: 'committed',
      original_project_ref: 'proj-test-500',
    }),
  });

  if (!commitRes.ok) {
    console.error(`❌ Commit failed: ${commitRes.status}`);
    const body = await commitRes.text();
    console.error(body);
    return;
  }

  const committed = (await commitRes.json()) as { version: number };
  console.log(`✓ Committed item, version now ${committed.version}`);

  // Step 3: Release item
  console.log('\nAttempting release...');
  const releaseRes = await fetch(`${BASE_URL}/inventory/${item.attire_id}`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      version: committed.version,
      availability_status: 'free',
      original_project_ref: null,
    }),
  });

  console.log(`Release status: ${releaseRes.status}`);
  const releaseBody = await releaseRes.text();
  console.log(`Release body:`, releaseBody);

  if (releaseRes.ok) {
    console.log('✓ Release succeeded');
    // Cleanup
    const finalItem = JSON.parse(releaseBody) as { version: number };
    await fetch(`${BASE_URL}/inventory/${item.attire_id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    console.log('✓ Cleaned up test item');
  } else {
    console.error('❌ Release failed');
  }
}

main().finally(async () => { await cleanupCreated(); await pool.end(); }).catch(error => { console.error(error); process.exitCode = 1; });
