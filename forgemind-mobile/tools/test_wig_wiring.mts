import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { wigManifest, selectWig, instantiateWig, updateWigSway, disposeWig } from '../src/utils/blenderWigs';
import config from '../src/data/wigConfig.json';

const load = async (file: string) => {
  const bytes = fs.readFileSync(file);
  return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')).scene;
};
const results = [];
for (const entry of wigManifest) {
  const body = await load(`assets/models/3D_Model_${entry.gender === 'male' ? 'Male' : 'Female'}_V2_rigged.glb`);
  // Nonidentity parent transform catches accidental world/model-frame confusion.
  body.position.set(2, -1, 3); body.rotation.y = 0.4; body.scale.setScalar(0.8);
  body.updateMatrixWorld(true);
  const source = await load('assets/models/wigs/' + entry.file);
  assert.equal(selectWig(entry.gender, { wigAsset: entry.presetId })?.id, entry.id);
  assert.equal(selectWig(entry.gender, { wigAsset: entry.presetId, gradient: 'two_tone' }), undefined);
  assert.equal(selectWig(entry.gender, { wigAsset: 'missing' }), undefined);
  const expected = new THREE.Matrix4().multiplyMatrices(body.matrixWorld, source.matrix);
  const instance = instantiateWig(source, body, 'head', '#12ab34');
  body.updateMatrixWorld(true);
  const error = Math.max(...instance.matrixWorld.elements.map((value, index) => Math.abs(value - expected.elements[index])));
  assert.ok(error < 1e-6);
  assert.equal(instance.parent?.name, 'head');
  let vertices = 0, roots = 0, tips = 0;
  instance.traverse(node => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    const original = source.getObjectByName(mesh.name) as THREE.Mesh;
    assert.equal(mesh.geometry, original.geometry);
    assert.notEqual(mesh.material, original.material);
    assert.equal((mesh.material as THREE.MeshStandardMaterial).color.getHexString(), '12ab34');
    const weights = mesh.geometry.getAttribute(config.weightAttribute);
    for (let index = 0; index < weights.count; index++) {
      vertices++;
      if (weights.getX(index) === 0) roots++;
      if (weights.getX(index) === 1) tips++;
    }
  });
  const samples = [];
  for (let frame = 0; frame < 1800; frame++) {
    updateWigSway(instance, frame / 60, 1 / 60, true);
    assert.ok(Math.abs(instance.userData.wigDisplacement.value) <= config.sway.amplitudeMetres);
    if (frame % 100 === 0) samples.push(instance.userData.wigDisplacement.value);
  }
  assert.ok(Math.max(...samples) - Math.min(...samples) > 0.001);
  for (let frame = 0; frame < 180; frame++) updateWigSway(instance, 30 + frame / 60, 1 / 60, false);
  assert.equal(instance.userData.wigDisplacement.value, 0);
  let geometryDisposals = 0;
  source.traverse(node => { const mesh = node as THREE.Mesh; if (mesh.isMesh) mesh.geometry.addEventListener('dispose', () => geometryDisposals++); });
  disposeWig(instance);
  assert.equal(instance.parent, null);
  assert.equal(geometryDisposals, 0);
  assert.ok(roots && tips);
  results.push({ id: entry.id, parent: 'head', matrixError: error, tint: '12ab34', sharedGeometry: true, vertices, roots, tips, swayBounded30Seconds: true, returnedToRest: true, geometryDisposals });
}
assert.equal(selectWig('male', { wigAsset: 'spiky_short' }), undefined);
assert.equal(selectWig('female', { wigAsset: 'ponytail' }), undefined);
fs.writeFileSync('docs/evidence/wig-app/runtime-wigs.json', JSON.stringify({ pass: true, results, scope: 'Real GLBs, transforms/tint/weights/lifecycle, 30s simulation; browser evidence separate.' }, null, 2) + '\n');
console.log(`${results.length} real-GLB wig wiring checks passed`);
