/**
 * Types for the live photo-to-outfit route: POST /api/outfit/fromphoto
 *
 * This is NOT the older ReferenceResult in referenceExtraction.ts. That type
 * belongs to the separate /api/extract-reference flow, which is left alone.
 * These types describe what the backend returned in the saved live runs
 * (see src/data/demoResults).
 */

/** The backend expects exactly "Male" or "Female" (capital first letter). */
export type OutfitBody = 'Male' | 'Female';

/** A = matched a library piece, B = generated piece, C = nearest approximation (review it), D = out of scope. */
export const OUTFIT_TIERS = ['A', 'B', 'C', 'D'] as const;
export type OutfitTier = (typeof OUTFIT_TIERS)[number];

/** The nine slots the backend always returns. A slot with no piece is null. */
export const OUTFIT_SLOTS = [
  'wig',
  'top',
  'outer',
  'bottom',
  'dress',
  'legwear',
  'footwear',
  'gloves',
  'accessory',
] as const;
export type OutfitSlotName = (typeof OUTFIT_SLOTS)[number];

export interface OutfitPiece {
  /** Seen so far: "library" and "fallback". */
  source: 'library' | 'parametric' | 'fallback';
  tier: OutfitTier;
  /** Library model file, for example assets/models/garments/blender/Bottom_Shorts_Female.glb */
  file?: string;
  generator?: 'body-region';
  params?: { shape: 'fitted'; garment: 'auto'; length: 'knee' };
  candidates?: string[];
  /** Hex color such as #92400E. The backend may leave it out. */
  color?: string;
  /** A fixed band value, NOT a measured probability. Never show it as accuracy. */
  confidence: number;
  placed: boolean;
}

export interface OutfitPhotoResult {
  schema_version: 1;
  body: OutfitBody;
  slots: Record<OutfitSlotName, OutfitPiece | null>;
  /** Plain-language notes from the backend, for example why a slot is empty. */
  notes: string[];
  hidden: unknown[];
}

/**
 * Proof that the user agreed before an image is sent. Only the consent popup
 * should ever create one. The literal "true" types stop code from building it
 * by accident.
 */
export interface PhotoSendConsent {
  consent: true;
  characterArtOnly: true;
}
