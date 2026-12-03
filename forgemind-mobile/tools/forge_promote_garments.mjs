import fs from 'node:fs';
import path from 'node:path';
const paths=JSON.parse(fs.readFileSync('tools/forge_paths.json'));
const measurement=JSON.parse(fs.readFileSync(paths.evidence+'/fit/summary.json'));
const manifest=JSON.parse(fs.readFileSync('src/data/garmentsManifest.json'));
if(!fs.existsSync('src/data/garmentSelection.json')) fs.copyFileSync('src/data/garmentFit.json','src/data/garmentSelection.json');
for(const row of measurement.rows) {
 const id=row.file.replace(/_(Male|Female)\.glb$/,'').replace('_','-').toLowerCase();
 const entry=manifest.find(e=>e.gender===row.gender&&e.id===id);
 if(!entry)throw Error('Missing selection '+id);
 entry.fitStatus=row.pass?'measured-pass':'blocked';
 entry.status=row.pass?'ready':'blocked';
 entry.reason=row.pass?'Measured rest-body gate passed':`${row.inside} inside; ${row.triangleCrossingPairs} crossing pairs; float ${row.floatPass}; length ${row.lengthPass}`;
 entry.fitEvidence=`docs/evidence/forge-finish/fit/${row.gender}-${row.file.replace(/_(Male|Female)\.glb$/,'')}.json`;
 if(row.pass) {
  entry.file=path.posix.join(paths.appGarments,row.file);
  fs.copyFileSync(row.source,entry.file);
 }
}
const newFile=paths.evidence+'/new-fit-2/summary.json';
if(fs.existsSync(newFile)) {
 const newer=JSON.parse(fs.readFileSync(newFile));
 const rules=JSON.parse(fs.readFileSync('tools/forge_new_garments.json'));
 for(const row of newer.rows) {
  const family=row.file.replace(/_(Male|Female)\.glb$/,'');
  const visualBlocked=rules.pieces[family].visualBlocked?.includes(row.gender);
  const ready=row.pass&&!visualBlocked;
  const id=family.replace('_','-').toLowerCase();
  const entry={id,label:family.replace('_',' '),slot:rules.pieces[family].slot,gender:row.gender,
   file:ready?path.posix.join(paths.appGarments,row.file):null,status:ready?'ready':'blocked',
   defaultColor:'#ffffff',automatic:false,styles:{},default:false,hidesSlots:[],fitStatus:ready?'measured-pass':'blocked',
   fitEvidence:`${paths.evidence}/new-fit-2/${row.gender}-${family}.json`,reason:visualBlocked?'Visual target failed: collar sits on shoulders, not a high neck collar':row.pass?'New draft measured pass':'Two construction attempts failed measured gate'};
  const old=manifest.findIndex(e=>e.id===id&&e.gender===row.gender);
  if(old>=0)manifest[old]=entry;else manifest.push(entry);
  if(ready)fs.copyFileSync(row.source,entry.file);
 }
 measurement.newGarments=newer.rows;
}
fs.writeFileSync('src/data/garmentsManifest.json',JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync('src/data/garmentFit.json',JSON.stringify(measurement,null,2)+'\n');
fs.writeFileSync('src/data/garmentAssets.ts',"// Generated from measured manifest.\nexport const garmentAssets: Record<string, number | string> = {\n"+manifest.filter(e=>e.file&&e.status==='ready').map(e=>`  '${e.file}': require('../../${e.file}'),`).join('\n')+'\n};\n');
console.log(manifest.filter(e=>e.status==='ready').length+' measured ready entries');
