import { generateHash, getCacheKey, getCachedAnswer, setCachedAnswer } from './answerCache';
import type { CostumeAnalysis } from '../types/costumeAnalysis';

export interface AIAnswer<T> {
  status: AIAnswerStatus;
  core: 'budget' | 'character' | 'attire' | 'build';
  provider: string;
  model: string;
  attempts: number;
  elapsedMs: number;
  totalTokens: number | null;
  estimatedCost: null | number;
  costStatus: 'unknown' | 'free' | 'paid' | 'unconfigured';
  data: T;
  meta?: {
    reasoning?: string[];
    warnings?: string[];
  };
}

export type AIAnswerStatus =
  | 'available'
  | 'unavailable'
  | 'rate_limited'
  | 'provider_unavailable'
  | 'model_unavailable'
  | 'invalid_response'
  | 'refused';

export interface BudgetAnswer {
  totalEstimate: number;
  breakdown: BudgetBreakdown[];
  currency: string;
  confidence: 'high' | 'medium' | 'low';
}

export interface BudgetBreakdown {
  item: string;
  cost: number;
  purpose: string;
}

export interface CharacterAnswer {
  name: string;
  archetype: string;
  traits: CharacterTrait[];
  motivations: string[];
  relationships: string[];
}

export interface CharacterTrait {
  name: string;
  description: string;
  strength: 'high' | 'medium' | 'low';
}

export interface AttireAnswer {
  analysis?: CostumeAnalysis;
}

export interface BuildAnswer {
  steps: BuildStep[];
  estimatedDuration: number;
  requiredTools: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'unknown';
}

export interface BuildStep {
  order: number;
  action: string;
  description: string;
  estimatedTime: number;
  requiredTools: string[];
}
