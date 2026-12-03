// Read-only JSON backup for the trade-2b migration. No row contents are logged.
const fs = require('fs');
const path = require('path');
const os = require('os');
require('dotenv').config();
const { Client } = require('pg');

async function main() {
  for (const name of ['DB_NAME', 'DB_USER', 'DB_PASSWORD']) {
    if (!process.env[name]) throw new Error(`Missing required environment variable ${name}`);
  }
  const client = new Client({host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD, ssl: process.env.DB_SSL === 'true' ? {rejectUnauthorized: true} : undefined});
  const directory = path.join(os.homedir(), 'ForgeMind-backups', `trade2b-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  const quote = name => `"${name.replace(/"/g, '""')}"`;
  let transaction = false;
  try {
    await client.connect();
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
    transaction = true;
    const tables = (await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY table_name")).rows;
    fs.mkdirSync(directory, {recursive: true});
    const manifest = {created_at: new Date().toISOString(), tables: []};
    for (const {table_name: name} of tables) {
      const table = `public.${quote(name)}`;
      const count = Number((await client.query(`SELECT count(*) AS n FROM ${table}`)).rows[0].n);
      const rows = (await client.query(`SELECT * FROM ${table}`)).rows;
      if (rows.length !== count) throw new Error(`Export count mismatch for ${name}`);
      const file = `${Buffer.from(name).toString('hex')}.json`;
      fs.writeFileSync(path.join(directory, file), JSON.stringify(rows));
      manifest.tables.push({name, file, row_count: count});
    }
    for (const table of manifest.tables) {
      const count = Number((await client.query(`SELECT count(*) AS n FROM public.${quote(table.name)}`)).rows[0].n);
      if (count !== table.row_count) throw new Error(`Recount mismatch for ${table.name}`);
    }
    fs.writeFileSync(path.join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2));
    await client.query('COMMIT');
    transaction = false;
    console.log(`Backup verified: ${manifest.tables.length} tables; ${directory}`);
  } finally {
    if (transaction) await client.query('ROLLBACK').catch(() => {});
    await client.end().catch(() => {});
  }
}
main().catch(error => { console.error(`Backup failed: ${error.message}`); process.exitCode = 1; });
