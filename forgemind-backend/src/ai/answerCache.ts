import crypto from 'node:crypto';

export interface AnswerCacheEntry {
  hash: string;
  answer: any;
  timestamp: number;
}

// In-memory cache for the current process lifetime
const cache = new Map<string, AnswerCacheEntry>();

export function generateHash(input: string | Buffer): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function getCacheKey(core: string, prompt: string, imageHash?: string): string {
  const parts = [core, prompt, imageHash || 'no-image'].filter(Boolean);
  return generateHash(parts.join(':'));
}

export function getCachedAnswer(key: string): any | null {
  const entry = cache.get(key);
  if (!entry) return null;
  return entry.answer;
}

export function setCachedAnswer(key: string, answer: any): void {
  cache.set(key, {
    hash: key,
    answer,
    timestamp: Date.now(),
  });
}

/**
 * Fixture mode: returns pre-defined mock answers for development without network calls.
 * Enabled by setting FORGEMIND_AI_MODE=fixture in environment.
 */
export function isFixtureMode(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.FORGEMIND_AI_MODE === 'fixture';
}

export function getFixtureAnswer(core: string): any {
  // Return a standardized mock fixture for each core
  switch (core) {
    case 'budget':
      return { total_estimate: 100, breakdown: [{ item: 'fabric', cost: 100 }] };
    case 'character':
      return { name: 'Test Character', traits: ['brave'] };
    case 'attire':
      return { components: [{ name: 'Test Top', category: 'shirt' }] };
    case 'build':
      return { steps: [{ order: 1, action: 'sew' }] };
    default:
      return { status: 'mock' };
  }
}
