// Check if listing_consent_records exists and what columns listings has
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Client } = pg;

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
    
    // Check if listing_consent_records exists
    const consentTableResult = await client.query(`
      SELECT EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_schema = 'public' AND table_name = 'listing_consent_records'
      );
    `);
    console.log('listing_consent_records table exists:', consentTableResult.rows[0].exists);
    
    // Check listings columns related to trade-2b
    const listingsColsResult = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'listings'
        AND column_name IN ('listing_type', 'inventory_item_id', 'consent_record_id', 'item_id', 'post_type', 'transaction_type')
      ORDER BY column_name;
    `);
    
    console.log('\nlistings columns (related to trade-2b):');
    if (listingsColsResult.rows.length === 0) {
      console.log('  NONE OF THE TARGET COLUMNS FOUND');
    } else {
      listingsColsResult.rows.forEach(c => {
        console.log(`  ${c.column_name}: ${c.data_type} ${c.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
    }
    
    // Check structured_offers for not_owned acknowledgement columns
    const offersColsResult = await client.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'structured_offers'
        AND column_name IN ('not_owned_acknowledged', 'not_owned_acknowledged_at')
      ORDER BY column_name;
    `);
    
    console.log('\nstructured_offers columns (not_owned ack):');
    if (offersColsResult.rows.length === 0) {
      console.log('  MISSING - need to add');
    } else {
      offersColsResult.rows.forEach(c => {
        console.log(`  ${c.column_name}: ${c.data_type} ${c.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
      });
    }
    
  } finally {
    await client.end();
  }
}

main().catch(err => {
  console.error('Check failed:', err.message);
  process.exit(1);
});
