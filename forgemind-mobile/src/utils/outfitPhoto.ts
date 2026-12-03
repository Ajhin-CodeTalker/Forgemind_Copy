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
  const code = outfitPhotoErrorCode(body);
  const reasons: Record<string, string> = {
    provider_disabled: 'Online analysis is disabled. Use manual entry for now.',
    provider_not_registered: 'The analysis provider is not registered. Use manual entry for now.',
    dispatch_blocked: 'Online analysis is disabled by AI credit protection. Use manual entry for now.',
    not_configured: 'Online analysis is not configured. Use manual entry for now.',
    vlm_not_configured: 'Online analysis is not configured. Use manual entry for now.',
    authentication_failed: 'The analysis provider could not authenticate the service. Use manual entry for now.',
    model_unavailable: 'The configured analysis model is unavailable. Use manual entry for now.',
    unsupported_capability: 'The configured service cannot analyze this image. Use manual entry for now.',
    provider_unavailable: 'The analysis provider is unavailable. Try again later or enter pieces manually.',
    unavailable: 'The analysis service is unavailable. Try again later or enter pieces manually.',
    fallback_to_manual: 'Online analysis is unavailable. Enter pieces manually or try again later.',
    rate_limited: 'The analysis request limit was reached. Wait a minute before trying again.',
    analysis_in_progress: 'An analysis is already running for this account. Wait for it to finish.',
    timeout: 'Analysis timed out. Try again later or enter pieces manually.',
    canceled: 'Analysis canceled.',
    invalid_response: 'The analysis answer could not be used. Try again or enter pieces manually.',
    output_too_large: 'The analysis answer was incomplete or too large. Try again or enter pieces manually.',
    refused: 'This image could not be analyzed. Choose another fictional-character illustration or enter pieces manually.',
  };
  if (status === 401 || status === 403) return 'Your session could not be authorized. Sign in again before requesting analysis.';
  if (code && Object.prototype.hasOwnProperty.call(reasons, code)) return reasons[code];
  if (status === 404) return 'This analysis endpoint is unavailable. Use manual entry for now.';
  if (status === 413) return 'The image is too large. Choose a smaller JPEG or PNG image.';
  if (status === 504) return reasons.timeout;
  if (status === 400) {
    return message
      ? `The image was refused: ${message}`
      : 'The image was refused before sending. Check the file type, the size, and that it is drawn character art.';
  }
  if (status === 429) return reasons.rate_limited;
  if (status === 503) return reasons.unavailable;
  if (status === 502) {
    return 'The analysis answer could not be used. Try again, or enter the pieces manually.';
  }
  return `Analysis failed (HTTP ${status}).`;
}

function outfitPhotoErrorCode(body: unknown): string | null {
  if (!isRecord(body)) return null;
  if (isRecord(body.error) && typeof body.error.code === 'string') return body.error.code;
  return typeof body.status === 'string' ? body.status : null;
}

export class OutfitAnalysisError extends Error {
  constructor(message: string, public readonly retryable: boolean, public readonly code: string) {
    super(message);
    this.name = 'OutfitAnalysisError';
  }
}

export function createOutfitPhotoError(status: number, body: unknown): OutfitAnalysisError {
  const code = outfitPhotoErrorCode(body) ?? `http_${status}`;
  const retryable = [408, 429, 500, 502, 503, 504].includes(status) &&
    !['provider_disabled', 'provider_not_registered', 'dispatch_blocked', 'not_configured', 'vlm_not_configured', 'authentication_failed', 'model_unavailable', 'unsupported_capability'].includes(code);
  return new OutfitAnalysisError(describeOutfitPhotoError(status, body), retryable, code);
}
