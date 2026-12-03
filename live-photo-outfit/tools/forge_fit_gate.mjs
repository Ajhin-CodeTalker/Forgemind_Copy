import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshBVH } from 'three-mesh-bvh';
const paths=JSON.parse(fs.readFileSync('tools/forge_paths.json'));
const cfg=JSON.parse(fs.readFileSync('tools/forge_fit_config.json'));
const newAttempt=process.env.FORGE_NEW_ATTEMPT;
const newCfg=JSON.parse(fs.readFileSync('tools/forge_new_garments.json'));
const out=paths.evidence+(newAttempt?'/new-fit-'+newAttempt:'/fit'); fs.mkdirSync(out,{recursive:true});
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
async function load(file) {
 const b=fs.readFileSync(file); const g=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 g.scene.updateMatrixWorld(true); return g;
}
function geometries(scene) {
 const result=[];
 scene.traverse(o=>{
  if(!o.isMesh) return;
  if(o.isSkinnedMesh) o.skeleton.update();
  const g=o.geometry.clone(),pos=g.attributes.position;
  for(let i=0;i<pos.count;i++) {
   const p=(o.isSkinnedMesh?o.getVertexPosition(i,new T.Vector3()):new T.Vector3().fromBufferAttribute(pos,i)).applyMatrix4(o.matrixWorld);
   pos.setXYZ(i,p.x,p.y,p.z);
  }
  g.computeBoundingBox(); result.push(g);
 }); return result;
}
const rows=[];
for(const gender of ['male','female']) {
 const proper=gender[0].toUpperCase()+gender.slice(1),stem=`3D_Model_${proper}_V2`;
 const bodyFile=path.join(paths.appBodies,stem+'_rigged.glb');
 const body=await load(bodyFile),bg=geometries(body.scene);
 if(bg.length!==1) throw Error('Expected one body mesh');
 const bvh=new MeshBVH(bg[0]);
 const contract=JSON.parse(fs.readFileSync(path.join(paths.appBodies,stem+'_contract.json')));
 const sourceFolder=newAttempt?path.join(paths.garmentNew,'attempt-'+newAttempt,proper):paths.garmentSources[gender];
 for(const file of fs.readdirSync(sourceFolder).filter(x=>x.endsWith('.glb')).sort()) {
  const family=file.replace(new RegExp(`_${proper}\\.glb$`),'');
  const rule=newAttempt?newCfg.pieces[family]:cfg.rules[family]; if(!rule) throw Error('No gate rule '+family);
  const override=process.env.FORGE_GLOVE_ATTEMPT && family==='Accessory_Gloves' ? path.join(paths.garmentFixed,'attempt-'+process.env.FORGE_GLOVE_ATTEMPT,file):null;
  const topOverride=gender==='female'&&process.env.FORGE_FEMALE_ATTEMPT&&cfg.femaleRepairFamilies.includes(family)?path.join(paths.garmentFixed,'female-tops-'+process.env.FORGE_FEMALE_ATTEMPT,file):null;
  const source=override??topOverride??path.join(sourceFolder,file),gltf=await load(source);
  let inside=0,vertices=0,minGap=Infinity,maxGap=0,support=0,supportVertices=0,crossings=0;
  const box=new T.Box3();
  const parts=geometries(gltf.scene); parts.forEach(g=>box.union(g.boundingBox));
  const supportMin=rule.intentionalFlare?box.max.y-(box.max.y-box.min.y)*cfg.supportBandFraction:box.min.y;
  for(const g of parts) {
   box.union(g.boundingBox); const pos=g.attributes.position;
   for(let i=0;i<pos.count;i++) {
    const p=new T.Vector3().fromBufferAttribute(pos,i);
    const votes=cfg.rayDirections.filter(d=>{
     const hits=bvh.raycast(new T.Ray(p,new T.Vector3(...d).normalize()),T.DoubleSide);
     return [...new Set(hits.map(h=>Math.round(h.distance/cfg.rayDeduplicateMetres)))].filter(d=>d>1).length%2;
    }).length;
    if(votes===cfg.rayDirections.length) inside++;
    const gap=bvh.closestPointToPoint(p).distance*1000;
    minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap);
    if(p.y>=supportMin) {supportVertices++; if(gap<=cfg.supportGapMM)support++;}
    vertices++;
   }
   new MeshBVH(g).bvhcast(bvh,new T.Matrix4(),{intersectsTriangles:(a,b)=>{if(a.intersectsTriangle(b))crossings++;return false;}});
  }
  const landmarkHeights=newAttempt?rule.range.map(x=>x*contract.height):rule.landmarks.map(n=>{
    const [name,point='head']=n.split(':'); return name==='floor'?0:contract.bones.find(b=>b.name===name)[point][2];
  });
  const targetMin=Math.min(...landmarkHeights),targetMax=Math.max(...landmarkHeights);
  const lengthPass=box.min.y>=targetMin-cfg.landmarkToleranceMM/1000 && box.max.y<=targetMax+(rule.upperExtensionMM??cfg.landmarkToleranceMM)/1000;
  const centered=box.min.x<0&&box.max.x>0;
  const floatPass=maxGap<=rule.maxGapMM&&supportVertices>0&&support/supportVertices>=cfg.minimumSupportFraction;
  const pass=inside===0&&crossings===0&&minGap>=cfg.minimumGapMM&&floatPass&&lengthPass&&centered;
  const row={gender,file,source,sha256:hash(source),bodySHA256:hash(bodyFile),vertices,inside,minGapMM:minGap,maxGapMM:maxGap,triangleCrossingPairs:crossings,
   supportFraction:support/supportVertices,supportVertices,supportRegionMinimumY:supportMin,floatPass,landmarkHeights,targetMin,targetMax,bbox:{min:box.min.toArray(),max:box.max.toArray()},lengthPass,centered,skins:gltf.parser.json.skins?.length??0,
   hasWeights:gltf.parser.json.meshes.some(m=>m.primitives.some(p=>'WEIGHTS_0'in p.attributes)),thresholds:rule,pass,status:pass?'passed':'failed'};
  rows.push(row); fs.writeFileSync(`${out}/${gender}-${family}.json`,JSON.stringify(row,null,2));
  console.log(gender,family,'inside',inside,'crossings',crossings,'pass',pass);
 }
}
fs.writeFileSync(`${out}/summary.json`,JSON.stringify({config:cfg,rows},null,2));
