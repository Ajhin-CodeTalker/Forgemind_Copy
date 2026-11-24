## Phase 2: Standardized Answer Shape

### Goal:
Create standardized AI answer contracts for all 4 cores (Budget, Character, Attire/Materials, Build/Tasks) with consistent structure across Groq and Gemini providers.

### Standardized Answer Contract:

```typescript
export interface AIAnswer<T> {
  status: 'available' | 'unavailable' | 'rate_limited' | 'provider_unavailable' | 'model_unavailable' | 'invalid_response' | 'refused';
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
```

### Core-Specific Shapes:

**Budget Core:**
```typescript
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
```

**Character Core:**
```typescript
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
```

**Attire Core (Costume Analysis):**
```typescript
export interface AttireAnswer {
  status: 'available' | 'unavailable';
  analysis?: CostumeAnalysis;
  provider: string;
  model: string;
  attempts: number;
}
```

**Build Core:**
```typescript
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
```

### Implementation Plan:

1. **Create `src/ai/answerShapes.ts`** - Define all core-specific interfaces
2. **Update `src/ai/providers/geminiProvider.ts`** - Return standardized `AIAnswer` shape
3. **Update `src/ai/providers/groqProvider.ts`** - Return standardized `AIAnswer` shape  
4. **Update `src/ai/answerCache.ts`** - Cache `AIAnswer` type
5. **Update `src/ai/providerRouter.ts`** - Route to standardized shapes
6. **Update all consumer code** - Use standardized shapes throughout
7. **Create tests** - Verify standardized shapes across providers

### Priority:
- Define shapes first
- Implement provider returns
- Update consumers
- Test standardization