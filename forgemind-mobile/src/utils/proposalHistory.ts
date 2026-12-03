import AsyncStorage from '@react-native-async-storage/async-storage';
import type { ProjectChangeProposal } from './projectChangeProposals';

export interface ProposalDecision {
  project_id: string;
  account_id: string;
  component_ids: string[];
  decided_at: string;
  decision: 'accepted' | 'rejected';
  approaches: Array<{ component_id: string; approach: string }>;
  summary: string; // Brief summary of changes
  proposal_id?: string;
}

const PROPOSAL_HISTORY_KEY = 'proposalHistoryDecisions';
const MAX_HISTORY_ENTRIES = 10;

export async function saveProposalDecision(
  projectId: string,
  accountId: string,
  proposal: ProjectChangeProposal,
  decision: 'accepted' | 'rejected',
  approaches: ProposalDecision['approaches'] = []
): Promise<void> {
  try {
    const history = await getProposalHistory(projectId, accountId);
    
    const entry: ProposalDecision = {
      project_id: projectId,
      account_id: accountId,
      component_ids: proposal.component_ids,
      decided_at: new Date().toISOString(),
      decision,
      approaches,
      summary: proposal.reason,
      proposal_id: proposal.id
    };

    // Prepend new decision (most recent first)
    const updated = [entry, ...history].slice(0, MAX_HISTORY_ENTRIES);

    // Never overwrite without successfully writing replacement
    const key = `${PROPOSAL_HISTORY_KEY}:${accountId}:${projectId}`;
    await AsyncStorage.setItem(key, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save proposal decision:', error);
    throw error;
  }
}

export async function getProposalHistory(
  projectId: string,
  accountId: string
): Promise<ProposalDecision[]> {
  try {
    const key = `${PROPOSAL_HISTORY_KEY}:${accountId}:${projectId}`;
    const stored = await AsyncStorage.getItem(key);
    
    if (!stored) return [];
    
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    
    return parsed;
  } catch (error) {
    console.error('Failed to read proposal history:', error);
    return [];
  }
}

export async function clearProposalHistory(
  projectId: string,
  accountId: string
): Promise<void> {
  try {
    const key = `${PROPOSAL_HISTORY_KEY}:${accountId}:${projectId}`;
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to clear proposal history:', error);
  }
}
