import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshBVH } from 'three-mesh-bvh';
import { garmentManifest, selectBlenderGarment, instantiateGarment, disposeGarment } from '../src/utils/blenderGarments';

const out = process.env.FORGE_GARMENT_TEST_OUT || 'docs/evidence/wire-garments';
fs.mkdirSync(out, { recursive: true });
async function load(file: string) {
  const bytes = fs.readFileSync(file);
  return new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
}
const body = (await load('assets/models/3D_Model_Male_V2_rigged.glb')).scene;
body.updateMatrixWorld(true);
let skin!: THREE.SkinnedMesh;
body.traverse(object => { if (object instanceof THREE.SkinnedMesh) skin = object; });
assert.ok(skin);
skin.skeleton.update();
const geometry = skin.geometry.clone();
const positions = geometry.getAttribute('position');
for (let i = 0; i < positions.count; i++) {
  const point = skin.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(skin.matrixWorld);
  positions.setXYZ(i, point.x, point.y, point.z);
}
const bvh = new MeshBVH(geometry);
const report: any = { method: 'Real GLTFLoader; all garment vertices vs V2 bind-pose body MeshBVH. Inside requires odd deduplicated intersections along all three rays. Bounds/gaps are geometric evidence, not visual fit certification. Does not detect every possible triangle intersection.', garments: [] };
for (const entry of garmentManifest.filter(e => e.gender === 'male' && e.file)) {
  const gltf = await load(entry.file!);
  const originalMaterials: THREE.Material[] = [];
  gltf.scene.traverse(o => { if (o instanceof THREE.Mesh) originalMaterials.push(...(Array.isArray(o.material) ? o.material : [o.material])); });
  const instance = instantiateGarment(gltf.scene, '#12ab34', false, body);
  const other = instantiateGarment(gltf.scene, '#ff0022');
  body.add(instance); body.updateMatrixWorld(true);
  let vertices = 0, inside = 0, minGap = Infinity, maxGap = 0;
  instance.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    if (object instanceof THREE.SkinnedMesh) assert.equal(object.skeleton, skin.skeleton);
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach(m => { assert.ok(!originalMaterials.includes(m)); assert.equal((m as THREE.MeshStandardMaterial).color.getHexString(), '12ab34'); });
    const attribute = object.geometry.getAttribute('position');
    for (let i = 0; i < attribute.count; i++) {
      const point = (object instanceof THREE.SkinnedMesh ? object.getVertexPosition(i, new THREE.Vector3()) : new THREE.Vector3().fromBufferAttribute(attribute, i)).applyMatrix4(object.matrixWorld);
      const insideVotes = [[0.963, 0.241, 0.120], [-0.172, 0.936, 0.307], [0.193, -0.283, 0.940]].filter(direction => {
        const hits = bvh.raycast(new THREE.Ray(point, new THREE.Vector3(...direction).normalize()), THREE.DoubleSide);
        const distances = [...new Set(hits.map(h => Math.round(h.distance * 1e7)))].filter(d => d > 1);
        return distances.length % 2;
      }).length;
      if (insideVotes === 3) inside++;
      const closest = bvh.closestPointToPoint(point)!;
      minGap = Math.min(minGap, closest.distance); maxGap = Math.max(maxGap, closest.distance); vertices++;
    }
  });
  other.traverse(o => { if (o instanceof THREE.Mesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => assert.equal(m.color.getHexString(), 'ff0022')); });
  instance.visible = false; assert.equal(instance.visible, false);
  instance.visible = true; assert.equal(instance.visible, true);
  body.remove(instance); assert.equal(instance.parent, null);
  const row = { id: entry.id, status: entry.status, loads: true, vertices, inside, minGapMM: minGap * 1000, maxGapMM: maxGap * 1000, recolor: true, materialIsolation: true, hideShow: true, aligned: inside ? 'FAILED_CLIPPING_GATE' : 'VISUAL_NOT_RUN' };
  report.garments.push(row);
  disposeGarment(instance); disposeGarment(other);
}
assert.equal(selectBlenderGarment('wig', 'male'), undefined);
assert.equal(selectBlenderGarment('top', 'female'), undefined);
assert.equal(selectBlenderGarment('top', 'male', { neckline: 'off_shoulder' }), undefined);
assert.equal(selectBlenderGarment('bottom', 'male', { length: 'shorts' })?.id, 'bottom-shorts');
try { await load('assets/models/garments/blender/FORCED_MISSING.glb'); assert.fail('Expected failure'); } catch (error) { assert.match(String(error), /ENOENT/); report.forcedMissingLoad = 'ENOENT observed; React fallback runtime not yet tested'; }
fs.writeFileSync(`${out}/geometry-tests.json`, JSON.stringify(report, null, 2) + '\n');
console.log(`${report.garments.length} GLBs loaded; ${report.garments.filter((r: any) => r.inside > 0).length} with inside vertices. Details saved.`);
if (report.garments.some((r: any) => r.status === 'ready' && r.inside > 0)) process.exitCode = 1;
