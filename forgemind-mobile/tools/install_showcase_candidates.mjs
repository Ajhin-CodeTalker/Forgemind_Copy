// Install only assets accepted by validate_showcase_assets.mjs. Refuses to
// overwrite a different GLB; all generated files are new showcase files.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve(process.argv[2] || '../showcase-work-2026-11-21');
const rows = JSON.parse(fs.readFileSync(path.join(root, 'validation-report.json')));
const hash = b => crypto.createHash('sha256').update(b).digest('hex');
const records = [], requires = [];
for (const row of rows) {
  const id = `${row.gender}-${row.version}-${row.rawMeshName}`;
  const record = { id, name: row.rawMeshName.replace(/^(FMH?|Accessory)_/i, '').replaceAll('_', ' '), category: row.category ?? 'unknown', gender: row.gender, status: row.status, reason: row.reason ?? null, source: row.source, sourceSha256: row.sourceSha256, bytes: row.bytes ?? null, triangles: row.triangles ?? null, sha256: row.sha256 ?? null, skinned: row.skinned ?? null, fit: row.fit ?? null, file: null };
  if (row.status === 'READY') {
    const data = fs.readFileSync(row.candidate); if (hash(data) !== row.sha256) throw Error(`Candidate hash mismatch ${id}`);
    const file = `assets/models/v9-v3/${row.gender}/${row.category}/${row.rawMeshName}_${row.version}.glb`;
    const target = path.resolve(file); fs.mkdirSync(path.dirname(target), { recursive: true });
    if (fs.existsSync(target)) { if (hash(fs.readFileSync(target)) !== row.sha256) throw Error(`Refusing overwrite of ${file}`); } else fs.writeFileSync(target, data, { flag: 'wx' });
    record.file = file; requires.push(`  ${JSON.stringify(id)}: require(${JSON.stringify('../../' + file)}),`);
  }
  records.push(record);
}
const targetManifest = 'src/data/showcaseManifest.json', targetImports = 'src/data/showcaseAssets.ts';
const manifestText = JSON.stringify(records, null, 2) + '\n';
const importText = `// Generated from validated showcase assets.\nexport const showcaseAssets: Record<string, number> = {\n${requires.join('\n')}\n};\n`;
for (const [file, content] of [[targetManifest, manifestText], [targetImports, importText]]) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') !== content) throw Error(`Refusing overwrite of ${file}; back it up and regenerate explicitly`);
  if (!fs.existsSync(file)) fs.writeFileSync(file, content, { flag: 'wx' });
}
console.log(JSON.stringify({ records: records.length, installed: requires.length, bytes: records.filter(r => r.status === 'READY').reduce((s, r) => s + r.bytes, 0) }));
