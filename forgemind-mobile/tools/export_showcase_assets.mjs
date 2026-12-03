#!/usr/bin/env node
// Dependency-free extraction stage. It never marks an asset READY: runtime and
// geometric gates must be run separately before a candidate can be installed.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const sources = [
  { gender: 'female', version: 'v3', root: '../forgemind-ai/chracters_datasets/ForgeMind_Female_Runtime_Assets_V3' },
  { gender: 'male', version: 'v9', root: '../forgemind-ai/chracters_datasets/ForgeMind_Male_Runtime_Assets_V9' },
];
const destination = path.resolve(process.argv[2] || '../showcase-work-2026-11-21');
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
function category(name) {
  const n = name.toLowerCase();
  if (n === 'body') return 'body';
  if (/prop_/.test(n)) return 'props';
  if (/hair|wig|bob|braid|bun|spiky|ponytail|tail_|bowl_cut|crew_cut|dreadlock|long_(?!sleeve)|short_(?:crop|messy|side|slick|pixie|boy|pompadour|emo|soft)|undercut|wolf_cut|afro|ahoge|hime|fmh_|fm_tt_/.test(n)) return 'hair';
  if (/boot|sneaker|shoe|slipper|sock|footwear|legwarmer/.test(n)) return 'footwear';
  if (/dress|jumpsuit/.test(n)) return 'dresses';
  if (/jacket|coat|cloak|cape|cardigan|hoodie/.test(n)) return 'outerwear';
  if (/pants|shorts|skirt|jeans|bottom|thigh_high/.test(n)) return 'bottoms';
  if (/shirt|top|tunic|kimono|hanfu|miko|sailor|polo|corset|turtleneck|sleeve|body_layer/.test(n)) return 'tops';
  if (/glove|choker|hat|belt/.test(n)) return 'accessories';
  return null;
}
function extract(bytes, wanted) {
  if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) throw Error('invalid GLB header');
  const jl = bytes.readUInt32LE(12), g = JSON.parse(bytes.subarray(20, 20 + jl)), pos = 20 + jl;
  if (bytes.readUInt32LE(pos + 4) !== 0x004e4942) throw Error('missing binary chunk');
  if ((g.extensionsUsed ?? []).some(e => e !== 'KHR_materials_specular') || g.extensionsRequired?.length || g.animations?.length || g.images?.length || g.textures?.length || g.buffers?.length !== 1 || g.buffers[0].uri) throw Error('unsupported extensions, animations, textures or external buffers');
  const bin = bytes.subarray(pos + 8, pos + 8 + bytes.readUInt32LE(pos));
  const scene = g.scenes[g.scene ?? 0];
  if (!scene) throw Error('missing default scene');
  const parent = new Map(), reachable = new Set();
  function visit(i) { if (reachable.has(i)) return; reachable.add(i); for (const c of g.nodes[i].children ?? []) { parent.set(c, i); visit(c); } }
  for (const i of scene.nodes ?? []) visit(i);
  const hits = [...reachable].filter(i => g.nodes[i].mesh !== undefined && g.meshes[g.nodes[i].mesh].name === wanted);
  if (hits.length !== 1) throw Error(`expected one matching target mesh in default scene; found ${hits.length}`);
  const target = hits[0], targetNode = g.nodes[target], selected = new Set();
  function ancestors(i) { while (i !== undefined && !selected.has(i)) { selected.add(i); i = parent.get(i); } }
  ancestors(target);
  const skins = new Set();
  if (targetNode.skin !== undefined) {
    skins.add(targetNode.skin); const s = g.skins[targetNode.skin];
    for (const j of s.joints) { if (!reachable.has(j)) throw Error('joint outside default scene'); ancestors(j); }
    if (s.skeleton !== undefined) ancestors(s.skeleton);
  }
  for (const i of selected) if (i !== target && g.nodes[i].mesh !== undefined) throw Error('non-target mesh is an ancestor');
  const meshes = new Set([targetNode.mesh]), accessors = new Set(), views = new Set(), materials = new Set();
  for (const i of skins) if (g.skins[i].inverseBindMatrices !== undefined) accessors.add(g.skins[i].inverseBindMatrices);
  let triangles = 0;
  for (const p of g.meshes[targetNode.mesh].primitives) {
    if (p.extensions || (p.mode !== undefined && p.mode !== 4)) throw Error('unsupported primitive');
    if (p.indices !== undefined) accessors.add(p.indices);
    Object.values(p.attributes).forEach(i => accessors.add(i));
    for (const target of p.targets ?? []) Object.values(target).forEach(i => accessors.add(i));
    if (p.material !== undefined) materials.add(p.material);
    triangles += g.accessors[p.indices ?? p.attributes.POSITION].count / 3;
  }
  for (const i of accessors) { const a = g.accessors[i]; if (a.sparse || a.bufferView === undefined) throw Error('unsupported accessor'); views.add(a.bufferView); }
  for (const i of materials) if (JSON.stringify(g.materials[i]).includes('Texture')) throw Error('unsupported material texture');
  const map = set => new Map([...set].sort((a, b) => a - b).map((n, i) => [n, i]));
  const nm = map(selected), mm = map(meshes), sm = map(skins), am = map(accessors), vm = map(views), matm = map(materials);
  const cp = x => structuredClone(x), remap = (m, i) => { if (!m.has(i)) throw Error('missing referenced item'); return m.get(i); };
  const out = { asset: g.asset, scene: 0, scenes: [{ name: scene.name, nodes: (scene.nodes ?? []).filter(i => selected.has(i)).map(i => remap(nm, i)) }], nodes: [...nm.keys()].map(i => cp(g.nodes[i])), meshes: [...mm.keys()].map(i => cp(g.meshes[i])), accessors: [...am.keys()].map(i => cp(g.accessors[i])), bufferViews: [...vm.keys()].map(i => cp(g.bufferViews[i])) };
  if (sm.size) out.skins = [...sm.keys()].map(i => cp(g.skins[i]));
  if (matm.size) out.materials = [...matm.keys()].map(i => cp(g.materials[i]));
  if ((out.materials ?? []).some(m => m.extensions?.KHR_materials_specular)) out.extensionsUsed = ['KHR_materials_specular'];
  for (const n of out.nodes) { if (n.children) { n.children = n.children.filter(i => selected.has(i)).map(i => remap(nm, i)); if (!n.children.length) delete n.children; } if (n.mesh !== undefined) n.mesh = remap(mm, n.mesh); if (n.skin !== undefined) n.skin = remap(sm, n.skin); }
  for (const s of out.skins ?? []) { s.joints = s.joints.map(i => remap(nm, i)); if (s.skeleton !== undefined) s.skeleton = remap(nm, s.skeleton); if (s.inverseBindMatrices !== undefined) s.inverseBindMatrices = remap(am, s.inverseBindMatrices); }
  for (const m of out.meshes) for (const p of m.primitives) { if (p.indices !== undefined) p.indices = remap(am, p.indices); for (const k of Object.keys(p.attributes)) p.attributes[k] = remap(am, p.attributes[k]); for (const target of p.targets ?? []) for (const k of Object.keys(target)) target[k] = remap(am, target[k]); if (p.material !== undefined) p.material = remap(matm, p.material); }
  for (const a of out.accessors) a.bufferView = remap(vm, a.bufferView);
  let chunks = [], offset = 0;
  for (const v of out.bufferViews) { if (v.buffer !== 0 || v.extensions) throw Error('unsupported buffer view'); const pad = (4 - offset % 4) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); offset += pad; } const start = v.byteOffset ?? 0; if (start + v.byteLength > bin.length) throw Error('buffer view outside BIN'); chunks.push(bin.subarray(start, start + v.byteLength)); v.byteOffset = offset; offset += v.byteLength; }
  let data = Buffer.concat(chunks); out.buffers = [{ byteLength: data.length }]; let json = Buffer.from(JSON.stringify(out)); json = Buffer.concat([json, Buffer.alloc((4 - json.length % 4) % 4, 32)]); data = Buffer.concat([data, Buffer.alloc((4 - data.length % 4) % 4)]);
  const head = Buffer.alloc(20), bh = Buffer.alloc(8); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + data.length, 8); head.writeUInt32LE(json.length, 12); head.writeUInt32LE(0x4e4f534a, 16); bh.writeUInt32LE(data.length, 0); bh.writeUInt32LE(0x004e4942, 4);
  return { bytes: Buffer.concat([head, json, bh, data]), triangles, skinned: skins.size > 0, rawNodeName: targetNode.name, category: category(g.meshes[targetNode.mesh].name) };
}
fs.mkdirSync(destination, { recursive: true });
let results = [];
for (const source of sources) for (const file of walk(source.root).filter(f => f.endsWith('.glb')).sort()) {
  const relative = path.relative(source.root, file).split(path.sep).join('/'), sourceBytes = fs.readFileSync(file), wanted = path.basename(file, '.glb') === '3D_Model_Female' ? 'Body' : path.basename(file, '.glb');
  const row = { gender: source.gender, version: source.version, source: relative, sourceSha256: digest(sourceBytes), rawMeshName: wanted };
  try {
    const out = extract(sourceBytes, wanted); Object.assign(row, { category: out.category, rawNodeName: out.rawNodeName, bytes: out.bytes.length, triangles: out.triangles, skinned: out.skinned, sha256: digest(out.bytes) });
    if (out.category === 'body') { row.status = 'BLOCKED-BODY-ALREADY-INSTALLED'; }
    else if (!out.category) { row.status = 'BLOCKED-UNCLASSIFIED'; }
    else if (out.bytes.length > 3000000) { row.status = 'BLOCKED-SIZE'; }
    else {
      const target = path.join(destination, source.gender, out.category, `${wanted}_${source.version}.glb`); fs.mkdirSync(path.dirname(target), { recursive: true });
      if (fs.existsSync(target)) { if (digest(fs.readFileSync(target)) !== row.sha256) throw Error(`refusing to overwrite different candidate: ${target}`); } else fs.writeFileSync(target, out.bytes, { flag: 'wx' });
      row.candidate = target; row.status = 'BLOCKED-PENDING-VALIDATION';
    }
  } catch (error) { row.status = 'BLOCKED-EXTRACTION'; row.reason = String(error.message || error); }
  results.push(row);
}
fs.writeFileSync(path.join(destination, 'extraction-report.json'), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify({ destination, sources: results.length, statuses: Object.fromEntries([...new Set(results.map(x => x.status))].map(s => [s, results.filter(x => x.status === s).length])) }, null, 2));
// Runtime gates use the project's already-installed Three.js loader and BVH.
// Extraction itself remains dependency-free. Nonzero exits stop the pipeline.
for (const script of ['tools/validate_showcase_assets.mjs', 'tools/install_showcase_candidates.mjs']) {
  const run = spawnSync(process.execPath, [script, destination], { stdio: 'inherit' });
  if (run.error) throw run.error;
  if (run.status !== 0) throw Error(`${script} failed with exit ${run.status}`);
}
const bundle = path.resolve('../showcase-export-2026-11-21');
if (!fs.existsSync(bundle)) {
  const run = spawnSync(process.execPath, ['tools/build_showcase_bundle.mjs'], { stdio: 'inherit' });
  if (run.error) throw run.error;
  if (run.status !== 0) throw Error(`showcase bundle failed with exit ${run.status}`);
} else {
  const existing = fs.readFileSync(path.join(bundle, 'manifest.json'));
  const current = fs.readFileSync('src/data/showcaseManifest.json');
  if (digest(existing) !== digest(current)) throw Error('Existing showcase bundle manifest differs; preserve and rebuild it explicitly');
}
