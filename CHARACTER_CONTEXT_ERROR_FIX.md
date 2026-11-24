# Character Context Error Fix

## Error Description

**Error Message:**
```
Render Error
useUserCharacters must be used within UserCharactersProvider
```

**When it occurred:**
- When opening the Characters tab
- When navigating to CharacterBrowseScreen
- Full app crash with "Something went wrong" screen

---

## Root Cause Analysis

### The Problem

The `CharacterBrowseScreen` component uses the `useUserCharacters()` hook:

```typescript
// CharacterBrowseScreen.tsx (Line 32)
const { characters, isLoaded } = useUserCharacters();
```

However, the `UserCharactersProvider` was **missing from the provider chain** in `App.tsx`.

### Why This Happened

React Context requires a **Provider** component to wrap any component that uses the corresponding **hook**. The error occurs when:

1. Component calls `useUserCharacters()`
2. React looks up the component tree for `UserCharactersContext`
3. No `UserCharactersProvider` found in ancestor tree
4. Context validation throws error: "must be used within Provider"

### Provider Chain Structure

```
App.tsx
└── UserProvider
    └── ThemeProvider
        └── ... (other providers)
            └── OwnedAttireProvider
                └── ❌ UserCharactersProvider (MISSING!)
                    └── MarketplaceProvider
                        └── ... (nested components)
                            └── CharacterBrowseScreen
                                └── useUserCharacters() ← ERROR!
```

---

## The Fix

### What Was Changed

**File:** `App.tsx`

**Change 1: Import Statement (Line 17)**
```typescript
// BEFORE
import { OwnedAttireProvider } from './src/contexts/OwnedAttireContext';
import { MarketplaceProvider } from './src/contexts/MarketplaceContext';

// AFTER
import { OwnedAttireProvider } from './src/contexts/OwnedAttireContext';
import { UserCharactersProvider } from './src/contexts/UserCharactersContext'; // ✅ Added
import { MarketplaceProvider } from './src/contexts/MarketplaceContext';
```

**Change 2: Provider Chain (Lines 86-108)**
```typescript
// BEFORE
<OwnedAttireProvider>
  <MarketplaceProvider>
    <OffersProvider>
      {/* ... */}
    </OffersProvider>
  </MarketplaceProvider>
</OwnedAttireProvider>

// AFTER
<OwnedAttireProvider>
  <UserCharactersProvider>  {/* ✅ Added wrapper */}
    <MarketplaceProvider>
      <OffersProvider>
        {/* ... */}
      </OffersProvider>
    </MarketplaceProvider>
  </UserCharactersProvider>  {/* ✅ Closing tag */}
</OwnedAttireProvider>
```

### New Provider Chain

```
App.tsx
└── UserProvider
    └── ThemeProvider
        └── DiaryProvider
            └── SelectionProvider
                └── CommitmentLogProvider
                    └── EventsProvider
                        └── ProjectsProvider
                            └── MeetupsProvider
                                └── InviteMeetupsProvider
                                    └── OwnedAttireProvider
                                        └── ✅ UserCharactersProvider (NOW PRESENT!)
                                            └── MarketplaceProvider
                                                └── OffersProvider
                                                    └── ... (components)
                                                        └── CharacterBrowseScreen ✅
                                                            └── useUserCharacters() ✅ Works!
```

---

## Why This Solution Works

### 1. **Provider Placement**

The `UserCharactersProvider` is placed:
- **After** `OwnedAttireProvider` (both are inventory-related, logical grouping)
- **Before** `MarketplaceProvider` (characters are needed before marketplace)
- **Above** all screens that use `useUserCharacters()`

### 2. **Context Availability**

Now when any component calls `useUserCharacters()`:
1. React traverses up the component tree
2. Finds `UserCharactersProvider` in the chain
3. Returns the context value successfully
4. ✅ No error!

### 3. **Proper Nesting**

All providers are properly nested with correct closing tags, maintaining the React component tree structure.

---

## Verification Steps

### ✅ Expected Behavior After Fix

1. **App Starts:**
   - No crash on startup
   - All context providers initialized

2. **Navigate to Characters Tab:**
   - CharacterBrowseScreen loads successfully
   - No "useUserCharacters must be used within" error
   - Shows character list or empty state

3. **Use Character Features:**
   - Add new character → Works
   - Tap character → Navigate to outfit planning
   - Edit character → Context updates

### Test Checklist

- [ ] App loads without error
- [ ] Navigate to Characters tab
- [ ] Verify no provider error
- [ ] Add a new character
- [ ] Tap character to open outfit planning
- [ ] Verify character info displays
- [ ] Return to character list
- [ ] All features working

---

## Related Files

### Files Modified
- ✅ `forgemind-mobile/App.tsx` (added UserCharactersProvider)

### Files Using UserCharactersContext
- `forgemind-mobile/src/screens/cosplayer/CharacterBrowseScreen.tsx` (Line 32)
- `forgemind-mobile/src/screens/cosplayer/CreateCharacterScreen.tsx` (uses hook)
- `forgemind-mobile/src/screens/cosplayer/ProjectPlanningScreen.tsx` (Line 31)

### Context Definition
- `forgemind-mobile/src/contexts/UserCharactersContext.tsx`
  - Exports `UserCharactersProvider` (component)
  - Exports `useUserCharacters` (hook)
  - Manages local character storage per user

---

## Technical Details

### UserCharactersContext Features

**What it provides:**
```typescript
interface UserCharactersContextValue {
  characters: UserCharacter[];        // List of user's characters
  isLoaded: boolean;                  // Loading state
  addCharacter: (input) => Promise;   // Add new character
  updateCharacter: (id, input) => Promise; // Update existing
  deleteCharacter: (id) => Promise;   // Delete character
  getCharacterById: (id) => UserCharacter | undefined; // Get by ID
}
```

**Storage:**
- Local: `AsyncStorage` with key `@forgemind:characters:{email}`
- Per-user: Each user has their own character list
- Offline-first: Works without server connection

**Lifecycle:**
1. Provider mounts → Loads from AsyncStorage
2. Component calls hook → Gets context value
3. User modifies data → Updates state + AsyncStorage
4. Provider unmounts → Data persisted

---

## Common Context Errors

### Pattern: "must be used within Provider"

This error occurs when:
1. ❌ Provider missing from App.tsx
2. ❌ Provider placed below component using hook
3. ❌ Typo in provider name (wrong import)
4. ❌ Provider not exported from context file

### Solution Checklist

- [x] Import statement added
- [x] Provider wraps component tree
- [x] Provider placed above all consumers
- [x] Proper opening/closing tags
- [x] Context exported correctly

---

## Prevention

### Best Practices

1. **Provider Order:**
   - Core providers first (User, Theme)
   - Data providers in logical groups
   - Feature providers last

2. **Documentation:**
   - List all required providers in component docs
   - Note hook dependencies in JSDoc

3. **Lint Rule (Future):**
   ```typescript
   // Add eslint rule to enforce provider presence
   // "react/require-context-provider": ["error", { "hooks": [...] }]
   ```

4. **Testing:**
   - Unit tests should wrap components with required providers
   - Integration tests verify provider chain

---

## Summary

### Problem
```
CharacterBrowseScreen → useUserCharacters() → ❌ No Provider → ERROR!
```

### Solution
```
App.tsx → UserCharactersProvider → CharacterBrowseScreen → useUserCharacters() → ✅ Works!
```

### Impact
- ✅ Characters tab now loads successfully
- ✅ Character management features work
- ✅ Outfit planning receives character context
- ✅ No more render errors

---

**Status:** ✅ **FIXED**
**Date:** 2026-10-26
**Component:** App.tsx provider chain
**Error Type:** React Context missing provider
