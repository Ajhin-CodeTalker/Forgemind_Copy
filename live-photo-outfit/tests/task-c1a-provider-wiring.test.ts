/**
 * C1-A: Provider wiring tests
 * Tests that provider flows from backend to modal correctly
 */
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getAiProvider, clearProviderCache } from '../src/services/AiProviderService.ts';
import { getConsentText } from '../src/utils/photoConsent.ts';
import { CONSENT_TEXT } from '../src/constants/consentText.ts';

// Mock fetch for tests
const originalFetch = global.fetch;

function mockFetch(response: { ok: boolean; json: () => Promise<unknown> }) {
  global.fetch = async () => response as Response;
}

function restoreFetch() {
  global.fetch = originalFetch;
}

describe('C1-A: Provider wiring', () => {
  test('C1A.1: getAiProvider returns gemini when backend returns it', async () => {
    clearProviderCache();
    mockFetch({ ok: true, json: async () => ({ status: 'ok', aiProvider: 'gemini' }) });
    
    const provider = await getAiProvider();
    assert.equal(provider, 'gemini');
    
    restoreFetch();
  });

  test('C1A.2: getAiProvider returns groq when backend returns it', async () => {
    clearProviderCache();
    mockFetch({ ok: true, json: async () => ({ status: 'ok', aiProvider: 'groq' }) });
    
    const provider = await getAiProvider();
    assert.equal(provider, 'groq');
    
    restoreFetch();
  });

  test('C1A.3: getAiProvider returns unknown when aiProvider field missing', async () => {
    clearProviderCache();
    mockFetch({ ok: true, json: async () => ({ status: 'ok' }) });
    
    const provider = await getAiProvider();
    assert.equal(provider, 'unknown');
    
    restoreFetch();
  });

  test('C1A.4: getAiProvider returns unknown when backend unavailable', async () => {
    clearProviderCache();
    mockFetch({ ok: false, json: async () => ({}) });
    
    const provider = await getAiProvider();
    assert.equal(provider, 'unknown');
    
    restoreFetch();
  });

  test('C1A.5: getAiProvider caches result', async () => {
    clearProviderCache();
    let callCount = 0;
    global.fetch = async () => {
      callCount++;
      return { ok: true, json: async () => ({ aiProvider: 'gemini' }) } as Response;
    };
    
    const provider1 = await getAiProvider();
    const provider2 = await getAiProvider();
    
    assert.equal(provider1, 'gemini');
    assert.equal(provider2, 'gemini');
    assert.equal(callCount, 1, 'should only fetch once');
    
    restoreFetch();
  });

  test('C1A.6: getConsentText returns correct text for gemini', () => {
    const text = getConsentText('gemini');
    
    assert.equal(text.title, CONSENT_TEXT.gemini.title);
    assert.equal(text.body, CONSENT_TEXT.gemini.body);
    assert.equal(text.artOnlyLabel, CONSENT_TEXT.gemini.artOnly);
    assert.equal(text.sendLabel, CONSENT_TEXT.gemini.send);
    assert.equal(text.cancelLabel, CONSENT_TEXT.gemini.cancel);
  });

  test('C1A.7: getConsentText returns correct text for groq', () => {
    const text = getConsentText('groq');
    
    assert.equal(text.title, CONSENT_TEXT.groq.title);
    assert.equal(text.body, CONSENT_TEXT.groq.body);
    assert.equal(text.artOnlyLabel, CONSENT_TEXT.groq.artOnly);
    assert.equal(text.sendLabel, CONSENT_TEXT.groq.send);
    assert.equal(text.cancelLabel, CONSENT_TEXT.groq.cancel);
  });

  test('C1A.8: profile.description is a function returning correct text', () => {
    const geminiDesc = CONSENT_TEXT.profile.description('gemini');
    const groqDesc = CONSENT_TEXT.profile.description('groq');
    
    assert.ok(geminiDesc.includes('Gemini'), 'gemini description mentions Gemini');
    assert.ok(groqDesc.includes('Groq'), 'groq description mentions Groq');
    assert.ok(!geminiDesc.includes('Groq'), 'gemini description does not mention Groq');
    assert.ok(!groqDesc.includes('Gemini'), 'groq description does not mention Gemini');
  });
});
