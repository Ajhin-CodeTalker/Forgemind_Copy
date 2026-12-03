import type { OutfitConfidence } from './extractedOutfit';
import type { CostumeAnalysis, CostumePiece } from '../utils/costumeAnalysis';
import type { HairDescriptor } from '../utils/hairMaskDescriptor';
import type { HairMask } from '../services/hairPhotoScan';
export type ComponentType = 'wig' | 'top' | 'gloves' | 'bottom' | 'shoes' | 'accessory';
export interface ReferenceColor { hex: string; share: number; palette_id: string }
export interface AIComponent {
  type: ComponentType;
  zone: [number, number, number, number];
  colors: ReferenceColor[];
  style: string | null;
  candidates: { label: string; score: number }[];
  band: OutfitConfidence;
  warnings: string[];
  hair_mask?: HairMask | null;
  hairDescriptor?: HairDescriptor | null;
}
export interface ReferenceResult {
  schema_version: 1;
  image: { width: number; height: number };
  method: 'pose' | 'segmentation' | 'fallback';
  mode: 'full';
  components: AIComponent[];
  warnings: string[];
}
export interface ComponentValue {
  resourceRequirements?: { material: string; thickness_mm: number | null; quantity: number | null; unit: string | null };
  type: ComponentType;
  name: string;
  colors: string[];
  style: string;
  material: string;
  notes: string;
  plan: 'own' | 'buy' | 'make' | 'alter' | 'commission';
}
export interface ReviewedComponent {
  /** Optional for old reviews; a confirmed old list already counts as approved. */
  userApproved?: boolean;
  resourceReviews?: ResourceReviewDecision[];
  costumeAI?: CostumePiece;
  id: string;
  originalAI: AIComponent | null;
  value: ComponentValue;
  source: 'auto' | 'user';
  userCorrections: { at: string; previous: ComponentValue; value: ComponentValue }[];
}
/** Explicit user observations, not inferred inventory metadata or automatic assignments. */
export interface ResourceReviewDecision {
  item_id: string; inventory_version: number; requirement_signature: string; at: string;
  decision: 'suitable' | 'alternative' | 'unsuitable' | 'unknown';
  material: string | null; thickness_mm: number | null; quantity: number | null; unit: string | null; reason: string;
}
export interface ReferenceReview {
  /** Explicit manual review tied to the unavailable image's unchanged storage key. */
  manualReferenceKey?: string;
  costumeAnalysisHistory?: { at: string; referenceImage: string; analysis: CostumeAnalysis }[];
  previousReferenceImages?: string[];
  resultReferenceImage?: string;
  version: 1;
  briefId: string;
  referenceImage: string;
  confirmed: boolean;
  result: ReferenceResult | null;
  components: ReviewedComponent[];
  deletedComponents: ReviewedComponent[];
}
