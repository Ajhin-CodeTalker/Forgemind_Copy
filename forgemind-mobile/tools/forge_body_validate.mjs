import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const config = JSON.parse(fs.readFileSync('tools/forge_body_config.json'));
const provenance = JSON.parse(fs.readFileSync('docs/evidence/body-reexport/export.json'));
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
async function inspect(file) {
  const b = fs.readFileSync(file);
  const {scene,parser} = await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength), '');
  scene.updateMatrixWorld(true);
  const bones = new Map(); const box = new T.Box3(); let vertices=0;
  scene.traverse(o => {
    if (!o.isSkinnedMesh) return;
    o.skeleton.update();
    o.skeleton.bones.forEach((bone,i) => bones.set(parser.json.nodes[parser.associations.get(bone).nodes].name, {
      position: bone.getWorldPosition(new T.Vector3()).toArray(),
      bindError: Math.max(...bone.matrixWorld.clone().multiply(o.skeleton.boneInverses[i]).elements.map((v,j)=>Math.abs(v-new T.Matrix4().elements[j])))
    }));
    for(let i=0;i<o.geometry.attributes.position.count;i++) {
      box.expandByPoint(o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld)); vertices++;
    }
  });
  return {bones, bbox:{min:box.min.toArray(),max:box.max.toArray()},vertices};
}
const rows=[];
for(const p of provenance) {
  const folder=path.dirname('../'+p.source.blend), stem=`3D_Model_${p.gender}_V2`;
  const file=path.join(folder,stem+'_rigged.glb'), contractFile=path.join(folder,stem+'_contract.json');
  const contract=JSON.parse(fs.readFileSync(contractFile));
  const current=await inspect(file), old=await inspect('assets/models/'+stem+'_rigged.glb');
  const joints=contract.bones.map(b=>{
    const actual=current.bones.get(b.name), expected=new T.Vector3(b.head[0],b.head[2],-b.head[1]);
    const source=p.bones.find(x=>x.name===b.name);
    return {name:b.name,bindError:actual?.bindError,contractGap:actual?new T.Vector3(...actual.position).distanceTo(expected):null,
      sourceRestGap:actual&&source?new T.Vector3(...actual.position).distanceTo(new T.Vector3(source.restHead[0],source.restHead[2],-source.restHead[1])):null,
      oldWorldDelta:actual&&old.bones.has(b.name)?new T.Vector3(...actual.position).distanceTo(new T.Vector3(...old.bones.get(b.name).position)):null};
  });
  const pass=p.scriptVerifyAllPass===true && p.poseIdentityPass && p.limbDirectionPass && p.sourceBlendUntouched &&
    p.outputHash===hash(file) && current.bones.size===contract.bones.length && joints.every(j=>j.bindError<config.tolerance.matrix&&j.contractGap!==null&&j.contractGap<config.tolerance.jointMetres&&j.sourceRestGap<config.tolerance.jointMetres);
  rows.push({gender:p.gender,pass,file,sha256:hash(file),oldAppHash:hash('assets/models/'+stem+'_rigged.glb'),joints,
    bbox:current.bbox,oldBBox:old.bbox,vertices:current.vertices,
    proves:'Embedded verifier passed; reset pose bases identity; exported bind matrices and joint heads match reset source and contract; configured coarse A-stance directions pass.',
    doesNotProve:'Anatomical skeleton quality, garment fit, weights during animation, or exact visual likeness.'});
}
fs.writeFileSync('docs/evidence/body-reexport/validation.json',JSON.stringify(rows,null,2));
console.log(rows.map(r=>({gender:r.gender,pass:r.pass,maxJointGap:Math.max(...r.joints.map(j=>j.contractGap)),maxOldJointDelta:Math.max(...r.joints.map(j=>j.oldWorldDelta))})));
if(rows.some(r=>!r.pass)) process.exitCode=1;
