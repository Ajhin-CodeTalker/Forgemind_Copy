import { Router } from 'express';
import type { requireSession } from '../auth/session';
import type { Transaction } from '../planning/repository';
import { PlanningError, expectedVersion } from '../planning/repository';
import { MATERIAL_CUES, MATERIAL_SLOTS, parseMaterialRequest, suggestMaterials, materialCatalog } from '../ai/materials';
export type MaterialRecord=ReturnType<typeof materialCatalog>['materials'][number];
export interface CatalogEntry { material_id:string; record:MaterialRecord; status:'draft'|'approved'|'rejected'; version:number }
export function validateMaterial(value:unknown,id:string):MaterialRecord {
  const v=value as MaterialRecord;
  if(!v||Object.keys(v).sort().join(',')!=='craft_note,cues,id,name,relative_cost,uses'||v.id!==id||
    typeof v.name!=='string'||!v.name.trim()||v.name.length>200||typeof v.craft_note!=='string'||!v.craft_note.trim()||v.craft_note.length>2000||
    !['low','medium','high'].includes(v.relative_cost)||!Array.isArray(v.cues)||!v.cues.length||v.cues.some(c=>!MATERIAL_CUES.includes(c))||new Set(v.cues).size!==v.cues.length||
    !Array.isArray(v.uses)||!v.uses.length||v.uses.some(s=>!(MATERIAL_SLOTS as readonly string[]).includes(s))||new Set(v.uses).size!==v.uses.length)throw new PlanningError(400,'invalid_material_record');
  return structuredClone(v);
}
export function createMaterialCatalogStore(transaction:Transaction) {
  const permitted=async(client:Parameters<Parameters<Transaction>[0]>[0],owner:string)=>
    !!(await client.query('SELECT user_id FROM materials_catalog_reviewers WHERE user_id=$1 FOR SHARE',[owner])).rows.length;
  return {
    async list(owner:string,review:boolean) {return transaction(async client=>{
      const can_review=await permitted(client,owner);
      if(review&&!can_review)throw new PlanningError(403,'catalog_review_forbidden');
      const rows=await client.query(`SELECT material_id,record,status,version FROM materials_catalog ${review?'':"WHERE status='approved'"} ORDER BY material_id`);
      return {can_review,entries:rows.rows as CatalogEntry[]};
    });},
    async revise(owner:string,id:string,version:number,action:string,value:unknown,reason:string) {return transaction(async client=>{
      if(!await permitted(client,owner))throw new PlanningError(403,'catalog_review_forbidden');
      const row=(await client.query('SELECT * FROM materials_catalog WHERE material_id=$1 FOR UPDATE',[id])).rows[0] as CatalogEntry|undefined;
      if(!row)throw new PlanningError(404,'material_not_found');
      if(row.version!==version)throw new PlanningError(409,'version_conflict');
      if(!['edit','approve','reject'].includes(action)||typeof reason!=='string'||!reason.trim()||reason.length>2000)throw new PlanningError(400,'invalid_review');
      // Editing an approved record revokes approval; edited content needs fresh review.
      const record=action==='edit'?validateMaterial(value,id):validateMaterial(row.record,id);
      const status=action==='edit'?'draft':action==='approve'?'approved':'rejected';
      await client.query('UPDATE materials_catalog SET record=$2::jsonb,status=$3,version=version+1,reviewed_by=$4,reviewed_at=now(),updated_at=now() WHERE material_id=$1',[id,JSON.stringify(record),status,owner]);
      await client.query('INSERT INTO materials_catalog_history(material_id,version,actor_user_id,previous_record,next_record,previous_status,next_status,reason) VALUES ($1,$2,$3,$4::jsonb,$5::jsonb,$6,$7,$8)',[id,version+1,owner,JSON.stringify(row.record),JSON.stringify(record),row.status,status,reason.trim()]);
      return {material_id:id,record,status,version:version+1};
    });},
    async history(owner:string,id:string) {return transaction(async client=>{
      if(!await permitted(client,owner))throw new PlanningError(403,'catalog_review_forbidden');
      return (await client.query('SELECT * FROM materials_catalog_history WHERE material_id=$1 ORDER BY version',[id])).rows;
    });},
  };
}
export function createMaterialCatalogRouter(options:{store:ReturnType<typeof createMaterialCatalogStore>;requireUser:typeof requireSession}) {
  const router=Router();
  router.use(async(req,res,next)=>{res.setHeader('Cache-Control','no-store');try{const user=await options.requireUser(req,res);if(user){res.locals.owner=user.user_id;next();}}catch{res.status(503).json({error:'catalog_unavailable'});}});
  const route=(fn:(req:any,res:any)=>Promise<void>)=>(req:any,res:any)=>{void fn(req,res).catch((error:unknown)=>{res.status(error instanceof PlanningError?error.status:503).json({error:error instanceof PlanningError?error.code:'catalog_unavailable'});});};
  router.get('/catalog',route(async(req,res)=>{res.json(await options.store.list(res.locals.owner,req.query.review==='true'));}));
  router.post('/',route(async(req,res)=>{
    const input=parseMaterialRequest(req.body);if(!input)throw new PlanningError(400,'invalid_material_request');
    const {entries}=await options.store.list(res.locals.owner,false);
    res.json(suggestMaterials(input,{version:1,status:'approved_records_only',materials:entries.map(e=>e.record)}));
  }));
  router.post('/catalog/:id/review',route(async(req,res)=>{
    const body=req.body;if(!body||typeof body!=='object'||!/^[-a-z0-9]{1,80}$/.test(req.params.id))throw new PlanningError(400,'invalid_review');
    res.json(await options.store.revise(res.locals.owner,req.params.id,expectedVersion(body.expected_version),body.action,body.record,body.reason));
  }));
  router.get('/catalog/:id/history',route(async(req,res)=>{res.json(await options.store.history(res.locals.owner,req.params.id));}));
  return router;
}
