// Read-only schema queries for migration 038 planning
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Client } = pg;

async function querySchema() {
  const client = new Client({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  try {
    await client.connect();
    
    // Get all tables in public schema
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE' 
      ORDER BY table_name
    `);
    
    console.log('\n=== ALL TABLES IN public SCHEMA ===');
    tablesResult.rows.forEach(r => console.log(r.table_name));
    
    // Focus tables for trade-2b
    const focusTables = [
      'trades', 'trade_items', 'trade_events', 'item_ownership_history',
      'owned_attire', 'structured_offers', 'offer_items', 'listings',
      'listing_photos', 'app_settings', 'holder_verification_records'
    ];
    
    for (const tableName of focusTables) {
      console.log(`\n\n=== TABLE: ${tableName} ===`);
      
      // Columns
      const colsResult = await client.query(`
        SELECT 
          column_name, data_type, character_maximum_length,
          is_nullable, column_default
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1
        ORDER BY ordinal_position
      `, [tableName]);
      
      console.log('\nCOLUMNS:');
      colsResult.rows.forEach(c => {
        const len = c.character_maximum_length ? `(${c.character_maximum_length})` : '';
        const nullable = c.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
        const def = c.column_default ? ` DEFAULT ${c.column_default}` : '';
        console.log(`  ${c.column_name}: ${c.data_type}${len} ${nullable}${def}`);
      });
      
      // Constraints
      const constraintsResult = await client.query(`
        SELECT
          tc.constraint_name, tc.constraint_type,
          kcu.column_name,
          ccu.table_name AS foreign_table_name,
          ccu.column_name AS foreign_column_name,
          cc.check_clause
        FROM information_schema.table_constraints tc
        LEFT JOIN information_schema.key_column_usage kcu
          ON tc.constraint_name = kcu.constraint_name
          AND tc.table_schema = kcu.table_schema
        LEFT JOIN information_schema.constraint_column_usage ccu
          ON tc.constraint_name = ccu.constraint_name
          AND tc.table_schema = ccu.table_schema
        LEFT JOIN information_schema.check_constraints cc
          ON tc.constraint_name = cc.constraint_name
        WHERE tc.table_schema = 'public' AND tc.table_name = $1
        ORDER BY tc.constraint_type, tc.constraint_name
      `, [tableName]);
      
      console.log('\nCONSTRAINTS:');
      constraintsResult.rows.forEach(c => {
        if (c.constraint_type === 'PRIMARY KEY') {
          console.log(`  PK: ${c.constraint_name} (${c.column_name})`);
        } else if (c.constraint_type === 'FOREIGN KEY') {
          console.log(`  FK: ${c.constraint_name} (${c.column_name} -> ${c.foreign_table_name}.${c.foreign_column_name})`);
        } else if (c.constraint_type === 'UNIQUE') {
          console.log(`  UNIQUE: ${c.constraint_name} (${c.column_name})`);
        } else if (c.constraint_type === 'CHECK') {
          console.log(`  CHECK: ${c.constraint_name} ${c.check_clause || ''}`);
        }
      });
      
      // Indexes
      const indexesResult = await client.query(`
        SELECT
          i.relname AS index_name,
          a.attname AS column_name,
          ix.indisunique AS is_unique
        FROM pg_class t
        JOIN pg_index ix ON t.oid = ix.indrelid
        JOIN pg_class i ON i.oid = ix.indexrelid
        JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(ix.indkey)
        WHERE t.relkind = 'r'
          AND t.relname = $1
          AND i.relname NOT LIKE '%_pkey'
        ORDER BY i.relname, a.attnum
      `, [tableName]);
      
      if (indexesResult.rows.length > 0) {
        console.log('\nINDEXES:');
        indexesResult.rows.forEach(idx => {
          const unique = idx.is_unique ? ' UNIQUE' : '';
          console.log(`  ${idx.index_name}${unique} (${idx.column_name})`);
        });
      }
    }
    
  } finally {
    await client.end();
  }
}

querySchema().catch(err => {
  console.error('Query failed:', err.message);
  process.exit(1);
});
