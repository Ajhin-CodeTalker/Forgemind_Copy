import { randomUUID } from 'node:crypto';
import { isRecord, validateOutfitFile, type OutfitFile } from '../types/outfitFile';
import { MATERIAL_SLOTS } from '../ai/materials';

export const CORRECTION_RETENTION_DAYS = 90;
export const CORRECTION_CONSENT_VERSION = 'labels-only-v1';
export const CORRECTION_CONSENT_TEXT = 'Save my confirmed outfit labels and corrections for evaluation and future human-approved training. No photo is saved by this feature. Labels expire after 90 days and I can export or delete them sooner.';
export interface CorrectionInput {
  schema_version: 1;
  project_id: string;
  reference_id: string;
  predicted: OutfitFile;
  corrected: OutfitFile;
  confidence: 'low' | 'medium' | 'high' | 'unknown';
  confirmed: true;
  consent: true;
  consent_version: typeof CORRECTION_CONSENT_VERSION;
}
export interface CorrectionRecord {
  id: string; user_id: string; created_at: string; expires_at: string; data: CorrectionInput;
}
const uuid = (value: unknown): value is string => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export const isCorrectionId = uuid;
function boundedOutfit(value: unknown): value is OutfitFile {
  if (!validateOutfitFile(value).valid || !isRecord(value) || !isRecord(value.pieces) ||
      Object.keys(value).sort().join(',') !== 'pieces,version' || Object.keys(value.pieces).length > MATERIAL_SLOTS.length) return false;
  return Object.entries(value.pieces).every(([slot, piece]) => {
    if (!(MATERIAL_SLOTS as readonly string[]).includes(slot) || !isRecord(piece) ||
        Object.keys(piece).some(key => !['on', 'color', 'colorTip', 'style', 'source'].includes(key))) return false;
    return piece.style === undefined || (isRecord(piece.style) && Object.keys(piece.style).length <= 10 &&
      Object.entries(piece.style).every(([key, word]) => /^[a-zA-Z][a-zA-Z0-9_-]{0,39}$/.test(key) &&
        typeof word === 'string' && /^[a-zA-Z0-9 _-]{0,80}$/.test(word)));
  });
}
/** No data URLs, file paths, image bytes, URLs, item ownership IDs or free-text notes. */
export function parseCorrection(value: unknown): CorrectionInput | null {
  if (!isRecord(value) || Object.keys(value).sort().join(',') !== 'confidence,confirmed,consent,consent_version,corrected,predicted,project_id,reference_id,schema_version' ||
      value.schema_version !== 1 || value.confirmed !== true || value.consent !== true ||
      value.consent_version !== CORRECTION_CONSENT_VERSION || !uuid(value.reference_id) ||
      typeof value.project_id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(value.project_id) ||
      !['low', 'medium', 'high', 'unknown'].includes(value.confidence as string) ||
      !boundedOutfit(value.predicted) || !boundedOutfit(value.corrected) ||
      Buffer.byteLength(JSON.stringify(value), 'utf8') > 24 * 1024) return null;
  return structuredClone(value) as unknown as CorrectionInput;
}
export interface CorrectionStore {
  insert(record: CorrectionRecord): Promise<void>;
  list(userId: string, now: string): Promise<CorrectionRecord[]>;
  remove(userId: string, id?: string): Promise<number>;
  purgeExpired(now: string): Promise<number>;
}
export function newCorrection(userId: string, data: CorrectionInput, now = new Date()): CorrectionRecord {
  const checked = parseCorrection(data);
  if (!uuid(userId) || !checked) throw new Error('Invalid correction');
  return { id: randomUUID(), user_id: userId, created_at: now.toISOString(),
    expires_at: new Date(now.getTime() + CORRECTION_RETENTION_DAYS * 86400000).toISOString(), data: checked };
}
/** Shared export guard: only this account's current, consented, confirmed labels. */
export function exportCorrections(records: CorrectionRecord[], userId: string, now = new Date()): string {
  return records.filter(record => record.user_id === userId && Date.parse(record.expires_at) > now.getTime() && parseCorrection(record.data))
    .map(record => JSON.stringify({ id: record.id, created_at: record.created_at, expires_at: record.expires_at, ...record.data })).join('\n');
}
