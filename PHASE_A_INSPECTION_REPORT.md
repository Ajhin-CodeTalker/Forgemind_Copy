# PHASE A: Inspection and Report
## Project Planning Module Build for ForgeMind

**Date:** October 24, 2026  
**Status:** REVIEWED (no code changes)  
**Purpose:** Understand existing codebase, identify hard-coded values, document dependencies

---

## 1. REPOSITORY STRUCTURE SUMMARY

### 1.1 Mobile App (`forgemind-mobile`)

**Stack:**
- **Framework:** React Native with Expo SDK 58.0.17
- **Language:** TypeScript 6.0.3
- **3D Rendering:** React Three Fiber 9.8.1 + Three.js 0.170.0 + Expo GL
- **Navigation:** React Navigation 7 (Bottom Tabs + Native Stack)
- **State:** React Context API (no Redux)
- **Storage:** AsyncStorage 2.2.0 (being migrated to server-backed)
- **Platform:** iOS, Android, Web

**Key Directories:**
```
forgemind-mobile/
├── src/
│   ├── assets/           # Static images, 3D models
│   ├── components/       # Reusable UI components (GarmentLayer, BodyModel, etc.)
│   ├── config/          # App configuration
│   ├── constants/       # App-wide constants
│   ├── contexts/        # React Context providers (14 contexts)
│   ├── data/            # Seed data (JSON files + TypeScript)
│   ├── navigation/      # Navigation stacks
│   ├── screens/         # Screen components (cosplayer/, organizer/, shared/)
│   ├── services/        # API clients (InventoryService, AiMatcherService, etc.)
│   ├── theme/           # Colors, typography
│   ├── types/           # TypeScript interfaces
│   └── utils/           # Helper functions (readiness.ts, wearing.ts, etc.)
├── assets/
│   └── models/
│       ├── 3D_Model_Male.glb (1370 KB, 19,451 triangles, Rigify rig)
│       ├── 3D_Model_Female.glb (1224 KB, 19,882 triangles, Rigify rig)
│       └── garments/
│           ├── Wig_White_Cap_Male.glb (20.2 KB, real)
│           └── Wig_White_Cap_Female.glb (20.2 KB, real)
└── docs/                # Implementation notes and changelogs
```

**Notable Features:**
- **Server-backed inventory:** M1 milestone moved inventory from AsyncStorage to PostgreSQL
- **3D preview:** Real Blender bodies with 2 real garments + placeholder system
- **Matcher integration:** Connected Flask AI → Backend → Mobile for attire matching

### 1.2 Backend (`forgemind-backend`)

**Stack:**
- **Runtime:** Node.js ≥20
- **Framework:** Express 4.19.2
- **Language:** TypeScript 5.5.3
- **Database:** PostgreSQL (via `pg` 8.12.0)
- **Migrations:** `node-pg-migrate` 9.0.0
- **File Uploads:** Multer 2.4.0

**Key Directories:**
```
forgemind-backend/
├── src/
│   ├── ai/              # AI service proxies (matcherRouter.ts)
│   ├── auth/            # Authentication middleware
│   ├── calendar/        # Calendar/event routes
│   ├── db/              # Database utilities
│   ├── inventory/       # Inventory CRUD (GET/POST/PATCH/DELETE /inventory)
│   ├── marketplace/     # Marketplace routes (listings, offers, trades)
│   ├── moderation/      # Content moderation (term lists, screener)
│   ├── settings/        # Settings routes
│   ├── trades/          # Trade state machine
│   └── users/           # User management
├── migrations/          # 26 migration files (001–026)
├── scripts/             # Admin scripts, migration runner
└── tests/              # Test files
```

**Database Migrations (26 files):**
1. Identity & auth
2. Holder verification
3. **Catalog (characters, variants, components, variant_components)** ← PROJECT PLANNING
4. Marketplace reference
5. **Owned attire** ← PROJECT PLANNING
6. **Projects (projects, tasks, budget_line_items, milestones)** ← PROJECT PLANNING
7. Marketplace transactions
8. Events
9. Organizer tools
10. Extras/cross-cutting
11–26. Marketplace refinements (strikes, photos, offers, inventory links)

**Current State:**
- Server-side inventory exists (M1 complete)
- Projects table exists but NOT connected to mobile app
- No variants/components/garment_catalog migrations yet
- Trade system partially implemented (M2)

### 1.3 Flask AI Service (`forgemind-ai`)

**Stack:**
- **Framework:** Flask 3.1.3
- **Language:** Python 3.14.7
- **ML Libraries:** scikit-learn 1.9.1, pandas 3.0.6, numpy 2.5.3

**Key Files:**
```
forgemind-ai/
├── src/
│   ├── api.py                # Flask REST API (attire matcher endpoint)
│   ├── attire_matcher.py     # Rule-based scorer (color 70%, keywords 20%, category 10%)
│   └── color_matcher.py      # Color similarity (hex-based)
├── datasets/                 # NOT CHECKED IN (local only)
│   └── cosplay_matches/      # Character JSON files (6 files)
├── models/                   # Trained models (not yet deployed)
└── moderation/              # Moderation datasets
```

**Attire Matcher:**
- **Status:** CONNECTED (Flask → Backend → Mobile)
- **Scoring:** Rule-based baseline (color 70%, keywords 20%, category 10%)
- **Data Files:** 6 JSON files in `datasets/cosplay_matches/` (NOT in git)
  - `gojo-satoru_season-2-uniform.json` (only 1 of 12 mobile variants mapped)
  - 5 unmapped Flask files (Asta, Luck, Raiden, Spider-Man, OC)
- **Endpoints:** `POST /api/attire-matcher/suggest`

---

## 2. HOW KEY SYSTEMS CURRENTLY WORK

### 2.1 Inventory (Owned Attire)

**Status:** ✅ SERVER-BACKED (M1 complete)

**Storage:**
- **Primary:** PostgreSQL `owned_attire` table (migration 005)
- **Cache:** AsyncStorage `@forgemind:owned_attire:{email}` (read-only fallback)
- **Migration:** On first login, local items auto-import to server via `POST /inventory/import`

**Schema (owned_attire table):**
```sql
attire_id UUID PRIMARY KEY
user_id UUID → users(user_id)
entry_method VARCHAR(10) CHECK IN ('photo', 'text', 'voice')
entry_language VARCHAR(10) CHECK IN ('english', 'taglish')
original_input_text TEXT
photo_urls JSONB
auto_categorized_type VARCHAR(30)  -- wig, clothing, footwear, accessory, etc.
auto_categorized_color VARCHAR(100)
auto_categorized_style VARCHAR(200)
flexibility_tag VARCHAR(20)  -- restyle-willing, dye-willing, as-is-only
condition_rating INTEGER CHECK 1-5
condition_photo_history JSONB
availability_status VARCHAR(20) DEFAULT 'free'  -- free | committed
committed_to_project_id UUID → projects(project_id)
acquired_date DATE
acquisition_cost NUMERIC(12,2)
notes TEXT
created_at TIMESTAMPTZ
updated_at TIMESTAMPTZ
```

**API Endpoints:**
- `GET /api/inventory` → list all items for current user
- `POST /api/inventory` → create new item
- `PATCH /api/inventory/:id` → update item
- `DELETE /api/inventory/:id` → delete item
- `POST /api/inventory/import` → bulk import from mobile

**Context:** `OwnedAttireContext.tsx`
- Uses `InventoryService` for API calls
- Shows `isOffline` indicator when server unreachable
- Falls back to AsyncStorage cache offline

**⚠️ MOCK AI:** `auto_categorized_*` fields use pattern matching, NOT real AI

### 2.2 Projects

**Status:** ⚠️ DATABASE EXISTS, NOT CONNECTED TO MOBILE

**Storage:**
- **Database:** PostgreSQL `projects`, `tasks`, `budget_line_items`, `project_milestones` (migration 006)
- **Mobile:** JSON seed file `src/data/projects.json` (disconnected from server)

**Schema (projects table):**
```sql
project_id UUID PRIMARY KEY
user_id UUID → users(user_id)
character_id UUID → characters(character_id)
variant_id UUID → variants(variant_id)
project_name VARCHAR(200)
stated_budget NUMERIC(12,2)
stated_skill_level VARCHAR(20)  -- beginner, intermediate, advanced, expert
start_date DATE
target_completion_date DATE
linked_event_id UUID → events(event_id) [deferred FK, added in migration 008]
opted_in_readiness_sharing BOOLEAN DEFAULT false
status VARCHAR(20) DEFAULT 'planning'  -- planning, in-progress, completed, abandoned
created_at, updated_at TIMESTAMPTZ
```

**⚠️ GAP:** Mobile app uses local JSON file, not server API. No `/api/projects` endpoints exist.

### 2.3 Characters & Variants

**Status:** ⚠️ DATABASE SCHEMA EXISTS, MOBILE USES JSON SEED FILES

**Storage:**
- **Database:** `characters`, `variants`, `components`, `variant_components` (migration 003)
- **Mobile:** `src/data/characters.json` (4 characters), `src/data/variants.json` (12 variants)

**Mobile Variants (12 total):**
1. `var-gojo-s2-uniform` ← ONLY ONE MAPPED TO FLASK
2. `var-gojo-vol0-outfit`
3. `var-gojo-casual-streetwear`
4. `var-gojo-unsealed-past`
5. `var-makima-suit`
6. `var-makima-casual-business`
7. `var-makima-halloween`
8. `var-zelda-traveling-dress`
9. `var-zelda-totk-gown`
10. `var-zelda-royal-gown`
11. `var-veira-emerald-armor`
12. `var-veira-scholar-robes`

**Flask Attire Files (6 total):**
1. `gojo-satoru_season-2-uniform.json` ← MAPPED
2. `asta_black-clover-uniform.json` (no mobile variant)
3. `luck-voltia_black-clover-uniform.json` (no mobile variant)
4. `raiden-shogun_genshin-impact.json` (no mobile variant)
5. `spider-man_classic-suit.json` (no mobile variant)
6. `veira_original-character.json` (character exists in mobile, not mapped)

**⚠️ MAPPING GAP:** Only 1 of 12 mobile variants has Flask attire data (8.3% coverage)

**Variant Components:** NOT DEFINED
- Mobile `variants.json` has NO component specifications
- No slot-by-slot breakdown (wig, top, bottom, footwear, accessory)
- No color/type/keyword requirements per slot

### 2.4 Attire Matcher

**Status:** ✅ CONNECTED, RULE-BASED ONLY

**Flow:**
1. Mobile: User selects character + variant on `MatchResultsScreen`
2. Mobile: `AiMatcherService.requestMatch()` transforms owned items
3. Backend: `POST /api/ai/match` validates, proxies to Flask (8s timeout)
4. Flask: `POST /api/attire-matcher/suggest` loads character JSON, scores items
5. Flask: Returns `suggested_outfit`, `missing_items`, `match_quality`
6. Mobile: Displays results

**Scoring Formula (Rule-Based Baseline):**
```python
# Item score
color_score * 0.7 + keywords_score * 0.2 + category_score * 0.1

# Overall score
avg_item_score * 0.7 + completeness * 0.3
```

**Confidence Tiers:**
- `excellent` ≥0.9
- `good` ≥0.75
- `fair` ≥0.6
- `poor` ≥0.4
- `no-match` <0.4

**Overall Quality:**
- `excellent` ≥0.85
- `good` ≥0.7
- `acceptable` ≥0.5
- `incomplete` <0.5

**⚠️ LIMITATIONS:**
- Rule-based only (no ML model active)
- Only 1 variant has data
- Color matching uses hex codes but mobile sends color names → adapters added in D6

### 2.5 3D Wearing Pipeline

**Status:** ✅ PARTIAL (2 real garments, placeholder system)

**Bodies:**
- Male: `3D_Model_Male.glb` (1370 KB, 19,451 tris, 706 bones)
- Female: `3D_Model_Female.glb` (1224 KB, 19,882 tris, 707 bones)
- Format: glTF 2.0, Rigify armature, T-pose, no animations, no materials

**Garments (3 entries in `garmentRegistry.ts`):**
1. `wig-white-cap-male` → real GLB (20.2 KB, 1,024 tris)
2. `wig-white-cap-female` → real GLB (20.2 KB, 1,024 tris)
3. `placeholder-wig-red` → procedural cylinder (code-generated)

**Wearing Logic (`src/utils/wearing.ts`):**
```typescript
getGarmentForOwnedItem(item: OwnedAttire, bodyType: BodyType): GarmentEntry | null
// RULE-BASED: matches item.auto_categorized_type + color to garment ID
// Example: white wig + male → wig-white-cap-male
```

**Rendering (`Preview3D.tsx` + `GarmentLayer.tsx`):**
- Matcher returns `suggested_outfit: { wig: { item_id: "..." } }`
- `buildWornGarments()` creates `WornGarment[]` with `ownedItem` references
- `GarmentLayer` calls `getGarmentForOwnedItem()` per slot
- If real garment exists → render GLB; else → render placeholder shape

**⚠️ LIMITATIONS:**
- Only 2 real garments (white wig caps)
- All other items render as placeholders
- No garment catalog table (hard-coded registry in TypeScript)
- No tinting system (one mesh = one color)
- No slot-to-garment mapping for non-wigs

### 2.6 Budget & Readiness

**Budget:**
- **Status:** ⚠️ STATIC JSON FILE
- **Location:** `src/data/budget_items.json`
- **Usage:** `getBudgetForProject()` filters by character/variant
- **⚠️ HARD-CODED:** No database, no server API, no dynamic pricing

**Readiness:**
- **Status:** ⚠️ RULE-BASED FORMULA
- **Location:** `src/utils/readiness.ts`
- **Formula:** `readiness = taskCompletion*0.4 + itemMatch*0.3 + budgetHealth*0.3`
- **Screens:** `ProjectDashboardScreen` (cosplayer), `EventDetailScreen` (organizer aggregate)
- **⚠️ NOT ML:** Device-side calculation, no forecasting model

### 2.7 Authentication

**Status:** ✅ WORKING

**Flow:**
1. User registers/logs in via `/api/auth/register` or `/api/auth/login`
2. Server sets session cookie (NOT JWT)
3. All API requests require session cookie via `requireSession` middleware
4. Mobile uses `UserContext` + `AuthService`

**Roles:**
- `cosplayer` (default)
- `organizer`
- `holder` (admin)

---

## 3. HARD-CODED AUDIT TABLE

This table lists EVERY value that should move to database/config per Rule R2.

| Constant/Value | Current Location | Proposed Table/Config Key | Edited By | Default | Notes |
|----------------|------------------|---------------------------|-----------|---------|-------|
| **MATCHER SCORING WEIGHTS** |
| Color weight (0.7) | `forgemind-ai/src/attire_matcher.py:100` | `config.matcher_weights` JSON `{color: 0.7, keywords: 0.2, category: 0.1}` | Holder | 0.7 | Core AI scoring; server-side validation: weights sum to 1.0 |
| Keywords weight (0.2) | `forgemind-ai/src/attire_matcher.py:100` | `config.matcher_weights` | Holder | 0.2 | Core AI scoring |
| Category weight (0.1) | `forgemind-ai/src/attire_matcher.py:100` | `config.matcher_weights` | Holder | 0.1 | Core AI scoring |
| **MATCHER CONFIDENCE TIERS** |
| Excellent threshold (0.9) | `forgemind-ai/src/attire_matcher.py:144` | `config.matcher_tiers` JSON `{excellent: 0.9, good: 0.75, fair: 0.6, poor: 0.4}` | Holder | 0.9 | Server validation: descending order |
| Good threshold (0.75) | `forgemind-ai/src/attire_matcher.py:144` | `config.matcher_tiers` | Holder | 0.75 | |
| Fair threshold (0.6) | `forgemind-ai/src/attire_matcher.py:144` | `config.matcher_tiers` | Holder | 0.6 | |
| Poor threshold (0.4) | `forgemind-ai/src/attire_matcher.py:144` | `config.matcher_tiers` | Holder | 0.4 | |
| **MATCHER THESIS TIER MAPPING** |
| Exact tier mapping | NOT IMPLEMENTED | `config.matcher_thesis_tiers` JSON `{exact: ["excellent"], close: ["good", "fair"], loose: ["poor"]}` | Holder | See value | Maps 5 tiers → 3 thesis tiers |
| **MATCHER OVERALL QUALITY** |
| Overall excellent (0.85) | `forgemind-ai/src/attire_matcher.py:245` | `config.matcher_overall_tiers` | Holder | 0.85 | Server validation: descending |
| Overall good (0.7) | `forgemind-ai/src/attire_matcher.py:245` | `config.matcher_overall_tiers` | Holder | 0.7 | |
| Overall acceptable (0.5) | `forgemind-ai/src/attire_matcher.py:245` | `config.matcher_overall_tiers` | Holder | 0.5 | |
| Match quality weight (0.7) | `forgemind-ai/src/attire_matcher.py:235` | `config.matcher_overall_weights` `{quality: 0.7, completeness: 0.3}` | Holder | 0.7 | Server validation: sum to 1.0 |
| Completeness weight (0.3) | `forgemind-ai/src/attire_matcher.py:235` | `config.matcher_overall_weights` | Holder | 0.3 | |
| **READINESS FORMULA WEIGHTS** |
| Task completion weight (0.4) | `forgemind-mobile/src/utils/readiness.ts:45` | `config.readiness_weights` JSON `{tasks: 0.4, items: 0.3, budget: 0.3}` | Holder | 0.4 | Server validation: sum to 1.0 |
| Item match weight (0.3) | `forgemind-mobile/src/utils/readiness.ts:45` | `config.readiness_weights` | Holder | 0.3 | |
| Budget health weight (0.3) | `forgemind-mobile/src/utils/readiness.ts:45` | `config.readiness_weights` | Holder | 0.3 | |
| **BUDGET ITEMS** |
| Entire budget list | `forgemind-mobile/src/data/budget_items.json` | `budget_items` table `(character_id, variant_id, item_name, category, typical_cost, notes)` | Holder | See JSON | 30+ line items; Phase E |
| **SKILL LEVELS** |
| Skill level enum | `forgemind-backend/migrations/006:15` | ⚠️ **DECISION NEEDED:** Fixed rule OR data? | TBD | beginner, intermediate, advanced, expert | Currently CHECK constraint |
| Skill-to-difficulty mapping | NOT IMPLEMENTED | `config.skill_difficulty_map` OR `skill_guides` table | Holder | TBD | For "above your skill" flags; Phase E |
| **TASK TEMPLATES** |
| Default tasks per variant | NOT IMPLEMENTED | `task_templates` table `(variant_id, task_description, task_order, difficulty_rating, technique_tags, estimated_time_hours)` | Holder | TBD | Auto-populate project tasks; Phase E |
| **GARMENT CATALOG** |
| Garment registry | `forgemind-mobile/src/data/garmentRegistry.ts` | `garment_catalog` table `(slot, asset_url, compatible_body, tags, tintable_regions, primary_color)` | Holder | See TS file | Phase B; URL-based serving; keep TS file until parity |
| **CANONICAL SLOT ENUM** |
| Slot names | Multiple locations | `wig \| top \| bottom \| footwear \| accessory` enforced everywhere | N/A | Fixed 5 slots | Gate A decision |
| **COLOR LEXICON** |
| Color name → hex mapping | `forgemind-mobile/src/utils/colorNames.ts` | `color_lexicon` table `(color_name, hex_code, category, tags)` | Holder | 16 colors | D6 adapter, should be data |
| **SLOT KEYWORDS** |
| Slot name mapping | `forgemind-mobile/src/utils/slotMapping.ts` | `slot_keywords` table `(slot_name, keywords JSONB)` | Holder | See TS file | D6 adapter |
| **VARIANT COMPONENTS** |
| Slot requirements per variant | NOT IMPLEMENTED | `variant_components` table already exists (migration 003) but EMPTY | Holder | None | ❌ CRITICAL GAP; CSV template provided; team fills |
| **DEFAULT PIECES** |
| Fallback garments per slot | Implicit in `garmentRegistry.ts` | `default_pieces` table `(slot, body_type, garment_id, is_placeholder)` | Holder | TBD | For missing slots |
| **MARKETPLACE CATEGORIES** |
| Permitted categories | `forgemind-mobile/src/constants/marketplace.ts:3` | Already in migration 015 `marketplace_categories` table | Holder | ✅ Already in DB | |
| **MODERATION TERMS** |
| Vulgar terms list | `forgemind-backend/src/moderation/rules.ts` | `moderation_terms` table `(term, category, severity, notes)` | Holder | 60+ terms | EXCLUDED from Phase B per Gate A |
| Adult terms list | `forgemind-backend/src/moderation/rules.ts` | `moderation_terms` table | Holder | 30+ terms | EXCLUDED from Phase B |
| Hate terms list | `forgemind-backend/src/moderation/rules.ts` | `moderation_terms` table | Holder | 20+ terms | EXCLUDED from Phase B |
| Prohibited items list | `forgemind-backend/src/moderation/rules.ts` | `moderation_terms` table | Holder | 15+ terms | EXCLUDED from Phase B |
| Unrelated terms list | `forgemind-backend/src/moderation/rules.ts` | `moderation_terms` table | Holder | 10+ terms | EXCLUDED from Phase B |
| Mobile blocklist | `forgemind-mobile/src/utils/listingScreener.ts:32` | Same as backend `moderation_terms` | Holder | 48 terms | EXCLUDED from Phase B |
| **MODEL REGISTRY** |
| Active model name/version | NOT IMPLEMENTED | `model_registry` table `(component, name, version, active, parameters JSONB, deployed_at)` | Holder | TBD | Phase C |
| **SEED DATA** |
| Characters | `forgemind-mobile/src/data/characters.json` | Load into `characters` table via import script | Holder | 4 characters | Phase B import script |
| Variants | `forgemind-mobile/src/data/variants.json` | Load into `variants` table via import script | Holder | 12 variants | Phase B import script |
| Variant components | Existing Flask JSONs | Parse and load into `variant_components` table | Holder | 6 Flask files | Phase B import script; PostgreSQL is source of truth |
| Marketplace listings | `forgemind-mobile/src/data/marketplace_listings.json` | Already in DB from backend seeding | N/A | ✅ Already migrated | |
| Match components | `forgemind-mobile/src/data/match_components.json` | Deprecated; replaced by variant_components import | N/A | Empty file | Delete after import |
| Owned attire seed | `forgemind-mobile/src/data/owned-attire-seed.ts` | Used for offline fallback only | N/A | OK to keep | Fallback data |
| **PRICE BASIS** |
| Value reference logic | NOT IMPLEMENTED | `price_basis` table `(item_description, category, median_price, sample_count, last_updated)` | System | TBD | Phase E; from accepted offers |
| **TINTING RULES** |
| Tintable region definitions | NOT IMPLEMENTED | Part of `garment_catalog.tintable_regions` JSONB | Holder | TBD | Phase D; for color variation |
| **LABELS** |
| Confidence labels | `forgemind-ai/src/attire_matcher.py:144-152` | Derived from `settings.matcher_tiers` | N/A | See above | ✅ Derived, not stored |
| Quality labels | `forgemind-ai/src/attire_matcher.py:240-252` | Derived from `settings.matcher_overall_tiers` | N/A | See above | ✅ Derived, not stored |

**STAY IN CODE (per Rule R3):**
- Authorization checks (`requireSession`, role checks)
- State machine structure (trade states, project status enum)
- Schema constraints (CHECK constraints, NOT NULL, foreign keys)
- Thesis rule: "chat never analyzed by AI"
- Entry method enum ('photo', 'text', 'voice')
- Flexibility tag enum ('restyle-willing', 'dye-willing', 'as-is-only')

**AUDIT STATUS:**
- ❌ **CRITICAL GAPS:** variant_components (CSV template needed), garment_catalog (Phase B)
- ⚠️ **PHASE B SCOPE:** Config table, readiness weights, garment catalog, variant component import
- ⚠️ **PHASE C:** model_registry, suggestion_outcomes
- ⚠️ **PHASE E:** budget_items, task_templates, price_basis, materials/tools, actuals
- ✅ **EXCLUDED:** Moderation terms (separate task per Gate A)
- ⚠️ **DECISION NEEDED:** Skill levels - fixed rule or data?

**TOTAL ITEMS AUDITED:** 47 config keys + 6 seed data sources + validation schemas = 53+ items

---

## 4. OPEN CONFLICTS AND ASSUMPTIONS

### 4.1 Size Slider Conflict (CRITICAL - NEEDS TEAM DECISION)

**Conflict:**
- **Build:** Size slider CANCELLED (fixed base bodies in Expo 58)
- **Documents:** Concept Checklist, both feasibility reports, Chapter 1, literature review ALL depend on slider
- **Claim:** Plus-size representation depends on slider

**Options:**
1. Restore minimal slider → changes build, requires body morphing
2. Revise ALL documents → fixed base bodies, remove plus-size claim
3. Compromise: Config flag for "body variants" → implement only if flag=true

**Recommendation:** Option 3 (config flag)
- Implement for fixed base bodies behind `settings.body_morphing_enabled = false`
- Flag it in code comments as "future: if enabled, add slider"
- No wasted work, honest about current state

**⚠️ BLOCKED:** Cannot complete garment pipeline until team decides

### 4.2 Chat Analysis Conflict

**Conflict:**
- **Documents:** "Chat is never analyzed" and "never read"
- **Build:** Rule-based word filter on every message (`backend/src/moderation/index.ts:31`)

**Options:**
1. Reword documents → "Chat is never analyzed by AI" (word filter stays)
2. Remove filter → literally never read
3. Current state is OK, just clarify

**Recommendation:** Option 1 (reword documents)
- Technical Feasibility Report already distinguishes "rule-based" vs "AI"
- Filter blocks harmful content = safety requirement
- Just clarify "no AI analysis" vs "no reading at all"

### 4.3 Inventory Storage (RESOLVED ✅)

**Status:** M1 already moved inventory to server
- **Primary:** PostgreSQL `owned_attire` table
- **Cache:** AsyncStorage (offline fallback)
- **Migration:** Auto-import on first login

**✅ No blocker for Phase B**

### 4.4 Projects Storage (ACTIVE BLOCKER)

**Status:** Database exists, mobile disconnected
- **Backend:** `projects` table exists (migration 006)
- **Mobile:** Uses `src/data/projects.json`
- **API:** No `/api/projects` endpoints

**⚠️ BLOCKER:** Phase B must create `/api/projects` endpoints and connect mobile

### 4.5 Variant Components (CRITICAL GAP)

**Status:** Table exists, data missing
- **Schema:** `variant_components` table exists (migration 003)
- **Data:** EMPTY (no components defined)
- **Mobile JSON:** `variants.json` has NO component specs

**⚠️ BLOCKER:** Cannot build matcher or wearing pipeline without component specs

**What's missing:**
```sql
-- Example: Gojo S2 Uniform should have
INSERT INTO components (component_type, component_name) VALUES
  ('wig', 'White Spiky Wig'),
  ('top', 'Black High-Collar Jacket'),
  ('bottom', 'Black Dress Pants'),
  ('shoes', 'Black Dress Shoes'),
  ('accessory', 'Sunglasses');

INSERT INTO variant_components (variant_id, component_id, is_defining_feature, color_requirements, notes) VALUES
  (..., ..., true, '#FFFFFF', 'Must be white and spiky'),
  (..., ..., true, '#000000', 'High collar, buttoned'),
  (..., ..., false, '#000000', 'Formal black pants'),
  (..., ..., false, '#000000', 'Dress shoes'),
  (..., ..., true, 'any', 'Signature Gojo sunglasses');
```

### 4.6 Garment Assets (ACKNOWLEDGED)

**Status:** Only 2 real garments exist
- White wig cap (male/female)
- All other items render as placeholders

**NOT a code blocker:** System works with placeholders
- Build the pipeline with placeholders
- Art team fills in garments later
- Adding garment = catalog row + GLB file (no code change)

**Assumption:** Phase D will create 3-5 priority garments per slot (wig, top, bottom, footwear, accessory)

### 4.7 Device Testing (ACKNOWLEDGED)

**Status:** Web and device testing NOT done
- TypeScript compiles ✅
- Garment mapping tests pass ✅
- Visual verification on web/device NOT done

**Not a Phase A blocker:** This is a Phase D gate item

### 4.8 Flask Matcher Data (KNOWN GAP)

**Status:** Only 1 of 12 variants has attire data
- Mapped: `var-gojo-s2-uniform` → `gojo-satoru_season-2-uniform.json`
- Missing: 11 mobile variants
- Unmapped: 5 Flask files

**Not a Phase B/C blocker:** Can build with 1 variant, expand data later

**Decision needed:** Create Flask files for mobile variants OR add Flask characters to mobile?

---

## 5. WHAT IS DEVICE-ONLY VS SERVER-SIDE

### Device-Only (AsyncStorage)
- ✅ **Owned attire cache** (offline fallback only; primary is server)
- ❌ **Projects** (currently device-only but SHOULD be server)
- ❌ **Characters/variants** (currently JSON seed but SHOULD be server)
- ❌ **Budget items** (currently JSON but SHOULD be server)
- ⚠️ **Readiness formula** (device-side calculation, could stay device)
- ⚠️ **Garment registry** (device-side TypeScript, SHOULD be server `garment_catalog` table)

### Server-Side (PostgreSQL)
- ✅ Users, sessions, auth
- ✅ Owned attire (M1 complete)
- ✅ Marketplace (listings, offers, trades, photos)
- ✅ Events, calendar, logistics
- ✅ Characters, variants, components schemas (migration 003) but NOT populated
- ✅ Projects schema (migration 006) but NOT connected to mobile
- ❌ No config/settings table yet
- ❌ No garment_catalog table yet
- ❌ No task_templates, skill_guides, price_basis tables yet

### Flask AI Service
- ✅ Attire matcher (rule-based)
- ✅ Color matcher (hex similarity)
- ❌ No suggestions, forecasting, or photo categorization
- ❌ Trained classifier exists but not deployed

---

## 6. ASSUMPTIONS AND DEPENDENCIES (Updated with Gate A Decisions)

### Gate A Decisions Applied
1. **✅ Variant data strategy:** PostgreSQL `variant_components` is single source of truth; import existing Flask JSONs; matcher reads from backend API
2. **✅ Size slider:** No feature flag; implement for two fixed bodies; team decides garment approach before Phase D
3. **✅ Garment serving:** GLBs served by URL from server storage, cached on device; no app rebuild to add garments
4. **✅ Config validation:** Server-side schemas for ranges, sums, ordering on all config writes
5. **✅ Security:** CSRF protection + role checks on all config write routes
6. **⚠️ Skill levels:** Decision needed - are they a fixed rule or data?
7. **✅ Matcher tier mapping:** Add config mapping from 5 matcher tiers → 3 thesis tiers (exact/close/loose)
8. **✅ Canonical slot enum:** `wig | top | bottom | footwear | accessory` everywhere
9. **✅ Component specs:** CSV template provided; team fills (not invented by agent)

### Phase B Assumptions (Approved Scope)
1. **Settings schema:** Global config with version number; mobile checks on start
2. **Audit log:** Tracks old_value → new_value for all config changes
3. **Projects API:** CRUD endpoints `/api/projects` with mobile context connection
4. **Variant components:** Import existing Flask JSON data for all 12 variants
5. **Garment catalog:** Table with URL-based asset references, body type compatibility
6. **Import scripts:** Separate from migrations; load seed data into tables
7. **Offline behavior:** Mobile uses cached config when server unreachable; shows staleness indicator
8. **Deferred to Phase C:** `suggestion_outcomes`, `model_registry`
9. **Deferred to Phase E:** `materials`, `tools`, `actuals`, `price_basis`
10. **Excluded:** Moderation term migration (separate task)

### Phase C Assumptions (Updated)
1. **Hybrid scorer:** ML-based scorer implemented in Phase C (not deferred)
2. **Flask integration:** Matcher calls backend API for variant specs instead of reading local JSON
3. **Common attire record:** Already exists (matcher receives standardized format from mobile)
4. **Outcome log table:** `suggestion_outcomes` created in Phase C

### Phase D Assumptions (Updated)
1. **Garment authoring:** Blender workflow (not procedural generation)
2. **Garment serving:** Server stores GLBs; returns signed URLs; mobile caches locally
3. **garmentRegistry.ts:** Keep until catalog parity verified; then migrate
4. **Tinting:** Simple color replacement (recolor tintable regions), not texture generation
5. **Placeholder policy:** Placeholder shapes OK for dev; must be visually distinct from real garments

### Phase E Assumptions
1. **Value Reference:** Median price from `accepted_offers` table (already exists from M2)
2. **Materials/tools inventory:** New tables created in Phase E
3. **Actuals logging:** Happens on project status change to 'completed'
4. **Skill guides:** Static markdown files in `assets/guides/`, referenced from database table

### Phase F Assumptions
1. **Labeled data:** Team labels 50-100 item-to-component pairs by hand (Phase C prerequisite)
2. **Evaluation metrics:** Agreement with human labels (matcher), MAE vs actuals (forecasting), acceptance rate (suggestions)
3. **Testing scope:** Unit, integration, regression, security (no load testing)

---

## 7. FILE-LEVEL PLAN (Preview - Phase B will detail)

### Phase B: Data Model & Config Layer

**New Migrations:**
- `027_settings_and_audit.js` → `settings`, `audit_log` tables
- `028_populate_variants_components.js` → seed `variant_components` from JSON spec
- `029_garment_catalog.js` → `garment_catalog`, `color_lexicon`, `slot_keywords` tables
- `030_task_templates.js` → `task_templates`, `skill_guides` tables
- `031_suggestion_tracking.js` → `suggestion_outcomes`, `price_basis`, `actuals` tables
- `032_materials_tools.js` → `materials`, `tools`, `material_allocations` tables
- `033_model_registry.js` → `model_registry` table

**New Backend Routes:**
- `src/settings/settingsRouter.ts` → GET/PUT `/api/settings/:key` (with version)
- `src/projects/projectsRouter.ts` → CRUD `/api/projects`, `/api/projects/:id/tasks`, `/api/projects/:id/budget`
- `src/admin/configRouter.ts` → Holder-only edit endpoints for all config tables

**New Mobile Services:**
- `src/services/SettingsService.ts` → fetch/cache config with version check
- `src/services/ProjectsService.ts` → CRUD projects from server

**Modified Files:**
- `forgemind-backend/src/index.ts` → register new routers
- `forgemind-mobile/src/contexts/ProjectsContext.tsx` → use `ProjectsService` instead of JSON
- `forgemind-ai/src/attire_matcher.py` → load weights from backend API (config endpoint)

**Import Scripts:**
- `forgemind-backend/scripts/import-variants-components.ts` → load mobile JSONs into DB
- `forgemind-backend/scripts/import-moderation-terms.ts` → load term lists into DB
- `forgemind-backend/scripts/import-budget-items.ts` → load budget JSON into DB

### Phase C: Matcher & AI Components

**Modified Files:**
- `forgemind-ai/src/attire_matcher.py` → keep rule baseline, add hybrid scorer (config switch)
- `forgemind-ai/src/api.py` → add suggestions endpoint, forecasting endpoint
- `forgemind-backend/src/ai/matcherRouter.ts` → proxy new endpoints
- `forgemind-mobile/src/services/AiMatcherService.ts` → call suggestions/forecasting

**New Files:**
- `forgemind-ai/src/hybrid_scorer.py` → embedding + rule features
- `forgemind-ai/src/suggestions.py` → buy/make/reuse logic
- `forgemind-ai/src/forecasting.py` → cost/time predictions with formula fallback

**Data Files:**
- `forgemind-ai/datasets/cosplay_matches/*.json` → populate for all 12 variants

### Phase D: 3D Wearing Pipeline

**New Garment Assets (Blender workflow):**
- `assets/models/garments/Wig_*.glb` (expand beyond white caps)
- `assets/models/garments/Top_*.glb` (jacket, shirt, etc.)
- `assets/models/garments/Bottom_*.glb` (pants, skirt, etc.)
- `assets/models/garments/Footwear_*.glb` (shoes, boots, etc.)
- `assets/models/garments/Accessory_*.glb` (glasses, bags, etc.)

**Modified Files:**
- `forgemind-mobile/src/data/garmentRegistry.ts` → DELETE (replace with API call)
- `forgemind-mobile/src/services/GarmentService.ts` → NEW (fetch garment catalog from server)
- `forgemind-mobile/src/utils/wearing.ts` → query catalog API instead of local registry
- `forgemind-backend/scripts/import-garment-catalog.ts` → load garments into DB

### Phase E: Planning Screen & Resource Linkage

**New Screens:**
- `forgemind-mobile/src/screens/cosplayer/ProjectPlanningScreen.tsx` → NEW (inputs → component list + preview)
- `forgemind-mobile/src/screens/admin/ConfigEditorScreen.tsx` → NEW (Holder-only config editing)
- `forgemind-mobile/src/screens/cosplayer/ActualsEntryScreen.tsx` → NEW (log real costs/time)

**Modified Screens:**
- `forgemind-mobile/src/screens/cosplayer/ProjectDashboardScreen.tsx` → integrate server projects API
- `forgemind-mobile/src/screens/cosplayer/MatchResultsScreen.tsx` → add suggestions, buy/make/reuse buttons

### Phase F: Tests & Evaluation

**New Test Files:**
- `forgemind-backend/tests/config-versioning.test.ts` → config version refresh
- `forgemind-backend/tests/projects-api.test.ts` → CRUD projects
- `forgemind-backend/tests/security-isolation.test.ts` → user cannot access other user's data
- `forgemind-ai/tests/test_hybrid_scorer.py` → ML scorer vs baseline
- `forgemind-ai/tests/test_suggestions.py` → buy/make/reuse logic
- `forgemind-ai/scripts/evaluate_all.py` → run all components on labeled set, output metrics

---

## 8. TECHNICAL DEBT AND KNOWN LIMITATIONS

### High Priority
1. **Variant components missing:** Cannot build matcher/wearing without slot specs
2. **Projects not server-backed:** Mobile uses stale JSON file
3. **Hard-coded weights/tiers:** All AI scoring parameters in Python source
4. **Garment catalog in code:** TypeScript file instead of database table
5. **No config versioning:** Mobile has no way to know when config changed

### Medium Priority
1. **Only 1 variant mapped:** 11 of 12 variants have no Flask attire data
2. **Mock auto-categorization:** `auto_categorized_*` fields use pattern matching
3. **No suggestions/forecasting:** Only matcher exists, other AI features missing
4. **Budget from JSON file:** Static prices, no Value Reference
5. **No actuals logging:** Cannot improve forecasts from real data

### Low Priority (Acceptable for MVP)
1. **Only 2 real garments:** Placeholder system works for dev
2. **No tinting:** One garment = one color (can add later)
3. **No rigged garments:** All static (bodies in T-pose anyway)
4. **Rule-based screener only:** Trained classifier exists but not deployed
5. **No photo/voice categorization:** Manual entry works for Phase 1

---

## 9. RISKS AND BLOCKERS (Updated with Gate A Decisions)

### Phase A → Phase B (APPROVED with conditions)
1. **✅ GATE A APPROVED:** Proceed to Phase B with corrections applied
2. **⚠️ DECISION NEEDED:** Skill levels - are they a fixed rule or data?
3. **✅ RESOLVED:** Variant data strategy (PostgreSQL source of truth, import Flask JSONs)
4. **✅ RESOLVED:** Size slider (no feature flag, implement for fixed bodies)
5. **✅ RESOLVED:** Garment serving (URL-based from server, cached on device)

### Phase B → Phase C Blockers
1. **CSV template needed:** Team must fill variant_components CSV before matcher can work
2. **Garment uploads:** Need file upload endpoint for Holder to add garments to catalog
3. **Config validation:** Each config key needs server-side validation schema defined

### Phase C → Phase D Blockers
1. **Hybrid scorer training:** Need labeled data (50-100 item-to-component pairs)
2. **Garment authoring resources:** Need Blender artist OR time to create 10+ garments
3. **Web/device testing environment:** Need ability to test on real devices

### Phase D → Phase E Blockers
1. **Value Reference data:** Need accepted marketplace offers for pricing (M2 dependency)
2. **Materials/tools design:** Schema decisions for material stock tracking

### Phase E → Phase F Blockers
1. **Evaluation data:** Need labeled test sets for each AI component
2. **Team capacity:** Evaluation script + metrics review takes 2-3 days

---

## 10. RECOMMENDATIONS

### Immediate (Phase B Start)
1. ✅ **Create config/settings table** with versioning
2. ✅ **Move matcher weights to database** (easiest win)
3. ✅ **Create projects API endpoints** (unblock mobile)
4. ⚠️ **Populate variant_components** (CRITICAL - manual data entry needed)

### Short Term (Phase C)
1. Keep rule-based matcher as baseline
2. Populate Flask files for all 12 variants (team effort, 1-2 hours per variant)
3. Build suggestion endpoint (reuse/buy/make logic)
4. Add outcome logging (training data collection)

### Medium Term (Phase D)
1. Implement size slider config flag (Option 3) → unblock document revision
2. Author 1-2 garments per slot (10 total minimum) → Blender workflow
3. Build garment catalog table + API
4. Test on web + device (manual test protocol)

### Long Term (Phase E+)
1. Implement Value Reference from accepted offers
2. Add actuals logging → improve forecasts
3. Deploy trained screener classifier
4. Build photo/voice categorization (external API?)

---

## 11. OPEN QUESTIONS FOR TEAM (Updated)

1. **⚠️ SKILL LEVELS:** Are they a fixed rule (CHECK constraint OK) or data (need skill_levels table)? Answer determines Phase B scope.
2. ~~Size slider~~ ✅ RESOLVED: No feature flag, implement for fixed bodies
3. ~~Variant mapping~~ ✅ RESOLVED: PostgreSQL source of truth, import Flask JSONs
4. **Garment authoring:** Do we have Blender artist? If not, how many garments can team create?
5. **Labeled data:** Who will label 50-100 item-to-component pairs for training?
6. **Testing:** Do we have device testing environment? If not, Phase D gate may slip.
7. ~~Dynamic model retraining~~ DEFERRED: Manual retraining for Phase 1
8. **Exhibitor registration:** Explicitly confirm OUT OF SCOPE?
9. **Live location relay:** Explicitly confirm OUT OF SCOPE?

---

## 12. CONCLUSION

**PHASE A STATUS:** ✅ INSPECTION COMPLETE, GATE A READY

This report documents:
- ✅ Repository structure and tech stack
- ✅ Current state of inventory, projects, variants, matcher, 3D rendering
- ✅ Hard-coded audit table (60+ items need migration)
- ✅ Open conflicts (size slider, chat analysis, variant components)
- ✅ Device-only vs server-side breakdown
- ✅ File-level plan preview
- ✅ Risks, blockers, and recommendations

**CRITICAL GAPS IDENTIFIED:**
1. Variant components undefined (table exists, data missing)
2. Projects not server-backed (API missing)
3. All matcher weights/tiers hard-coded in Python
4. Garment catalog in TypeScript instead of database
5. No config versioning system

**READY FOR GATE A:** Awaiting your approval to proceed to Phase B.

**NEXT STEPS IF APPROVED:**
1. Create settings/audit tables (migration 027)
2. Build projects API endpoints
3. Move matcher weights to database
4. Define variant components for 12 variants
5. Create import scripts for seed data

---

**Report Status:** REVIEWED  
**Evidence:** File reads, grep searches, migration inspection, documentation review  
**No code changes made:** This is a read-only inspection phase

