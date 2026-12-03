import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
const paths=JSON.parse(fs.readFileSync('tools/forge_paths.json'));
const config=JSON.parse(fs.readFileSync('tools/wigs/wig_config_attempt2.json'));
const out=config.evidence;
const checks=fs.readdirSync(out).filter(n=>n.endsWith('-export-check.json'));
const rows=[];
for(const check of checks){
  const fit=JSON.parse(fs.readFileSync(path.join(out,check)));
  const stem=check.replace('-export-check.json','');
  const proof=JSON.parse(fs.readFileSync(path.join(out,stem+'-export.json')));
  const data=fs.readFileSync(proof.file);
  const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  gltf.scene.updateMatrixWorld(true);
  let tris=0,bones=0;const layers=[],materials=new Set();
  gltf.scene.traverse(o=>{
    if(o.isBone)bones++;
    if(!o.isMesh)return;
    const g=o.geometry;
    tris+=(g.index?.count??g.attributes.position.count)/3;
    const sway=g.getAttribute('_sway');
    assert(sway,`${stem}/${o.name} missing _SWAY`);
    const weights=Array.from(sway.array);
    const min=Math.min(...weights),max=Math.max(...weights);
    assert.equal(min,0);assert.equal(max,o.name.startsWith(config.names.cap)?0:1);
    for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m.name);
    layers.push({name:o.name,vertices:g.attributes.position.count,swayMin:min,swayMax:max});
  });
  assert.equal(tris,fit.tris);assert.equal(bones,0);
  assert.deepEqual([...materials],[config.names.material]);
  assert.equal(layers.length,config.gate.requiredLayers.length);
  assert(!gltf.scene.getObjectByName(config.names.body));
  const bbox=new THREE.Box3().setFromObject(gltf.scene);
  const expected=[fit.bbox[0][0],fit.bbox[0][2],-fit.bbox[1][1],fit.bbox[1][0],fit.bbox[1][2],-fit.bbox[0][1]];
  const actual=[...bbox.min.toArray(),...bbox.max.toArray()];
  const bboxError=Math.max(...expected.map((v,i)=>Math.abs(v-actual[i])));
  assert(bboxError<config.gate.minimumGap/10,`${stem} transformed bounds mismatch ${bboxError}`);
  rows.push({id:fit.id,gender:fit.gender,tris,insideVerts:fit.insideVerts,minGap:fit.minGap,
    sway:true,material:true,exported:true,bones,bboxError,layers,file:proof.file,
    fitEvidence:path.join(out,check),status:fit.status,source:fit.id==='template'?'template':'preset',labelStatus:'draft',labels:'UNVERIFIED',appWired:false});
}
assert(rows.length===10||rows.length===18,'Expected initial ten or initial+final eighteen exports');
const target=path.join(out,rows.length===18?'export-validation-final.json':'export-validation.json');
assert(!fs.existsSync(target),'Do not overwrite prior validation');
fs.writeFileSync(target,JSON.stringify({pass:true,rows},null,2)+'\n');
console.log('WIG_VERIFY',rows.length,'opened; sway/material/tris/bounds preserved; zero bones/body exports');
