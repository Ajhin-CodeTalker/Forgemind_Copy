# FLOW-2: Current Path Trace & Character Source Analysis

## 1. CURRENT PATH TRACE

### "Choose character" Button on Brief Card

**File:** `src/screens/cosplayer/ProjectsScreen.tsx`

**Line 149:** `return { label: 'Choose character', action: () => onOpenPlanningBrief && onOpenPlanningBrief(brief.brief_id) };`

**What happens:**
- Taps "Choose character" → calls `onOpenPlanningBrief(brief.brief_id)`
- Opens `PlanningBriefScreen` with the brief_id
- **DEAD END**: PlanningBriefScreen shows character name + reference image fields
- Does NOT navigate to Characters screen

**Navigation wiring:**
- `src/navigation/ProjectStackNavigator.tsx` line 78-84:
```typescript
<Stack.Screen name="PlanningBrief" options={{ title: 'Project Brief' }}>
  {({ route, navigation }) => (
    <PlanningBriefScreen 
      briefId={route.params?.briefId} 
      onSaved={briefId => navigation.reset(savedBriefDestination(briefId))} 
      onAnalyze={(briefId) => navigation.navigate('ReferenceReview', { briefId })} 
    />
  )}
</Stack.Screen>
```

### How to Reach "Reference components"

**Path 1: From Projects home** (current FLOW-2 button)
- ProjectsScreen line 152: `return { label: 'Confirm components', action: () => onReviewBrief && onReviewBrief(brief.brief_id) };`
- Calls `onReviewBrief(briefId)`
- **File:** `src/navigation/ProjectStackNavigator.tsx` line 73:
  ```typescript
  onReviewBrief={briefId => navigation.navigate('ReferenceReview', { briefId })}
  ```
- Opens `ReferenceReviewScreen` with `{ briefId: string }`

**Path 2: From PlanningBriefScreen** (old path)
- PlanningBriefScreen has "Analyze with AI →" button
- **File:** `src/screens/cosplayer/PlanningBriefScreen.tsx` line 94:
  ```typescript
  {onAnalyze ? <Button title="Analyze with AI →" ... onPress={() => { if (savedBrief) onAnalyze(savedBrief.brief_id); }} fullWidth /> : null}
  ```
- Calls `onAnalyze(briefId)`
- Navigation passes this as: `onAnalyze={(briefId) => navigation.navigate('ReferenceReview', { briefId })}`

### Reference components Confirm Button

**File:** `src/screens/cosplayer/ReferenceReviewScreen.tsx`

**Line 160:** 
```typescript
<Button sentenceCase title="Confirm components" disabled={busy || !review.components.length} onPress={() => { void save({ ...review, confirmed: true }, 'Components confirmed and saved.').then(ok => { if (ok) openModel(); }); }} />
```

**What happens:**
- Sets `review.confirmed = true`
- Saves review to device
- Shows message: "Components confirmed and saved."
- Calls `openModel()` which sets `tab='model'` and `preview=true`
- **Navigation:** NONE - stays on same screen
- **MISSING:** No "Save to my project" button, no navigation to backend

**Line 90 (save function):**
```typescript
const save = async (next: ReferenceReview, success: string): Promise<boolean> => {
  setBusy(true); setError(''); setMessage('');
  try {
    if (!account) throw new Error('Sign in to save components.');
    await referenceReviews.save(account, next);  // Device AsyncStorage only
    if (!alive.current) return false;
    setReview(next); setMessage(success); return true;
  } catch (e) { ... }
}
```

## 2. CHARACTER SOURCE ANALYSIS

### Characters Tab Data Source

**PROBLEM IDENTIFIED:** CharacterBrowseScreen uses **UserCharactersContext** (device-only custom characters), NOT backend catalog!

**File:** `src/screens/cosplayer/CharacterBrowseScreen.tsx`

**Line 22:** `import { useUserCharacters } from '../../contexts/UserCharactersContext';`

**Line 37:** `const { characters, isLoaded } = useUserCharacters();`

**Line 40-45:** Empty state shows "No Characters Yet" + "Add characters you want to cosplay using the + button below."

### UserCharactersContext Source

**File:** `src/contexts/UserCharactersContext.tsx`

**Line 10:** `Manages characters that users want to cosplay. Stores locally in AsyncStorage per user.`

**Line 13:** `- Primary: Local AsyncStorage (offline-first)`

**Line 17:** `const STORAGE_KEY_PREFIX = '@forgemind:characters:';`

**Result:** CharacterBrowseScreen shows EMPTY list because UserCharactersContext has no characters saved to device!

### Backend Catalog Exists

**File:** `src/data/characters.json`

**Contains 4 characters:**
1. `char-jujutsu-kaisen-gojo` - Gojo Satoru (Jujutsu Kaisen)
2. `char-chainsaw-man-makima` - Makima (Chainsaw Man)
3. `char-zelda-botw-zelda` - Princess Zelda (Breath of the Wild)
4. `char-original-veira` - Veyra (Original)

**Accessor:** `src/data/index.ts`

**Line 12:** `export const characters: Character[] = charactersRaw as Character[];`

**Line 15:** `export const getCharacterById = (characterId: string): Character | undefined`

**Line 25:** `export const searchCharacters = (query: string): Character[]`

### Can Brief Flow Pick Backend Catalog Character?

**YES!** Backend catalog characters can be linked to projects.

**Evidence:**
- `ProjectsScreen.tsx` line 444: `const character = getCharacterById(project.character_id);`
- Projects use `character_id` and `variant_id` from backend catalog
- `getCharacterById` pulls from `src/data/characters.json`

**Problem:** CharacterBrowseScreen doesn't SHOW the catalog!

### Can Custom Character Become Backend Project?

**COMPATIBILITY ISSUE DETECTED:**

**Backend Project Type:**
- **File:** `src/types/projects.ts`
- Requires: `character_id: string` (backend catalog ID like "char-jujutsu-kaisen-gojo")
- Requires: `variant_id: string` (backend variant ID)

**UserCharacter Type:**
- **File:** `src/types/user-character.ts`
- Has: `id: string` (device UUID like "550e8400-e29b-41d4-a716-446655440000")
- NO `character_id` or `variant_id` fields
- Has: `name`, `variant`, `series`, `targetColors`, `difficulty`

**Conclusion:** 
- Custom UserCharacters CANNOT be directly saved as backend projects without mapping
- Would need EITHER:
  1. New backend table `user_characters` with its own `user_character_id` column on projects table
  2. OR: Sync UserCharacters to backend as new Character rows (but loses "user-specific" aspect)
  3. OR: STOP RULE applies - custom characters stay device-only, catalog characters go to backend

**RECOMMENDATION:** Apply **STOP RULE** - Document this design constraint.

## 3. DESIGN DECISION: STOP RULE

Custom UserCharacters (uploaded reference images) cannot become backend projects without:
- New backend table `user_characters`
- New column `user_character_id` on projects table
- Migration to add the column
- Backend API changes

**This violates the FLOW-2 constraint:** "Do NOT change the database schema"

**Solution:** 
- Brief flow uses **backend catalog characters only**
- Custom UserCharacters remain device-only (separate feature)
- CharacterBrowseScreen must show backend catalog when opened from brief flow
- "Add character" button disabled or hidden during brief flow

## 4. FIX REQUIRED

### CharacterBrowseScreen Changes:

1. **Add mode prop:** `mode?: 'catalog' | 'user'` (default: 'user')
2. **When mode='catalog':**
   - Load from `src/data/index.ts` characters array
   - Show all 4 backend catalog characters
   - Show banner: "Choosing a character for: {briefName}"
   - Hide "Add character" FAB (catalog is read-only)
   - After character selection, show variant selection
3. **When mode='user':**
   - Current behavior (UserCharactersContext)
   - Show "Add character" FAB

### Navigation Changes:

1. **"Choose character" button:**
   - Navigate to CharacterBrowseScreen with `mode='catalog'` and `briefContext`
   - NOT to PlanningBriefScreen

2. **Character selection:**
   - Store character_id on brief (update brief.character_name for display)
   - Navigate to variant selection
   - After variant selected: store variant_id, set status='character_chosen'
   - Navigate to ReferenceReviewScreen

### ReferenceReviewScreen Changes:

1. **Add bottom button:** "Save to my project" (fixed position)
2. **Replace** "Confirm components" label
3. **Button action:**
   - Create backend project with project_name, stated_budget, stated_skill_level, target_date
   - Set brief.project_id
   - Set brief.status='look_confirmed'
   - Show "Saved to My Projects"
   - Navigate to AllProjects screen with new project highlighted

## 5. FILES REQUIRING CHANGES

1. `src/screens/cosplayer/CharacterBrowseScreen.tsx` - Add catalog mode
2. `src/screens/cosplayer/VariantSelectionScreen.tsx` - Create or find existing
3. `src/screens/cosplayer/ProjectsScreen.tsx` - Fix "Choose character" navigation
4. `src/screens/cosplayer/ReferenceReviewScreen.tsx` - Add "Save to my project" button
5. `src/navigation/ProjectStackNavigator.tsx` - Wire new navigation paths
6. `src/utils/planningBriefs.ts` - Update save() to accept character_id, variant_id
7. `docs/FLOW-2-DESIGN-NOTE.md` - Document custom character limitation

## NEXT ACTIONS

1. Create `docs/FLOW-2-DESIGN-NOTE.md` documenting the custom character constraint
2. Implement CharacterBrowseScreen catalog mode
3. Wire "Choose character" to navigate to catalog
4. Add variant selection flow
5. Implement "Save to my project" button
6. Add cosmetic fixes (deadline on own line, no truncation)
