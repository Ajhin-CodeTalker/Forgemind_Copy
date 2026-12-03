// Only originally inside glove vertices move. Originals remain read-only.
import fs from 'node:fs';
import path from 'node:path';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshBVH} from 'three-mesh-bvh';
const paths=JSON.parse(fs.readFileSync('tools/forge_paths.json'));
const cfg=JSON.parse(fs.readFileSync('tools/forge_fit_config.json'));
const attempt=Number(process.argv[2]??1), femaleTops=process.argv.includes('--female-tops');
const gap=(femaleTops?cfg.femaleRepairGapMM:cfg.repairGapMM)[attempt-1]/1000;
if(!gap)throw Error('Maximum two attempts');
const out=path.join(paths.garmentFixed,(femaleTops?'female-tops-':'attempt-')+attempt);fs.mkdirSync(out,{recursive:true});
async function load(file){const b=fs.readFileSync(file);return {bytes:b,gltf:await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')};}
const evidence=[];
for(const gender of femaleTops?['female']:['male','female']) {
 const proper=gender[0].toUpperCase()+gender.slice(1);
 const body=(await load(path.join(paths.appBodies,`3D_Model_${proper}_V2_rigged.glb`))).gltf.scene;
 body.updateMatrixWorld(true);let geo;
 body.traverse(o=>{if(!o.isSkinnedMesh)return;o.skeleton.update();geo=o.geometry.clone();const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){const p=o.getVertexPosition(i,new T.Vector3()).applyMatrix4(o.matrixWorld);a.setXYZ(i,p.x,p.y,p.z);}});
 const bvh=new MeshBVH(geo);
 const inside=p=>cfg.rayDirections.every(d=>[...new Set(bvh.raycast(new T.Ray(p,new T.Vector3(...d).normalize()),T.DoubleSide).map(h=>Math.round(h.distance/cfg.rayDeduplicateMetres)))].filter(d=>d>1).length%2);
 for(const family of femaleTops?cfg.femaleRepairFamilies:['Accessory_Gloves']) {
 const file=`${family}_${proper}.glb`,{bytes,gltf}=await load(path.join(paths.garmentSources[gender],file));
 gltf.scene.updateMatrixWorld(true);
 const json=gltf.parser.json,binStart=20+bytes.readUInt32LE(12)+8;let moved=0;
 gltf.scene.traverse(o=>{
  if(!o.isMesh)return; const assoc=gltf.parser.associations.get(o),primitive=json.meshes[assoc.meshes].primitives[assoc.primitives];
  const accessor=json.accessors[primitive.attributes.POSITION],view=json.bufferViews[accessor.bufferView];
  if(accessor.componentType!==5126||accessor.type!=='VEC3')throw Error('Expected float positions');
  const a=o.geometry.attributes.position,inv=o.matrixWorld.clone().invert();
  for(let i=0;i<a.count;i++) {
   const p=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
   const closest=bvh.closestPointToPoint(p);
   if(femaleTops ? closest.distance>=gap&&!inside(p) : !inside(p))continue;
   const face=closest.faceIndex,idx=geo.index;
   const triangle=new T.Triangle(...[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(geo.attributes.position,idx.getX(face*3+j))));
   const normal=triangle.getNormal(new T.Vector3());let q=closest.point.clone().addScaledVector(normal,gap);
   if(inside(q))q=closest.point.clone().addScaledVector(normal,-gap);
   if(inside(q))throw Error('No exterior normal candidate');
   q.applyMatrix4(inv); const offset=binStart+(view.byteOffset??0)+(accessor.byteOffset??0)+i*(view.byteStride??12);
   q.toArray().forEach((v,j)=>bytes.writeFloatLE(v,offset+j*4));moved++;
  }
 });
 fs.writeFileSync(path.join(out,file),bytes);
 evidence.push({gender,attempt,gapMM:gap*1000,moved,onlyOriginallyInsideMoved:!femaleTops,file:path.join(out,file)});
 }
}
fs.mkdirSync(paths.evidence,{recursive:true});fs.writeFileSync(`${paths.evidence}/${femaleTops?'female-top':'glove'}-repair-${attempt}.json`,JSON.stringify(evidence,null,2));
console.log(evidence);
