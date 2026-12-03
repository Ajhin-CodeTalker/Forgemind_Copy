import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../config/api';
import { fetchWithTimeout } from './http';

export interface MaterialSuggestion {
  material_id: string; name: string; relative_cost: string; craft_note: string;
  reason: string; confidence: string;
}
export interface MaterialSuggestions {
  method: 'draft_rules'; catalog_status: string; confidence_note: string;
  pieces: { id: string; slot: string; suggestions: MaterialSuggestion[] }[];
}
export interface CatalogEntry {material_id:string;version:number;status:'draft'|'approved'|'rejected';record:{id:string;name:string;craft_note:string;cues:string[];uses:string[];relative_cost:string}}
export interface LearningPolicy { consent_version: string; text: string; retention_days: number; stores_photos: boolean; trains_automatically: boolean }
async function request(path: string, method = 'GET', body?: unknown) {
  const token = await AsyncStorage.getItem('@forgemind:session_token');
  if (!token) throw new Error('Sign in to use materials and learning labels.');
  const response = await fetchWithTimeout(`${API_BASE_URL}/api/outfit${path}`, {
    method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }, REQUEST_TIMEOUT_MS);
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error('Sign in again to use learning labels.');
    if (response.status === 404 || response.status === 503) throw new Error('The materials and learning service is unavailable. Your local review is still saved.');
    throw new Error(`Could not complete this request (${response.status}).`);
  }
  return response;
}
export const frameworkLearning = {
  async catalog(review=false):Promise<{can_review:boolean;entries:CatalogEntry[]}> {return (await request(`/materials/catalog${review?'?review=true':''}`)).json();},
  async reviewMaterial(entry:CatalogEntry,action:'edit'|'approve'|'reject',reason:string,record?:CatalogEntry['record']):Promise<CatalogEntry> {
    return (await request(`/materials/catalog/${encodeURIComponent(entry.material_id)}/review`,'POST',{expected_version:entry.version,action,reason,...(record?{record}:{})})).json();
  },
  async materials(pieces: { id: string; slot: string; cues: string[] }[]): Promise<MaterialSuggestions> {
    const data=await (await request('/materials', 'POST', { imageKind: 'illustration', pieces })).json();
    if(data.catalog_status!=='approved_records_only'||!Array.isArray(data.pieces))throw Error('Approved materials are unavailable. Draft catalog entries cannot be used as verified recommendations.');
    return data;
  },
  async policy(): Promise<LearningPolicy> { return (await request('/corrections/policy')).json(); },
  async save(data: unknown): Promise<{ id: string; expires_at: string }> { return (await request('/corrections', 'POST', data)).json(); },
  async export(): Promise<string> { return (await request('/corrections/export')).text(); },
  async removeAll(): Promise<{ deleted: number }> { return (await request('/corrections', 'DELETE')).json(); },
};
