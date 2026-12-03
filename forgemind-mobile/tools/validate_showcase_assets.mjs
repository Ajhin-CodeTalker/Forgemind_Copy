// Runtime and geometric gates for the dependency-free showcase extraction stage.
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three-stdlib';
import { MeshBVH } from 'three-mesh-bvh';
const root = path.resolve(process.argv[2] || '../showcase-work-2026-11-21');
const rows = JSON.parse(fs.readFileSync(path.join(root, 'extraction-report.json')));
const loader = new GLTFLoader();
async function load(file) { const b = fs.readFileSync(file); return loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''); }
function meshes(scene) { const a = []; scene.traverse(o => { if (o.isMesh) a.push(o); }); return a; }
function worldGeometry(mesh) { const g = mesh.geometry.clone(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = mesh.isSkinnedMesh ? mesh.getVertexPosition(i, new THREE.Vector3()) : new THREE.Vector3().fromBufferAttribute(p, i); v.applyMatrix4(mesh.matrixWorld); p.setXYZ(i, v.x, v.y, v.z); } return g; }
const bodies = {};
for (const [gender, version] of [['female', 'V3'], ['male', 'V9']]) {
  const g = await load(`assets/models/3D_Model_${gender === 'female' ? 'Female' : 'Male'}_${version}_rigged.glb`);
  g.scene.updateMatrixWorld(true); const body = meshes(g.scene)[0]; if (!body?.isSkinnedMesh) throw Error(`Invalid ${gender} body`);
  bodies[gender] = { scene: g.scene, body, bvh: new MeshBVH(worldGeometry(body)) };
}
let total = 0;
for (const row of rows) {
  if (row.status !== 'BLOCKED-PENDING-VALIDATION') continue;
  try {
    const gltf = await load(row.candidate), body = bodies[row.gender]; gltf.scene.updateMatrixWorld(true);
    const candidates = meshes(gltf.scene);
    if (gltf.scenes.length !== 1 || candidates.length !== 1) throw Error('SCENE: expected one scene and one mesh');
    const mesh = candidates[0];
    if (row.skinned) {
      if (!mesh.isSkinnedMesh || !mesh.geometry.attributes.skinIndex || !mesh.geometry.attributes.skinWeight) throw Error('SKIN: missing skin attributes');
      const a = mesh.skeleton, b = body.body.skeleton;
      if (a.bones.length !== b.bones.length || a.bones.some((bone, i) => bone.name !== b.bones[i].name)) throw Error('SKELETON: joint names or order differ');
      if (a.boneInverses.some((m, i) => m.elements.some((v, j) => Math.abs(v - b.boneInverses[i].elements[j]) > 1e-5))) throw Error('BIND: inverse bind matrices differ');
    } else if (row.category !== 'props') throw Error('SKIN: unskinned non-prop');
    if (row.category === 'props') {
      const hand = body.scene.getObjectByName('handR'); if (!hand?.isBone) throw Error('PLACEMENT: missing hand bone');
      const center = new THREE.Box3().setFromObject(gltf.scene).getCenter(new THREE.Vector3());
      const handPosition = hand.getWorldPosition(new THREE.Vector3());
      const distance = center.distanceTo(handPosition); row.attachmentDistanceM = distance;
      if (distance > .5) throw Error(`PLACEMENT: prop center is ${distance.toFixed(3)} m from hand`);
    }
    if (row.category === 'hair') {
      const head = body.scene.getObjectByName('head'); if (!head?.isBone) throw Error('HEAD: missing head bone');
      // Attach the actual loaded asset clone while preserving its authored world transform.
      const probe = gltf.scene.clone(true); body.scene.add(probe); body.scene.updateMatrixWorld(true);
      const before = probe.matrixWorld.clone(); head.attach(probe); body.scene.updateMatrixWorld(true);
      const error = Math.max(...before.elements.map((v, i) => Math.abs(v - probe.matrixWorld.elements[i])));
      if (probe.parent !== head || error > 1e-5) throw Error('HEAD: asset attachment or world transform failed');
      head.remove(probe);
    }
    if (row.category !== 'props') {
      const geometry = worldGeometry(mesh), positions = geometry.attributes.position, bvh = body.bvh;
      let inside = 0, min = Infinity, max = 0;
      const dirs = [[.963,.241,.12],[-.172,.936,.307],[.193,-.283,.94]].map(v => new THREE.Vector3(...v).normalize());
      for (let i = 0; i < positions.count; i++) {
        const p = new THREE.Vector3().fromBufferAttribute(positions, i); let votes = 0;
        for (const d of dirs) { const hits = bvh.raycast(new THREE.Ray(p, d), THREE.DoubleSide); if (new Set(hits.map(h => Math.round(h.distance / 1e-7))).size % 2) votes++; }
        if (votes === 3) inside++;
        const dist = bvh.closestPointToPoint(p).distance; min = Math.min(min, dist); max = Math.max(max, dist);
      }
      row.fit = { vertices: positions.count, inside, minGapM: min, maxGapM: max };
      if (inside) throw Error(`FIT: ${inside} vertices inside body`);
      if (min < .001) throw Error(`FIT: minimum clearance ${min} m is below 1 mm`);
      const maxAllowed = row.category === 'dresses' || /skirt/i.test(row.rawMeshName) ? .34 : row.category === 'hair' ? .35 : .08;
      if (max > maxAllowed) throw Error(`FIT: maximum gap ${max} m exceeds ${maxAllowed} m`);
    }
    if (total + row.bytes > 80000000) throw Error('BUDGET: 80 MB showcase cap');
    total += row.bytes; row.status = 'READY'; row.reason = null;
  } catch (error) { row.reason = String(error.message || error); row.status = `BLOCKED-${row.reason.split(':')[0].replace(/[^A-Z]/g, '') || 'VALIDATION'}`; }
  fs.writeFileSync(path.join(root, 'validation-report.json'), JSON.stringify(rows, null, 2) + '\n');
  console.log(`${row.gender} ${row.rawMeshName}: ${row.status}${row.reason ? ` ${row.reason}` : ''}`);
}
fs.writeFileSync(path.join(root, 'validation-report.json'), JSON.stringify(rows, null, 2) + '\n');
console.log(JSON.stringify({ ready: rows.filter(r => r.status === 'READY').length, totalBytes: total }));
