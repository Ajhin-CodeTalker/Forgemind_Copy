# U1-core Budget URL Fix — 2026-11-11

**Fixed**: Budget URL showing `tool=[object Object]` instead of `tool=budget`

**Changes**: Renamed `tool` parameter to `toolKey` in two navigator callbacks for clarity:
- `src/navigation/ProjectStackNavigator.tsx` line 113
- `src/navigation/ProjectChooserStackNavigator.tsx` line 69

Made property assignment explicit: `tool: toolKey` instead of shorthand `tool`.

**Testing**: 
- ✅ Unit tests: 4/4 pass (`tests/task-u1-budget-url-param.test.ts`)
- ✅ TypeScript: 0 new src/ errors (26 lines unchanged)
- ⚠️ **UNVERIFIED**: Manual URL verification, refresh behavior, Back/Forward navigation

**Files**: 2 navigation files (12 lines), 1 test file  
**Impact**: UI-only, no logic changes, no service restart needed

Read `docs/reports/SESSION-2026-11-11-U1.md` for root cause analysis, test coverage, manual testing steps, and unverified claims requiring owner acceptance.

---

**Previous Sessions**:
- C1-A: Wired AI provider detection into PhotoSendConsentModal
- T1: TypeScript diagnostic analysis (280 total lines, 26 src/)
- Figma Step 1: Theme tokens and shared components (Button, Input, Card, StatusBadge)
