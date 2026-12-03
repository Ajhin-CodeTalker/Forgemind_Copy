import { assertSendConsent } from '../src/utils/outfitPhoto';
import {
  CONSENT_ART_ONLY_LABEL,
  CONSENT_BODY,
  createSendConsent,
} from '../src/utils/photoConsent';

declare const process: { exitCode?: number };

let passed = 0;
let failed = 0;

function check(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log(`PASS ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL ${name}: ${(error as Error).message}`);
  }
}
function expect(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

check('ticked box and Send produce the consent object', () => {
  const consent = createSendConsent({ artOnlyTicked: true, agreed: true });
  expect(consent !== null, 'should not be null');
  expect(consent?.consent === true && consent?.characterArtOnly === true, 'both flags should be true');
});

check('unticked box gives no consent', () => {
  expect(createSendConsent({ artOnlyTicked: false, agreed: true }) === null, 'should be null');
});

check('not agreed gives no consent', () => {
  expect(createSendConsent({ artOnlyTicked: true, agreed: false }) === null, 'should be null');
});

check('neither ticked nor agreed gives no consent', () => {
  expect(createSendConsent({ artOnlyTicked: false, agreed: false }) === null, 'should be null');
});

check('values that are not exactly true give no consent', () => {
  const loose: any = { artOnlyTicked: 'true', agreed: 1 };
  expect(createSendConsent(loose) === null, 'should be null for non-boolean values');
});

check('the consent object is accepted by the upload service guard', () => {
  const consent = createSendConsent({ artOnlyTicked: true, agreed: true });
  assertSendConsent(consent);
});

check('the safety wording still says drawn art and no real people', () => {
  expect(CONSENT_ART_ONLY_LABEL.includes('drawn character art'), 'label should say drawn character art');
  expect(CONSENT_ART_ONLY_LABEL.includes('real person'), 'label should mention a real person');
  expect(CONSENT_BODY.includes('real person'), 'body should warn about real people');
});

console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
if (failed > 0) process.exitCode = 1;
