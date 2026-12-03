import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { buildSync } from 'esbuild';
const root = path.resolve('../showcase-export-2026-11-21');
if (fs.existsSync(root)) throw Error(`Refusing to overwrite ${root}`);
const entries = JSON.parse(fs.readFileSync('src/data/showcaseManifest.json'));
const ready = entries.filter(e => e.status === 'READY');
fs.mkdirSync(path.join(root, 'assets'), { recursive: true });
const assets = {};
for (const entry of ready) {
  const bytes = fs.readFileSync(entry.file), hash = crypto.createHash('sha256').update(bytes).digest('hex');
  if (hash !== entry.sha256) throw Error(`Hash mismatch: ${entry.id}`);
  const target = path.join(root, entry.file); fs.mkdirSync(path.dirname(target), { recursive: true }); fs.writeFileSync(target, bytes, { flag: 'wx' }); assets[entry.id] = bytes.toString('base64');
}
const bodies = {};
for (const [gender, name] of [['male', '3D_Model_Male_V9_rigged.glb'], ['female', '3D_Model_Female_V3_rigged.glb']]) { const bytes = fs.readFileSync('assets/models/' + name); fs.writeFileSync(path.join(root, 'assets', name), bytes, { flag: 'wx' }); bodies[gender] = bytes.toString('base64'); }
fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify(entries, null, 2) + '\n');
const fields = ['id','name','gender','category','source','status','reason','bytes','triangles','sha256','file'];
const csv = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
fs.writeFileSync(path.join(root, 'all-source-status.csv'), [fields.join(','), ...entries.map(e => fields.map(k => csv(e[k])).join(','))].join('\n'));
const js = buildSync({ entryPoints: ['tools/showcase_offline_viewer.mjs'], bundle: true, platform: 'browser', format: 'iife', write: false, minify: true }).outputFiles[0].text.replaceAll('</script', '<\\/script');
const embedded = JSON.stringify({ entries: ready.map(({ id, name, category, gender }) => ({ id, name, category, gender })), assets, bodies }).replaceAll('</', '<\\/');
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ForgeMind showcase</title><style>body{margin:0;font:16px system-ui;color:#17212b;background:#f3f6f9}main{max-width:760px;margin:auto;padding:16px}select{max-width:100%;padding:8px}button{padding:8px;margin:8px 6px 8px 0}canvas{max-width:100%;height:auto}#status{min-height:1.5em}</style></head><body><main><h1>ForgeMind 3D showcase</h1><p>Choose a validated template. Drag to rotate; use the wheel to zoom.</p><select id="piece" aria-label="Showcase template"></select><div><button id="front">Front</button><button id="side">Side</button><button id="back">Back</button></div><p id="status">Loading…</p><div id="canvas"></div></main><script type="application/json" id="showcase-data">${embedded}</script><script>${js}</script></body></html>`;
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log(JSON.stringify({ root, ready: ready.length, htmlBytes: Buffer.byteLength(html) }));
