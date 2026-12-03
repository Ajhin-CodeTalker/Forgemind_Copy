import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../config/api';
import { fetchWithTimeout } from './http';
import { BudgetGuidance } from '../utils/budgetGuidance';

async function request(path: string, method = 'GET', body?: unknown) {
  const token = await AsyncStorage.getItem('@forgemind:session_token');
  if (!token) throw new Error('Sign in to use budget guidance.');
  let response: Response;
  try {
    response = await fetchWithTimeout(`${API_BASE_URL}/planning${path}`, {
      method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }, path === '/build-proposal' ? 60000 : path.endsWith('/analyze') ? 25000 : REQUEST_TIMEOUT_MS);
  } catch { throw new Error('Cannot reach budget guidance. If you confirmed a save, reload the plan before retrying: the server may have received it.'); }
  const data = await response.json();
  if (!response.ok) {
    // Handle fallback_to_manual from AI provider
    if (response.status === 503 && typeof data?.status === 'string' && data.status === 'fallback_to_manual') {
      throw new Error('AI busy or unavailable. Budget guidance unavailable.');
    }
    const code = typeof data?.error === 'string' ? data.error.replace(/_/g, ' ') : 'Request failed';
    const message = typeof data?.message === 'string' ? data.message : code;
    throw new Error(`${message}${response.status === 409 ? '. Reload the plan before trying again.' : ''}`);
  }
  return data;
}
export function createBudgetGuidance(account: string, project: string) { return new BudgetGuidance(AsyncStorage, request, account, project); }
export { request as planningRequest };
