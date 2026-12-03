/**
 * Outfit Store - Pure functions for managing outfit state
 * 
 * COSTUME-4D-1: Shared outfit store for V2 costume pieces.
 * No React or AsyncStorage imports - designed for testing with injected storage.
 * Version: 3.3.0 - 2026-11-22 - Bug D: Write guard prevents incomplete outfit saves
 * Version: 3.2.0 - 2026-11-22 - Bug D: live-photo-outfit v3 migrator added
 * Version: 3.1.0 - 2026-11-22 - Bug D: Schema v3 verified compatible with live-photo-outfit
 */

import costumePiecesData from '../data/costumePieces.json' with { type: 'json' };
import colorNames from '../data/colorNames.json' with { type: 'json' };
import costumeStyles from '../data/costumeStyles.json' with { type: 'json' };
import palette from '../data/outfitPalette.json' with { type: 'json' };
import type { OwnedAttire } from '../types/owned-attire';
import type { SavedLook, LookPieces } from './savedLooks';
import { typeFromName } from './autoItemName';
import type { HairDescriptor } from './hairMaskDescriptor';

// Storage adapter interface for dependency injection
export interface StorageAdapter {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

// Outfit state structure (version 2)
export interface OutfitState {
  savedLooks?: SavedLook[];
  history?: LookPieces[];
  version: number;
  body?: 'male' | 'female';
  showReferenceLook?: boolean;
  referenceSelections?: Record<string, { template?: string; color?: string }>;
  templateSelections?: Record<string, { itemId: string; piece: { slot?: string; type: string; color?: string; style?: string; hairDescriptor?: HairDescriptor }; template?: string; color?: string; source?: 'auto' | 'user'; on?: boolean }>;
  itemSelections?: NonNullable<OutfitState['templateSelections']>;
  pieces: {
    [slot: string]: {
      on: boolean;
      color: string;
      colorTip?: string; // For gradient styles
      style?: Record<string, string>; // e.g., { sleeve: 'short', neckline: 'crew' }
      itemId?: string;
      source: 'user' | 'item' | 'suggestion';
    };
  };
}

// Scope types
export type OutfitScope = 
  | { type: 'body'; bodyType: 'male' | 'female'; accountId?: string }
  | { type: 'project'; projectId: string; accountId?: string };

/**
 * Validation error class with detailed failure information
 */
export class OutfitValidationError extends Error {
  constructor(check: string, field?: string) {
    const fieldMsg = field ? ` (field: ${field})` : '';
    super(`Saved outfit has an unsupported format (check: ${check}${fieldMsg}). It has not been overwritten.`);
    this.name = 'OutfitValidationError';
  }
}

/**
 * Validate outfit structure before saving
 * Throws OutfitValidationError if invalid
 */
function validateOutfit(outfit: any): void {
  if (outfit.version !== 3) {
    throw new OutfitValidationError('version missing or not 3');
  }
  
  if (!outfit.pieces || typeof outfit.pieces !== 'object' || Array.isArray(outfit.pieces)) {
    throw new OutfitValidationError('pieces missing or invalid');
  }
  
  if (outfit.body !== undefined && outfit.body !== 'male' && outfit.body !== 'female') {
    throw new OutfitValidationError('body type invalid', 'body');
  }
  
  if (outfit.showReferenceLook !== undefined && typeof outfit.showReferenceLook !== 'boolean') {
    throw new OutfitValidationError('showReferenceLook not boolean', 'showReferenceLook');
  }
  
  if (outfit.referenceSelections !== undefined) {
    if (!outfit.referenceSelections || typeof outfit.referenceSelections !== 'object' || Array.isArray(outfit.referenceSelections)) {
      throw new OutfitValidationError('referenceSelections invalid structure', 'referenceSelections');
    }
    for (const [key, value] of Object.entries(outfit.referenceSelections)) {
      const v = value as any;
      if (!v) throw new OutfitValidationError('referenceSelections entry null', `referenceSelections.${key}`);
      if (v.template !== undefined && typeof v.template !== 'string') {
        throw new OutfitValidationError('referenceSelections template not string', `referenceSelections.${key}.template`);
      }
      if (v.color !== undefined && !getColorFromName(v.color)) {
        throw new OutfitValidationError(`referenceSelections color '${v.color}' not a known color`, `referenceSelections.${key}.color`);
      }
    }
  }
  
  if (outfit.templateSelections !== undefined) {
    if (!outfit.templateSelections || typeof outfit.templateSelections !== 'object' || Array.isArray(outfit.templateSelections)) {
      throw new OutfitValidationError('templateSelections invalid structure', 'templateSelections');
    }
    for (const [key, value] of Object.entries(outfit.templateSelections)) {
      const v = value as any;
      if (!v) throw new OutfitValidationError('templateSelections entry null', `templateSelections.${key}`);
      if (typeof v.itemId !== 'string') {
        throw new OutfitValidationError('templateSelections itemId not string', `templateSelections.${key}.itemId`);
      }
      if (!v.piece || typeof v.piece.type !== 'string') {
        throw new OutfitValidationError('templateSelections piece.type missing', `templateSelections.${key}.piece.type`);
      }
    }
  }
  
  if (outfit.itemSelections !== undefined) {
    if (!outfit.itemSelections || typeof outfit.itemSelections !== 'object' || Array.isArray(outfit.itemSelections)) {
      throw new OutfitValidationError('itemSelections invalid structure', 'itemSelections');
    }
    for (const [key, value] of Object.entries(outfit.itemSelections)) {
      const v = value as any;
      if (!v) throw new OutfitValidationError('itemSelections entry null', `itemSelections.${key}`);
      if (typeof v.itemId !== 'string') {
        throw new OutfitValidationError('itemSelections itemId not string', `itemSelections.${key}.itemId`);
      }
      if (!v.piece || typeof v.piece.type !== 'string') {
        throw new OutfitValidationError('itemSelections piece.type missing', `itemSelections.${key}.piece.type`);
      }
    }
  }
  
  // Validate pieces
  for (const [slot, piece] of Object.entries(outfit.pieces)) {
    const p = piece as any;
    if (!p) throw new OutfitValidationError('piece is null', `pieces.${slot}`);
    if (typeof p.on !== 'boolean') {
      throw new OutfitValidationError('piece.on not boolean', `pieces.${slot}.on`);
    }
    if (!getColorFromName(p.color)) {
      throw new OutfitValidationError(`piece color '${p.color}' not a known color`, `pieces.${slot}.color`);
    }
    if (p.itemId !== undefined && typeof p.itemId !== 'string') {
      throw new OutfitValidationError('piece.itemId not string', `pieces.${slot}.itemId`);
    }
  }
  
  // Validate history
  if (outfit.history !== undefined) {
    if (!Array.isArray(outfit.history)) {
      throw new OutfitValidationError('history not array', 'history');
    }
    for (let i = 0; i < outfit.history.length; i++) {
      const snapshot = outfit.history[i];
      if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
        throw new OutfitValidationError(`history[${i}] invalid structure`, `history[${i}]`);
      }
      for (const [slot, piece] of Object.entries(snapshot)) {
        const p = piece as any;
        if (!p) throw new OutfitValidationError(`history[${i}] piece null`, `history[${i}].${slot}`);
        if (typeof p.on !== 'boolean') {
          throw new OutfitValidationError(`history[${i}] piece.on not boolean`, `history[${i}].${slot}.on`);
        }
        if (!getColorFromName(p.color)) {
          throw new OutfitValidationError(`history[${i}] piece color '${p.color}' invalid`, `history[${i}].${slot}.color`);
        }
        if (p.itemId !== undefined && typeof p.itemId !== 'string') {
          throw new OutfitValidationError(`history[${i}] piece.itemId not string`, `history[${i}].${slot}.itemId`);
        }
      }
    }
  }
  
  // Validate savedLooks
  if (outfit.savedLooks !== undefined) {
    if (!Array.isArray(outfit.savedLooks)) {
      throw new OutfitValidationError('savedLooks not array', 'savedLooks');
    }
    for (let i = 0; i < outfit.savedLooks.length; i++) {
      const look = outfit.savedLooks[i];
      if (!look) throw new OutfitValidationError(`savedLooks[${i}] is null`, `savedLooks[${i}]`);
      if (typeof look.id !== 'string') {
        throw new OutfitValidationError(`savedLooks[${i}] id not string`, `savedLooks[${i}].id`);
      }
      if (typeof look.name !== 'string' || !look.name.trim()) {
        throw new OutfitValidationError(`savedLooks[${i}] name empty`, `savedLooks[${i}].name`);
      }
      if (!look.pieces || typeof look.pieces !== 'object' || Array.isArray(look.pieces)) {
        throw new OutfitValidationError(`savedLooks[${i}] pieces invalid`, `savedLooks[${i}].pieces`);
      }
      for (const [slot, piece] of Object.entries(look.pieces)) {
        const p = piece as any;
        if (!p) throw new OutfitValidationError(`savedLooks[${i}] piece null`, `savedLooks[${i}].pieces.${slot}`);
        if (typeof p.on !== 'boolean') {
          throw new OutfitValidationError(`savedLooks[${i}] piece.on not boolean`, `savedLooks[${i}].pieces.${slot}.on`);
        }
        if (!getColorFromName(p.color)) {
          throw new OutfitValidationError(`savedLooks[${i}] piece color '${p.color}' invalid`, `savedLooks[${i}].pieces.${slot}.color`);
        }
        if (p.itemId !== undefined && typeof p.itemId !== 'string') {
          throw new OutfitValidationError(`savedLooks[${i}] piece.itemId not string`, `savedLooks[${i}].pieces.${slot}.itemId`);
        }
      }
    }
  }
}

/**
 * Generate storage key from scope
 */
export function getScopeKey(scope: OutfitScope): string {
  if (scope.type === 'body') {
    return 'wardrobe'; // A body change must not change the worn outfit.
  } else {
    return `project:${scope.projectId}`;
  }
}

/**
 * Generate full storage key
 */
export function getStorageKey(scope: OutfitScope): string {
  if (!scope.accountId?.trim()) throw new Error('Sign in to save a worn outfit.');
  return `@forgemind:outfit:v3:${encodeURIComponent(scope.accountId.trim().toLowerCase())}:${getScopeKey(scope)}`;
}

/**
 * Get all available slots from costumePieces.json
 */
export function getAvailableSlots(): string[] {
  return getSlotDefinitions().map(p => p.id);
}

export function getSlotDefinitions() {
  return costumePiecesData.pieces.filter(p => !('supported' in p) || p.supported !== false);
}

/**
 * Get default color for a slot
 */
export function getSlotDefaultColor(slot: string): string {
  const piece = costumePiecesData.pieces.find(p => p.id === slot);
  return piece?.defaultColor || '#FFFFFF';
}

/**
 * Get default styles for a slot
 */
export function getSlotDefaultStyles(slot: string): Record<string, string> {
  const styles: Record<string, string> = {};
  const slotStyles = (costumeStyles as any)[slot];
  
  if (slotStyles) {
    for (const [styleKey, styleDef] of Object.entries(slotStyles)) {
      if (styleKey !== 'config' && typeof styleDef === 'object' && styleDef !== null) {
        const def = styleDef as { default?: string };
        if (def.default) {
          styles[styleKey] = def.default;
        }
      }
    }
  }
  
  return styles;
}

/**
 * Create empty outfit with all pieces off
 */
export function createEmptyOutfit(): OutfitState {
  const pieces: OutfitState['pieces'] = {};
  
  for (const slot of getAvailableSlots()) {
    pieces[slot] = {
      on: false,
      color: getSlotDefaultColor(slot),
      style: getSlotDefaultStyles(slot),
      source: 'user'
    };
  }
  
  return {
    version: 3,
    pieces
  };
}

/**
 * Convert old outfit versions to v3
 */
function convertToV3(data: any): OutfitState | null {
  // Version 1 or 2: simple pieces structure without body/reference/template fields
  if ((data.version === 1 || data.version === 2) && data.pieces && typeof data.pieces === 'object') {
    const outfit = createEmptyOutfit();
    for (const slot of getAvailableSlots()) {
      const p = data.pieces[slot];
      if (!p || typeof p !== 'object') continue;
      if (typeof p.on !== 'boolean') continue;
      const color = getColorFromName(p.color);
      if (!color) continue;
      if (p.itemId !== undefined && typeof p.itemId !== 'string') continue;
      outfit.pieces[slot] = {
        ...outfit.pieces[slot],
        on: p.on && !!p.itemId,
        color,
        itemId: p.itemId,
        source: p.source === 'item' || p.source === 'suggestion' ? p.source : 'user',
        colorTip: typeof p.colorTip === 'string' ? p.colorTip : undefined,
        style: p.style && typeof p.style === 'object' && !Array.isArray(p.style) ? p.style : getSlotDefaultStyles(slot)
      };
    }
    // Preserve savedLooks and history if valid
    const validPieces = (pieces: LookPieces) => pieces && typeof pieces === 'object' && !Array.isArray(pieces) &&
      Object.entries(pieces).every(([slot, piece]) => getAvailableSlots().includes(slot) && piece && typeof piece.on === 'boolean' &&
        !!getColorFromName(piece.color) && (piece.itemId === undefined || typeof piece.itemId === 'string'));
    if (data.savedLooks && Array.isArray(data.savedLooks)) {
      const converted = data.savedLooks.filter((look: any) =>
        look && typeof look.id === 'string' && typeof look.name === 'string' && look.name.trim() && validPieces(look.pieces));
      if (converted.length) outfit.savedLooks = converted;
    }
    if (data.history && Array.isArray(data.history)) {
      const converted = data.history.filter((pieces: any) => validPieces(pieces));
      if (converted.length) outfit.history = converted.slice(-20);
    }
    return outfit;
  }
  return null;
}

/**
 * Detect and migrate live-photo-outfit v3 format
 * live-photo-outfit v3 is missing: showReferenceLook, referenceSelections, templateSelections, itemSelections
 */
function isLivePhotoOutfitV3(data: any): boolean {
  return data.version === 3 &&
    data.showReferenceLook === undefined &&
    data.referenceSelections === undefined &&
    data.templateSelections === undefined &&
    data.itemSelections === undefined &&
    data.pieces && typeof data.pieces === 'object';
}

function migrateLivePhotoOutfitV3(data: any): OutfitState {
  const outfit = createEmptyOutfit();
  
  // Migrate body
  if (data.body === 'male' || data.body === 'female') {
    outfit.body = data.body;
  }
  
  // Add missing fields with defaults
  outfit.showReferenceLook = false;
  outfit.referenceSelections = {};
  outfit.templateSelections = {};
  outfit.itemSelections = {};
  
  // Migrate pieces - hex colors are already supported by getColorFromName
  for (const slot of getAvailableSlots()) {
    const p = data.pieces[slot];
    if (!p) continue;
    
    // Validate piece structure
    if (typeof p.on !== 'boolean') {
      console.warn(`[outfitStore] Skipping piece ${slot}: on is not boolean`);
      continue;
    }
    
    // Validate color - getColorFromName supports hex
    const color = getColorFromName(p.color);
    if (!color) {
      console.warn(`[outfitStore] Skipping piece ${slot}: invalid color ${p.color}`);
      continue;
    }
    
    if (p.itemId !== undefined && typeof p.itemId !== 'string') {
      console.warn(`[outfitStore] Skipping piece ${slot}: itemId is not string`);
      continue;
    }
    
    // Copy piece with validated color
    outfit.pieces[slot] = {
      ...outfit.pieces[slot],
      on: p.on && !!p.itemId,
      color,
      itemId: p.itemId,
      source: p.source === 'item' || p.source === 'suggestion' ? p.source : 'user',
      colorTip: typeof p.colorTip === 'string' ? p.colorTip : undefined,
      style: p.style && typeof p.style === 'object' && !Array.isArray(p.style) ? p.style : getSlotDefaultStyles(slot)
    };
  }
  
  // Migrate history - validate each snapshot
  if (data.history && Array.isArray(data.history)) {
    const validPieces = (pieces: any) => {
      if (!pieces || typeof pieces !== 'object' || Array.isArray(pieces)) return false;
      return Object.entries(pieces).every(([slot, piece]: [string, any]) => {
        if (!getAvailableSlots().includes(slot)) return false;
        if (!piece || typeof piece.on !== 'boolean') return false;
        if (!getColorFromName(piece.color)) return false;
        if (piece.itemId !== undefined && typeof piece.itemId !== 'string') return false;
        return true;
      });
    };
    
    const migratedHistory: LookPieces[] = [];
    for (const snapshot of data.history) {
      if (validPieces(snapshot)) {
        // Migrate colors in history snapshots
        const migratedSnapshot: LookPieces = {};
        for (const [slot, piece] of Object.entries(snapshot)) {
          const color = getColorFromName((piece as any).color);
          if (color) {
            migratedSnapshot[slot] = {
              ...(piece as any),
              color
            };
          }
        }
        migratedHistory.push(migratedSnapshot);
      }
    }
    outfit.history = migratedHistory.slice(-20);
  }
  
  // Migrate savedLooks if present
  if (data.savedLooks && Array.isArray(data.savedLooks)) {
    const validPieces = (pieces: any) => {
      if (!pieces || typeof pieces !== 'object' || Array.isArray(pieces)) return false;
      return Object.entries(pieces).every(([slot, piece]: [string, any]) => {
        if (!getAvailableSlots().includes(slot)) return false;
        if (!piece || typeof piece.on !== 'boolean') return false;
        if (!getColorFromName(piece.color)) return false;
        if (piece.itemId !== undefined && typeof piece.itemId !== 'string') return false;
        return true;
      });
    };
    
    const migratedLooks: SavedLook[] = [];
    for (const look of data.savedLooks) {
      if (look && typeof look.id === 'string' && typeof look.name === 'string' && look.name.trim() && validPieces(look.pieces)) {
        // Migrate colors in saved looks
        const migratedPieces: LookPieces = {};
        for (const [slot, piece] of Object.entries(look.pieces)) {
          const color = getColorFromName((piece as any).color);
          if (color) {
            migratedPieces[slot] = {
              ...(piece as any),
              color
            };
          }
        }
        migratedLooks.push({
          id: look.id,
          name: look.name,
          pieces: migratedPieces
        });
      }
    }
    if (migratedLooks.length) outfit.savedLooks = migratedLooks;
  }
  
  return outfit;
}

/**
 * Load outfit from storage
 */
export async function loadOutfit(
  storage: StorageAdapter,
  scope: OutfitScope
): Promise<OutfitState> {
  // Old unscoped keys cannot be attributed to an account and are not imported.
  const key = getStorageKey(scope);
  const json = await storage.getItem(key);
  if (!json) return createEmptyOutfit();
  const data = JSON.parse(json);
  
  // Check for live-photo-outfit v3 format (missing forgemind-mobile fields)
  if (isLivePhotoOutfitV3(data)) {
    const migrated = migrateLivePhotoOutfitV3(data);
    // Backup the live-photo format
    const backupKey = `${key}:backup-livephoto`;
    await storage.setItem(backupKey, json);
    // Save migrated version
    await saveOutfit(storage, scope, migrated);
    return migrated;
  }
  
  // Try converting old versions
  if (data?.version !== 3) {
    const converted = convertToV3(data);
    if (converted) {
      // Backup the old data
      const backupKey = `${key}:backup-v${data.version ?? 'unknown'}`;
      await storage.setItem(backupKey, json);
      // Save as v3
      await saveOutfit(storage, scope, converted);
      return converted;
    }
    throw new OutfitValidationError('version missing or not 3');
  }
  
  if (!data.pieces || typeof data.pieces !== 'object') {
    throw new OutfitValidationError('pieces missing or invalid');
  }
  const outfit = createEmptyOutfit();
  if (data.body !== undefined && data.body !== 'male' && data.body !== 'female') throw new OutfitValidationError('body type invalid', 'body');
  if (data.showReferenceLook !== undefined && typeof data.showReferenceLook !== 'boolean') throw new OutfitValidationError('showReferenceLook not boolean', 'showReferenceLook');
  if (data.referenceSelections !== undefined && (!data.referenceSelections || typeof data.referenceSelections !== 'object' || Array.isArray(data.referenceSelections) || Object.values(data.referenceSelections).some((v: any) => !v || (v.template !== undefined && typeof v.template !== 'string') || (v.color !== undefined && !getColorFromName(v.color))))) throw new OutfitValidationError('referenceSelections invalid', 'referenceSelections');
  if (data.templateSelections !== undefined && (!data.templateSelections || typeof data.templateSelections !== 'object' || Array.isArray(data.templateSelections) || Object.values(data.templateSelections).some((v: any) => !v || typeof v.itemId !== 'string' || !v.piece || typeof v.piece.type !== 'string'))) throw new OutfitValidationError('templateSelections invalid', 'templateSelections');
  if (data.itemSelections !== undefined && (!data.itemSelections || typeof data.itemSelections !== 'object' || Array.isArray(data.itemSelections) || Object.values(data.itemSelections).some((v: any) => !v || typeof v.itemId !== 'string' || !v.piece || typeof v.piece.type !== 'string'))) throw new OutfitValidationError('itemSelections invalid', 'itemSelections');
  if (data.body !== undefined) outfit.body = data.body;
  if (data.showReferenceLook !== undefined) outfit.showReferenceLook = data.showReferenceLook;
  if (data.referenceSelections !== undefined) outfit.referenceSelections = data.referenceSelections;
  if (data.templateSelections !== undefined) outfit.templateSelections = data.templateSelections;
  if (data.itemSelections !== undefined) outfit.itemSelections = data.itemSelections;
  for (const slot of getAvailableSlots()) {
    const p = data.pieces[slot];
    if (!p) continue;
    if (typeof p.on !== 'boolean' || !getColorFromName(p.color) ||
        (p.itemId !== undefined && typeof p.itemId !== 'string')) {
      throw new OutfitValidationError('piece validation failed', `pieces.${slot}`);
    }
    outfit.pieces[slot] = { ...outfit.pieces[slot], ...p, on: p.on && !!p.itemId };
  }
  // Normalize: ensure ALL slots exist (handles old saves missing new slots)
  for (const slot of getAvailableSlots()) {
    if (!outfit.pieces[slot]) {
      outfit.pieces[slot] = {
        on: false,
        color: getSlotDefaultColor(slot),
        style: getSlotDefaultStyles(slot),
        source: 'user'
      };
    }
  }
  const validPieces = (pieces: LookPieces) => pieces && typeof pieces === 'object' && !Array.isArray(pieces) &&
    Object.entries(pieces).every(([slot, piece]) => getAvailableSlots().includes(slot) && piece && typeof piece.on === 'boolean' &&
      !!getColorFromName(piece.color) && (piece.itemId === undefined || typeof piece.itemId === 'string'));
  if (data.savedLooks !== undefined && (!Array.isArray(data.savedLooks) || data.savedLooks.some((look: SavedLook) =>
    !look || typeof look.id !== 'string' || typeof look.name !== 'string' || !look.name.trim() || !validPieces(look.pieces)))) throw new OutfitValidationError('savedLooks invalid', 'savedLooks');
  if (data.history !== undefined && (!Array.isArray(data.history) || data.history.some((pieces: LookPieces) => !validPieces(pieces)))) throw new OutfitValidationError('history invalid', 'history');
  if (data.savedLooks) outfit.savedLooks = data.savedLooks;
  if (data.history) outfit.history = data.history.slice(-20);
  return outfit;
}

/**
 * Save outfit to storage
 * WRITE GUARD: Validates outfit structure before saving to prevent corruption
 */
export async function saveOutfit(
  storage: StorageAdapter,
  scope: OutfitScope,
  outfit: OutfitState
): Promise<void> {
  try {
    // WRITE GUARD: Validate before saving
    validateOutfit(outfit);
    
    const key = getStorageKey(scope);
    const json = JSON.stringify(outfit);
    await storage.setItem(key, json);
  } catch (error) {
    console.error('[outfitStore] Failed to save outfit:', error);
    throw error;
  }
}

/**
 * Clear corrupted outfit data and save a new empty one (with backup of old data)
 */
export async function clearCorruptedOutfit(
  storage: StorageAdapter,
  scope: OutfitScope
): Promise<void> {
  const key = getStorageKey(scope);
  const json = await storage.getItem(key);
  if (json) {
    // Backup the corrupted data
    let version = 'unknown';
    try {
      const data = JSON.parse(json);
      version = data?.version?.toString() ?? 'unknown';
    } catch {
      version = 'unparseable';
    }
    const backupKey = `${key}:backup-v${version}`;
    await storage.setItem(backupKey, json);
  }
  // Save empty outfit
  await saveOutfit(storage, scope, createEmptyOutfit());
}

/**
 * Toggle a piece on/off
 */
export function togglePiece(
  outfit: OutfitState,
  slot: string,
  on: boolean
): OutfitState {
  if (!outfit.pieces[slot] || (on && !outfit.pieces[slot].itemId)) {
    return outfit;
  }
  
  return {
    ...outfit,
    pieces: {
      ...outfit.pieces,
      [slot]: {
        ...outfit.pieces[slot],
        on,
        source: 'user'
      }
    }
  };
}

/**
 * Change piece color
 */
export function setPieceColor(
  outfit: OutfitState,
  slot: string,
  color: string
): OutfitState {
  const hex = getColorFromName(color);
  if (!outfit.pieces[slot] || !hex) {
    return outfit;
  }
  
  return {
    ...outfit,
    pieces: {
      ...outfit.pieces,
      [slot]: {
        ...outfit.pieces[slot],
        color: hex,
        source: 'user'
      }
    }
  };
}

/**
 * Set piece style option
 */
export function setPieceStyle(
  outfit: OutfitState,
  slot: string,
  styleKey: string,
  styleValue: string
): OutfitState {
  if (!outfit.pieces[slot]) {
    return outfit;
  }
  
  return {
    ...outfit,
    pieces: {
      ...outfit.pieces,
      [slot]: {
        ...outfit.pieces[slot],
        style: {
          ...outfit.pieces[slot].style,
          [styleKey]: styleValue
        },
        source: 'user'
      }
    }
  };
}

/**
 * Set piece colorTip (for gradients)
 */
export function setPieceColorTip(
  outfit: OutfitState,
  slot: string,
  colorTip: string
): OutfitState {
  if (!outfit.pieces[slot]) {
    return outfit;
  }
  
  return {
    ...outfit,
    pieces: {
      ...outfit.pieces,
      [slot]: {
        ...outfit.pieces[slot],
        colorTip,
        source: 'user'
      }
    }
  };
}

/**
 * Get slot for an item category
 */
export function getSlotForCategory(category: string): string | null {
  const normalized = category.trim().toLowerCase();
  return getSlotDefinitions().find(piece => piece.categories?.includes(normalized))?.id ?? null;
}

export function getSlotForItem(item: Pick<OwnedAttire, 'auto_categorized_type' | 'original_input_text' | 'auto_categorized_style'>): string | null {
  const category = typeFromName(item.original_input_text || '') ?? item.auto_categorized_type.toLowerCase();
  const words = `${item.original_input_text} ${item.auto_categorized_style}`.toLowerCase().split(/[^a-z0-9]+/);
  const specific = getSlotDefinitions().find(piece =>
    'keywordCategories' in piece && piece.keywordCategories?.includes(category) &&
    'itemKeywords' in piece && piece.itemKeywords?.some(keyword => words.includes(keyword)));
  return specific?.id ?? getSlotForCategory(category);
}

/**
 * Get color hex from color name
 */
export function getColorFromName(colorName: string | undefined): string | null {
  if (!colorName) return null;
  
  const colorMap = colorNames as Record<string, string | null>;
  const normalized = colorName.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/i.test(normalized)) return normalized.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(normalized)) return `#${normalized.slice(1).split('').map(c => c + c).join('')}`.toUpperCase();
  return palette.colors.find(color => color.id === normalized || color.name.toLowerCase() === normalized)?.hex.toUpperCase() ?? colorMap[normalized] ?? null;
}

/** Resolve explicit manual and photo choices before the item name and stored inventory color. */
export function getItemColor(color: string | undefined, name: string, choices?: { manual?: string; scanned?: string }): string | null {
  const manual = getColorFromName(choices?.manual);
  if (manual) return manual;
  const scanned = getColorFromName(choices?.scanned);
  if (scanned) return scanned;
  const direct = getColorFromName(color);
  const words = name.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    const candidate = getColorFromName(`${words[i]} ${words[i + 1] ?? ''}`.trim()) ?? getColorFromName(words[i]);
    if (candidate) return candidate;
  }
  return direct;
}

/**
 * Apply item to outfit
 * Returns { outfit, action, message }
 */
export function applyItem(
  outfit: OutfitState,
  itemId: string,
  category: string,
  colorName: string | undefined,
  itemName: string
): { outfit: OutfitState; action: 'worn' | 'removed' | 'replaced' | 'no-slot'; message: string } {
  // Check if category has a slot
  const slot = getSlotForItem({ auto_categorized_type: category as OwnedAttire['auto_categorized_type'], original_input_text: itemName, auto_categorized_style: '' });
  
  if (!slot) {
    return {
      outfit,
      action: 'no-slot',
      message: 'Not shown in 3D yet'
    };
  }
  
  if (!outfit.pieces[slot]) {
    return {
      outfit,
      action: 'no-slot',
      message: 'Slot not found'
    };
  }
  
  const currentPiece = outfit.pieces[slot];
  
  // If same item is already worn, remove it
  if (currentPiece.on && currentPiece.itemId === itemId) {
    return {
      outfit: {
        ...outfit,
        pieces: {
          ...outfit.pieces,
          [slot]: {
            ...currentPiece,
            on: false,
            itemId: undefined,
            source: 'user'
          }
        }
      },
      action: 'removed',
      message: `Removed ${itemName}`
    };
  }
  
  // Determine color
  let color = getItemColor(colorName, itemName);
  if (!color || color === null) {
    color = '#808080';
  }
  
  // Check if replacing another item
  const wasWearing = currentPiece.on && currentPiece.itemId && currentPiece.itemId !== itemId;
  
  // Wear the item
  const newOutfit = {
    ...outfit,
    pieces: {
      ...outfit.pieces,
      [slot]: {
        ...currentPiece,
        style: getSlotDefaultStyles(slot),
        on: true,
        color,
        itemId,
        source: 'item' as const
      }
    }
  };
  
  return {
    outfit: newOutfit,
    action: wasWearing ? 'replaced' : 'worn',
    message: `${itemName.charAt(0).toUpperCase() + itemName.slice(1)} is now on your ${getSlotDefinitions().find(piece => piece.id === slot)?.label ?? slot} slot`
  };
}

/**
 * Wear full costume (all pieces on with default colors)
 */
export function wearFullCostume(outfit: OutfitState, inventory: OwnedAttire[] = []): OutfitState {
  let result = reconcileInventory(outfit, inventory);
  for (const slot of getAvailableSlots()) {
    const assigned = result.pieces[slot];
    const item = inventory.find(candidate => candidate.attire_id === assigned.itemId) ??
      inventory.find(candidate => getSlotForItem(candidate) === slot);
    if (!item) continue;
    result = assigned.itemId === item.attire_id
      ? togglePiece(result, slot, true)
      : applyItem(result, item.attire_id, item.auto_categorized_type, item.auto_categorized_color,
          `${item.original_input_text} ${item.auto_categorized_style}`.trim()).outfit;
  }
  return result;
}

export function reconcileInventory(outfit: OutfitState, inventory: OwnedAttire[]): OutfitState {
  const pieces = { ...outfit.pieces };
  for (const slot of getAvailableSlots()) {
    const piece = pieces[slot];
    if (!piece) continue; // Safety: skip if slot not initialized
    if (!inventory.some(item => item.attire_id === piece.itemId && getSlotForItem(item) === slot)) {
      pieces[slot] = { ...piece, on: false, itemId: undefined };
    }
  }
  return { ...outfit, pieces };
}

/**
 * Remove all pieces
 */
export function removeAllPieces(outfit: OutfitState): OutfitState {
  const pieces = { ...outfit.pieces };
  
  for (const slot of getAvailableSlots()) {
    if (pieces[slot]) {
      pieces[slot] = {
        ...pieces[slot],
        on: false,
        source: 'user'
      };
    }
  }
  
  return {
    ...outfit,
    pieces
  };
}
