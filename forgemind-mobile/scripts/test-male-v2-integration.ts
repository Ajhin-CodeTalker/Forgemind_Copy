import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { instantiateGarment, disposeGarment, selectBlenderGarment } from '../src/utils/blenderGarments';
import { referenceAssetSuggestions } from '../src/utils/referenceAssetSuggestions';
import { matchInventoryAsset } from '../src/utils/inventoryAssetMatch';
async function load(file: string) { const b = await readFile(file); return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, '')).scene; }
function skinned(scene: THREE.Object3D): THREE.SkinnedMesh { let result: THREE.SkinnedMesh | undefined; scene.traverse(o => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) result = o as THREE.SkinnedMesh; }); assert.ok(result); return result; }
test('male hoodie binds to real body skeleton and follows an arm rotation', async () => {
  const body = await load('assets/models/3D_Model_Male_V2_rigged.glb');
  const source = await load('assets/models/garments/blender/FM_hoodie_Male.glb');
  const garment = instantiateGarment(source, '#224466', false, body);
  body.add(garment); body.updateMatrixWorld(true);
  const bm = skinned(body), gm = skinned(garment); assert.equal(gm.skeleton, bm.skeleton);
  const arm = bm.skeleton.bones.findIndex(b => b.name === 'upperarmL');
  assert.notEqual(arm, -1);
  const indices = gm.geometry.getAttribute('skinIndex'), weights = gm.geometry.getAttribute('skinWeight');
  let vertex = -1;
  for (let i = 0; i < indices.count && vertex < 0; i++) for (let j = 0; j < 4; j++) if (indices.getComponent(i,j) === arm && weights.getComponent(i,j) > 0.9) { vertex = i; break; }
  assert.notEqual(vertex, -1); bm.skeleton.update();
  const before = gm.getVertexPosition(vertex, new THREE.Vector3());
  bm.skeleton.bones[arm].rotation.z += 0.35; body.updateMatrixWorld(true); bm.skeleton.update();
  const after = gm.getVertexPosition(vertex, new THREE.Vector3()); assert.ok(after.distanceTo(before) > 0.01);
  disposeGarment(garment); garment.removeFromParent();
});
test('selection excludes blocked and cross-body hoodie assets', () => {
  assert.equal(selectBlenderGarment('top','male',{garment:'fm-hoodie'})?.id, 'fm-hoodie');
  assert.equal(selectBlenderGarment('top','female',{garment:'fm-hoodie'}), undefined);
  assert.equal(selectBlenderGarment('gloves','male',{garment:'accessory-gloves'}), undefined);
});
test('reference suggestions require a confirmed visible hoodie and compatible body', () => {
  const review = { confirmed: true, components: [{ value: { type: 'top', name: 'Black hoodie', style: '', notes: '' } }] } as any;
  assert.equal(referenceAssetSuggestions(review, 'male', 'top')[0]?.id, 'fm-hoodie');
  assert.deepEqual(referenceAssetSuggestions(review, 'female', 'top'), []);
  assert.deepEqual(referenceAssetSuggestions({ ...review, confirmed: false }, 'male', 'top'), []);
  assert.deepEqual(referenceAssetSuggestions({ ...review, components: [] }, 'male', 'top'), []);
  assert.deepEqual(referenceAssetSuggestions(review, 'male', 'bottom'), []);
});
test('inventory hoodie matching checks category, description and body compatibility', () => {
  const item = { auto_categorized_type: 'top', original_input_text: 'Black hoodie', auto_categorized_style: '' } as const;
  assert.equal(matchInventoryAsset(item, 'male')?.id, 'fm-hoodie');
  assert.equal(matchInventoryAsset(item, 'female'), undefined);
  assert.equal(matchInventoryAsset({ ...item, original_input_text: 'Black shirt' }, 'male'), undefined);
  assert.equal(matchInventoryAsset({ ...item, auto_categorized_type: 'other' }, 'male'), undefined);
});
