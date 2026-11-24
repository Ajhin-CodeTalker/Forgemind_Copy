import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config/api';
import { fetchWithTimeout } from './http';
import type { AssistantDraft } from '../utils/assistantDrafts';
export type AssistantQuestion = { id: string; text: string; choices: string[]; kind: AssistantDraft['kind']; target: string; previous: string };
export type AssistantHelp = { facts: string[]; questions: AssistantQuestion[]; provider: string };
export type AssistantAnswer = { message: string; draft: AssistantDraft | null; provider: string; answer: string };
export const AI_OFF = 'AI is off right now. Showing rule-based help.';
export async function assistantRequest(path: string, method = 'GET', body?: unknown) {
  const token = await AsyncStorage.getItem('@forgemind:session_token');
  if (!token) throw Error('Sign in to read saved project data.');
  const response = await fetchWithTimeout(`${API_BASE_URL}/assistant${path}`, { method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }, 15000);
  if (!response.ok) throw Error('Assistant service unavailable. Your project was kept. Feedback needs the approved migration.');
  return response.status === 204 ? null : response.json();
}
const preferenceKey = (account: string) => `@forgemind:assistant-feedback:v1:${encodeURIComponent(account.toLowerCase())}`;
export const feedbackEnabled = async (account: string) => (await AsyncStorage.getItem(preferenceKey(account))) === 'true';
export const setFeedbackEnabled = (account: string, enabled: boolean) => AsyncStorage.setItem(preferenceKey(account), String(enabled));
export async function sendAssistantFeedback(account: string, answer: AssistantAnswer, thumbs: 1 | -1, reason?: string) {
  if (!await feedbackEnabled(account)) return false;
  const result = answer.draft ?? { kind: 'guidance', target: '', previous: '', value: answer.message.slice(0,500) };
  await assistantRequest('/feedback', 'POST', { enabled: true, result: { ...result, ...(reason ? { reason } : {}) }, answer: answer.answer, provider: answer.provider, thumbs });
  return true;
}
export async function assistantHealth() {
  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/health`, {}, 5000);
    const value = (await response.json())?.aiAssistant;
    return response.ok && value?.ready === true && ['gemini','groq'].includes(value.provider) ? value as { ready: boolean; provider: 'gemini' | 'groq' } : null;
  } catch { return null; }
}
