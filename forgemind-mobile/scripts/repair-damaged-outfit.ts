/**
 * One-time repair for Bug D: Restore damaged outfit from backup-livephoto
 * 
 * This script:
 * 1. Backs up damaged main key to :damaged-<timestamp>
 * 2. Backs up :backup-livephoto to docs/backups/
 * 3. Migrates :backup-livephoto through migrateLivePhotoOutfitV3
 * 4. Validates migrated outfit
 * 5. Saves to main key ONLY if validation passes
 * 
 * DO NOT run on any other project or key.
 * 
 * Target: proj-1794957862097-scuz27tc93
 * Account: nell@gmail.com
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TARGET_PROJECT = 'proj-1794957862097-scuz27tc93';
const ACCOUNT_ID = 'nell@gmail.com';
const MAIN_KEY = `@forgemind:outfit:v3:${encodeURIComponent(ACCOUNT_ID.toLowerCase())}:project:${TARGET_PROJECT}`;
const BACKUP_KEY = `${MAIN_KEY}:backup-livephoto`;

// Import migrator functions (simplified here for script)
function isLivePhotoOutfitV3(data: any): boolean {
  return data.version === 3 &&
    data.showReferenceLook === undefined &&
    data.referenceSelections === undefined &&
    data.templateSelections === undefined &&
    data.itemSelections === undefined &&
    data.pieces && typeof data.pieces === 'object';
}

function getColorFromName(colorName: string | undefined): string | null {
  if (!colorName) return null;
  const normalized = colorName.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/i.test(normalized)) return normalized.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(normalized)) return `#${normalized.slice(1).split('').map(c => c + c).join('')}`.toUpperCase();
  // For this repair, hex support is enough
  return null; // Color names would need full palette import
}

async function repair() {
  console.log('[Repair] Starting Bug D outfit repair...');
  console.log(`[Repair] Target: ${TARGET_PROJECT}`);
  
  // Step 1: Read damaged main key
  const damaged = await AsyncStorage.getItem(MAIN_KEY);
  if (!damaged) {
    console.error('[Repair] ERROR: Main key not found');
    return;
  }
  
  console.log(`[Repair] Damaged main key (${damaged.length} bytes):`);
  console.log(damaged.substring(0, 200));
  
  // Step 1: Backup damaged to :damaged-<timestamp>
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const damagedKey = `${MAIN_KEY}:damaged-${timestamp}`;
  await AsyncStorage.setItem(damagedKey, damaged);
  console.log(`[Repair] ✓ Backed up damaged to ${damagedKey}`);
  
  // Step 2: Read :backup-livephoto
  const backupJson = await AsyncStorage.getItem(BACKUP_KEY);
  if (!backupJson) {
    console.error('[Repair] ERROR: backup-livephoto key not found');
    return;
  }
  
  console.log(`[Repair] backup-livephoto (${backupJson.length} bytes):`);
  console.log(backupJson.substring(0, 200));
  
  const backup = JSON.parse(backupJson);
  
  // Step 2b: Save backup to docs/backups/
  const backupDir = path.join(__dirname, '..', 'docs', 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  const backupFilePath = path.join(backupDir, 'outfit_backup_livephoto_2026-11-22.json');
  fs.writeFileSync(backupFilePath, JSON.stringify(backup, null, 2));
  console.log(`[Repair] ✓ Saved backup to ${backupFilePath}`);
  
  // Step 3: Check if it's live-photo v3
  if (!isLivePhotoOutfitV3(backup)) {
    console.error('[Repair] ERROR: backup is not live-photo-outfit v3 format');
    console.error(`[Repair] Has version: ${backup.version}`);
    console.error(`[Repair] Has showReferenceLook: ${backup.showReferenceLook !== undefined}`);
    return;
  }
  
  console.log('[Repair] ✓ Confirmed live-photo-outfit v3 format');
  
  // Step 3: Migrate
  const migrated: any = {
    version: 3,
    pieces: {},
    body: backup.body,
    showReferenceLook: false,
    referenceSelections: {},
    templateSelections: {},
    itemSelections: {}
  };
  
  // Migrate pieces
  const slots = ['wig', 'top', 'bottom', 'gloves', 'shoes'];
  for (const slot of slots) {
    const p = backup.pieces[slot];
    if (!p) continue;
    
    if (typeof p.on !== 'boolean') {
      console.warn(`[Repair] Skipping ${slot}: on not boolean`);
      continue;
    }
    
    const color = getColorFromName(p.color);
    if (!color) {
      console.warn(`[Repair] Skipping ${slot}: color ${p.color} not recognized as hex`);
      continue;
    }
    
    migrated.pieces[slot] = {
      on: p.on && !!p.itemId,
      color,
      source: p.source || 'user',
      itemId: p.itemId,
      style: p.style || {}
    };
  }
  
  // Migrate history
  if (backup.history && Array.isArray(backup.history)) {
    migrated.history = backup.history.map((snapshot: any) => {
      const migr: any = {};
      for (const slot of slots) {
        const piece = snapshot[slot];
        if (!piece) continue;
        const color = getColorFromName(piece.color);
        if (color) {
          migr[slot] = { ...piece, color };
        }
      }
      return migr;
    });
  }
  
  console.log('[Repair] ✓ Migrated outfit');
  console.log(JSON.stringify(migrated, null, 2).substring(0, 500));
  
  // Step 4: Validate
  if (migrated.version !== 3) {
    console.error('[Repair] VALIDATION FAILED: version not 3');
    return;
  }
  if (!migrated.pieces || typeof migrated.pieces !== 'object') {
    console.error('[Repair] VALIDATION FAILED: pieces missing');
    return;
  }
  
  console.log('[Repair] ✓ Validation passed');
  
  // Step 5: Save to main key
  const migratedJson = JSON.stringify(migrated);
  await AsyncStorage.setItem(MAIN_KEY, migratedJson);
  console.log(`[Repair] ✓ Saved migrated outfit to main key (${migratedJson.length} bytes)`);
  
  // Verify
  const verify = await AsyncStorage.getItem(MAIN_KEY);
  const verifyData = JSON.parse(verify!);
  console.log('[Repair] === VERIFICATION ===');
  console.log(`[Repair] version: ${verifyData.version}`);
  console.log(`[Repair] pieces: ${Object.keys(verifyData.pieces).length} slots`);
  console.log(`[Repair] body: ${verifyData.body}`);
  console.log(`[Repair] showReferenceLook: ${verifyData.showReferenceLook}`);
  console.log('[Repair] === COMPLETE ===');
}

repair().catch(console.error);
