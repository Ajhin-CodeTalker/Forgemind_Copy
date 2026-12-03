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
  try {
    console.log('=== Verifying Migration 038 Schema Changes ===\n');
    
    // Check listing_consent_records table exists
    const tableCheck = await pool.query(`
      SELECT COUNT(*) AS cnt
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'listing_consent_records'
    `);
    console.log(`1. listing_consent_records table exists: ${tableCheck.rows[0].cnt === '1' ? '✓ YES' : '❌ NO'}`);
    
    // Check listings.consent_record_id column
    const consentColCheck = await pool.query(`
      SELECT data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'listings' AND column_name = 'consent_record_id'
    `);
    console.log(`2. listings.consent_record_id column exists: ${consentColCheck.rows.length > 0 ? '✓ YES' : '❌ NO'}`);
    if (consentColCheck.rows.length > 0) {
      console.log(`   - Type: ${consentColCheck.rows[0].data_type}, Nullable: ${consentColCheck.rows[0].is_nullable}`);
    }
    
    // Check structured_offers.not_owned_acknowledged columns
    const notOwnedCols = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'structured_offers' AND column_name LIKE 'not_owned_%'
      ORDER BY column_name
    `);
    console.log(`3. structured_offers not_owned columns: ${notOwnedCols.rows.length === 2 ? '✓ YES (2 columns)' : `❌ Found ${notOwnedCols.rows.length}`}`);
    notOwnedCols.rows.forEach(r => {
      console.log(`   - ${r.column_name}: ${r.data_type}, Nullable: ${r.is_nullable}`);
    });
    
    // Check constraints on listings
    const constraints = await pool.query(`
      SELECT con.conname, con.contype, 
             pg_get_constraintdef(con.oid) AS definition,
             con.convalidated
      FROM pg_constraint con
      JOIN pg_class rel ON rel.oid = con.conrelid
      JOIN pg_namespace nsp ON nsp.oid = connamespace
      WHERE nsp.nspname = 'public'
        AND rel.relname = 'listings'
        AND con.conname IN ('chk_sell_only_requires_item', 'chk_not_owned_trade_requires_consent')
      ORDER BY con.conname
    `);
    console.log(`\n4. CHECK constraints on listings: ${constraints.rows.length === 2 ? '✓ YES (2 constraints)' : `❌ Found ${constraints.rows.length}`}`);
    constraints.rows.forEach(r => {
      console.log(`   - ${r.conname}:`);
      console.log(`     Type: ${r.contype}, Validated: ${r.convalidated ? 'YES' : 'NO (NOT VALID)'}`);
    });
    
    // Check FK constraint on listing_consent_records.listing_id
    const fkCheck = await pool.query(`
      SELECT con.conname,
             con.condeferrable AS deferrable,
             con.condeferred AS initially_deferred,
             pg_get_constraintdef(con.oid) AS definition
      FROM pg_constraint con
      JOIN pg_class rel ON rel.oid = con.conrelid
      JOIN pg_namespace nsp ON nsp.oid = connamespace
      WHERE nsp.nspname = 'public'
        AND rel.relname = 'listing_consent_records'
        AND con.contype = 'f'
        AND pg_get_constraintdef(con.oid) LIKE '%listing_id%'
    `);
    console.log(`\n5. listing_consent_records FK to listings: ${fkCheck.rows.length > 0 ? '✓ YES' : '❌ NO'}`);
    if (fkCheck.rows.length > 0) {
      const fk = fkCheck.rows[0];
      console.log(`   - Constraint: ${fk.conname}`);
      console.log(`   - Deferrable: ${fk.deferrable ? 'YES' : 'NO'}`);
      console.log(`   - Initially Deferred: ${fk.initially_deferred ? 'YES' : 'NO'}`);
    }
    
    console.log('\n=== Verification Complete ===\n');
    
    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
