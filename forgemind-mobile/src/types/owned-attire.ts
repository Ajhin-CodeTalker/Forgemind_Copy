/**
 * ForgeMind - OwnedAttire Types (FE-5)
 *
 * Mirrors the OwnedAttire table in ForgeMind_Phase0_Foundation.md (v0.2.1).
 * Field names/types are kept identical so the future BE-1 backend can be
 * wired in with zero restructuring.
 */

export type EntryMethod = 'photo' | 'text' | 'voice';

export type EntryLanguage = 'english' | 'taglish';

export type AttireCategory =
  | 'wig'
  | 'top'
  | 'bottom'
  | 'footwear'
  | 'accessory'
  | 'fabric'
  | 'material'
  | 'other';

export type FlexibilityTag = 'restyle-willing' | 'dye-willing' | 'as-is-only';

export type AvailabilityStatus = 'free' | 'committed';

export type InventoryPieceSlot = 'top' | 'bottom' | 'skirt' | 'outer' | 'cape' | 'feet' | 'hands' | 'head' | 'hair' | 'armor' | 'band' | 'prop';
export interface InventoryPiece { slot: InventoryPieceSlot; type: string; colors: string[]; style_tags: string[]; confidence: number }
export interface InventoryAccessory { type: string; note: string }
export interface InventorySetData { kind: 'single' | 'set' | 'unsure'; pieces: InventoryPiece[]; accessories: InventoryAccessory[]; overall_confidence?: number }

export interface ConditionPhotoHistoryEntry {
  timestamp: string;
  photo_url: string | null;
  condition_rating: number;
}

export interface OwnedAttire {
  /** Device-local confirmed 3D appearance; not synchronized by the inventory API. */
  confirmedAppearance?: { template: string; color: string };
  kind?: InventorySetData['kind'];
  pieces?: InventoryPiece[];
  accessories?: InventoryAccessory[];
  attire_id: string;
  user_id: string;
  client_id: string | null;
  entry_method: EntryMethod;
  entry_language: EntryLanguage;
  original_input_text: string;
  photo_urls: (string | null)[];
  auto_categorized_type: AttireCategory;
  auto_categorized_color: string;
  auto_categorized_style: string;
  flexibility_tag: FlexibilityTag;
  condition_rating: number;
  condition_photo_history: ConditionPhotoHistoryEntry[];
  availability_status: AvailabilityStatus;
  committed_to_project_id: string | null;
  original_project_ref: string | null;
  reserved_trade_id: string | null; // Read-only for marketplace
  acquired_date: string;
  acquisition_cost: number;
  notes: string;
  version: number;
  created_at: string;
  updated_at: string;
  received_origin?: { reason: 'trade' | 'sale'; received_at: string } | null;
}

export interface NewOwnedAttireInput {
  kind?: InventorySetData['kind'];
  pieces?: InventoryPiece[];
  accessories?: InventoryAccessory[];
  entry_method: EntryMethod;
  entry_language: EntryLanguage;
  original_input_text: string;
  photo_urls?: (string | null)[]; // Optional: text/voice entry don't provide photos
  auto_categorized_type: AttireCategory;
  auto_categorized_color: string;
  auto_categorized_style: string;
  flexibility_tag: FlexibilityTag;
  condition_rating: number;
  acquired_date: string;
  acquisition_cost: number;
  notes?: string;
}

export interface UpdateOwnedAttireInput {
  original_input_text?: string;
  auto_categorized_type?: AttireCategory;
  auto_categorized_color?: string;
  auto_categorized_style?: string;
  flexibility_tag?: FlexibilityTag;
  condition_rating?: number;
  acquired_date?: string;
  acquisition_cost?: number;
  notes?: string;
  photo_urls?: (string | null)[]; // Allow updating photos
}
