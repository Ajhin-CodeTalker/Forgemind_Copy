import AsyncStorage from '@react-native-async-storage/async-storage';
import {API_BASE_URL,REQUEST_TIMEOUT_MS} from '../config/api';
import {fetchWithTimeout} from './http';
import {recoveredProject} from '../utils/projectRecovery';
import {deletedProjectIds} from '../utils/projectDeletion';

export async function recoverMissingProjects(account:string,owner:string) {
 const token=await AsyncStorage.getItem('@forgemind:session_token');if(!token)throw Error('Sign in to restore saved projects.');
 const get=async(path:string)=>{const r=await fetchWithTimeout(`${API_BASE_URL}/project-context${path}`,{headers:{Authorization:`Bearer ${token}`}},REQUEST_TIMEOUT_MS);if(!r.ok)throw Error(`Project recovery unavailable (${r.status}). Local projects are unchanged.`);return r.json();};
 const listing=await get('');if(!Array.isArray(listing.projects))throw Error('Unreadable project list.');
 const ownerKey=encodeURIComponent(account.toLowerCase()),key=`@forgemind:projects:v1:${ownerKey}`,briefKey=`@forgemind:planning-briefs:v1:${account.toLowerCase()}`;
 const raw=await AsyncStorage.getItem(key),snapshot=raw?JSON.parse(raw):{version:1,projects:[],tasks:[],budgetItems:[],milestones:[]};
 if(snapshot.version!==1||!['projects','tasks','budgetItems','milestones'].every(k=>Array.isArray(snapshot[k])))throw Error('Local projects are unreadable; recovery stopped.');
 const removed=await deletedProjectIds(AsyncStorage,account),missing=listing.projects.filter((p:any)=>typeof p.alias==='string'&&!removed.includes(p.alias)&&!snapshot.projects.some((x:any)=>x.project_id===p.alias));
 // Download and validate everything before writing. Existing local projects always win.
 const recovered=[];for(const p of missing)recovered.push(recoveredProject(await get('/'+encodeURIComponent(p.alias)),account,owner));
 const briefsRaw=await AsyncStorage.getItem(briefKey),briefs=briefsRaw?JSON.parse(briefsRaw):{version:1,briefs:[]};
 if(briefs.version!==1||!Array.isArray(briefs.briefs))throw Error('Local briefs are unreadable; recovery stopped.');
 const additions:Record<string,string>={};
 for(const r of recovered){
  if(briefs.briefs.some((b:any)=>b.brief_id===r.brief.brief_id))throw Error('A local brief already exists. Resolve its project link before recovery.');
  const reviewKey=`@forgemind:reference:v1:${ownerKey}:${encodeURIComponent(r.review.briefId)}`;
  const entries={[reviewKey]:JSON.stringify(r.review),[r.referenceKey]:'',[`@forgemind:context:v1:${ownerKey}:${r.project.project_id}`]:JSON.stringify({project_id:r.project.backend_project_id,revision:r.revision}),
   ...(r.budgetId?{[`@forgemind:budget:v1:${ownerKey}:${encodeURIComponent(r.project.project_id)}`]:r.budgetId}:{})};
  for(const [k,v] of Object.entries(entries)){const old=await AsyncStorage.getItem(k);if(old!==null&&old!==v)throw Error('Local recovery information already exists; nothing was replaced.');additions[k]=v;}
  snapshot.projects.push(r.project);snapshot.tasks.push(...r.tasks);briefs.briefs.push(r.brief);
 }
 if(await AsyncStorage.getItem(key)!==raw)throw Error('Local projects changed. Retry recovery after saves finish.');
 if(await AsyncStorage.getItem('@forgemind:session_token')!==token)throw Error('Session changed. Sign in again before recovery.');
 const prior=new Map<string,string|null>();
 try{for(const [k,v] of Object.entries({...additions,[briefKey]:JSON.stringify(briefs),[key]:JSON.stringify(snapshot)})){prior.set(k,await AsyncStorage.getItem(k));await AsyncStorage.setItem(k,v);}}
 catch(error){for(const [k,v] of [...prior].reverse())if(v===null)await AsyncStorage.removeItem(k);else await AsyncStorage.setItem(k,v);throw error;}
 return {snapshot,count:recovered.length};
}
