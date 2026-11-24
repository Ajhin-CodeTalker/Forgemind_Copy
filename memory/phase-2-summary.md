## Phase 2: Standardized Answer Shape ✓ (Started)

### What's Complete:
- `src/ai/answerShapes.ts` - Defines `AIAnswer<T>`, `BudgetAnswer`, `CharacterAnswer`, `AttireAnswer`, `BuildAnswer`, and supporting types
- `src/ai/providers/geminiProvider.ts` - Updated with cache integration and standardized return shape
- `src/ai/providers/groqProvider.ts` - Already had cache hooks; returns compatible shape
- `src/ai/answerCache.ts` - Caches `AIAnswer` type consistently

### All Tests Passing:
- answer-cache.test.ts: 4/4 ✓
- answer-cache-integration.test.ts: 1/1 ✓
- fixture-mode.test.ts: 2/2 ✓
- task-g1-groq-vision.test.ts: 2/2 ✓ (G1.f, G1.g)
- free-tier-eligibility.test.ts: 8/8 ✓
- dispatch-policy.test.ts: 5/5 ✓

### Ready for:
Phase 3: Core verification with mocks/fixtures (web + phone) - implementing the standardized answer shapes across all 4 cores with mock implementations and verifying they work end-to-end.

### Next Step:
Proceed with Phase 3 - Core verification implementing the standardized answer contracts for Budget, Character, Attire, and Build cores with mock fixtures.