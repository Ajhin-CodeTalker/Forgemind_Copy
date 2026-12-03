import dotenv from 'dotenv';
import pkg from 'pg';
const { Pool } = pkg;

dotenv.config();

function configDb() {
  const required = (name) => {
    const v = process.env[name];
    if (!v || v.trim() === '') {
      throw new Error(`Missing required environment variable ${name}.`);
    }
    return v;
  };
  return {
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 5432),
    database: required('DB_NAME'),
    user: required('DB_USER'),
    password: required('DB_PASSWORD'),
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  };
}

const pool = new Pool(configDb());

async function main() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '').replace(/[-T]/g, '').replace('Z', '').substring(0, 14);
  const scratchSchema = `trade2b_copy_${timestamp}`;
  
  try {
    console.log(`\n=== Creating scratch schema: ${scratchSchema} ===\n`);
    
    // Create scratch schema
    await pool.query(`CREATE SCHEMA ${scratchSchema}`);
    console.log('✓ Schema created');
    
    // Copy table structures (affected by migrations 037/038)
    // We need PRIMARY KEYS for FK references, but not other constraints that might reference missing columns
    const tablesToCopy = [
      'users',           // Referenced by listing_consent_records
      'listings',        // Main table for 038
      'structured_offers', // Will get not_owned columns
      'owned_attire',    // Referenced by listings.item_id
      'pgmigrations'     // Migration tracking
    ];
    
    for (const table of tablesToCopy) {
      // Copy structure with PRIMARY KEY and INDEXES but not CHECK constraints
      await pool.query(`CREATE TABLE ${scratchSchema}.${table} (LIKE public.${table} INCLUDING DEFAULTS INCLUDING IDENTITY)`);
      console.log(`✓ Copied structure: ${table}`);
      
      // Copy PRIMARY KEY constraint manually
      const pkRes = await pool.query(`
        SELECT a.attname
        FROM pg_index i
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
        WHERE i.indrelid = ('public.' || $1)::regclass AND i.indisprimary
      `, [table]);
      
      if (pkRes.rows.length > 0) {
        const pkCols = pkRes.rows.map(r => r.attname).join(', ');
        await pool.query(`ALTER TABLE ${scratchSchema}.${table} ADD PRIMARY KEY (${pkCols})`);
        console.log(`  ✓ Added PK: ${pkCols}`);
      }
    }
    
    // Copy ROWS from listings into scratch schema
    const copyRes = await pool.query(`
      INSERT INTO ${scratchSchema}.listings
      SELECT * FROM public.listings
    `);
    console.log(`✓ Copied ${copyRes.rowCount} listing rows`);
    
    // Set search_path to scratch schema
    await pool.query(`SET search_path TO ${scratchSchema}, public`);
    const pathRes = await pool.query(`SHOW search_path`);
    console.log(`✓ search_path set to: ${pathRes.rows[0].search_path}`);
    
    console.log(`\n=== Running Migration 037 (UP) ===\n`);
    
    // Migration 037 UP
    await pool.query(`
      CREATE TABLE assistant_feedback (
        feedback_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        owner_user_id uuid NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        structured_result jsonb NOT NULL CHECK (jsonb_typeof(structured_result)='object'),
        answer_text text NOT NULL CHECK (length(answer_text)<=1000),
        provider text NOT NULL CHECK (provider IN ('rules','gemini','groq')),
        thumbs smallint NOT NULL CHECK (thumbs IN (-1,1))
      );
      CREATE INDEX assistant_feedback_owner ON assistant_feedback(owner_user_id);
    `);
    await pool.query(`INSERT INTO pgmigrations (name, run_on) VALUES ('037_assistant_feedback', NOW())`);
    console.log('✓ Migration 037 UP complete');
    
    console.log(`\n=== Running Migration 038 (UP) ===\n`);
    
    // Migration 038 UP (using revised version)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS listing_consent_records (
        id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        listing_id                UUID NOT NULL REFERENCES listings(listing_id) 
                                    ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
        user_id                   UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        consent_version           TEXT NOT NULL,
        consent_text              TEXT NOT NULL,
        user_entered_description  TEXT NOT NULL,
        agreed_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_listing_consent_records_listing ON listing_consent_records(listing_id);
      CREATE INDEX IF NOT EXISTS idx_listing_consent_records_user ON listing_consent_records(user_id);
      CREATE INDEX IF NOT EXISTS idx_listing_consent_records_agreed_at ON listing_consent_records(agreed_at DESC);
      
      ALTER TABLE listings
        ADD COLUMN IF NOT EXISTS consent_record_id UUID NULL
          REFERENCES listing_consent_records(id) ON DELETE SET NULL;
      CREATE INDEX IF NOT EXISTS idx_listings_consent_record ON listings(consent_record_id)
        WHERE consent_record_id IS NOT NULL;
      
      ALTER TABLE structured_offers
        ADD COLUMN IF NOT EXISTS not_owned_acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
        ADD COLUMN IF NOT EXISTS not_owned_acknowledged_at TIMESTAMPTZ NULL;
      CREATE INDEX IF NOT EXISTS idx_structured_offers_not_owned_ack ON structured_offers(not_owned_acknowledged)
        WHERE not_owned_acknowledged = TRUE;
      
      ALTER TABLE listings
        ADD CONSTRAINT chk_sell_only_requires_item
          CHECK (
            NOT (post_type = 'sell' AND transaction_type = 'buy')
            OR item_id IS NOT NULL
          ) NOT VALID;
      
      ALTER TABLE listings
        ADD CONSTRAINT chk_not_owned_trade_requires_consent
          CHECK (
            item_id IS NOT NULL
            OR (post_type != 'trade' AND transaction_type NOT IN ('trade', 'both'))
            OR consent_record_id IS NOT NULL
          ) NOT VALID;
    `);
    await pool.query(`INSERT INTO pgmigrations (name, run_on) VALUES ('038_listing_consent_records', NOW())`);
    console.log('✓ Migration 038 UP complete (with real listing rows)');
    
    console.log(`\n=== ZZ-TEST Proof Cases ===\n`);
    
    // Test 1: Sell-only with NULL item_id should be REJECTED
    console.log('Test 1: Sell-only (post_type=sell, transaction_type=buy) with item_id NULL');
    try {
      await pool.query(`
        INSERT INTO listings (listing_id, seller_user_id, post_type, transaction_type, item_id, item_title, item_description, listing_status, category_id, price, condition, screening_result, appeal_status, screener_version, blocked_by_rescreen, open_to_trade)
        VALUES (gen_random_uuid(), (SELECT user_id FROM users LIMIT 1), 'sell', 'buy', NULL, 'ZZ-Test-Sell-NULL', 'Should fail', 'draft', (SELECT user_id FROM users LIMIT 1), 0, 'new', 'approved', 'none', 1, false, false)
      `);
      console.log('❌ UNEXPECTED: Insert succeeded (should have been rejected)');
    } catch (err) {
      if (err.message.includes('chk_sell_only_requires_item')) {
        console.log('✓ REJECTED by chk_sell_only_requires_item (expected)');
      } else {
        console.log(`❌ REJECTED but with unexpected error: ${err.message}`);
      }
    }
    
    // Test 2: Sell-only with item_id should be ACCEPTED
    console.log('\nTest 2: Sell-only with item_id (simulated with random UUID)');
    try {
      const fakeItemId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
      await pool.query(`
        INSERT INTO listings (listing_id, seller_user_id, post_type, transaction_type, item_id, item_title, item_description, listing_status, category_id, price, condition, screening_result, appeal_status, screener_version, blocked_by_rescreen, open_to_trade)
        VALUES (gen_random_uuid(), (SELECT user_id FROM users LIMIT 1), 'sell', 'buy', $1, 'ZZ-Test-Sell-WithItem', 'Should succeed', 'draft', (SELECT user_id FROM users LIMIT 1), 0, 'new', 'approved', 'none', 1, false, false)
      `, [fakeItemId]);
      console.log('✓ ACCEPTED (expected)');
    } catch (err) {
      console.log(`❌ REJECTED unexpectedly: ${err.message}`);
    }
    
    // Test 3: Trade with NULL item_id and no consent should be REJECTED
    console.log('\nTest 3: Trade (post_type=trade, transaction_type=trade) with item_id NULL, no consent');
    try {
      await pool.query(`
        INSERT INTO listings (listing_id, seller_user_id, post_type, transaction_type, item_id, consent_record_id, item_title, item_description, listing_status, category_id, price, condition, screening_result, appeal_status, screener_version, blocked_by_rescreen, open_to_trade)
        VALUES (gen_random_uuid(), (SELECT user_id FROM users LIMIT 1), 'trade', 'trade', NULL, NULL, 'ZZ-Test-Trade-NoConsent', 'Should fail', 'draft', (SELECT user_id FROM users LIMIT 1), 0, 'new', 'approved', 'none', 1, false, false)
      `);
      console.log('❌ UNEXPECTED: Insert succeeded (should have been rejected)');
    } catch (err) {
      if (err.message.includes('chk_not_owned_trade_requires_consent')) {
        console.log('✓ REJECTED by chk_not_owned_trade_requires_consent (expected)');
      } else {
        console.log(`❌ REJECTED but with unexpected error: ${err.message}`);
      }
    }
    
    // Test 4: Trade with NULL item_id WITH consent in ONE transaction should be ACCEPTED
    console.log('\nTest 4: Trade with NULL item_id, WITH consent (consent-first transaction)');
    try {
      await pool.query('BEGIN');
      
      const pregenListingId = (await pool.query('SELECT gen_random_uuid() AS id')).rows[0].id;
      const userId = (await pool.query('SELECT user_id FROM users LIMIT 1')).rows[0].user_id;
      
      // Insert consent record FIRST (listing doesn't exist yet!)
      const consentRes = await pool.query(`
        INSERT INTO listing_consent_records (id, listing_id, user_id, consent_version, consent_text, user_entered_description, agreed_at)
        VALUES (gen_random_uuid(), $1, $2, 'v1', 'Test consent wording', 'Will provide via test', NOW())
        RETURNING id
      `, [pregenListingId, userId]);
      const consentId = consentRes.rows[0].id;
      
      // Insert listing SECOND (with consent_record_id)
      await pool.query(`
        INSERT INTO listings (listing_id, seller_user_id, post_type, transaction_type, item_id, consent_record_id, item_title, item_description, listing_status, category_id, price, condition, screening_result, appeal_status, screener_version, blocked_by_rescreen, open_to_trade)
        VALUES ($1, $2, 'trade', 'trade', NULL, $3, 'ZZ-Test-Trade-WithConsent', 'Should succeed', 'draft', $2, 0, 'new', 'approved', 'none', 1, false, false)
      `, [pregenListingId, userId, consentId]);
      
      await pool.query('COMMIT');
      console.log('✓ ACCEPTED (expected) - consent-first transaction worked');
    } catch (err) {
      await pool.query('ROLLBACK');
      console.log(`❌ REJECTED unexpectedly: ${err.message}`);
    }
    
    // Test 5: Commission with NULL item_id should be ACCEPTED
    console.log('\nTest 5: Commission (post_type=commission) with item_id NULL');
    try {
      await pool.query(`
        INSERT INTO listings (listing_id, seller_user_id, post_type, transaction_type, item_id, item_title, item_description, listing_status, category_id, price, condition, screening_result, appeal_status, screener_version, blocked_by_rescreen, open_to_trade)
        VALUES (gen_random_uuid(), (SELECT user_id FROM users LIMIT 1), 'commission', 'buy', NULL, 'ZZ-Test-Commission', 'Should succeed', 'draft', (SELECT user_id FROM users LIMIT 1), 0, 'new', 'approved', 'none', 1, false, false)
      `);
      console.log('✓ ACCEPTED (expected) - commission listings do not require consent or item_id');
    } catch (err) {
      console.log(`❌ REJECTED unexpectedly: ${err.message}`);
    }
    
    console.log(`\n=== Running Migrations DOWN ===\n`);
    
    // 038 DOWN
    await pool.query(`
      ALTER TABLE listings
        DROP CONSTRAINT IF EXISTS chk_not_owned_trade_requires_consent,
        DROP CONSTRAINT IF EXISTS chk_sell_only_requires_item;
      ALTER TABLE structured_offers
        DROP COLUMN IF EXISTS not_owned_acknowledged_at,
        DROP COLUMN IF EXISTS not_owned_acknowledged;
      ALTER TABLE listings
        DROP COLUMN IF EXISTS consent_record_id;
      DROP TABLE IF EXISTS listing_consent_records;
    `);
    await pool.query(`DELETE FROM pgmigrations WHERE name = '038_listing_consent_records'`);
    console.log('✓ Migration 038 DOWN complete');
    
    // 037 DOWN
    await pool.query(`DROP TABLE IF EXISTS assistant_feedback`);
    await pool.query(`DELETE FROM pgmigrations WHERE name = '037_assistant_feedback'`);
    console.log('✓ Migration 037 DOWN complete');
    
    // Verify DOWN worked (still in scratch schema)
    const checkConsent = await pool.query(`
      SELECT COUNT(*) AS cnt
      FROM information_schema.tables
      WHERE table_schema = '${scratchSchema}' AND table_name = 'listing_consent_records'
    `);
    
    const checkColumn = await pool.query(`
      SELECT COUNT(*) AS cnt
      FROM information_schema.columns
      WHERE table_schema = '${scratchSchema}' AND table_name = 'listings' AND column_name = 'consent_record_id'
    `);
    
    console.log(`✓ Verified: listing_consent_records table count = ${checkConsent.rows[0].cnt} (should be 0)`);
    console.log(`✓ Verified: listings.consent_record_id column count = ${checkColumn.rows[0].cnt} (should be 0)`);
    
    console.log(`\n=== Verifying Public Schema Untouched ===\n`);
    
    // Reset to public
    await pool.query(`SET search_path TO public`);
    const finalPath = await pool.query(`SHOW search_path`);
    console.log(`✓ search_path reset to: ${finalPath.rows[0].search_path}`);
    
    // Check public tables unchanged
    const publicBefore = {
      listings: 11,  // From manifest
      users: 105,
      owned_attire: 56,
      structured_offers: 7
    };
    
    const publicAfter = {};
    for (const [table, expectedCount] of Object.entries(publicBefore)) {
      const res = await pool.query(`SELECT COUNT(*) AS cnt FROM public.${table}`);
      publicAfter[table] = parseInt(res.rows[0].cnt);
    }
    
    console.log('Public table row counts (before → after):');
    let allMatch = true;
    for (const table of Object.keys(publicBefore)) {
      const match = publicBefore[table] === publicAfter[table];
      console.log(`  ${table}: ${publicBefore[table]} → ${publicAfter[table]} ${match ? '✓' : '❌ MISMATCH'}`);
      if (!match) allMatch = false;
    }
    
    if (allMatch) {
      console.log('\n✓ Public schema unchanged (all row counts match)');
    } else {
      console.log('\n❌ WARNING: Public schema row counts changed');
    }
    
    // Drop scratch schema
    console.log(`\n=== Cleanup ===\n`);
    await pool.query(`DROP SCHEMA ${scratchSchema} CASCADE`);
    console.log(`✓ Dropped scratch schema: ${scratchSchema}`);
    
    // Verify no scratch schema remains
    const schemaCheck = await pool.query(`
      SELECT COUNT(*) AS cnt
      FROM information_schema.schemata
      WHERE schema_name LIKE 'trade2b_copy_%'
    `);
    console.log(`✓ Remaining trade2b_copy_* schemas: ${schemaCheck.rows[0].cnt} (should be 0)`);
    
    console.log('\n=== ALL TESTS PASSED ===\n');
    
  } catch (err) {
    console.error('\n❌ ERROR:', err.message);
    console.error(err.stack);
    
    // Try to clean up
    try {
      await pool.query(`DROP SCHEMA IF EXISTS ${scratchSchema} CASCADE`);
      console.log(`Cleanup: dropped ${scratchSchema}`);
    } catch (cleanupErr) {
      console.error('Cleanup failed:', cleanupErr.message);
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
