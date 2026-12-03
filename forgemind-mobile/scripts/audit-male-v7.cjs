// Inspect the exported GLBs themselves, not the Blender export report.
const fs = require('node:fs');
const path = require('node:path');
const root = process.argv[2] || path.resolve(__dirname, '../../forgemind-ai/chracters_datasets/ForgeMind_Male_Runtime_Assets_V7');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'asset_manifest.json'), 'utf8'));
function inspect(file) {
  const bytes = fs.readFileSync(path.join(root, file));
  if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length || bytes.readUInt32LE(16) !== 0x4e4f534a) throw new Error(`Invalid GLB: ${file}`);
  const gltf = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
  const meshes = (gltf.nodes || []).filter(node => node.mesh !== undefined);
  const skinned = meshes.filter(node => node.skin !== undefined && gltf.skins?.[node.skin]);
  const weighted = meshes.filter(node => gltf.meshes[node.mesh].primitives.every(primitive => primitive.attributes.JOINTS_0 !== undefined && primitive.attributes.WEIGHTS_0 !== undefined));
  return { file, meshes: meshes.length, skins: gltf.skins?.length || 0, skinnedMeshes: skinned.length, weightedMeshes: weighted.length, status: meshes.length && skinned.length === meshes.length && weighted.length === meshes.length ? 'NEEDS_REVIEW' : 'BLOCKED' };
}
const rows = [manifest.body.file, ...manifest.assets.filter(asset => asset.exported && asset.file).map(asset => asset.file)].map(inspect);
const blocked = rows.filter(row => row.status === 'BLOCKED');
console.log(JSON.stringify({ body: rows[0], total: rows.length, failingRiggedAttachmentCheck: blocked.length, examples: blocked.slice(0, 5), note: 'This checks rigged attachment only. Rigid accessories and floating props need separate validation. NEEDS_REVIEW is not fit or rig approval.' }, null, 2));
if (blocked.length) process.exitCode = 1;
