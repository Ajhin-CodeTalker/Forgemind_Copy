import fs from 'node:fs';
import crypto from 'node:crypto';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const rows = [];
for (const gender of ['Male', 'Female']) {
  const name = `3D_Model_${gender}_V2`;
  const source = `../forgemind-ai/chracters_datasets/${gender}_3D_Model/${name}_rigged.glb`;
  const app = `assets/models/${name}_rigged.glb`;
  const contractPath = source.replace('_rigged.glb', '_contract.json');
  const contract = JSON.parse(fs.readFileSync(contractPath));
  const bytes = fs.readFileSync(source);
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  gltf.scene.updateMatrixWorld(true);
  const bones = [];
  gltf.scene.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    mesh.skeleton.bones.forEach((bone, i) => {
      const delta = bone.matrixWorld.clone().multiply(mesh.skeleton.boneInverses[i]);
      const error = Math.max(...delta.elements.map((v, j) => Math.abs(v - new THREE.Matrix4().elements[j])));
      const reference = contract.bones.find(b => b.name === bone.name);
      const position = bone.getWorldPosition(new THREE.Vector3());
      const head = reference ? new THREE.Vector3(reference.head[0], reference.head[2], -reference.head[1]) : null;
      bones.push({ name: bone.name, rotation: bone.quaternion.toArray(), bindDeltaMax: error, inContract: !!reference, contractHeadGapMM: head ? position.distanceTo(head) * 1000 : null });
    });
  });
  const sameAsApp = hash(source) === hash(app);
  rows.push({ gender, source, app, contractPath, contractModified: fs.statSync(contractPath).mtime.toISOString(), contractSameAsApp: hash(contractPath) === hash(`assets/models/${name}_contract.json`), sourceModified: fs.statSync(source).mtime.toISOString(), appModified: fs.statSync(app).mtime.toISOString(), sourceHash: hash(source), appHash: hash(app), sameAsApp, bones, restBindConsistent: bones.length > 0 && bones.every(b => b.bindDeltaMax < 1e-4), decision: sameAsApp ? 'BLOCKED_NO_NEW_EXPORT: source identical to existing app asset; re-export reset_pose, verify, export' : 'REQUIRES_REVIEW' });
}
fs.writeFileSync('docs/evidence/wire-garments/body-audit.json', JSON.stringify(rows, null, 2));
console.log(rows.map(r => ({ gender: r.gender, sameAsApp: r.sameAsApp, modified: r.sourceModified, restBindConsistent: r.restBindConsistent, maxBindDelta: Math.max(...r.bones.map(b => b.bindDeltaMax)), decision: r.decision })));
