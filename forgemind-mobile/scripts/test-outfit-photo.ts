import amber from '../src/data/demoResults/amber-result.json';
import aki from '../src/data/demoResults/aki-live-result.json';
import {
  assertSendConsent,
  bodyForBackend,
  describeOutfitPhotoError,
  validateOutfitPhotoResult,
} from '../src/utils/outfitPhoto';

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
function mustThrow(fn: () => unknown, label: string): void {
  let threw = false;
  try {
    fn();
  } catch {
    threw = true;
  }
  if (!threw) throw new Error(`${label} was accepted but should be rejected`);
}
function copy(value: unknown): any {
  return JSON.parse(JSON.stringify(value));
}

check('saved Amber result is accepted (Female)', () => {
  const r = validateOutfitPhotoResult(amber);
  expect(r.body === 'Female', 'body should be Female');
  expect(r.slots.bottom?.tier === 'A', 'bottom should be tier A');
  expect(r.slots.footwear?.tier === 'C', 'footwear should be tier C');
  expect(r.slots.top === null, 'top should be empty');
});

check('saved Aki result is accepted (Male)', () => {
  const r = validateOutfitPhotoResult(aki);
  expect(r.body === 'Male', 'body should be Male');
  expect(r.slots.top?.tier === 'C', 'top should be tier C');
  expect(r.slots.bottom?.tier === 'A', 'bottom should be tier A');
});

check('all nine slots are present after validation', () => {
  expect(Object.keys(validateOutfitPhotoResult(amber).slots).length === 9, 'expected 9 slots');
});

check('missing slot is rejected', () => {
  const x = copy(amber);
  delete x.slots.gloves;
  mustThrow(() => validateOutfitPhotoResult(x), 'missing gloves slot');
});

check('unknown slot is rejected', () => {
  const x = copy(amber);
  x.slots.cape = null;
  mustThrow(() => validateOutfitPhotoResult(x), 'unknown cape slot');
});

check('wrong schema version is rejected', () => {
  const x = copy(amber);
  x.schema_version = 2;
  mustThrow(() => validateOutfitPhotoResult(x), 'schema_version 2');
});

check('lowercase body value is rejected', () => {
  const x = copy(amber);
  x.body = 'female';
  mustThrow(() => validateOutfitPhotoResult(x), 'lowercase body');
});

check('bad color is rejected', () => {
  const x = copy(amber);
  x.slots.bottom.color = '#broken';
  mustThrow(() => validateOutfitPhotoResult(x), 'bad color');
});

check('bad tier is rejected', () => {
  const x = copy(amber);
  x.slots.bottom.tier = 'Z';
  mustThrow(() => validateOutfitPhotoResult(x), 'tier Z');
});

check('confidence outside 0 to 1 is rejected', () => {
  const x = copy(amber);
  x.slots.bottom.confidence = 1.5;
  mustThrow(() => validateOutfitPhotoResult(x), 'confidence 1.5');
});

check('a missing color is allowed', () => {
  const x = copy(amber);
  delete x.slots.bottom.color;
  const r = validateOutfitPhotoResult(x);
  expect(r.slots.bottom?.color === undefined, 'color should be undefined');
});

check('non-object responses are rejected', () => {
  mustThrow(() => validateOutfitPhotoResult(null), 'null');
  mustThrow(() => validateOutfitPhotoResult('text'), 'string');
  mustThrow(() => validateOutfitPhotoResult([]), 'array');
});

check('consent guard accepts both flags true', () => {
  assertSendConsent({ consent: true, characterArtOnly: true });
});

check('consent guard rejects missing, false and string values', () => {
  const bad: unknown[] = [
    undefined,
    null,
    {},
    { consent: true },
    { characterArtOnly: true },
    { consent: false, characterArtOnly: true },
    { consent: true, characterArtOnly: false },
    { consent: 'true', characterArtOnly: 'true' },
  ];
  for (const value of bad) mustThrow(() => assertSendConsent(value), JSON.stringify(value));
});

check('body mapping converts male and female and rejects others', () => {
  expect(bodyForBackend('male') === 'Male', 'male -> Male');
  expect(bodyForBackend('female') === 'Female', 'female -> Female');
  mustThrow(() => bodyForBackend('other'), 'other');
  mustThrow(() => bodyForBackend(''), 'empty');
});

check('unclassified 503 reports unavailability without asserting overload', () => {
  const message = describeOutfitPhotoError(503, null);
  expect(message.includes('unavailable'), 'should explain unavailability');
  expect(!message.includes('busy'), 'an unclassified failure does not prove overload');
});

check('error text for 502 offers manual entry', () => {
  expect(describeOutfitPhotoError(502, null).includes('manually'), 'should mention manually');
});

check('error text for 400 uses the server message when present', () => {
  const text = describeOutfitPhotoError(400, { error: { message: 'image: bad_dimensions' } });
  expect(text.includes('bad_dimensions'), 'should include the server message');
});

check('error text for 400 without a message is still readable', () => {
  expect(describeOutfitPhotoError(400, null).length > 10, 'should not be empty');
});

check('error text never crashes on odd bodies', () => {
  for (const body of [undefined, 'x', [1], 42]) {
    expect(describeOutfitPhotoError(500, body).includes('500'), 'should mention the status');
  }
});

check('generated capri piece needs no library file and retains parameters', () => {
  const x = copy(aki);
  x.slots.bottom = { source: 'parametric', tier: 'B', generator: 'body-region',
    params: { shape: 'fitted', garment: 'auto', length: 'knee' }, confidence: 0.8, placed: true };
  const piece = validateOutfitPhotoResult(x).slots.bottom;
  expect(piece?.generator === 'body-region' && piece.params?.length === 'knee' && piece.file === undefined, 'generator data lost');
  for (const patch of [{ file: 'fake.glb' }, { tier: 'A' }, { generator: 'other' }, { params: {} }]) {
    const bad = copy(x); Object.assign(bad.slots.bottom, patch);
    mustThrow(() => validateOutfitPhotoResult(bad), 'invalid generator');
  }
});
check('source and tier must agree; unsupported source is rejected', () => {
  for (const patch of [{ source: 'other' }, { tier: 'B' }, { source: 'fallback', tier: 'A' }]) {
    const x = copy(aki); Object.assign(x.slots.bottom, patch);
    mustThrow(() => validateOutfitPhotoResult(x), 'source/tier mismatch');
  }
});
check('low-confidence placement and invalid hidden slots are rejected', () => {
  const x = copy(aki); x.slots.bottom.confidence = 0.1; x.slots.bottom.placed = true;
  mustThrow(() => validateOutfitPhotoResult(x), 'low confidence placed');
  const y = copy(aki); y.hidden = ['invented'];
  mustThrow(() => validateOutfitPhotoResult(y), 'unknown hidden slot');
});

console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
if (failed > 0) process.exitCode = 1;
