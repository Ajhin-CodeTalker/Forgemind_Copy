# FLOW-2 Design Note: Custom Characters Limitation

**Date:** 2026-11-07  
**Issue:** Custom user characters (uploaded reference images) cannot be saved to backend projects  
**Decision:** Brief flow uses backend catalog characters only  

## Problem Statement

The app has TWO character systems:

### 1. Backend Catalog Characters (`src/data/characters.json`)
- **Type:** `Character` with `character_id: string`
- **Source:** Hardcoded JSON catalog (4 characters: Gojo, Makima, Zelda, Veyra)
- **Usage:** Backend projects reference these via `character_id` and `variant_id`
- **Example:** `"char-jujutsu-kaisen-gojo"`

### 2. User Custom Characters (`UserCharactersContext`)
- **Type:** `UserCharacter` with `id: string` (UUID)
- **Source:** Device AsyncStorage, per-user
- **Usage:** CharacterBrowseScreen displays these
- **Created:** User uploads reference image and fills form
- **Example:** `"550e8400-e29b-41d4-a716-446655440000"`

## Incompatibility

**Backend Project Schema:**
```typescript
interface Project {
  project_id: string;
  user_id: string;
  project_name: string;
  character_id: string;   // Must be catalog Character.character_id
  variant_id: string;     // Must be catalog Variant.variant_id
  // ... other fields
}
```

**User Character Schema:**
```typescript
interface UserCharacter {
  id: string;  // Device UUID, not a backend character_id
  name: string;
  variant?: string;
  series: string;
  // NO character_id or variant_id
}
```

## Why Custom Characters Can't Be Projects

1. **Type mismatch:** `UserCharacter.id` (UUID) ≠ `Project.character_id` (catalog ID)
2. **No variants:** UserCharacters don't have backend variant_id
3. **No backend sync:** UserCharacters exist only on device
4. **Database constraint:** Backend projects table expects catalog IDs

## Solutions Considered

### Option A: Add User Characters Table to Backend ❌
**Requirements:**
- New table: `user_characters` (character_name, reference_image, user_id, ...)
- New column on `projects`: `user_character_id` (nullable, exclusive with `character_id`)
- Migration to add column
- Backend API endpoints for user characters
- Sync mechanism

**Rejected:** Violates FLOW-2 constraint "Do NOT change the database schema"

### Option B: Sync User Characters as Catalog Characters ❌
**Requirements:**
- Upload UserCharacter as new Character row in backend
- Generate catalog-style `character_id`
- Mark as user-created vs system catalog

**Issues:**
- Catalog becomes polluted with user-specific characters
- Character belongs to one user but appears in shared catalog
- Loses "personal character list" concept

### Option C: Brief Flow Uses Catalog Only ✅
**Implementation:**
- Brief flow shows backend catalog (4 characters)
- User picks catalog character + variant
- Saves to backend projects table
- Custom UserCharacters remain separate device-only feature

**Accepted:** No database changes, clear separation of concerns

## Implementation Decision

**Brief → Character → Project flow:**
1. User creates brief (budget, skill, deadline)
2. "Choose character" opens **catalog mode** CharacterBrowseScreen
3. Shows 4 backend catalog characters from `characters.json`
4. User picks catalog character + variant
5. Brief stores `character_name` (display), not full character_id yet
6. User confirms components in ReferenceReviewScreen
7. "Save to my project" creates backend Project with catalog `character_id` and `variant_id`

**Custom UserCharacters:**
- Remain device-only
- Accessed from Characters tab in "user mode"
- Used for personal planning/reference
- Cannot be saved to backend projects
- Banner: "Add character" opens UserCharacters creation flow
- Separate from brief flow

## Trade-offs

**Pros:**
- ✅ No database schema changes
- ✅ No backend API changes
- ✅ Clear separation: briefs use catalog, custom characters are personal
- ✅ Implementation straightforward

**Cons:**
- ❌ Users cannot create backend projects from custom characters
- ❌ Limited to 4 catalog characters for projects
- ❌ Two character systems may confuse users

## Future Enhancement Path

If custom characters need to become projects:
1. Add `user_characters` table to backend
2. Add `user_character_id` column to projects (nullable)
3. Project links to EITHER `character_id` (catalog) OR `user_character_id` (custom)
4. Update display logic to handle both types
5. Requires database migration

Until then: **Brief flow = catalog characters only**

## UI Implications

**CharacterBrowseScreen:**
- Add `mode` prop: `'catalog'` | `'user'`
- Catalog mode: Shows `src/data/characters.json`, hides "Add character" FAB
- User mode: Shows `UserCharactersContext`, shows "Add character" FAB

**Projects home:**
- "Choose character" navigates to catalog mode
- Custom characters accessed separately (not from brief flow)

**Banner text:**
- Catalog mode: "Choosing a character for: [Brief Name]"
- User mode: No banner

## Documentation

This note documents the constraint and design decision for FLOW-2 implementation.

**Status:** Accepted  
**Scope:** FLOW-2 brief-to-project flow  
**Alternative:** Future enhancement with database changes
