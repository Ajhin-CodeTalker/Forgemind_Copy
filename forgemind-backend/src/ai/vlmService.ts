import { readJpegDimensions, readPngDimensions } from '../utils/imageProcessing';
import { parseVlmAttributes } from '../types/vlmAttributes';
import { mapVlmAttributes, type MappedVlm } from './vlmMapper';
import { resolveOutfit, type ResolvedOutfit } from './outfitResolver';
import { CLOTHING_ONLY_PROMPT, StubVlmProvider, type VlmProvider } from './vlmProvider';

const jpeg = require('jpeg-js');
const { PNG } = require('pngjs');
export const MAX_VLM_IMAGE_BYTES = 1024 * 1024;
export const VLM_TIMEOUT_MS = 10_000;
export interface VlmRequest {
  image: unknown;
  mimeType: unknown;
  consentToHostedProcessing?: unknown;
  body?: unknown;
}
export type VlmStatus = 'disabled' | 'invalid_mode' | 'consent_required' | 'provider_not_configured' | 'invalid_image' | 'timeout' | 'provider_error' | 'invalid_output' | 'output_too_large';
export type VlmResult = { ok: false; status: VlmStatus; attempts: number } |
  { ok: true; status: 'ok'; attempts: number; mapped: MappedVlm; resolved: ResolvedOutfit };

/** Backend function boundary. No hosted implementation or network transport exists. */
export async function describeClothing(request: VlmRequest, options: {
  mode?: unknown;
  stub?: VlmProvider;
  timeoutMs?: number;
} = {}): Promise<VlmResult> {
  const fail = (status: VlmStatus, attempts = 0): VlmResult => ({ ok: false, status, attempts });
  const mode = options.mode ?? process.env.FORGEMIND_VLM_MODE ?? 'off';
  if (mode === 'off') return fail('disabled');
  if (mode !== 'stub' && mode !== 'hosted') return fail('invalid_mode');
  // Hosted gate always precedes any adapter invocation, including injected stubs.
  if (mode === 'hosted') return request?.consentToHostedProcessing === true ? fail('provider_not_configured') : fail('consent_required');
  let attempts = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const abort = new AbortController();
  try {
    if (!request || !Buffer.isBuffer(request.image) || !request.image.length || request.image.length > MAX_VLM_IMAGE_BYTES) return fail('invalid_image');
    const image = Buffer.from(request.image);
    const mime = request.mimeType;
    const dimensions = mime === 'image/png' ? readPngDimensions(image) : mime === 'image/jpeg' ? readJpegDimensions(image) : null;
    if (!dimensions || dimensions.some(n => !Number.isInteger(n) || n <= 0) || dimensions[0] * dimensions[1] > 20_000_000) return fail('invalid_image');
    try {
      const decoded = mime === 'image/png' ? PNG.sync.read(image) : jpeg.decode(image, { maxResolutionInMP: 20, maxMemoryUsageInMB: 128 });
      if (decoded.width !== dimensions[0] || decoded.height !== dimensions[1]) return fail('invalid_image');
    } catch { return fail('invalid_image'); }
    const timeout = options.timeoutMs ?? VLM_TIMEOUT_MS;
    if (!Number.isFinite(timeout) || timeout <= 0 || timeout > VLM_TIMEOUT_MS) return fail('provider_error');
    const provider = options.stub ?? new StubVlmProvider();
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => { abort.abort(); reject(new Error('deadline')); }, timeout);
    });
    for (let attempt = 0; attempt < 2; attempt++) {
      attempts++;
      const raw = await Promise.race([provider.generate({ image: Buffer.from(image), mimeType: mime as 'image/png' | 'image/jpeg', prompt: CLOTHING_ONLY_PROMPT, signal: abort.signal }), deadline]);
      const parsed = parseVlmAttributes(raw);
      if (parsed.ok) {
        const mapped = mapVlmAttributes(parsed.attributes);
        return { ok: true, status: 'ok', attempts, mapped, resolved: resolveOutfit(mapped.extracted, request.body ?? 'male') };
      }
      if (attempt === 1) return fail(parsed.code, attempts);
    }
    return fail('invalid_output', attempts);
  } catch { return fail(abort.signal.aborted ? 'timeout' : 'provider_error', attempts); }
  finally { if (timer) clearTimeout(timer); abort.abort(); }
}
