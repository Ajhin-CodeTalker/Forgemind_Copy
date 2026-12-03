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
    // Check (a): Sell-only with no item_id
    const resA = await pool.query(`
      SELECT listing_id, post_type, transaction_type, listing_status
      FROM listings
      WHERE post_type = 'sell'
        AND transaction_type = 'buy'
        AND item_id IS NULL
      ORDER BY listing_id
    `);
    
    console.log('=== CHECK (a): chk_sell_only_requires_item ===');
    console.log('Sell-only (post_type=sell, transaction_type=buy) with item_id IS NULL:');
    console.log('COUNT:', resA.rows.length);
    if (resA.rows.length > 0) {
      console.log('Violating rows:');
      resA.rows.forEach(r => {
        console.log(`  listing_id: ${r.listing_id}, post_type: ${r.post_type}, transaction_type: ${r.transaction_type}, status: ${r.listing_status}`);
      });
    }
    console.log();
    
    // Check (b): Trade/Both with no item_id (consent_record_id doesn't exist yet)
    const resB = await pool.query(`
      SELECT listing_id, post_type, transaction_type, listing_status
      FROM listings
      WHERE item_id IS NULL
        AND (post_type = 'trade' OR transaction_type IN ('trade', 'both'))
      ORDER BY listing_id
    `);
    
    console.log('=== CHECK (b): chk_not_owned_trade_requires_consent ===');
    console.log('Trade/Both (post_type=trade OR transaction_type IN (trade,both)) with item_id IS NULL:');
    console.log('COUNT:', resB.rows.length);
    console.log('(consent_record_id column does not exist yet, so all such rows would need consent)');
    if (resB.rows.length > 0) {
      console.log('Rows that will need consent_record_id:');
      resB.rows.forEach(r => {
        console.log(`  listing_id: ${r.listing_id}, post_type: ${r.post_type}, transaction_type: ${r.transaction_type}, status: ${r.listing_status}`);
      });
    }
    
    await pool.end();
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
