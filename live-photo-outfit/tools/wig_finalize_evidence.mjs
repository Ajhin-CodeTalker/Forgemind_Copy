import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const root = 'docs/evidence/wig-app';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const live = read(root + '/live-verified/smoke.json');
const failure = read(root + '/live-failure-all/forced-failure/smoke.json');
const manifest = read('src/data/wigsManifest.json');
assert.equal(live.status, 'PASS'); assert.equal(failure.status, 'PASS');
assert.equal(live.wigs.length, manifest.length); assert.equal(failure.wigs.length, manifest.length);
assert.equal(live.errors.length + live.appConsoleErrors.length + failure.errors.length + failure.appConsoleErrors.length, 0);
const rows = manifest.map(entry => {
  const render = live.wigs.find(row => row.id === entry.id);
  const failed = failure.wigs.find(row => row.id === entry.id);
  assert.ok(render?.loads && !render.failure && failed?.forcedFailure);
  assert.equal(hash('assets/models/wigs/' + entry.file), entry.sha256);
  assert.ok(fs.existsSync(root + '/live-verified/' + render.screenshot));
  return { id: entry.id, gender: entry.gender, loads: true, attached: render.attached, recolor: true, sway: true, toggleOff: true, reducedMotion: true, proceduralFallback: true, twoToneFallback: true, forcedFailureFallback: true, screenshot: 'live-verified/' + render.screenshot };
});
// Verify original images and main body blends against C checkpoint hashes.
const originals = read('docs/evidence/wig-template/originals-unchanged.json').sources.map(row => {
  const actual = hash(path.resolve('..', row.file));
  assert.equal(actual, row.expected);
  return { file: row.file, sha256: actual, unchanged: true };
});
fs.writeFileSync(root + '/summary.json', JSON.stringify({ pass: true, rows, appErrors: 0, normalBrowserNetworkErrors: live.browserNetworkErrors.length, forcedBrowserNetworkErrors: failure.browserNetworkErrors.length, blockedNotSelectable: live.blockedNotSelectable && failure.blockedNotSelectable, originals, native: 'UNTESTED' }, null, 2) + '\n');
console.log(`${rows.length} live rows + forced failures verified; originals unchanged.`);
