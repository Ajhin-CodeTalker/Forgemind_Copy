/**
 * List All Registered Users
 * Shows all user accounts in the database with their details
 */

import pg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '.env') });

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function listAllUsers() {
  try {
    console.log('📋 Fetching all registered users...\n');

    const result = await pool.query(`
      SELECT 
        user_id,
        email,
        display_name,
        seller_display_name,
        account_type,
        verification_status,
        is_holder_verified,
        is_seller,
        marketplace_registration_status,
        marketplace_role,
        created_at
      FROM users
      ORDER BY created_at DESC
    `);

    if (result.rows.length === 0) {
      console.log('❌ No users found in the database.');
      return;
    }

    console.log(`✅ Found ${result.rows.length} registered user(s):\n`);
    console.log('='.repeat(120));

    result.rows.forEach((user, index) => {
      console.log(`\n👤 User #${index + 1}`);
      console.log('─'.repeat(120));
      console.log(`User ID:              ${user.user_id}`);
      console.log(`Email:                ${user.email}`);
      console.log(`Display Name:         ${user.display_name || '(not set)'}`);
      console.log(`Seller Display Name:  ${user.seller_display_name || '(not set)'}`);
      console.log(`Account Type:         ${user.account_type}`);
      console.log(`Verification Status:  ${user.verification_status}`);
      console.log(`Holder Verified:      ${user.is_holder_verified ? '✅ Yes' : '❌ No'}`);
      console.log(`Is Seller:            ${user.is_seller ? '✅ Yes' : '❌ No'}`);
      console.log(`Marketplace Status:   ${user.marketplace_registration_status || '(not registered)'}`);
      console.log(`Marketplace Role:     ${user.marketplace_role || '(none)'}`);
      console.log(`Created At:           ${new Date(user.created_at).toLocaleString()}`);
      console.log('─'.repeat(120));
    });

    console.log('\n' + '='.repeat(120));
    console.log(`\n📊 Summary:`);
    console.log(`   Total Users:              ${result.rows.length}`);
    console.log(`   Verified Users:           ${result.rows.filter(u => u.verification_status === 'verified').length}`);
    console.log(`   Holder Verified:          ${result.rows.filter(u => u.is_holder_verified).length}`);
    console.log(`   Sellers:                  ${result.rows.filter(u => u.is_seller).length}`);
    console.log(`   Marketplace Participants: ${result.rows.filter(u => u.marketplace_registration_status === 'approved').length}`);
    
    // Group by account type
    const accountTypes = {};
    result.rows.forEach(u => {
      accountTypes[u.account_type] = (accountTypes[u.account_type] || 0) + 1;
    });
    
    console.log(`\n   By Account Type:`);
    Object.entries(accountTypes).forEach(([type, count]) => {
      console.log(`     - ${type}: ${count}`);
    });

  } catch (error) {
    console.error('❌ Error fetching users:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

listAllUsers()
  .then(() => {
    console.log('\n✅ Done!\n');
    process.exit(0);
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
