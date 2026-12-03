import 'dotenv/config';
import { query } from '../dist/db.js';

(async () => {
  console.log('=== STRUCTURED_OFFERS SCHEMA ===');
  const schema = await query(`
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'structured_offers'
    AND column_name IN ('offered_item_id', 'offer_id', 'proposer_user_id', 'offer_type')
    ORDER BY ordinal_position
  `);
  console.log(schema);

  console.log('\n=== FOREIGN KEYS ON offered_item_id ===');
  const fks = await query(`
    SELECT 
      tc.constraint_name, 
      kcu.column_name,
      ccu.table_name AS foreign_table_name,
      ccu.column_name AS foreign_column_name 
    FROM information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
    WHERE tc.table_name = 'structured_offers' 
    AND tc.constraint_type = 'FOREIGN KEY'
    AND kcu.column_name = 'offered_item_id'
  `);
  console.log(fks);

  console.log('\n=== OWNED_ATTIRE PRIMARY KEY ===');
  const pk = await query(`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_name = 'owned_attire' AND column_name IN ('attire_id', 'user_id', 'availability_status')
  `);
  console.log(pk);

  console.log('\n=== EXISTING OFFERS: offered_item_id ANALYSIS ===');
  const analysis = await query(`
    SELECT 
      COUNT(*) AS total_offers,
      COUNT(offered_item_id) AS offers_with_item
    FROM structured_offers
  `);
  console.log(analysis);

  const itemCheck = await query(`
    SELECT 
      so.offer_id,
      so.offered_item_id,
      CASE 
        WHEN l.listing_id IS NOT NULL THEN 'in listings'
        WHEN oa.attire_id IS NOT NULL THEN 'in owned_attire'
        ELSE 'in neither'
      END AS found_in
    FROM structured_offers so
    LEFT JOIN listings l ON l.listing_id = so.offered_item_id
    LEFT JOIN owned_attire oa ON oa.attire_id = so.offered_item_id
    WHERE so.offered_item_id IS NOT NULL
  `);
  console.log('\n=== WHERE EACH offered_item_id EXISTS ===');
  console.log(itemCheck);

  process.exit(0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
