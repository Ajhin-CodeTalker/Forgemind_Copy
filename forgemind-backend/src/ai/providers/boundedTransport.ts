import type { GeminiTransport } from '../geminiAdapter';
import type { ProviderError } from './types';
import { cloudTransport } from '../dispatchPolicy';
export class ProviderFailure extends Error { constructor(public readonly code: ProviderError) { super(code); } }
export const MAX_REQUEST_BYTES = 2 * 1024 * 1024, MAX_RESPONSE_BYTES = 512 * 1024;
export function boundedBody(value: unknown): string {
  const body = JSON.stringify(value);
  if (Buffer.byteLength(body) > MAX_REQUEST_BYTES) throw new ProviderFailure('request_too_large');
  return body;
}
/** Read streams before parsing. JSON-only legacy test doubles remain supported. */
export function boundedTransport(transport: GeminiTransport = cloudTransport()): GeminiTransport {
  return async (url,init) => {
    if (Buffer.byteLength(init.body) > MAX_REQUEST_BYTES) throw new ProviderFailure('request_too_large');
    const response = await transport(url,init);
    return { status: response.status, headers: response.headers, body: response.body, json: async () => {
      const body = response.body as ReadableStream<Uint8Array> | undefined;
      if (!body?.getReader) {
        const value = await response.json();
        if (Buffer.byteLength(JSON.stringify(value)) > MAX_RESPONSE_BYTES) throw new ProviderFailure('output_too_large');
        return value;
      }
      const reader = body.getReader(); let size = 0; const chunks: Buffer[] = [];
      const abort=()=>{void reader.cancel().catch(()=>{});};
      init.signal?.addEventListener('abort',abort,{once:true});
      try {
        while (true) {
          if (init.signal?.aborted) throw new ProviderFailure('canceled');
          const {done,value} = await reader.read(); if (done) break;
          size += value.byteLength;
          if (size > MAX_RESPONSE_BYTES) throw new ProviderFailure('output_too_large');
          chunks.push(Buffer.from(value));
        }
        if(init.signal?.aborted)throw new ProviderFailure('canceled');
        return JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } finally { init.signal?.removeEventListener('abort',abort); void reader.cancel().catch(() => {}); reader.releaseLock(); }
    }};
  };
}
export async function deadline<T>(work: (signal: AbortSignal) => Promise<T>, ms: number, parent?: AbortSignal): Promise<T> {
  const controller = new AbortController(); let timer: ReturnType<typeof setTimeout> | undefined;
  let abort = () => {};
  const stopped = new Promise<never>((_,reject) => {
    abort = () => { controller.abort(); reject(new ProviderFailure('canceled')); };
    if (parent?.aborted) { abort(); return; }
    parent?.addEventListener('abort',abort,{once:true});
    timer = setTimeout(() => { controller.abort(); reject(new ProviderFailure('timeout')); },ms);
  });
  try { return await Promise.race([stopped, Promise.resolve().then(() => { if(controller.signal.aborted) throw new ProviderFailure('canceled'); return work(controller.signal); })]); }
  finally { if(timer)clearTimeout(timer); parent?.removeEventListener('abort',abort); controller.abort(); }
}
export function abortableSleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise<void>((resolve,reject) => {
    if(signal.aborted){reject(new ProviderFailure('canceled'));return;}
    const abort=()=>{clearTimeout(timer);reject(new ProviderFailure('canceled'));};
    const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve();},Math.min(ms,2147483647));
    signal.addEventListener('abort',abort,{once:true});
  }).then(() => ms > 2147483647 ? abortableSleep(ms-2147483647,signal) : undefined);
}
