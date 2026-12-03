const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  try {
    // Check data type of photo_urls
    const schemaRes = await pool.query(`
      SELECT column_name, data_type, udt_name
      FROM information_schema.columns
      WHERE table_name = 'owned_attire' AND column_name = 'photo_urls'
    `);
    console.log('\n=== owned_attire.photo_urls schema ===');
    console.log(schemaRes.rows[0]);
    
    // Check Sample123 listing
    const listingRes = await pool.query(`
      SELECT l.listing_id, l.title, l.item_id, l.status,
             oa.attire_id, oa.photo_urls, 
             pg_typeof(oa.photo_urls) as photo_urls_type,
             COALESCE(array_length(oa.photo_urls, 1), 0) as photo_count
      FROM listings l
      LEFT JOIN owned_attire oa ON oa.attire_id = l.item_id
      WHERE l.listing_id = '7d6319ee-7a7e-4189-aba9-af31a6a49044'
    `);
    console.log('\n=== Sample123 listing ===');
    console.log(listingRes.rows[0]);
    
    if (listingRes.rows[0]?.item_id) {
      // Check the item directly
      const itemRes = await pool.query(`
        SELECT attire_id, photo_urls, pg_typeof(photo_urls) as photo_urls_type,
               COALESCE(array_length(photo_urls, 1), 0) as photo_count
        FROM owned_attire
        WHERE attire_id = $1
      `, [listingRes.rows[0].item_id]);
      console.log('\n=== Item details ===');
      console.log(itemRes.rows[0]);
    }
    
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await pool.end();
  }
}

main();
