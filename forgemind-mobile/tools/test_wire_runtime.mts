import fs from 'node:fs';
import assert from 'node:assert/strict';
import { garmentManifest, hiddenGarmentSlots } from '../src/utils/blenderGarments';

const dress = garmentManifest.find(e => e.gender === 'male' && e.hidesSlots.some(slot => slot === 'bottom'))!;
assert.ok(dress?.file);
const loaded = new Set([dress.file!]);
assert.equal(hiddenGarmentSlots([dress], new Set()).has('bottom'), false, 'loading keeps fallback bottom');
assert.equal(hiddenGarmentSlots([dress], loaded).has('bottom'), true, 'loaded dress excludes bottom');
assert.equal(hiddenGarmentSlots([{ ...dress, status: 'blocked' }], loaded).has('bottom'), false, 'blocked dress keeps fallback');
assert.equal(hiddenGarmentSlots([{ ...dress, status: 'pending' }], loaded).has('bottom'), false, 'pending dress keeps fallback');
assert.equal(hiddenGarmentSlots([], loaded).has('bottom'), false, 'swap away restores bottom');
assert.ok(garmentManifest.filter(e => e.gender === 'female' && e.status === 'ready').every(e => e.file && e.fitStatus === 'measured-pass'));
assert.ok(garmentManifest.some(e => e.gender === 'male' && e.status === 'blocked'));
fs.writeFileSync('docs/evidence/wire-garments/runtime-regression.json', JSON.stringify({ assertions: 7, passed: 7, scope: 'Manifest exclusion behavior: loaded, loading, blocked, pending, slot swap; gender readiness. No browser render claim.' }, null, 2));
console.log('7 runtime-selection assertions passed');
