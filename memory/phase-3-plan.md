## Phase 3: Core Verification with Mocks/Fixtures

### Objective:
Implement standardized answer shapes across all 4 cores (Budget, Character, Attire, Build) with mock fixtures and verify end-to-end functionality.

### Files to Create:
- `tests/core-verification-web.test.ts` - Web environment verification for all 4 cores
- `tests/core-verification-phone.test.ts` - Phone environment verification
- Update `src/ai/costumeAnalysis.ts` - Full AttireAnswer integration using routeRequest
- Update `src/ai/planningReasoning.ts` - Budget/Build answer integration using routeRequest

### Acceptance Criteria:
- All 4 cores return `AIAnswer<T>` with consistent shape
- Mock fixtures work without network calls
- Provider router falls back correctly
- Cache prevents duplicate calls
- No `ai_dispatch_blocked` errors with free-tier configuration
- Voice transcription with bearer token (from earlier fixes)

### Implementation Plan:
1. Create web verification test for all 4 cores (budget, character, attire, build)
2. Create phone verification test
3. Update costumeAnalysis to use full AttireAnswer shape via routeRequest
4. Update planningReasoning for budget/build integration via routeRequest
5. Verify all existing tests continue passing

All tests from Phases 1-2 remain passing as baseline (46/46).