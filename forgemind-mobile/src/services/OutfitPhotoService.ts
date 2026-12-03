/**
 * Sends one drawn-character image to POST /api/outfit/fromphoto and returns the
 * checked result.
 *
 * Safety: this function throws BEFORE anything is built or sent unless it is
 * given a PhotoSendConsent. Only the consent popup should create one.
 * The older extractReference service is not touched.
 */
import { Platform } from 'react-native';
import { API_BASE_URL } from '../config/api';
import type { BaseBodySelection } from '../constants/bodyType';
import type { OutfitPhotoResult, PhotoSendConsent } from '../types/outfitPhoto';
import {
  assertSendConsent,
  bodyForBackend,
  createOutfitPhotoError,
  OutfitAnalysisError,
  validateOutfitPhotoResult,
} from '../utils/outfitPhoto';

export const OUTFIT_PHOTO_PATH = '/api/outfit/fromphoto';

/**
 * A first guess, not a measured value. The backend may retry a busy Google
 * service twice (2 s and 4 s waits). Tune this after the first phone test.
 */
export const OUTFIT_PHOTO_TIMEOUT_MS = 90000;

export interface OutfitPhotoRequest {
  /** A data URI: data:image/jpeg;base64,... or data:image/png;base64,... */
  image: string;
  body: BaseBodySelection;
  consent: PhotoSendConsent;
  signal: AbortSignal;
  onStage?: (stage: 'sending' | 'analyzing') => void;
}

export async function requestOutfitFromPhoto(req: OutfitPhotoRequest): Promise<OutfitPhotoResult> {
  assertSendConsent(req.consent);
  const body = bodyForBackend(req.body);

  const mime = /^data:(image\/(?:jpeg|png));base64,/.exec(req.image)?.[1];
  if (!mime) throw new Error('Choose a JPEG or PNG image. WebP is not supported.');
  const name = mime === 'image/png' ? 'reference.png' : 'reference.jpg';

  const data = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(req.image, { signal: req.signal })).blob();
    data.append('image', blob, name);
  } else {
    data.append('image', { uri: req.image, name, type: mime } as any);
  }
  data.append('characterArtOnly', 'true');
  data.append('consent', 'true');
  data.append('body', body);

  return sendHostedReference(OUTFIT_PHOTO_PATH, data, req.signal, parsed => {
    const result = validateOutfitPhotoResult(parsed);
    if (result.body !== body) throw new Error('The analysis was for a different body type. Try again.');
    return result;
  }, req.onStage);
}

/** Shared bounded multipart transport; callers check per-send consent first. */
export function sendHostedReference<T>(path: string, data: FormData, signal: AbortSignal,
  validate: (value: unknown) => T, onStage?: (stage: 'sending' | 'analyzing') => void, token?: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    const clean = () => signal.removeEventListener('abort', abort);

    xhr.open('POST', `${API_BASE_URL}${path}`);
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.timeout = OUTFIT_PHOTO_TIMEOUT_MS;
    xhr.upload.onload = () => onStage?.('analyzing');
    xhr.onerror = () => {
      clean();
      reject(new OutfitAnalysisError('Cannot reach the analysis service. Check your connection and try again.', true, 'network'));
    };
    xhr.ontimeout = () => {
      clean();
      reject(new OutfitAnalysisError('Analysis timed out. Retry or enter the pieces manually.', true, 'timeout'));
    };
    xhr.onabort = () => {
      clean();
      reject(new OutfitAnalysisError('Analysis canceled.', false, 'canceled'));
    };
    xhr.onload = () => {
      clean();
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(xhr.responseText);
      } catch {
        parsed = null;
      }
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(createOutfitPhotoError(xhr.status, parsed));
        return;
      }
      try {
        resolve(validate(parsed));
      } catch (error) {
        reject(new OutfitAnalysisError('The analysis answer could not be used. Try again or enter pieces manually.', true, 'invalid_response'));
      }
    };

    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) {
      clean();
      reject(new OutfitAnalysisError('Analysis canceled.', false, 'canceled'));
      return;
    }
    onStage?.('sending');
    try { xhr.send(data); } catch {
      clean();
      reject(new OutfitAnalysisError('The analysis request could not be sent. Try again.', true, 'network'));
    }
  });
}
