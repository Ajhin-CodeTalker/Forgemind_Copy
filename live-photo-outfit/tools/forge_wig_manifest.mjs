import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>JSON.parse(fs.readFileSync(p));
const paths=read('tools/forge_paths.json');
const proof=read('docs/evidence/wig-template/export-validation-final.json');
const review=read('tools/wigs/visual_review.json');
const shared=path.resolve(paths.wigShared);
const entries=proof.rows.filter(r=>r.file.endsWith('attempt-2.glb')).map(row=>{
 const v=review[row.id];
 return {...row,id:`${row.id}-${row.gender.toLowerCase()}`,presetId:row.id,
  label:row.id.replaceAll('_',' '),file:path.relative(shared,row.file).replaceAll('\\','/'),
  presetRef:row.id==='template'?'preset_template_attempt2.json':`${row.id}_attempt2.json`,
  status:row.status==='ready'?v.status:'blocked',reason:v.reason,
  breakingAttribute:v.breakingAttribute??null,labelStatus:'draft',labels:'UNVERIFIED',
  previewPrefix:row.id==='template'?'template-attempt2':`${row.id}-attempt2`,appWired:false};
});
assert.equal(entries.length,10);
for(const file of ['tools/wigs/wig_manifest.json',path.join(shared,'wig_manifest.json')]){
 assert(!fs.existsSync(file),'Do not overwrite '+file);
 fs.writeFileSync(file,JSON.stringify(entries,null,2)+'\n');
}
const recon=read('docs/evidence/wig-template/recon.json');
const hash=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const sources=[...recon.sources.map(r=>({file:r.file,expected:r.sha256Before})),...recon.references.map(r=>({file:r.file,expected:r.sha256}))];
for(const r of sources){r.actual=hash(path.resolve('..',r.file));r.unchanged=r.actual===r.expected;assert(r.unchanged,r.file);}
fs.writeFileSync('docs/evidence/wig-template/originals-unchanged.json',JSON.stringify({pass:true,sources},null,2)+'\n');
console.log('WIG_MANIFEST',entries.filter(r=>r.status==='ready').length,'ready /',entries.filter(r=>r.status==='blocked').length,'blocked; sources + four images unchanged');
