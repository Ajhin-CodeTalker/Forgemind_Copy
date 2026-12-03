#!/usr/bin/env tsx
import { query } from '../dist/db.js';

async function inspect() {
  const cols = await query(`
    SELECT column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_name='listings' AND table_schema='public'
    ORDER BY ordinal_position
  `);
  
  console.log('=== LISTINGS COLUMNS ===');
  cols.forEach((c: any) => {
    const nullable = c.is_nullable === 'YES' ? 'NULL' : 'NOT NULL';
    const defaultVal = c.column_default ? ` DEFAULT ${c.column_default}` : '';
    console.log(`${c.column_name.padEnd(25)} ${c.data_type.padEnd(20)} ${nullable}${defaultVal}`);
  });
  
  // Check constraints
  const checks = await query(`
    SELECT conname, pg_get_constraintdef(oid) as definition
    FROM pg_constraint
    WHERE conrelid = 'listings'::regclass AND contype = 'c'
  `);
  
  console.log('\n=== CHECK CONSTRAINTS ===');
  checks.forEach((c: any) => console.log(`${c.conname}: ${c.definition}`));
  
  // Check FKs
  const fks = await query(`
    SELECT conname, pg_get_constraintdef(oid) as definition
    FROM pg_constraint
    WHERE conrelid = 'listings'::regclass AND contype = 'f'
  `);
  
  console.log('\n=== FOREIGN KEYS ===');
  fks.forEach((c: any) => console.log(`${c.conname}: ${c.definition}`));
}

inspect().catch(console.error);
