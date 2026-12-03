import { generateHash, getCacheKey, getCachedAnswer, setCachedAnswer } from './answerCache';
import { AIAnswer, AIAnswerStatus, BudgetAnswer, BudgetBreakdown, CharacterAnswer, CharacterTrait, AttireAnswer, BuildAnswer, BuildStep } from './answerShapes';

// Mock answers for development/testing without network calls

export const mockBudgetAnswer: AIAnswer<BudgetAnswer> = {
  status: 'available' as const,
  core: 'budget' as const,
  provider: 'gemini' as const,
  model: 'gemini-1.5-flash' as const,
  attempts: 1,
  elapsedMs: 1200,
  totalTokens: 150,
  estimatedCost: 0.01,
  costStatus: 'free' as const,
  data: {
    totalEstimate: 150,
    breakdown: [
      { item: 'fabric', cost: 50, purpose: 'main garment' },
      { item: 'thread', cost: 5, purpose: 'sewing' },
      { item: 'lining', cost: 20, purpose: 'interior finish' }
    ],
    currency: 'USD',
    confidence: 'high' as const
  }
};

export const mockCharacterAnswer: AIAnswer<CharacterAnswer> = {
  status: 'available' as const,
  core: 'character' as const,
  provider: 'groq' as const,
  model: 'qwen/qwen3.8-27b' as const,
  attempts: 1,
  elapsedMs: 950,
  totalTokens: 85,
  estimatedCost: null,
  costStatus: 'free' as const,
  data: {
    name: 'Test Character',
    archetype: 'hero' as const,
    traits: [
      { name: 'brave', description: 'faces danger without fear', strength: 'high' as const },
      { name: 'resourceful', description: 'finds quick solutions', strength: 'medium' as const }
    ],
    motivations: ['protect friends', 'complete quest'],
    relationships: ['loyal companion', 'wise mentor']
  }
};

export const mockAttireAnswer: AIAnswer<AttireAnswer> = {
  status: 'available' as const,
  core: 'attire' as const,
  provider: 'gemini' as const,
  model: 'gemini-1.5-flash' as const,
  attempts: 1,
  elapsedMs: 2100,
  totalTokens: 320,
  estimatedCost: null,
  costStatus: 'free' as const,
  data: {
    analysis: {
      schema_version: 1,
      analysis_status: 'completed',
      overall_description: 'Test costume - modern style',
      style: 'Modern',
      color_palette: ['blue', 'white'],
      layering: 'Single layer',
      distinctive_features: ['blue trim'],
      components: [
        {
          component_name: 'Test top',
          category: 'shirt',
          review_type: 'top',
          visual_description: 'Blue shirt with white trim',
          observed_details: ['Blue color', 'White trim'],
          inferred_details: ['Cotton blend'],
          primary_color: 'blue',
          secondary_colors: ['white'],
          texture: 'Smooth',
          silhouette: 'Fitted',
          layering: 'Base',
          construction_features: ['Seams'],
          visible_closures: ['Buttons'],
          confidence: 'high' as const,
          uncertainties: [],
          materials: [
            {
              material_name: 'Cotton',
              purpose: 'Main fabric',
              reason: 'Breathable',
              properties: ['Soft'],
              alternatives: ['Polyester'],
              suitability: 'high' as const,
              source_status: 'suggested'
            }
          ],
          construction_methods: ['Sewing'],
          required_tools: ['Needle'],
          difficulty: 'beginner' as const,
          difficulty_reason: 'Simple',
          estimated_cost: null
        }
      ],
      missing_or_uncertain_details: [],
      user_questions: []
    }
  }
};

export const mockBuildAnswer: AIAnswer<BuildAnswer> = {
  status: 'available' as const,
  core: 'build' as const,
  provider: 'groq' as const,
  model: 'qwen/qwen3.8-27b' as const,
  attempts: 1,
  elapsedMs: 1800,
  totalTokens: 200,
  estimatedCost: null,
  costStatus: 'free' as const,
  data: {
    steps: [
      { order: 1, action: 'sew', description: 'Seam assembly', estimatedTime: 30, requiredTools: ['Needle', 'Thread'] },
      { order: 2, action: 'fit', description: 'Try on and adjust', estimatedTime: 15, requiredTools: [] },
      { order: 3, action: 'finish', description: 'Hem and details', estimatedTime: 20, requiredTools: ['Scissors'] }
    ],
    estimatedDuration: 65,
    requiredTools: ['Needle', 'Thread', 'Scissors'],
    difficulty: 'beginner' as const
  }
};

// Core-specific accessors

export function getBudgetAnswer(): AIAnswer<BudgetAnswer> {
  return mockBudgetAnswer;
}

export function getCharacterAnswer(): AIAnswer<CharacterAnswer> {
  return mockCharacterAnswer;
}

export function getAttireAnswer(): AIAnswer<AttireAnswer> {
  return mockAttireAnswer;
}

export function getBuildAnswer(): AIAnswer<BuildAnswer> {
  return mockBuildAnswer;
}

// Cache integration for mock answers

export function cacheMockAnswer<T>(core: 'budget' | 'character' | 'attire' | 'build', answer: AIAnswer<T>): void {
  const key = getCacheKey(core, JSON.stringify(answer.data));
  setCachedAnswer(key, answer as any);
}

export function getCachedMockAnswer<T>(core: 'budget' | 'character' | 'attire' | 'build'): AIAnswer<T> | null {
  // This would need the actual cache key - simplified for mock usage
  return null;
}