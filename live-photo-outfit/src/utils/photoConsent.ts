/**
 * Consent rules and wording for sending an image for analysis.
 * Pure logic, no React Native imports, so a plain script can test it.
 *
 * The wording is a DRAFT. It needs the adviser's approval before the final
 * defense. It is not legal advice.
 */
import type { PhotoSendConsent } from '../types/outfitPhoto.ts';
import { CONSENT_TEXT } from '../constants/consentText.ts';

export function getConsentText(provider: 'gemini' | 'groq') {
  const text = provider === 'groq' ? CONSENT_TEXT.groq : CONSENT_TEXT.gemini;
  return {
    title: text.title,
    body: text.body,
    artOnlyLabel: text.artOnly,
    sendLabel: text.send,
    cancelLabel: text.cancel,
  };
}

/**
 * Returns the consent object ONLY when the art-only box is ticked AND the user
 * pressed Send. Anything else returns null. Values must be exactly true.
 */
export function createSendConsent(input: {
  artOnlyTicked: boolean;
  agreed: boolean;
}): PhotoSendConsent | null {
  if (input.artOnlyTicked !== true || input.agreed !== true) return null;
  return { consent: true, characterArtOnly: true };
}
