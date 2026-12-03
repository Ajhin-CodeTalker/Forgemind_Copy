import type {Project} from '../types/projects';
interface Storage {getItem(key:string):Promise<string|null>;setItem(key:string,value:string):Promise<void>;removeItem(key:string):Promise<void>;getAllKeys():Promise<readonly string[]>}
export const deletedProjectsKey=(account:string)=>`@forgemind:deleted-projects:v1:${encodeURIComponent(account.toLowerCase())}`;
export async function deletedProjectIds(storage:Pick<Storage,'getItem'>,account:string):Promise<string[]> {
 const raw=await storage.getItem(deletedProjectsKey(account));const ids=raw?JSON.parse(raw):[];
 if(!Array.isArray(ids)||ids.some(x=>typeof x!=='string'))throw Error('Deleted project state could not be read.');return ids;
}
/** Persist a tombstone before removing data. Failed cleanup can never resurrect the project. */
export async function deleteLocalProject(storage:Storage,account:string,project:Project) {
 if(project.user_id.toLowerCase()!==account.toLowerCase())throw Error('Project belongs to another account.');
 const owner=encodeURIComponent(account.toLowerCase()),key=`@forgemind:projects:v1:${owner}`;
 const raw=await storage.getItem(key);if(!raw)throw Error('Saved projects are unavailable.');const snapshot=JSON.parse(raw);
 if(snapshot.version!==1||![snapshot.projects,snapshot.tasks,snapshot.budgetItems,snapshot.milestones].every(Array.isArray))throw Error('Unreadable project state.');
 const job=`@forgemind:deletion-job:v1:${owner}:${project.project_id}`;
 await storage.setItem(job,JSON.stringify({project_id:project.project_id,user_id:project.user_id,reference_brief_id:project.reference_brief_id}));
 const ids=await deletedProjectIds(storage,account);await storage.setItem(deletedProjectsKey(account),JSON.stringify([...new Set([...ids,project.project_id])]));
 const next={...snapshot,projects:snapshot.projects.filter((p:Project)=>p.project_id!==project.project_id),tasks:snapshot.tasks.filter((t:any)=>t.project_id!==project.project_id),budgetItems:snapshot.budgetItems.filter((b:any)=>b.project_id!==project.project_id),milestones:snapshot.milestones.filter((m:any)=>m.project_id!==project.project_id)};
 await storage.setItem(key,JSON.stringify(next));
 try {
 const exact=new Set([
  `@forgemind:budget:v1:${owner}:${encodeURIComponent(project.project_id)}`,
  `@forgemind:context:v1:${owner}:${project.project_id}`,
  `@forgemind:outfit:v3:${owner}:project:${project.project_id}`,
  `proposalHistoryDecisions:${account}:${project.project_id}`,
 ]);
 const briefId=project.reference_brief_id??project.project_id;
 if(briefId&&!next.projects.some((p:Project)=>p.reference_brief_id===briefId)) {
  for(const briefKey of new Set([`@forgemind:planning-briefs:v1:${account.toLowerCase()}`,`@forgemind:planning-briefs:v1:${owner}`])) {
  const list=await storage.getItem(briefKey);if(list){const saved=JSON.parse(list);if(saved.version!==1||!Array.isArray(saved.briefs))throw Error('Unreadable briefing state.');for(const b of saved.briefs.filter((b:any)=>b.brief_id===briefId))if(typeof b.reference_key==='string')exact.add(b.reference_key);await storage.setItem(briefKey,JSON.stringify({...saved,briefs:saved.briefs.filter((b:any)=>b.brief_id!==briefId)}));}
  exact.add(`@forgemind:reference:v1:${owner}:${encodeURIComponent(briefId)}`);exact.add(`@forgemind:outfit:v3:${owner}:project:${briefId}`);
  const imagePrefix=`${briefKey}:image:${briefId}:`;
  for(const k of await storage.getAllKeys())if(k.startsWith(imagePrefix)||k===`${briefKey}:image:${briefId}`)exact.add(k);
  }
 }
 const failures:string[]=[];for(const entry of exact)try{await storage.removeItem(entry);}catch{failures.push(entry);}
 // Keep a retry journal without copying the private image contents.
 const journal=`@forgemind:deletion-cleanup:v1:${owner}:${project.project_id}`;
 if(failures.length)await storage.setItem(journal,JSON.stringify(failures));else await storage.removeItem(journal);
 if(!failures.length)await storage.removeItem(job);
 return {snapshot:next,cleanupPending:failures.length>0};
 }catch{return {snapshot:next,cleanupPending:true};}
}
export async function retryDeletionCleanup(storage:Storage,account:string) {
 const jobs=`@forgemind:deletion-job:v1:${encodeURIComponent(account.toLowerCase())}:`;
 for(const key of (await storage.getAllKeys()).filter(k=>k.startsWith(jobs))){const raw=await storage.getItem(key);if(!raw)continue;const project=JSON.parse(raw);if(typeof project.project_id!=='string'||typeof project.user_id!=='string'||project.user_id.toLowerCase()!==account.toLowerCase()||key!==jobs+project.project_id)throw Error('Unreadable deletion cleanup job.');if((await deletedProjectIds(storage,account)).includes(project.project_id))await deleteLocalProject(storage,account,project);}
 const prefix=`@forgemind:deletion-cleanup:v1:${encodeURIComponent(account.toLowerCase())}:`;
 for(const journal of (await storage.getAllKeys()).filter(k=>k.startsWith(prefix))){const raw=await storage.getItem(journal),keys=raw?JSON.parse(raw):[];if(!Array.isArray(keys)||keys.some(k=>typeof k!=='string'))throw Error('Unreadable project cleanup journal.');const remaining:string[]=[];for(const key of keys)try{await storage.removeItem(key);}catch{remaining.push(key);}if(remaining.length)await storage.setItem(journal,JSON.stringify(remaining));else await storage.removeItem(journal);}
}
