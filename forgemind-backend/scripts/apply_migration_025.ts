/**
 * Manually apply migration 025 SQL
 */

import { pool } from '../src/db';

async function main() {
  console.log('Applying migration 025...\n');

  try {
    // 1. Check if index already fixed
    console.log('1. Checking uq_listings_item_id_active...');
    const idxCheck = await pool.query(`
      SELECT pg_get_expr(ix.indpred, ix.indrelid) as predicate
      FROM pg_class t
      JOIN pg_index ix ON t.oid = ix.indrelid
      JOIN pg_class i ON i.oid = ix.indexrelid
      WHERE t.relname = 'listings' AND i.relname = 'uq_listings_item_id_active'
    `);
    if (idxCheck.rows[0]?.predicate) {
      console.log('   ✓ Index already has WHERE clause (fixed)\n');
    } else {
      console.log('   Fixing index...');
      await pool.query(`
        ALTER TABLE listings DROP CONSTRAINT IF EXISTS uq_listings_item_id_active;
        
        CREATE UNIQUE INDEX uq_listings_item_id_active 
        ON listings (item_id)
        WHERE listing_status = 'active' AND item_id IS NOT NULL;
      `);
      console.log('   ✓ Index fixed\n');
    }

    // 2. Change FK constraint
    console.log('2. Changing FK from SET NULL to RESTRICT...');
    await pool.query(`
      ALTER TABLE listings
        DROP CONSTRAINT IF EXISTS listings_item_id_fkey,
        ADD CONSTRAINT listings_item_id_fkey
          FOREIGN KEY (item_id) 
          REFERENCES owned_attire(attire_id) 
          ON DELETE RESTRICT;
      
      COMMENT ON CONSTRAINT listings_item_id_fkey ON listings IS
        'ON DELETE RESTRICT: items with any listings (active/sold/cancelled) cannot be deleted. '
        'This preserves listing history and prevents dangling references.';
    `);
    console.log('   ✓ FK changed to RESTRICT\n');

    // 3. Add scope column to existing app_settings table
    console.log('3. Adding scope column to app_settings...');
    await pool.query(`
      ALTER TABLE app_settings
        ADD COLUMN IF NOT EXISTS scope VARCHAR(50) NOT NULL DEFAULT 'global'
          CHECK (scope IN ('global', 'marketplace', 'trades', 'events'));
      
      CREATE INDEX IF NOT EXISTS idx_app_settings_scope ON app_settings(scope);
    `);
    console.log('   ✓ Scope column added\n');

    // 4. Seed settings
    console.log('4. Seeding marketplace settings...');
    await pool.query(`
      INSERT INTO app_settings (key, value, scope, version, updated_at, value_type, description)
      VALUES 
        ('tradable_item_statuses', '["free"]'::jsonb, 'marketplace', 1, NOW(), 'array', 'Item statuses that allow marketplace listing'),
        ('max_active_listings_per_item', '1'::jsonb, 'marketplace', 1, NOW(), 'number', 'Maximum active listings per inventory item'),
        ('nontradable_reason_messages', '{
          "committed": "This item is committed to a project",
          "reserved": "This item is reserved for a trade",
          "listed": "This item is already listed"
        }'::jsonb, 'marketplace', 1, NOW(), 'object', 'User-facing messages for non-tradable items')
      ON CONFLICT (key) DO NOTHING;
    `);
    console.log('   ✓ Settings seeded\n');

    // 5. Add reserved status
    console.log('5. Adding "reserved" status to owned_attire...');
    await pool.query(`
      DO $$ 
      BEGIN
        IF EXISTS (
          SELECT 1 FROM pg_constraint 
          WHERE conname = 'owned_attire_availability_status_check'
        ) THEN
          ALTER TABLE owned_attire DROP CONSTRAINT owned_attire_availability_status_check;
        END IF;
        
        ALTER TABLE owned_attire
          ADD CONSTRAINT owned_attire_availability_status_check
          CHECK (availability_status IN ('free', 'committed', 'reserved'));
      END $$;
      
      COMMENT ON COLUMN owned_attire.availability_status IS
        'Item availability: free (tradable), committed (project-locked), reserved (trade-locked for M2b). '
        'Listed status is DERIVED from active listing existence, not stored here.';
    `);
    console.log('   ✓ Reserved status added\n');

    // 6. Record migration
    console.log('6. Recording in pgmigrations...');
    const exists = await pool.query(`SELECT 1 FROM pgmigrations WHERE name = '025_m2a_listing_inventory_link'`);
    if (exists.rows.length === 0) {
      await pool.query(`INSERT INTO pgmigrations (name, run_on) VALUES ('025_m2a_listing_inventory_link', NOW())`);
      console.log('   ✓ Migration recorded\n');
    } else {
      console.log('   ✓ Already recorded\n');
    }

    console.log('✅ Migration 025 applied successfully!');

  } catch (err: any) {
    console.error('❌ Error applying migration:', err.message);
    throw err;
  } finally {
    await pool.end();
  }
}

main().catch(console.error);
