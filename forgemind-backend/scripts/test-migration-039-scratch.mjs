import 'dotenv/config';
import pg from 'pg';
import { config } from '../dist/config.js';

const { Pool } = pg;

const pool = new Pool({
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  user: config.db.user,
  password: config.db.password,
  ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
  max: 2,
});

async function main() {
  const client = await pool.connect();
  
  try {
    const timestamp = Date.now();
    const scratchSchema = `trade2b_fix_${timestamp}`;
    
    console.log(`\n=== CREATING SCRATCH SCHEMA: ${scratchSchema} ===`);
    await client.query(`CREATE SCHEMA ${scratchSchema}`);
    await client.query(`SET search_path TO ${scratchSchema}, public`);
    
    console.log('\n=== COPYING TABLE STRUCTURES AND DATA ===');
    
    // Copy users (for FK dependencies)
    await client.query(`
      CREATE TABLE ${scratchSchema}.users AS 
      SELECT * FROM public.users LIMIT 0
    `);
    await client.query(`
      ALTER TABLE ${scratchSchema}.users 
      ADD CONSTRAINT users_pkey PRIMARY KEY (user_id)
    `);
    
    // Copy owned_attire with structure (INCLUDING INDEXES includes PK)
    await client.query(`
      CREATE TABLE ${scratchSchema}.owned_attire (LIKE public.owned_attire INCLUDING DEFAULTS INCLUDING INDEXES)
    `);
    await client.query(`
      INSERT INTO ${scratchSchema}.owned_attire 
      SELECT * FROM public.owned_attire
    `);
    
    // Copy listings with structure
    await client.query(`
      CREATE TABLE ${scratchSchema}.listings (LIKE public.listings INCLUDING DEFAULTS INCLUDING INDEXES)
    `);
    await client.query(`
      INSERT INTO ${scratchSchema}.listings 
      SELECT * FROM public.listings
    `);
    
    // Copy structured_offers (NO INCLUDING CONSTRAINTS to avoid copying the FK we want to test)
    await client.query(`
      CREATE TABLE ${scratchSchema}.structured_offers AS SELECT * FROM public.structured_offers
    `);
    await client.query(`
      ALTER TABLE ${scratchSchema}.structured_offers 
        ADD CONSTRAINT structured_offers_pkey PRIMARY KEY (offer_id)
    `);
    
    // Add the ORIGINAL FK that migration 039 will change
    await client.query(`
      ALTER TABLE ${scratchSchema}.structured_offers
        ADD CONSTRAINT structured_offers_offered_item_id_fkey
        FOREIGN KEY (offered_item_id) REFERENCES ${scratchSchema}.listings(listing_id)
        ON DELETE SET NULL
    `);
    
    console.log(`✅ Copied structures and ${(await client.query(`SELECT COUNT(*) FROM ${scratchSchema}.structured_offers`)).rows[0].count} structured_offers rows`);
    
    // Capture BEFORE state
    console.log('\n=== BEFORE STATE (search_path set to scratch) ===');
    const beforePath = await client.query('SHOW search_path');
    console.log('search_path:', beforePath.rows[0].search_path);
    
    const beforeCols = await client.query(`
      SELECT column_name, ordinal_position 
      FROM information_schema.columns 
      WHERE table_schema = $1 AND table_name = 'structured_offers' 
      ORDER BY ordinal_position
    `, [scratchSchema]);
    console.log('structured_offers columns:', beforeCols.rows.map(r => r.column_name).join(', '));
    
    const beforeRows = await client.query(`SELECT COUNT(*) FROM ${scratchSchema}.structured_offers`);
    console.log('structured_offers row count:', beforeRows.rows[0].count);
    
    const beforeConstraints = await client.query(`
      SELECT constraint_name, constraint_type 
      FROM information_schema.table_constraints 
      WHERE table_schema = $1 AND table_name = 'structured_offers'
      ORDER BY constraint_name
    `, [scratchSchema]);
    console.log('structured_offers constraints:', beforeConstraints.rows.map(r => `${r.constraint_name}(${r.constraint_type})`).join(', '));
    
    // Run migration UP
    console.log('\n=== RUNNING MIGRATION 039 UP ===');
    await client.query(`
      ALTER TABLE ${scratchSchema}.structured_offers
        DROP CONSTRAINT structured_offers_offered_item_id_fkey
    `);
    await client.query(`
      ALTER TABLE ${scratchSchema}.structured_offers
        ADD CONSTRAINT structured_offers_offered_item_id_fkey
        FOREIGN KEY (offered_item_id) REFERENCES ${scratchSchema}.owned_attire(attire_id)
        ON DELETE SET NULL
        NOT VALID
    `);
    console.log('✅ Migration UP complete');
    
    // Capture AFTER UP state (using pg_catalog for accurate FK target)
    const afterUpConstraints = await client.query(`
      SELECT 
        con.conname AS constraint_name,
        att.attname AS column_name,
        nsp_foreign.nspname AS foreign_table_schema,
        cl_foreign.relname AS foreign_table_name,
        att_foreign.attname AS foreign_column_name
      FROM pg_constraint con
      JOIN pg_class cl ON con.conrelid = cl.oid
      JOIN pg_namespace nsp ON cl.relnamespace = nsp.oid
      JOIN pg_attribute att ON att.attrelid = cl.oid AND att.attnum = ANY(con.conkey)
      JOIN pg_class cl_foreign ON con.confrelid = cl_foreign.oid
      JOIN pg_namespace nsp_foreign ON cl_foreign.relnamespace = nsp_foreign.oid
      JOIN pg_attribute att_foreign ON att_foreign.attrelid = cl_foreign.oid AND att_foreign.attnum = ANY(con.confkey)
      WHERE nsp.nspname = $1
        AND cl.relname = 'structured_offers'
        AND con.contype = 'f'
        AND att.attname = 'offered_item_id'
    `, [scratchSchema]);
    
    if (afterUpConstraints.rows.length === 0) {
      throw new Error('❌ FK constraint not found after UP');
    }
    
    const fk = afterUpConstraints.rows[0];
    console.log(`✅ FK now points to: ${fk.foreign_table_schema}.${fk.foreign_table_name}(${fk.foreign_column_name})`);
    
    if (fk.foreign_table_name !== 'owned_attire' || fk.foreign_table_schema !== scratchSchema) {
      throw new Error(`❌ FK points to wrong target: ${fk.foreign_table_schema}.${fk.foreign_table_name}`);
    }
    
    // Run migration DOWN
    console.log('\n=== RUNNING MIGRATION 039 DOWN ===');
    await client.query(`
      ALTER TABLE ${scratchSchema}.structured_offers
        DROP CONSTRAINT structured_offers_offered_item_id_fkey
    `);
    await client.query(`
      ALTER TABLE ${scratchSchema}.structured_offers
        ADD CONSTRAINT structured_offers_offered_item_id_fkey
        FOREIGN KEY (offered_item_id) REFERENCES ${scratchSchema}.listings(listing_id)
        ON DELETE SET NULL
    `);
    console.log('✅ Migration DOWN complete');
    
    // Capture AFTER DOWN state (using pg_catalog)
    const afterDownConstraints = await client.query(`
      SELECT 
        con.conname AS constraint_name,
        att.attname AS column_name,
        nsp_foreign.nspname AS foreign_table_schema,
        cl_foreign.relname AS foreign_table_name,
        att_foreign.attname AS foreign_column_name
      FROM pg_constraint con
      JOIN pg_class cl ON con.conrelid = cl.oid
      JOIN pg_namespace nsp ON cl.relnamespace = nsp.oid
      JOIN pg_attribute att ON att.attrelid = cl.oid AND att.attnum = ANY(con.conkey)
      JOIN pg_class cl_foreign ON con.confrelid = cl_foreign.oid
      JOIN pg_namespace nsp_foreign ON cl_foreign.relnamespace = nsp_foreign.oid
      JOIN pg_attribute att_foreign ON att_foreign.attrelid = cl_foreign.oid AND att_foreign.attnum = ANY(con.confkey)
      WHERE nsp.nspname = $1
        AND cl.relname = 'structured_offers'
        AND con.contype = 'f'
        AND att.attname = 'offered_item_id'
    `, [scratchSchema]);
    
    const fkDown = afterDownConstraints.rows[0];
    console.log(`✅ FK restored to: ${fkDown.foreign_table_schema}.${fkDown.foreign_table_name}(${fkDown.foreign_column_name})`);
    
    if (fkDown.foreign_table_name !== 'listings' || fkDown.foreign_table_schema !== scratchSchema) {
      throw new Error(`❌ FK not restored to scratch.listings: ${fkDown.foreign_table_schema}.${fkDown.foreign_table_name}`);
    }
    
    // Verify public unchanged
    console.log('\n=== VERIFYING PUBLIC SCHEMA UNCHANGED ===');
    const publicCols = await client.query(`
      SELECT column_name, ordinal_position 
      FROM information_schema.columns 
      WHERE table_schema = 'public' AND table_name = 'structured_offers' 
      ORDER BY ordinal_position
    `);
    
    const publicRows = await client.query(`SELECT COUNT(*) FROM public.structured_offers`);
    
    const publicConstraints = await client.query(`
      SELECT constraint_name, constraint_type 
      FROM information_schema.table_constraints 
      WHERE table_schema = 'public' AND table_name = 'structured_offers'
      ORDER BY constraint_name
    `);
    
    console.log('public.structured_offers columns:', publicCols.rows.map(r => r.column_name).join(', '));
    console.log('public.structured_offers row count:', publicRows.rows[0].count);
    console.log('public.structured_offers constraints:', publicConstraints.rows.map(r => `${r.constraint_name}(${r.constraint_type})`).join(', '));
    
    // Compare (constraints may differ since we didn't copy all of them)
    const colsMatch = JSON.stringify(beforeCols.rows) === JSON.stringify(publicCols.rows);
    const rowsMatch = beforeRows.rows[0].count === publicRows.rows[0].count;
    
    if (colsMatch && rowsMatch) {
      console.log('✅ public.structured_offers UNCHANGED (columns and rows verified)');
    } else {
      throw new Error(`❌ public.structured_offers CHANGED: cols=${colsMatch}, rows=${rowsMatch}`);
    }
    
    // Drop scratch schema
    console.log(`\n=== DROPPING SCRATCH SCHEMA: ${scratchSchema} ===`);
    await client.query(`DROP SCHEMA ${scratchSchema} CASCADE`);
    console.log('✅ Scratch schema dropped');
    
    // Verify no scratch schemas remain
    const remainingSchemas = await client.query(`
      SELECT schema_name 
      FROM information_schema.schemata 
      WHERE schema_name LIKE 'trade2b_fix_%'
    `);
    
    if (remainingSchemas.rows.length > 0) {
      console.log('⚠️  Other scratch schemas exist:', remainingSchemas.rows.map(r => r.schema_name).join(', '));
    } else {
      console.log('✅ No trade2b_fix_* schemas remain');
    }
    
    console.log('\n=== TEST PASSED ===');
    
  } catch (err) {
    console.error('\n=== TEST FAILED ===');
    console.error(err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
