import test from 'node:test';
import assert from 'node:assert/strict';

// Direct import and test without VM (TypeScript handles it)
import { CONSENT_TEXT } from '../src/constants/consentText';
import { getConsentText, createSendConsent } from '../src/utils/photoConsent';

test('C1.1: Groq consent text contains approved wording', () => {
  const groqText = CONSENT_TEXT.groq;
  
  assert.ok(groqText.body.includes('Groq'), 'Should mention Groq');
  assert.ok(groqText.body.includes('United States'), 'Should mention United States');
  assert.ok(groqText.body.includes('up to 30 days'), 'Should mention 30 days retention');
  assert.ok(groqText.body.includes('fix errors or check for abuse'), 'Should mention error fixing and abuse checking');
  assert.ok(groqText.body.includes('You can say No'), 'Should mention option to decline');
  assert.ok(groqText.body.includes('enter the pieces yourself'), 'Should mention manual entry');
  
  // Should NOT contain phrases that are only for Gemini
  assert.ok(!groqText.body.includes('Google'), 'Should not mention Google');
  assert.ok(!groqText.body.includes('reviewed by people'), 'Should not mention human review');
  assert.ok(!groqText.body.includes('improve Google'), 'Should not mention improving Google products');
});

test('C1.2: Gemini consent text preserved', () => {
  const geminiText = CONSENT_TEXT.gemini;
  
  assert.ok(geminiText.body.includes('Google'), 'Should mention Google');
  assert.ok(geminiText.body.includes('Gemini'), 'Should mention Gemini');
  assert.ok(geminiText.body.includes('reviewed by people'), 'Should mention human review possibility');
});

test('C1.3: getConsentText returns correct text for provider', () => {
  const groqConsent = getConsentText('groq');
  assert.ok(groqConsent.body.includes('Groq'), 'Groq provider should return Groq text');
  assert.ok(!groqConsent.body.includes('Google'), 'Groq provider should not return Google text');
  
  const geminiConsent = getConsentText('gemini');
  assert.ok(geminiConsent.body.includes('Google'), 'Gemini provider should return Google text');
  assert.ok(!geminiConsent.body.includes('Groq'), 'Gemini provider should not return Groq text');
});

test('C1.4: Profile description function works for both providers', () => {
  const profileDesc = CONSENT_TEXT.profile.description;
  
  const groqDesc = profileDesc('groq');
  assert.ok(groqDesc.includes('Groq'), 'Should mention Groq for groq provider');
  assert.ok(!groqDesc.includes('Gemini'), 'Should not mention Gemini for groq provider');
  
  const geminiDesc = profileDesc('gemini');
  assert.ok(geminiDesc.includes('Gemini'), 'Should mention Gemini for gemini provider');
  assert.ok(!geminiDesc.includes('Groq'), 'Should not mention Groq for gemini provider');
});

test('C1.5: Decline behavior unchanged - createSendConsent returns null', () => {
  // Decline = artOnlyTicked is false OR agreed is false
  assert.equal(createSendConsent({ artOnlyTicked: false, agreed: false }), null);
  assert.equal(createSendConsent({ artOnlyTicked: true, agreed: false }), null);
  assert.equal(createSendConsent({ artOnlyTicked: false, agreed: true }), null);
  
  // Only when BOTH are true does it return consent
  const consent = createSendConsent({ artOnlyTicked: true, agreed: true });
  assert.notEqual(consent, null);
  assert.equal(consent?.consent, true);
  assert.equal(consent?.characterArtOnly, true);
});
