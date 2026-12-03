import AsyncStorage from '@react-native-async-storage/async-storage';
import {API_BASE_URL,REQUEST_TIMEOUT_MS} from '../config/api';
import {fetchWithTimeout} from './http';
import type {SharedProjectContext} from '../utils/sharedProjectContext';
import {connectedContextInput} from '../utils/connectedContext';
import {deletedProjectIds} from '../utils/projectDeletion';
const queues=new Map<string,Promise<unknown>>();
export function synchronizeConfirmedContext(context:SharedProjectContext):Promise<{project_id:string;revision:number}> {
 const account=context.project.user_id,key=`@forgemind:context:v1:${encodeURIComponent(account.toLowerCase())}:${context.project.project_id}`;
 const job=(queues.get(key)??Promise.resolve()).catch(()=>undefined).then(async()=>{
  if((await deletedProjectIds(AsyncStorage,account)).includes(context.project.project_id))throw Error('Project was deleted; synchronization stopped.');
  if(!context.account_identity.user_id)throw Error('A verified server account is required for project synchronization.');
  const token=await AsyncStorage.getItem('@forgemind:session_token');if(!token)throw Error('Sign in to synchronize confirmed project information.');
  const saved=await AsyncStorage.getItem(key),expected=saved?JSON.parse(saved).revision:null;
  const response=await fetchWithTimeout(`${API_BASE_URL}/project-context`,{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({confirmed:true,owner_user_id:context.account_identity.user_id,expected_revision:expected,context:connectedContextInput(context)})},REQUEST_TIMEOUT_MS);
  if(response.status===409)throw Error('Server project information changed. Local work is preserved; resolve the synchronization conflict before replacing server records.');
  if(!response.ok)throw Error('Confirmed project synchronization is unavailable. Local work is preserved.');
  const result=await response.json();if(!Number.isSafeInteger(result.revision)||!result.project_id)throw Error('Unreadable synchronization result.');
  await AsyncStorage.setItem(key,JSON.stringify({project_id:result.project_id,revision:result.revision}));return result;
 });
 queues.set(key,job);void job.finally(()=>{if(queues.get(key)===job)queues.delete(key);}).catch(()=>undefined);return job;
}
