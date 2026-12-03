/**
 * Pure logic for the live photo-to-outfit route.
 * No React Native imports, so a plain script can test it.
 */
import { OUTFIT_SLOTS, OUTFIT_TIERS } from '../types/outfitPhoto';
import type {
  OutfitBody,
  OutfitPhotoResult,
  OutfitPiece,
  OutfitSlotName,
  OutfitTier,
  PhotoSendConsent,
} from '../types/outfitPhoto';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** Throws unless BOTH consent flags are exactly the boolean true. */
export function assertSendConsent(consent: unknown): asserts consent is PhotoSendConsent {
  if (!isRecord(consent) || consent.consent !== true || consent.characterArtOnly !== true) {
    throw new Error('Consent is required before an image can be sent.');
  }
}

/** The app stores 'male' / 'female'. The backend needs 'Male' / 'Female'. */
export function bodyForBackend(selection: string): OutfitBody {
  if (selection === 'male') return 'Male';
  if (selection === 'female') return 'Female';
  throw new Error('Choose a body type before analyzing.');
}

function validatePiece(slot: string, value: unknown): OutfitPiece | null {
  if (value === null) return null;
  if (!isRecord(value)) throw new Error(`Slot ${slot} could not be read.`);

  const source = value.source;
  const tier = value.tier;
  const file = value.file;
  const color = value.color;
  const confidence = value.confidence;
  const placed = value.placed;

  if (source !== 'library' && source !== 'parametric' && source !== 'fallback') throw new Error(`Slot ${slot} has an unknown source.`);
  if (typeof tier !== 'string' || !(OUTFIT_TIERS as readonly string[]).includes(tier)) {
    throw new Error(`Slot ${slot} has an unknown tier.`);
  }
  if (source === 'parametric') {
    if (slot !== 'bottom' || tier !== 'B' || file !== undefined || value.generator !== 'body-region' ||
        !isRecord(value.params) || value.params.shape !== 'fitted' || value.params.garment !== 'auto' ||
        value.params.length !== 'knee' || Object.keys(value.params).sort().join(',') !== 'garment,length,shape') {
      throw new Error(`Slot ${slot} has an unsupported generator.`);
    }
  } else if (typeof file !== 'string' || file === '' || value.generator !== undefined || value.params !== undefined ||
      tier !== (source === 'library' ? 'A' : 'C')) {
    throw new Error(`Slot ${slot} has an invalid model file or tier.`);
  }
  if (color !== undefined && (typeof color !== 'string' || !HEX_COLOR.test(color))) {
    throw new Error(`Slot ${slot} has an unreadable color.`);
  }
  if (typeof confidence !== 'number' || !Number.isFinite(confidence) || confidence < 0 || confidence > 1) {
    throw new Error(`Slot ${slot} has an unreadable confidence value.`);
  }
  if (typeof placed !== 'boolean') throw new Error(`Slot ${slot} has an unreadable placed flag.`);

  if (placed && confidence < 0.5) throw new Error(`Slot ${slot} must be reviewed before placement.`);
  if (value.candidates !== undefined && (!Array.isArray(value.candidates) || value.candidates.length > 3 ||
      value.candidates.some(candidate => typeof candidate !== 'string' || !candidate))) {
    throw new Error(`Slot ${slot} has unreadable candidates.`);
  }
  const piece: OutfitPiece = { source, tier: tier as OutfitTier, confidence, placed };
  if (typeof file === 'string') piece.file = file;
  if (source === 'parametric') {
    piece.generator = 'body-region';
    piece.params = { shape: 'fitted', garment: 'auto', length: 'knee' };
  }
  if (Array.isArray(value.candidates)) piece.candidates = [...value.candidates] as string[];
  if (typeof color === 'string') piece.color = color;
  return piece;
}

/** Checks a backend reply. Returns it typed, or throws a readable Error. */
export function validateOutfitPhotoResult(input: unknown): OutfitPhotoResult {
  if (!isRecord(input)) throw new Error('Unreadable outfit response.');

  if (input.schema_version !== 1) throw new Error('Unsupported outfit response version.');

  const body = input.body;
  if (body !== 'Male' && body !== 'Female') throw new Error('Outfit response has an unknown body type.');

  const rawSlots = input.slots;
  if (!isRecord(rawSlots)) throw new Error('Outfit response has no slots.');

  const known: readonly string[] = OUTFIT_SLOTS;
  const unknownSlot = Object.keys(rawSlots).find(key => !known.includes(key));
  if (unknownSlot) throw new Error(`Outfit response has an unknown slot: ${unknownSlot}.`);

  const slots = {} as Record<OutfitSlotName, OutfitPiece | null>;
  for (const slot of OUTFIT_SLOTS) {
    if (!(slot in rawSlots)) throw new Error(`Outfit response is missing the ${slot} slot.`);
    slots[slot] = validatePiece(slot, rawSlots[slot]);
  }

  const notes = input.notes;
  if (!Array.isArray(notes) || notes.some(note => typeof note !== 'string')) {
    throw new Error('Outfit response notes could not be read.');
  }
  const hidden = input.hidden;
  if (!Array.isArray(hidden) || hidden.some(slot => typeof slot !== 'string' || !known.includes(slot))) throw new Error('Outfit response hidden list could not be read.');

  return { schema_version: 1, body, slots, notes: notes as string[], hidden };
}

function serverMessage(body: unknown): string {
  if (!isRecord(body)) return '';
  const error = body.error;
  if (isRecord(error) && typeof error.message === 'string') return error.message;
  if (typeof body.message === 'string') return body.message;
  return '';
}

/** Turns an HTTP status (and optional error body) into a message a user can act on. */
export function describeOutfitPhotoError(status: number, body: unknown): string {
  const message = serverMessage(body);
  if (status === 503 && isRecord(body) && isRecord(body.error) && body.error.code === 'vlm_not_configured') {
    return 'Image analysis is not configured on the backend. Set its AI credentials and enabled flag, then restart the backend.';
  }
  if (status === 400) {
    return message
      ? `The image was refused: ${message}`
      : 'The image was refused before sending. Check the file type, the size, and that it is drawn character art.';
  }
  if (status === 429 || status === 503) {
    return 'The analysis service is busy. Wait a moment, then try once more.';
  }
  if (status === 502) {
    return 'The analysis answer could not be used. Try again, or enter the pieces manually.';
  }
  return `Analysis failed (HTTP ${status}).`;
}
