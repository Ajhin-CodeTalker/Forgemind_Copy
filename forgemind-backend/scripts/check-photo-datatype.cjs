const { query } = require('../dist/db');

async function main() {
  try {
    const rows = await query(`
      SELECT column_name, data_type, udt_name
      FROM information_schema.columns
      WHERE table_name = 'owned_attire' AND column_name = 'photo_urls'
    `);
    console.log('owned_attire.photo_urls schema:');
    console.log(JSON.stringify(rows[0], null, 2));
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();
