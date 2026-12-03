import * as THREE from 'three';
import { GLTFLoader, OrbitControls } from 'three-stdlib';
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
const data = JSON.parse(document.getElementById('showcase-data').textContent);
const select = document.getElementById('piece');
for (const entry of data.entries) { const option = document.createElement('option'); option.value = entry.id; option.textContent = `${entry.gender} · ${entry.category} · ${entry.name}`; select.appendChild(option); }
const scene = new THREE.Scene(); scene.background = new THREE.Color('#dfe6ec');
const camera = new THREE.PerspectiveCamera(38, 1, .01, 100); camera.position.set(0, 1, 4.1);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(600, 700); document.getElementById('canvas').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2)); const light = new THREE.DirectionalLight(0xffffff, 2); light.position.set(3, 5, 6); scene.add(light);
const controls = new OrbitControls(camera, renderer.domElement); controls.target.set(0, .95, 0); controls.update();
const loader = new GLTFLoader(); let active;
function arrayBuffer(base64) { const text = atob(base64), bytes = new Uint8Array(text.length); for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i); return bytes.buffer; }
async function parse(base64) { return loader.parseAsync(arrayBuffer(base64), ''); }
function render() { renderer.render(scene, camera); }
controls.addEventListener('change', render);
async function show(id) {
  const entry = data.entries.find(e => e.id === id); if (!entry) throw new Error('Unknown showcase asset');
  if (active) scene.remove(active);
  const body = clone((await parse(data.bodies[entry.gender])).scene); scene.add(body); body.updateMatrixWorld(true);
  let bodyMesh; body.traverse(n => { if (n.isSkinnedMesh && !bodyMesh) bodyMesh = n; }); if (!bodyMesh) throw Error('Body skeleton missing');
  const piece = clone((await parse(data.assets[id])).scene);
  piece.traverse(n => { if (!n.isSkinnedMesh) return; const a = n.skeleton, b = bodyMesh.skeleton; if (a.bones.length !== b.bones.length || a.bones.some((bone, i) => bone.name !== b.bones[i].name || a.boneInverses[i].elements.some((v, j) => Math.abs(v - b.boneInverses[i].elements[j]) > 1e-5))) throw Error(`Skeleton mismatch: ${id}`); n.bind(b, n.bindMatrix.clone()); });
  body.add(piece); body.updateMatrixWorld(true);
  if (entry.category === 'hair' || entry.category === 'props') { const bone = body.getObjectByName(entry.category === 'hair' ? 'head' : 'handR'); if (!bone?.isBone) throw Error('Attachment bone missing'); bone.attach(piece); }
  active = body; select.value = id; document.getElementById('status').textContent = `${entry.name} — ${entry.gender}, ${entry.category}`; render();
}
function setView(view) { const positions = { front: [0, 1, 4.1], side: [4.1, 1, 0], back: [0, 1, -4.1] }; camera.position.set(...positions[view]); controls.target.set(0, .95, 0); controls.update(); render(); }
select.addEventListener('change', () => { show(select.value).catch(e => { document.getElementById('status').textContent = String(e); console.error(e); }); });
for (const view of ['front', 'side', 'back']) document.getElementById(view).addEventListener('click', () => setView(view));
window.showcase = { show, setView, entries: data.entries };
show(data.entries[0].id).then(() => { window.showcaseReady = true; }).catch(e => { document.getElementById('status').textContent = String(e); console.error(e); });
