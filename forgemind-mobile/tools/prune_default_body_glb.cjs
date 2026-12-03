// Extract the untextured, unanimated default body scene without changing source data.
// Usage: node tools/prune_default_body_glb.cjs input.glb output.glb
const fs = require('fs');
const [input, output] = process.argv.slice(2);
if (!input || !output || require('path').resolve(input) === require('path').resolve(output)) throw Error('Supply distinct input and output paths');
if (fs.existsSync(output)) throw Error('Output already exists');
const bytes = fs.readFileSync(input);
if (bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 || bytes.readUInt32LE(8) !== bytes.length) throw Error('Invalid GLB');
const jl = bytes.readUInt32LE(12), g = JSON.parse(bytes.subarray(20,20+jl));
const bo = 20+jl;
if (bytes.readUInt32LE(bo+4)!==0x004e4942) throw Error('Missing BIN');
const bin=bytes.subarray(bo+8,bo+8+bytes.readUInt32LE(bo));
if (g.extensionsUsed?.length || g.animations?.length || g.images?.length || g.textures?.length || g.buffers?.length!==1 || g.buffers[0].uri) throw Error('Unsupported GLB features');
const scene=g.scenes[g.scene??0]; if (!scene) throw Error('Missing default scene');
const nodes=new Set(),meshes=new Set(),skins=new Set(),accessors=new Set(),views=new Set(),materials=new Set();
function node(i){if(nodes.has(i))return;const n=g.nodes[i];if(!n)throw Error('Invalid node');nodes.add(i);for(const c of n.children??[])node(c);if(n.mesh!==undefined)meshes.add(n.mesh);if(n.skin!==undefined)skins.add(n.skin);}
for(const i of scene.nodes??[])node(i);
for(const i of skins){let s=g.skins[i];for(const j of s.joints)if(!nodes.has(j))throw Error('Joint outside scene');if(s.skeleton!==undefined&&!nodes.has(s.skeleton))throw Error('Skeleton outside scene');if(s.inverseBindMatrices!==undefined)accessors.add(s.inverseBindMatrices);}
if(meshes.size!==1||skins.size!==1)throw Error('Expected one mesh and one skin');
for(const i of meshes){for(const p of g.meshes[i].primitives){if(p.extensions||p.targets)throw Error('Unsupported primitive');if(p.indices!==undefined)accessors.add(p.indices);Object.values(p.attributes).forEach(a=>accessors.add(a));if(p.material!==undefined)materials.add(p.material);}}
for(const i of accessors){const a=g.accessors[i];if(a.sparse||a.bufferView===undefined)throw Error('Unsupported accessor');views.add(a.bufferView);}
for(const i of materials){if(JSON.stringify(g.materials[i]).includes('Texture'))throw Error('Unsupported material texture');}
function map(set){return new Map([...set].sort((a,b)=>a-b).map((x,i)=>[x,i]));}
const nm=map(nodes),mm=map(meshes),sm=map(skins),am=map(accessors),vm=map(views),matm=map(materials);
const copy=x=>structuredClone(x), remap=(m,i)=>{if(!m.has(i))throw Error('Missing reference '+i);return m.get(i)};
const result={asset:g.asset,scene:0,scenes:[copy(scene)],nodes:[...nm.keys()].map(i=>copy(g.nodes[i])),meshes:[...mm.keys()].map(i=>copy(g.meshes[i])),skins:[...sm.keys()].map(i=>copy(g.skins[i])),accessors:[...am.keys()].map(i=>copy(g.accessors[i])),bufferViews:[...vm.keys()].map(i=>copy(g.bufferViews[i])),materials:[...matm.keys()].map(i=>copy(g.materials[i]))};
result.scenes[0].nodes=result.scenes[0].nodes.map(i=>remap(nm,i));
for(const n of result.nodes){if(n.children)n.children=n.children.map(i=>remap(nm,i));if(n.mesh!==undefined)n.mesh=remap(mm,n.mesh);if(n.skin!==undefined)n.skin=remap(sm,n.skin);}
for(const s of result.skins){s.joints=s.joints.map(i=>remap(nm,i));if(s.skeleton!==undefined)s.skeleton=remap(nm,s.skeleton);if(s.inverseBindMatrices!==undefined)s.inverseBindMatrices=remap(am,s.inverseBindMatrices);}
for(const m of result.meshes)for(const p of m.primitives){if(p.indices!==undefined)p.indices=remap(am,p.indices);for(const k of Object.keys(p.attributes))p.attributes[k]=remap(am,p.attributes[k]);if(p.material!==undefined)p.material=remap(matm,p.material);}
for(const a of result.accessors)a.bufferView=remap(vm,a.bufferView);
let chunks=[],offset=0;for(const v of result.bufferViews){if(v.buffer!==0||v.extensions)throw Error('Unsupported bufferView');const pad=(4-offset%4)%4;if(pad){chunks.push(Buffer.alloc(pad));offset+=pad;}let start=v.byteOffset??0;chunks.push(bin.subarray(start,start+v.byteLength));v.byteOffset=offset;offset+=v.byteLength;}
let packed=Buffer.concat(chunks);result.buffers=[{byteLength:packed.length}];let json=Buffer.from(JSON.stringify(result));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]);packed=Buffer.concat([packed,Buffer.alloc((4-packed.length%4)%4)]);let header=Buffer.alloc(20);header.writeUInt32LE(0x46546c67,0);header.writeUInt32LE(2,4);header.writeUInt32LE(20+json.length+8+packed.length,8);header.writeUInt32LE(json.length,12);header.writeUInt32LE(0x4e4f534a,16);let bh=Buffer.alloc(8);bh.writeUInt32LE(packed.length,0);bh.writeUInt32LE(0x004e4942,4);fs.writeFileSync(output,Buffer.concat([header,json,bh,packed]),{flag:'wx'});console.log(JSON.stringify({input,output,bytes:fs.statSync(output).size,nodes:nodes.size,meshes:meshes.size,skins:skins.size,accessors:accessors.size,bufferViews:views.size}));
