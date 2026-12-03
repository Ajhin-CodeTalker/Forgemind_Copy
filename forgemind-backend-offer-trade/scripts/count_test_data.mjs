import { query } from '../dist/db.js';

async function main() {
  const tables = [
    { name: 'listings', pattern: 'M1TEST_%' },
    { name: 'listings', pattern: 'M1B1_%' },
    { name: 'trades', pattern: 'M1TEST_%' },
    { name: 'structured_offers', pattern: 'M1TEST_%' },
    { name: 'offer_items', pattern: 'M1TEST_%' },
    { name: 'owned_attire', pattern: 'M1TEST_%' }
  ];

  for (const t of tables) {
    const colName = t.name === 'trades' ? 'listing_name' : 'name';
    const sql = `SELECT COUNT(*) AS count FROM ${t.name} WHERE ${colName} LIKE $1`;
    try {
      const rows = await query(sql, [`${t.pattern}`]);
      console.log(`${t.name} (${t.pattern}): ${rows[0].count}`);
    } catch (err) {
      console.log(`${t.name} (${t.pattern}): ERROR - ${err.message}`);
    }
  }

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
