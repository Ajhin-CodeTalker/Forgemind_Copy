import AsyncStorage from '@react-native-async-storage/async-storage';
import {API_BASE_URL,REQUEST_TIMEOUT_MS} from '../config/api';
import {fetchWithTimeout} from './http';
import {deletedProjectsKey,deletedProjectIds} from '../utils/projectDeletion';
import type {Project} from '../types/projects';
export async function removeServerProject(project:Project,ownerUserId:string) {
 const token=await AsyncStorage.getItem('@forgemind:session_token');if(!token||!ownerUserId)throw Error('Sign in to delete this project.');
 const response=await fetchWithTimeout(`${API_BASE_URL}/project-context/${encodeURIComponent(project.project_id)}`,{method:'DELETE',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({confirm:true,owner_user_id:ownerUserId,local_only:!project.backend_project_id,project_id:project.backend_project_id})},REQUEST_TIMEOUT_MS);
 if(!response.ok){
  const body=await response.json().catch(()=>null);
  const code=typeof body?.error==='string'&&/^[a-z_]{1,80}$/.test(body.error)?body.error:'unknown_error';
  console.warn('[project-deletion]',JSON.stringify({status:response.status,code}));
  const message=response.status===401||response.status===403?'Sign in to delete your own project.':response.status===404&&code==='not_found'?'The running backend does not have the project deletion endpoint. Restart the updated ForgeMind backend. Your local project remains.':response.status===409&&code==='account_changed'?'Your account changed. Sign in again before deleting this project.':'Project deletion could not be confirmed. Your local project remains; retry when the server is available.';
  throw Object.assign(Error(message),{status:response.status,code});
 }
}
export async function refreshDeletedProjects(account:string,ownerUserId?:string):Promise<string[]> {
 const existing=await deletedProjectIds(AsyncStorage,account),token=await AsyncStorage.getItem('@forgemind:session_token');if(!token||!ownerUserId)return existing;
 try {const response=await fetchWithTimeout(`${API_BASE_URL}/project-context/deleted/list?owner_user_id=${encodeURIComponent(ownerUserId)}`,{headers:{Authorization:`Bearer ${token}`}},REQUEST_TIMEOUT_MS);if(!response.ok)return existing;const data=await response.json();if(!Array.isArray(data.aliases)||data.aliases.some((x:unknown)=>typeof x!=='string'))return existing;const ids=[...new Set<string>([...existing,...data.aliases])];await AsyncStorage.setItem(deletedProjectsKey(account),JSON.stringify(ids));return ids;}catch{return existing;}
}
