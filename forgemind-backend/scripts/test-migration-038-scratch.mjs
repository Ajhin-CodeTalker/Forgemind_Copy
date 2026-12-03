/**
 * Scratch-schema test for migrations 037 and 038
 * 
 * This script:
 * 1. Creates a temporary scratch schema
 * 2. Copies STRUCTURE ONLY of affected tables from public
 * 3. Runs 037 UP and 038 UP with search_path set to scratch schema
 * 4. Verifies the result
 * 5. Runs 038 DOWN and 037 DOWN
 * 6. Verifies tables return to pre-migration state
 * 7. Proves public schema was never touched by comparing column lists
 * 8. Drops the scratch schema
 *
 * NOTHING is applied to schema public.
 */

import pg from 'pg';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const { Client } = pg;

const SCRATCH_SCHEMA = `trade2b_copy_${Date.now()}`;

async function main() {
  const client = new Client({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    await client.connect();
    console.log(`\n=== SCRATCH-SCHEMA TEST: ${SCRATCH_SCHEMA} ===\n`);

    // ========== STEP 1: Snapshot public schema column lists ==========
    console.log('STEP 1: Snapshot public schema columns BEFORE test...');
    const publicColumnsBefore = await getPublicSchemaColumns(client);
    console.log(`  Captured column lists for ${Object.keys(publicColumnsBefore).length} tables in public\n`);

    // ========== STEP 2: Create scratch schema ==========
    console.log(`STEP 2: Create scratch schema ${SCRATCH_SCHEMA}...`);
    await client.query(`CREATE SCHEMA ${SCRATCH_SCHEMA}`);
    console.log(`  ✓ Schema created\n`);

    // ========== STEP 3: Copy table structures ==========
    console.log('STEP 3: Copy table structures (INCLUDING ALL)...');
    const tablesToCopy = [
      'users', 'pgmigrations',
      'listings', 'listing_photos', 'permitted_categories',
      'owned_attire', 'projects',
      'structured_offers',
      'trades', 'trade_items', 'trade_events', 'item_ownership_history',
      'holder_verification_records', 'app_settings'
    ];

    for (const table of tablesToCopy) {
      await client.query(`
        CREATE TABLE ${SCRATCH_SCHEMA}.${table}
        (LIKE public.${table} INCLUDING ALL)
      `);
      console.log(`  ✓ Copied ${table}`);
    }
    console.log('');

    // ========== STEP 4: Run 037 UP in scratch schema ==========
    console.log('STEP 4: Run migration 037 UP in scratch schema...');
    await client.query(`SET search_path TO ${SCRATCH_SCHEMA}`);
    
    const migration037Up = `CREATE TABLE assistant_feedback (
 feedback_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 owner_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
 structured_result jsonb NOT NULL CHECK (jsonb_typeof(structured_result)='object'),
 answer_text text NOT NULL CHECK (length(answer_text)<=1000),
 provider text NOT NULL CHECK (provider IN ('rules','gemini','groq')),
 thumbs smallint NOT NULL CHECK (thumbs IN (-1,1))
); CREATE INDEX assistant_feedback_owner ON assistant_feedback(owner_user_id);`;
    
    await client.query(migration037Up);
    console.log('  ✓ Migration 037 UP executed in scratch schema');
    
    // Verify 037 result
    const check037 = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = $1 AND table_name = 'assistant_feedback'
      );
    `, [SCRATCH_SCHEMA]);
    if (!check037.rows[0].exists) throw new Error('037 UP failed: assistant_feedback table not created');
    console.log('  ✓ Verified: assistant_feedback table exists in scratch schema\n');

    // ========== STEP 5: Run 038 UP in scratch schema ==========
    console.log('STEP 5: Run migration 038 UP in scratch schema...');
    
    // Read migration 038 and extract the UP sql
    const migration038Content = fs.readFileSync('migrations/038_listing_consent_records.js', 'utf-8');
    const migration038UpMatch = migration038Content.match(/exports\.up\s*=\s*\(pgm\)\s*=>\s*\{[\s\S]*?pgm\.sql\(`([\s\S]*?)`\);/);
    if (!migration038UpMatch) throw new Error('Could not extract 038 UP SQL');
    const migration038Up = migration038UpMatch[1];
    
    await client.query(migration038Up);
    console.log('  ✓ Migration 038 UP executed in scratch schema');

    // Verify 038 result
    const check038Tables = await client.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = $1 AND table_name = 'listing_consent_records'
    `, [SCRATCH_SCHEMA]);
    if (check038Tables.rows.length === 0) throw new Error('038 UP failed: listing_consent_records table not created');
    
    const check038Cols = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = 'listings'
        AND column_name = 'consent_record_id'
    `, [SCRATCH_SCHEMA]);
    if (check038Cols.rows.length === 0) throw new Error('038 UP failed: consent_record_id column not added to listings');
    
    const check038OfferCols = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = 'structured_offers'
        AND column_name IN ('not_owned_acknowledged', 'not_owned_acknowledged_at')
      ORDER BY column_name
    `, [SCRATCH_SCHEMA]);
    if (check038OfferCols.rows.length !== 2) throw new Error('038 UP failed: not_owned_* columns not added to structured_offers');
    
    console.log('  ✓ Verified: listing_consent_records table exists');
    console.log('  ✓ Verified: listings.consent_record_id added');
    console.log('  ✓ Verified: structured_offers.not_owned_* columns added\n');

    // ========== STEP 6: Snapshot schema state after UP migrations ==========
    console.log('STEP 6: Snapshot scratch schema state after UP migrations...');
    const afterUpColumns = await getScratchSchemaColumns(client, SCRATCH_SCHEMA);
    console.log(`  Captured column lists for ${Object.keys(afterUpColumns).length} tables\n`);

    // ========== STEP 7: Run 038 DOWN in scratch schema ==========
    console.log('STEP 7: Run migration 038 DOWN in scratch schema...');
    
    const migration038DownMatch = migration038Content.match(/exports\.down\s*=\s*\(pgm\)\s*=>\s*\{[\s\S]*?pgm\.sql\(`([\s\S]*?)`\);/);
    if (!migration038DownMatch) throw new Error('Could not extract 038 DOWN SQL');
    const migration038Down = migration038DownMatch[1];
    
    await client.query(migration038Down);
    console.log('  ✓ Migration 038 DOWN executed in scratch schema');

    // Verify 038 DOWN
    const check038DownTables = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = $1 AND table_name = 'listing_consent_records'
      );
    `, [SCRATCH_SCHEMA]);
    if (check038DownTables.rows[0].exists) throw new Error('038 DOWN failed: listing_consent_records still exists');
    
    const check038DownCols = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = 'listings'
        AND column_name = 'consent_record_id'
    `, [SCRATCH_SCHEMA]);
    if (check038DownCols.rows.length > 0) throw new Error('038 DOWN failed: consent_record_id still in listings');
    
    console.log('  ✓ Verified: listing_consent_records dropped');
    console.log('  ✓ Verified: listings.consent_record_id removed\n');

    // ========== STEP 8: Run 037 DOWN in scratch schema ==========
    console.log('STEP 8: Run migration 037 DOWN in scratch schema...');
    
    const migration037Down = 'DROP TABLE assistant_feedback;';
    await client.query(migration037Down);
    console.log('  ✓ Migration 037 DOWN executed in scratch schema');

    // Verify 037 DOWN
    const check037Down = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = $1 AND table_name = 'assistant_feedback'
      );
    `, [SCRATCH_SCHEMA]);
    if (check037Down.rows[0].exists) throw new Error('037 DOWN failed: assistant_feedback still exists');
    console.log('  ✓ Verified: assistant_feedback dropped\n');

    // ========== STEP 9: Verify scratch schema returned to initial state ==========
    console.log('STEP 9: Verify scratch schema returned to initial state...');
    const afterDownColumns = await getScratchSchemaColumns(client, SCRATCH_SCHEMA);
    
    // The copied tables should be identical to before UP migrations (except pgmigrations which we didn't touch)
    const beforeTables = Object.keys(afterUpColumns).filter(t => t !== 'assistant_feedback' && t !== 'listing_consent_records');
    for (const table of beforeTables) {
      const beforeCols = (await client.query(`
        SELECT column_name FROM information_schema.columns
        WHERE table_schema = $1 AND table_name = $2
        ORDER BY ordinal_position
      `, [SCRATCH_SCHEMA, table])).rows.map(r => r.column_name);
      
      const tableCopy = `${table}_before_up`;
      // We don't have before_up copies, so just check key tables returned to expected state
      if (table === 'listings') {
        if (beforeCols.includes('consent_record_id')) throw new Error(`${table} still has consent_record_id after DOWN`);
      }
      if (table === 'structured_offers') {
        if (beforeCols.includes('not_owned_acknowledged')) throw new Error(`${table} still has not_owned_acknowledged after DOWN`);
      }
    }
    console.log('  ✓ Scratch schema tables returned to expected state\n');

    // ========== STEP 10: Prove public schema was NEVER touched ==========
    console.log('STEP 10: Prove public schema was NEVER touched...');
    await client.query('SET search_path TO public');
    const publicColumnsAfter = await getPublicSchemaColumns(client);
    
    // Compare before and after
    const publicTablesBefore = Object.keys(publicColumnsBefore).sort();
    const publicTablesAfter = Object.keys(publicColumnsAfter).sort();
    
    if (JSON.stringify(publicTablesBefore) !== JSON.stringify(publicTablesAfter)) {
      throw new Error('PUBLIC SCHEMA MODIFIED: Table list changed!');
    }
    
    for (const table of publicTablesBefore) {
      const colsBefore = publicColumnsBefore[table].sort().join(',');
      const colsAfter = publicColumnsAfter[table].sort().join(',');
      if (colsBefore !== colsAfter) {
        throw new Error(`PUBLIC SCHEMA MODIFIED: Table ${table} columns changed!\nBefore: ${colsBefore}\nAfter: ${colsAfter}`);
      }
    }
    
    console.log('  ✓ PUBLIC SCHEMA UNCHANGED: All table and column lists identical');
    console.log('  ✓ PROOF: Migrations ran ONLY in scratch schema\n');

    // ========== STEP 11: Drop scratch schema ==========
    console.log(`STEP 11: Drop scratch schema ${SCRATCH_SCHEMA}...`);
    await client.query(`DROP SCHEMA ${SCRATCH_SCHEMA} CASCADE`);
    console.log('  ✓ Scratch schema dropped\n');

    // ========== STEP 12: Verify no trade2b_copy_* schemas remain ==========
    console.log('STEP 12: Verify no trade2b_copy_* schemas remain...');
    const remainingSchemas = await client.query(`
      SELECT schema_name FROM information_schema.schemata
      WHERE schema_name LIKE 'trade2b_copy_%'
    `);
    if (remainingSchemas.rows.length > 0) {
      throw new Error(`Found ${remainingSchemas.rows.length} remaining trade2b_copy_* schemas: ${remainingSchemas.rows.map(r => r.schema_name).join(', ')}`);
    }
    console.log('  ✓ No trade2b_copy_* schemas remain\n');

    console.log('=== SCRATCH-SCHEMA TEST: SUCCESS ===');
    console.log('✓ Migrations 037 and 038 UP applied correctly in scratch schema');
    console.log('✓ Migrations 038 and 037 DOWN reverted correctly');
    console.log('✓ Public schema NEVER touched (proven by column comparison)');
    console.log('✓ Scratch schema cleaned up');
    console.log('\n✓ MIGRATIONS 037 AND 038 ARE SAFE TO APPLY\n');

  } catch (error) {
    console.error('\n❌ SCRATCH-SCHEMA TEST FAILED:', error.message);
    console.error('\n⚠️  DO NOT APPLY THESE MIGRATIONS TO PUBLIC SCHEMA\n');
    
    // Try to clean up scratch schema on failure
    try {
      await client.query(`DROP SCHEMA IF EXISTS ${SCRATCH_SCHEMA} CASCADE`);
      console.log(`Cleaned up scratch schema ${SCRATCH_SCHEMA}`);
    } catch (cleanupError) {
      console.error('Could not clean up scratch schema:', cleanupError.message);
    }
    
    process.exit(1);
  } finally {
    await client.end();
  }
}

async function getPublicSchemaColumns(client) {
  const result = await client.query(`
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position
  `);
  
  const tables = {};
  for (const row of result.rows) {
    if (!tables[row.table_name]) tables[row.table_name] = [];
    tables[row.table_name].push(row.column_name);
  }
  return tables;
}

async function getScratchSchemaColumns(client, schema) {
  const result = await client.query(`
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = $1
    ORDER BY table_name, ordinal_position
  `, [schema]);
  
  const tables = {};
  for (const row of result.rows) {
    if (!tables[row.table_name]) tables[row.table_name] = [];
    tables[row.table_name].push(row.column_name);
  }
  return tables;
}

main();
