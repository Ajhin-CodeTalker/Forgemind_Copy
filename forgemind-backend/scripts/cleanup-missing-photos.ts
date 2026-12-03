/**
 * Cleanup script to remove photo_urls references to files that don't exist on disk
 * Run with: npm run cleanup-missing-photos
 */

import * as fs from 'fs';
import * as path from 'path';
import { query } from '../src/db';

const UPLOADS_DIR = path.join(__dirname, '../private/inventory-photos');

async function cleanupMissingPhotos() {
  console.log('[Cleanup] Starting photo reference cleanup...');
  
  const rows = await query<{ attire_id: string; user_id: string; photo_urls: string[] }>(
    `SELECT attire_id, user_id, photo_urls FROM owned_attire WHERE photo_urls != '[]'::jsonb`
  );
  
  console.log(`[Cleanup] Checking ${rows.length} items with photos...`);
  
  let fixedCount = 0;
  let totalRemoved = 0;
  
  for (const row of rows) {
    const validUrls: string[] = [];
    const invalidUrls: string[] = [];
    
    for (const url of row.photo_urls) {
      if (!url) continue;
      
      // Check /inventory/photos/ format
      const match = /^\/inventory\/photos\/([0-9a-f-]+\.(jpg|png|webp))$/i.exec(url);
      if (match) {
        const filename = match[1];
        const filepath = path.join(UPLOADS_DIR, row.user_id, filename);
        
        try {
          await fs.promises.access(filepath);
          validUrls.push(url);
        } catch {
          console.log(`[Cleanup] Missing file for ${row.attire_id}: ${url}`);
          invalidUrls.push(url);
        }
      } else {
        // Keep non-standard URLs (legacy, data URIs, etc.)
        validUrls.push(url);
      }
    }
    
    if (invalidUrls.length > 0) {
      console.log(`[Cleanup] Fixing ${row.attire_id}: removing ${invalidUrls.length} invalid references`);
      await query(
        `UPDATE owned_attire SET photo_urls = $1 WHERE attire_id = $2`,
        [JSON.stringify(validUrls), row.attire_id]
      );
      fixedCount++;
      totalRemoved += invalidUrls.length;
    }
  }
  
  console.log(`[Cleanup] Complete! Fixed ${fixedCount} items, removed ${totalRemoved} invalid photo references`);
}

cleanupMissingPhotos().catch(error => {
  console.error('[Cleanup] Error:', error);
  process.exit(1);
});
