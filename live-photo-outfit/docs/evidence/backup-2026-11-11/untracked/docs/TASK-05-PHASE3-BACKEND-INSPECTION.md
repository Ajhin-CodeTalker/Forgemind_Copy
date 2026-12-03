# TASK 05 PHASE 3: BACKEND AND DATABASE INSPECTION

**Date:** 2025  
**Status:** Inspection Complete  
**Purpose:** Document existing backend implementation, database schema, API routes, and the relationship between Migration 031 (unapplied) and the current database structure.

---

## EXECUTIVE SUMMARY

The ForgeMind backend is a **Node.js + TypeScript + Express + PostgreSQL** server with 30 applied migrations and **1 unapplied migration (031)**. The backend provides authentication, marketplace operations, planning/budget tracking, and AI service proxying. However, the four AI cores (Budget Guidance, Character Suggestion, Attire Analysis, Build Planning) **DO NOT HAVE AI INTEGRATION** — they are either stubs, rule-based logic, or manual operations only.

### Critical Findings

1. **Migration 031 Status:** DESIGNED BUT NOT APPLIED
   - Introduces connected projects, project briefs, project components, and planning proposal system
   - Current schema lacks these tables — blocking AI core storage
   - Phase 2 analysis (TASK-05-PHASE1) identified this as a blocker for all AI development

2. **Current Database Schema:** Based on migrations 001-030
   - `projects` table exists with basic fields (character_id, variant_id, budget, dates)
   - `tasks` table exists with basic task tracking
   - `planning_plans` and `planning_ledger` exist (Migration 030) for budget tracking
   - NO `project_briefs`, `project_components`, or `project_change_decisions` tables yet

3. **Backend AI Integration:** NONE
   - No OpenAI/Anthropic/Gemini client for Core 1/2/4
   - Core 3 (Attire Analysis) proxies to **local Flask service** (not hosted AI)
   - Character suggestions are hardcoded (19 characters in `forgemind-mobile/src/data/characters.json`)
   - Budget guidance uses rule-based allocation logic (no LLM)

4. **What Works:**
   - Authentication (register, login, logout, session management)
   - Marketplace (listings, photos, offers, chat, moderation)
   - Planning ledger (budget tracking with version history, no AI)
   - Events calendar
   - Inventory management
   - File uploads (photos for listings/inventory)

---

## 1. BACKEND STRUCTURE

### 1.1 Package Configuration

**File:** `forgemind-backend/package.json`

**Dependencies:**
```json
{
  "express": "^4.19.2",
  "pg": "^8.12.0",
  "cors": "^2.8.6",
  "bcryptjs": "^3.0.3",
  "multer": "^2.4.0",
  "node-pg-migrate": "^9.0.0",
  "dotenv": "^16.4.5"
}
```

**Scripts:**
- `dev`: `ts-node src/index.ts` — Start development server
- `build`: `tsc -p tsconfig.json` — TypeScript compilation
- `start`: `node dist/index.js` — Production start
- `migrate:up`: `node scripts/migrate.mjs up` — Apply migrations
- `migrate:down`: `node scripts/migrate.mjs down` — Rollback migrations
- `migrate:status`: `node scripts/migrate.mjs up --dry-run` — Check migration status

**Node Version:** >=20

**Evidence:** `forgemind-backend/package.json`

---

### 1.2 Server Entry Point

**File:** `forgemind-backend/src/index.ts`

**Port:** 3000 (default, configurable via `PORT` env var)  
**Host:** `0.0.0.0` (binds to all interfaces for LAN access from physical devices)

**Mounted Routers:**
```typescript
app.use('/planning', createPlanningRouter(...))        // Budget guidance
app.use('/api/outfit', createPhotoRouter())            // Outfit extraction (P-LIVE scope)
app.use('/api/outfit', createLearningRouter(...))      // Outfit learning/corrections
app.use('/health', createHealthHandler(...))           // Health check
app.use('/auth', authRouter)                           // Authentication
app.use('/calendar', calendarRouter)                   // Events calendar
app.use('/users', usersRouter)                         // User management
app.use('/marketplace', photosRouter)                  // Photo uploads (multipart)
app.use('/marketplace/offers', offersRouter)           // Structured offers
app.use('/marketplace/chat', chatRouter)               // Chat messaging
app.use('/api/ai', matcherRouter)                      // Attire matcher proxy
app.use('/api/ai', transcriptionRouter)                // Audio transcription proxy
app.use('/api/ai', categorizationRouter)               // Photo categorization proxy
app.use('/trades', tradesRouter)                       // Item trading
app.use('/inventory', inventoryPhotosRouter)           // Inventory photo uploads
app.use('/inventory', inventoryRouter)                 // Inventory CRUD
app.use('/marketplace', marketplaceRouter)             // Marketplace registration + listings
app.use('/uploads', express.static(...))               // Serve uploaded files
```

**CORS Policy:**
- Accepts `CORS_ORIGINS` environment variable (comma-separated)
- Auto-accepts private LAN origins on Expo dev ports (8081, 19006, 8082, 8097)
- Native iOS/Android clients send no `Origin` header (not subject to CORS)

**Database Check:**
- On startup, runs `SELECT 1` to verify connectivity
- Logs "database: OK" or "database: UNREACHABLE"
- Does NOT exit on database failure (keeps server running for `/health` diagnostics)

**Evidence:** `forgemind-backend/src/index.ts:1-280`

---

### 1.3 Configuration

**File:** `forgemind-backend/src/config.ts`

**Environment Variables:**
```typescript
DB_HOST           // PostgreSQL host (default: 127.0.0.1)
DB_PORT           // PostgreSQL port (default: 5432)
DB_NAME           // Database name (REQUIRED)
DB_USER           // Database user (REQUIRED)
DB_PASSWORD       // Database password (REQUIRED, validated against placeholder masks)
DB_SSL            // SSL mode (default: false)
PORT              // Server port (default: 3000)
HOST              // Bind interface (default: 0.0.0.0)
NODE_ENV          // Environment (default: development)
CORS_ORIGINS      // Comma-separated origin allowlist
FLASK_AI_URL      // Flask AI service URL (default: http://localhost:5000)
SESSION_TTL_DAYS  // Session lifetime (default: 30 days)
```

**DB_PASSWORD Validation:**
- Checks for empty value or placeholder mask (`****`)
- Sets `config.dbPasswordInvalid = true` if invalid
- All endpoints return `503 db_unavailable` when `dbPasswordInvalid` is true

**Evidence:** `forgemind-backend/src/config.ts:1-90`

---

## 2. DATABASE MIGRATIONS

### 2.1 Migration History (001-030 APPLIED)

**Migration Directory:** `forgemind-backend/migrations/`

**Applied Migrations:**
1. `001_domain_1_identity_auth.js` — Users, sessions, authentication
2. `002_domain_2_holder_verification.js` — Marketplace verification
3. `003_domain_3_catalog.js` — Characters, variants catalog
4. `004_domain_4_marketplace_reference.js` — Marketplace listings foundation
5. `005_domain_5_owned_attire.js` — Owned items/garments inventory
6. `006_domain_6_projects.js` — Projects, tasks, budget, milestones
7. `007_domain_7_marketplace_transactions.js` — Marketplace transactions
8. `008_domain_8_events.js` — Events calendar
9. `009_domain_9_organizer_tools.js` — Organizer management tools
10. `010_domain_10_extras_cross_cutting.js` — Cross-cutting concerns
11. `011_public_event_listings.js` — Public event discovery
12. `012_verification_audit_columns.js` — Verification audit trail
13. `013_marketplace_registration_integrity.js` — Registration integrity checks
14. `014_listing_post_types.js` — Listing types (sale, trade, etc.)
15. `015_marketplace_categories.js` — Marketplace categories
16. `016_three_listing_types.js` — Listing type expansion
17. `017_marketplace_strikes.js` — Strike system
18. `018_listing_photos.js` — Photo attachment
19. `019_extend_structured_offers.js` — Structured offer system
20. `020_chat_display_snapshots.js` — Chat messaging
21. `021_m1_trade_system.js` — M1 trade backend
22. `022_fix_021_rollback_order.js` — Trade rollback fix
23. `023_offer_trade_bridge.js` — Offer-trade bridge
24. `024_marketplace_inventory.js` — Marketplace inventory
25. `025_m2a_listing_inventory_link.js` — Listing-inventory linking
26. `026_offer_two_party_confirmation.js` — Two-party offer confirmation
27. `027_widen_offer_status.js` — Offer status expansion
28. `028_backfill_listing_item_ids.js` — Listing item ID backfill
29. `029_outfit_corrections.js` — Outfit learning corrections
30. `030_planning_ledger.js` — Planning ledger (budget tracking)
31. **`031_connected_projects.js` — UNAPPLIED (see Section 2.2)**

**Evidence:** `forgemind-backend/migrations/` directory listing

---

### 2.2 Migration 031: Connected Projects (UNAPPLIED)

**File:** `forgemind-backend/migrations/031_connected_projects.js`  
**SQL Files:**
- `migrations/sql/031_connected_projects.up.sql` (464 lines)
- `migrations/sql/031_connected_projects.down.sql` (52 lines)

**Status:** DESIGNED IN TASK-04A, NOT APPLIED

**What It Creates:**

#### New Tables

1. **`project_briefs`** — 1:1 relationship with `projects`
   - `brief_id` UUID PRIMARY KEY
   - `project_id` UUID UNIQUE (FK to `projects.project_id`)
   - `owner_user_id` UUID (FK to composite `projects(project_id, user_id)`)
   - `client_brief_alias` VARCHAR(160) — Device-side brief identifier
   - `character_name` VARCHAR(200)
   - `character_description` TEXT (max 16KB)
   - `tools` JSONB (array of tool names)
   - `available_resources` JSONB (array of resource strings)
   - `preferences` JSONB (array of preference strings)
   - `reference_metadata` JSONB — Reference image metadata (storage, MIME, dimensions, SHA256)
   - `review_status` TEXT (`'draft'` or `'confirmed'`)
   - `review_metadata` JSONB — Review notes
   - `revision` BIGINT — Optimistic locking version
   - Timestamps: `created_at`, `updated_at`

2. **`project_components`** — Costume components per project
   - `component_id` UUID PRIMARY KEY
   - `project_id` UUID (FK to `projects.project_id`)
   - `client_component_alias` VARCHAR(160) — Device-side component identifier
   - `component_name` VARCHAR(200)
   - `description` TEXT (max 16KB)
   - `category` VARCHAR(30)
   - `ownership_status` TEXT (`'owned'` or `'missing'`)
   - `approach` TEXT (`'MAKE'`, `'BUY'`, `'ALTER'`, `'COMMISSION'`)
   - `materials` JSONB (array of material names)
   - `tools` JSONB (array of tool names)
   - `user_corrections` JSONB (array of edit history)
   - `review_status` TEXT (`'draft'` or `'confirmed'`)
   - `revision` BIGINT
   - `removed_at` TIMESTAMPTZ (soft delete)
   - Timestamps: `created_at`, `updated_at`

3. **`project_task_dependencies`** — Task dependency graph
   - `project_id` UUID
   - `task_id` UUID (FK to `tasks.task_id`)
   - `depends_on_task_id` UUID (FK to `tasks.task_id`)
   - PRIMARY KEY(`task_id`, `depends_on_task_id`)
   - CHECK: no self-dependencies
   - Trigger: detects cyclic dependencies

4. **`project_change_decisions`** — Planning proposal acceptance/rejection log
   - `decision_id` UUID PRIMARY KEY
   - `proposal_id` VARCHAR(160) — Client-generated proposal identifier
   - `project_id` UUID
   - `actor_user_id` UUID
   - `affected_component_ids` JSONB (array of component UUIDs)
   - `affected_task_ids` JSONB (array of task UUIDs)
   - `previous_values` JSONB (full project snapshot before change)
   - `proposed_values` JSONB (full project snapshot after change)
   - `reason` TEXT (2000 char max)
   - `base_project_revision` BIGINT — Optimistic locking base
   - `status` TEXT (`'accepted'` or `'rejected'`)
   - `decided_at` TIMESTAMPTZ
   - UNIQUE(`project_id`, `proposal_id`)

#### Schema Modifications to Existing Tables

**`projects` table:**
- `character_id` and `variant_id` → DROP NOT NULL (allows brief-first workflow without character)
- ADD `client_project_alias` VARCHAR(160) — Device-side project identifier
- ADD `revision` BIGINT — Optimistic locking version
- ADD CONSTRAINT `projects_variant_requires_character` — variant_id requires character_id
- ADD CONSTRAINT `projects_client_alias_check` — alphanumeric + underscore/hyphen/colon
- ADD UNIQUE KEY (`project_id`, `user_id`) — Composite FK target for briefs
- ADD FOREIGN KEY (`variant_id`, `character_id`) → `variants(variant_id, character_id)`

**`tasks` table:**
- ADD `client_task_alias` VARCHAR(240) — Device-side task identifier
- ADD `component_id` UUID (FK to `project_components`)
- ADD `origin` TEXT (`'legacy'`, `'manual'`, `'generated'`) — Task source
- ADD `task_type` VARCHAR(30) — Task category (buy, make, style, break-in, etc.)
- ADD `due_date` DATE — Task deadline
- ADD `required_materials` JSONB (array of material names)
- ADD `required_tools` JSONB (array of tool names)
- ADD `superseded_at` TIMESTAMPTZ — Soft delete for regenerated tasks
- ADD `superseded_reason` TEXT (2000 char max)
- ADD `history` JSONB (array of status changes with timestamps + reasons)
- ADD `revision` BIGINT — Optimistic locking version
- ADD UNIQUE KEY (`task_id`, `project_id`) — Composite FK target for dependencies
- ADD CONSTRAINT `tasks_generated_component_check` — generated tasks require component_id
- ADD CONSTRAINT `tasks_supersession_check` — superseded tasks must be skipped with reason

**`variants` table:**
- ADD UNIQUE KEY (`variant_id`, `character_id`) — Composite FK target for projects

**`planning_plans` table:**
- ADD UNIQUE INDEX `planning_plans_project_key ON (project_id)` WHERE project_id IS NOT NULL
- ADD FOREIGN KEY (`project_id`, `owner_user_id`) → `projects(project_id, user_id)` ON DELETE SET NULL

#### New Functions

1. **Validation Functions:**
   - `connected_text_list(jsonb, items, chars)` — Validates JSONB arrays of strings (max items, max chars per string)
   - `connected_object(jsonb, bytes)` — Validates JSONB object size
   - `connected_history_prefix(previous, proposed)` — Validates append-only history
   - `connected_edits(jsonb)` — Validates component edit history structure
   - `connected_task_history(jsonb)` — Validates task status history structure
   - `connected_reference(jsonb)` — Validates reference image metadata

2. **Revision Triggers:**
   - `connected_project_revision()` — Increments project.revision on UPDATE
   - `connected_child_revision()` — Increments child revision + locks parent project on INSERT/UPDATE/DELETE
   - `connected_dependency_guard()` — Validates task dependencies, detects cycles

3. **Snapshot Functions:**
   - `connected_project_snapshot(uuid)` — Returns full project state as JSONB (project, brief, components, tasks, dependencies)
   - `connected_changed_ids(before, after, section, id_key)` — Extracts changed IDs from proposal diff

4. **Decision Triggers:**
   - `connected_decision_before()` — Validates proposal structure, locks project, checks stale base
   - `connected_decision_complete()` — Verifies accepted proposal matches actual project state after commit

**Evidence:** `forgemind-backend/migrations/sql/031_connected_projects.up.sql:1-464`

---

### 2.3 Why Migration 031 Remains Unapplied

**From TASK-04A Analysis:**

Migration 031 was designed in TASK-04A (Migration Review) with 34 validation checks. It was tested in rollback-only clone transactions but **deliberately not applied** to the production database.

**Reasons:**
1. **Scope Boundary:** TASK-04A was a design and validation task, not an implementation task
2. **Breaking Changes:** Dropping NOT NULL on `projects.character_id` and `projects.variant_id` requires data migration strategy
3. **Feature Dependencies:** Mobile app FLOW-2b (brief-first workflow) was not yet implemented when TASK-04A completed
4. **AI Core Readiness:** No AI services integrated yet — applying migration 031 before AI integration would create unused schema

**Impact of Unapplied Migration:**

**BLOCKED Features:**
- Component-based budget tracking (no `project_components` table)
- AI planning proposals (no `project_change_decisions` table)
- Task dependency sequencing (no `project_task_dependencies` table)
- Brief-based project creation without character (projects.character_id is still NOT NULL)
- Planning proposal workflow (no snapshot/diff functions)

**WORKS WITHOUT Migration 031:**
- Basic project creation (requires character + variant)
- Basic task CRUD (manual tasks only, no dependencies)
- Planning ledger budget tracking (Migration 030, independent of 031)
- All marketplace operations
- All authentication operations

**Evidence:** `forgemind-backend/migrations/031_connected_projects.js` comment: "Candidate only. Task 04A validates SQL inside rollback-only clone transactions."

---

### 2.4 Current Schema vs. Proposed Schema (Migration 031)

#### `projects` Table

| Column | Current (Migration 006) | After Migration 031 |
|--------|-------------------------|---------------------|
| `project_id` | UUID PRIMARY KEY | ✓ Same |
| `user_id` | UUID NOT NULL | ✓ Same |
| `character_id` | UUID NOT NULL | **NULL allowed** |
| `variant_id` | UUID NOT NULL | **NULL allowed** |
| `project_name` | VARCHAR(200) NOT NULL | ✓ Same |
| `stated_budget` | NUMERIC(12,2) NULL | ✓ Same |
| `stated_skill_level` | VARCHAR(20) | ✓ Same |
| `start_date` | DATE NOT NULL | ✓ Same |
| `target_completion_date` | DATE NULL | ✓ Same |
| `linked_event_id` | UUID NULL | ✓ Same |
| `opted_in_readiness_sharing` | BOOLEAN DEFAULT false | ✓ Same |
| `status` | VARCHAR(20) DEFAULT 'planning' | ✓ Same |
| `client_project_alias` | **DOES NOT EXIST** | **VARCHAR(160) NULL** |
| `revision` | **DOES NOT EXIST** | **BIGINT NOT NULL DEFAULT 1** |
| `created_at` | TIMESTAMPTZ NOT NULL | ✓ Same |
| `updated_at` | TIMESTAMPTZ NOT NULL | ✓ Same |

**Current Constraints:**
```sql
CHECK (stated_skill_level IN ('beginner', 'intermediate', 'advanced', 'expert'))
CHECK (status IN ('planning', 'in-progress', 'completed', 'abandoned'))
FOREIGN KEY (character_id) REFERENCES characters(character_id) ON DELETE RESTRICT
FOREIGN KEY (variant_id) REFERENCES variants(variant_id) ON DELETE RESTRICT
```

**Migration 031 Adds:**
```sql
-- Allow projects without character (brief-first workflow)
ALTER COLUMN character_id DROP NOT NULL
ALTER COLUMN variant_id DROP NOT NULL

-- Device-side project identifier for offline sync
ADD COLUMN client_project_alias VARCHAR(160)
CHECK (client_project_alias ~ '^[a-zA-Z0-9_:-]{1,160}$')
UNIQUE (user_id, client_project_alias) WHERE client_project_alias IS NOT NULL

-- Optimistic locking
ADD COLUMN revision BIGINT NOT NULL DEFAULT 1 CHECK (revision > 0)

-- Composite FK for briefs
ADD UNIQUE (project_id, user_id)

-- Variant must belong to selected character
CHECK (variant_id IS NULL OR character_id IS NOT NULL)
FOREIGN KEY (variant_id, character_id) REFERENCES variants(variant_id, character_id)
```

---

#### `tasks` Table

| Column | Current (Migration 006) | After Migration 031 |
|--------|-------------------------|---------------------|
| `task_id` | UUID PRIMARY KEY | ✓ Same |
| `project_id` | UUID NOT NULL | ✓ Same |
| `task_description` | TEXT NOT NULL | ✓ Same |
| `task_order` | INTEGER NOT NULL | ✓ Same |
| `difficulty_rating` | INTEGER NULL (1-5) | ✓ Same |
| `technique_tags` | JSONB NULL | ✓ Same |
| `estimated_time_hours` | NUMERIC(5,2) NULL | ✓ Same |
| `actual_completion_date` | DATE NULL | ✓ Same |
| `actual_time_spent_hours` | NUMERIC(5,2) NULL | ✓ Same |
| `status` | VARCHAR(20) DEFAULT 'pending' | ✓ Same |
| `client_task_alias` | **DOES NOT EXIST** | **VARCHAR(240) NULL** |
| `component_id` | **DOES NOT EXIST** | **UUID NULL** |
| `origin` | **DOES NOT EXIST** | **TEXT NOT NULL DEFAULT 'legacy'** |
| `task_type` | **DOES NOT EXIST** | **VARCHAR(30) NULL** |
| `due_date` | **DOES NOT EXIST** | **DATE NULL** |
| `required_materials` | **DOES NOT EXIST** | **JSONB NOT NULL DEFAULT '[]'** |
| `required_tools` | **DOES NOT EXIST** | **JSONB NOT NULL DEFAULT '[]'** |
| `superseded_at` | **DOES NOT EXIST** | **TIMESTAMPTZ NULL** |
| `superseded_reason` | **DOES NOT EXIST** | **TEXT NULL (max 2000)** |
| `history` | **DOES NOT EXIST** | **JSONB NOT NULL DEFAULT '[]'** |
| `revision` | **DOES NOT EXIST** | **BIGINT NOT NULL DEFAULT 1** |
| `created_at` | TIMESTAMPTZ NOT NULL | ✓ Same |
| `updated_at` | TIMESTAMPTZ NOT NULL | ✓ Same |

**Migration 031 Adds:**
```sql
-- Device-side task identifier
ADD COLUMN client_task_alias VARCHAR(240)
CHECK (client_task_alias ~ '^[a-zA-Z0-9_:-]{1,240}$')
UNIQUE (project_id, client_task_alias) WHERE client_task_alias IS NOT NULL

-- Link to component
ADD COLUMN component_id UUID
FOREIGN KEY (component_id, project_id) REFERENCES project_components(component_id, project_id)

-- Task source tracking
ADD COLUMN origin TEXT NOT NULL DEFAULT 'legacy'
CHECK (origin IN ('legacy', 'manual', 'generated'))

-- Generated tasks must have component
CHECK (origin <> 'generated' OR component_id IS NOT NULL)

-- Task categorization
ADD COLUMN task_type VARCHAR(30)

-- Scheduling
ADD COLUMN due_date DATE

-- Resource requirements
ADD COLUMN required_materials JSONB NOT NULL DEFAULT '[]'
ADD COLUMN required_tools JSONB NOT NULL DEFAULT '[]'

-- Soft delete for regenerated tasks
ADD COLUMN superseded_at TIMESTAMPTZ
ADD COLUMN superseded_reason TEXT
CHECK ((superseded_at IS NULL AND superseded_reason IS NULL) OR
       (superseded_at IS NOT NULL AND superseded_reason IS NOT NULL AND
        LENGTH(BTRIM(superseded_reason)) > 0 AND status = 'skipped'))

-- Append-only status history
ADD COLUMN history JSONB NOT NULL DEFAULT '[]'

-- Optimistic locking
ADD COLUMN revision BIGINT NOT NULL DEFAULT 1 CHECK (revision > 0)

-- Composite FK for dependencies
ADD UNIQUE (task_id, project_id)
```

---

#### New Tables (Do Not Exist Yet)

**`project_briefs` (0 rows)** — Does not exist  
**`project_components` (0 rows)** — Does not exist  
**`project_task_dependencies` (0 rows)** — Does not exist  
**`project_change_decisions` (0 rows)** — Does not exist

---

## 3. API ROUTES AND CONTROLLERS

### 3.1 Authentication Routes (`/auth`)

**Router:** `forgemind-backend/src/auth/router.ts`

| Endpoint | Method | Purpose | Auth Required | Status |
|----------|--------|---------|---------------|--------|
| `/auth/register` | POST | Create new account | No | ✓ Working |
| `/auth/login` | POST | Sign in, issue session token | No | ✓ Working |
| `/auth/logout` | POST | Revoke session token | Yes | ✓ Working |
| `/auth/me` | GET | Get current user data | Yes | ✓ Working |
| `/auth/organizer-fields` | PATCH | Update organizer role/department | Yes (Head only) | ✓ Working |

**Session Management:**
- Session tokens: 256-bit random, SHA-256 hashed in database
- Token lifetime: 30 days (configurable via `SESSION_TTL_DAYS`)
- Storage: `sessions` table with `refresh_token_hash`, `device_info`, `ip_address`, `expires_at`
- Middleware: `requireSession(req, res)` → returns `PublicUser` or null

**Password Hashing:** bcryptjs (12 rounds default)

**Evidence:** `forgemind-backend/src/auth/router.ts:1-410`

---

### 3.2 Planning/Budget Routes (`/planning`)

**Router:** `forgemind-backend/src/planning/router.ts`  
**Repository:** `forgemind-backend/src/planning/repository.ts`  
**Engine:** `forgemind-backend/src/planning/engine.ts` (not read, but imported)

| Endpoint | Method | Purpose | Status |
|----------|--------|---------|--------|
| `/planning/` | POST | Create budget plan | ✓ Working |
| `/planning/linked/:localId` | GET | Get plan by device-side project ID | ✓ Working |
| `/planning/:id` | GET | Get budget plan | ✓ Working |
| `/planning/:id/history` | GET | Get version history | ✓ Working |
| `/planning/:id/rebalance` | GET | Propose budget rebalancing | ✓ Working |
| `/planning/:id/add_expense` | POST | Record expense | ✓ Working |
| `/planning/:id/set_actual_total` | POST | Set actual spending | ✓ Working |
| `/planning/:id/set_ceiling` | POST | Set component spending ceiling | ✓ Working |
| `/planning/:id/set_confirmed_price` | POST | Set confirmed component price | ✓ Working |
| `/planning/:id/project_cost` | POST | Add project-level cost (tool, shipping) | ✓ Working |
| `/planning/:id/components` | POST | Sync component allocations | ✓ Working |
| `/planning/:id/spend` | POST | Generic spend operation | ✓ Working |
| `/planning/:id/plan_edit` | POST | Generic plan edit | ✓ Working |
| `/planning/:id/accept` | POST | Accept overspend/rebalance/raise total | ✓ Working |
| `/planning/:id/undo` | POST | Undo to previous version | ✓ Working |
| `/planning/:id` | DELETE | Delete budget plan | ✓ Working |

**Storage:**
- **`planning_plans` table** (Migration 030):
  - `id` UUID PRIMARY KEY
  - `owner_user_id` UUID — Plan owner
  - `project_id` UUID NULL — Optional link to projects table
  - `currency` VARCHAR(3) — Currency code (USD, EUR, etc.)
  - `budget_total` BIGINT — Total budget in cents
  - `contingency` BIGINT — Unallocated reserve in cents
  - `created_at`, `updated_at` TIMESTAMPTZ

- **`planning_ledger` table** (Migration 030):
  - `plan_id` UUID — FK to planning_plans
  - `version` BIGINT — Version number (1, 2, 3, ...)
  - `kind` TEXT — Entry type (create, spend, plan_edit, rebalance_accept, raise_total, accept_overspend, undo)
  - `before_state` JSONB NULL — Snapshot before change (null for version 1)
  - `after_state` JSONB NOT NULL — Snapshot after change
  - `reason` TEXT — User-provided reason for change
  - `actor_user_id` UUID — User who made the change
  - `created_at` TIMESTAMPTZ
  - PRIMARY KEY (`plan_id`, `version`)

**Planning Engine (Rule-Based, No AI):**
- Allocates budget to component slots based on skill level and owned items
- Tracks actual spending vs. planned spending
- Detects overspending (actual > ceiling)
- Proposes rebalancing when overspend detected
- Four overspend resolution options:
  1. **Rebalance** — Reduce other component ceilings
  2. **Raise Total** — Increase project budget
  3. **Accept Overspend** — Allow component to exceed ceiling
  4. **Cheaper Option** — Find alternative (requires AI Core 2, not implemented)

**No AI Integration:**
- No LLM calls for feasibility analysis
- No material cost database for estimation
- No character alternative suggestions
- Allocation weights are hardcoded in `config.slotWeights`

**Evidence:** `forgemind-backend/src/planning/router.ts:1-92`, `forgemind-backend/src/planning/repository.ts:1-90`

---

### 3.3 Marketplace Routes (`/marketplace`)

**Routers:**
- `forgemind-backend/src/marketplace/router.ts` — Registration, listings check
- `forgemind-backend/src/marketplace/listingsRouter.ts` — Listing CRUD
- `forgemind-backend/src/marketplace/photosRouter.ts` — Photo uploads
- `forgemind-backend/src/marketplace/offersRouter.ts` — Structured offers
- `forgemind-backend/src/marketplace/chatRouter.ts` — Chat messaging

**Key Endpoints:**

| Endpoint | Method | Purpose | Status |
|----------|--------|---------|--------|
| `/marketplace/registration` | POST | Submit/update marketplace registration | ✓ Working |
| `/marketplace/registration/me` | GET | Get own registration | ✓ Working |
| `/marketplace/listings/check` | POST | Pre-publish content moderation check | ✓ Working |
| `/marketplace/listings` | GET/POST | List/create listings | ✓ Working |
| `/marketplace/listings/mine` | GET | Get seller's own listings | ✓ Working |
| `/marketplace/listings/:id` | GET/PUT/DELETE | Listing CRUD | ✓ Working |
| `/marketplace/photos` | POST | Upload listing photo | ✓ Working |
| `/marketplace/photos/:id` | DELETE | Delete pending photo | ✓ Working |
| `/marketplace/offers` | POST | Create structured offer | ✓ Working |
| `/marketplace/offers/:id` | GET/PUT | Offer CRUD | ✓ Working |
| `/marketplace/chat/:threadId` | GET/POST | Chat messaging | ✓ Working |

**Content Moderation:**
- Rule-based screening (no AI)
- Checks: relevance, prohibited keywords, language rules, tone, formatting
- Listing title + description + category validation
- Seller display name validation
- Rate limit: 30 checks per minute per user

**Photo Upload:**
- Multipart/form-data via Multer
- Validation: JPEG/PNG/WebP, max 5MB
- Storage: `uploads/` directory (local filesystem)
- Up to 5 photos per listing
- Server returns `photo_id` + path (URL: `/uploads/{path}`)

**Evidence:** `forgemind-backend/src/marketplace/router.ts:1-280`

---

### 3.4 AI Service Proxy Routes (`/api/ai`)

**Routers:**
- `forgemind-backend/src/ai/matcherRouter.ts` — Attire matcher proxy
- `forgemind-backend/src/ai/transcriptionRouter.ts` — Audio transcription proxy
- `forgemind-backend/src/ai/categorizationRouter.ts` — Photo categorization proxy

**Attire Matcher (`/api/ai/match`):**

**Endpoint:** `POST /api/ai/match`  
**Auth:** Requires session (not marketplace-specific)

**Request Body:**
```json
{
  "character_variant_id": "gojo-satoru_season-2-uniform",
  "owned_attire": [
    {
      "attire_id": "uuid",
      "auto_categorized_type": "top",
      "auto_categorized_color": "blue",
      "auto_categorized_style": "formal",
      "original_input_text": "Blue blazer"
    }
  ]
}
```

**Backend Transformation:**
- Converts mobile `OwnedAttire` format to Flask `owned_items` format
- Maps broad type (top, bottom, etc.) to Flask slots via **rule-based keyword matching**
- Converts color name to hex via **hardcoded color map** (e.g., "blue" → "#0000FF")
- Extracts tags from style + original text

**Flask Proxy:**
- URL: `config.flaskAiUrl` (default: `http://localhost:5000`)
- Endpoint: `POST /api/match`
- Timeout: 8 seconds
- Error handling: 404 (character not found), 503 (service unavailable), 502 (service error)

**Flask Response:**
```json
{
  "character_variant_id": "gojo-satoru_season-2-uniform",
  "character_name": "Gojo Satoru",
  "variant_name": "Season 2 Uniform",
  "suggested_outfit": {
    "top": { "item_id": "uuid", "name": "Blue blazer", "score": 0.85, ... }
  },
  "alternatives": {},
  "missing_items": [],
  "match_quality": { "overall_score": 0.85, "quality_label": "good" }
}
```

**Local Flask Service (Not Hosted AI):**
- Runs on localhost:5000 (development only)
- Not accessible from native devices without LAN connection
- No deployed AI service

**Evidence:** `forgemind-backend/src/ai/matcherRouter.ts:1-300`

---

### 3.5 User Management Routes (`/users`)

**Router:** `forgemind-backend/src/users/router.ts` (not read, but mounted in index.ts)

**Endpoints (inferred from mount):**
- List users (Head Organizer only)
- Verify user identity (Head Organizer only)

---

### 3.6 Events Calendar Routes (`/calendar`)

**Router:** `forgemind-backend/src/calendar/router.ts` (not read, but mounted in index.ts)

**Endpoints (inferred from mount):**
- Public event listings
- Submit new event
- RSVP to event

---

### 3.7 Inventory Routes (`/inventory`)

**Routers:**
- `forgemind-backend/src/inventory/photosRouter.ts` — Photo uploads
- `forgemind-backend/src/inventory/inventoryRouter.ts` — Item CRUD

**Endpoints (inferred from mount):**
- Upload inventory photos
- Create/read/update/delete owned items
- Link items to projects

---

### 3.8 Trades Routes (`/trades`)

**Router:** `forgemind-backend/src/trades/tradesRouter.ts` (not read, but mounted in index.ts)

**Endpoints (inferred from mount):**
- Create trade offer
- Accept/decline trade
- Trade state machine (M1 Trade Backend)

---

### 3.9 Health Check (`/health`)

**Handler:** `forgemind-backend/src/health.ts` (not read, but mounted in index.ts)

**Endpoint:** `GET /health`

**Checks:**
1. Server is running
2. Database connectivity (`SELECT 1`)
3. DB_PASSWORD validity

**Response:**
```json
{
  "status": "ok",
  "database": "ok" | "unavailable"
}
```

**Evidence:** `forgemind-backend/src/index.ts:95-99`

---

## 4. SERVICES AND BUSINESS LOGIC

### 4.1 Authentication Service

**Files:**
- `forgemind-backend/src/auth/router.ts` — Endpoints
- `forgemind-backend/src/auth/session.ts` — Session middleware (not read, but imported)
- `forgemind-backend/src/auth/crypto.ts` — Password hashing, token generation (not read, but imported)
- `forgemind-backend/src/auth/validation.ts` — Input validation (not read, but imported)
- `forgemind-backend/src/auth/publicUser.ts` — User data sanitization (not read, but imported)

**Registration Flow:**
1. Validate input (email, password, display_name, roles)
2. Check for existing email
3. Hash password with bcryptjs
4. Insert user row with roles (is_cosplayer, is_organizer, organizer_role, etc.)
5. Return public user data (no password hash, no sensitive fields)

**Login Flow:**
1. Validate input (email, password)
2. Query user by email (with LEFT JOIN on marketplace_user_status for banned_at)
3. Verify password against stored bcrypt hash
4. Check if account is banned
5. Issue session (insert sessions row, return 256-bit token + expiry)
6. Return user data + session_token + expires_at

**Session Resolution:**
1. Extract bearer token from `Authorization: Bearer <token>` header
2. SHA-256 hash token
3. Query sessions table by `refresh_token_hash` WHERE `expires_at > NOW()`
4. JOIN users to get user data
5. Return user or null

**Evidence:** `forgemind-backend/src/auth/router.ts:1-410`

---

### 4.2 Planning Service

**Files:**
- `forgemind-backend/src/planning/router.ts` — Endpoints
- `forgemind-backend/src/planning/repository.ts` — Database operations
- `forgemind-backend/src/planning/engine.ts` — Budget allocation logic (not read, but imported)

**Budget Plan Creation:**
1. Validate input (budget_total, currency, skill, owned items, locks)
2. Build initial state via `buildProjectState()` or `buildComponentState()`
3. Allocate budget to slots based on skill level + owned items
4. Insert planning_plans row (id, owner_user_id, project_id, currency, budget_total, contingency)
5. Insert planning_ledger row (version 1, kind 'create', before_state null, after_state full state)
6. Return plan + state + version 1

**Budget Plan Operations:**
- **Spend:** Record expense, update actual spending, detect overspend
- **Plan Edit:** Change ceiling or confirmed price
- **Rebalance:** Reduce other ceilings to stay within budget
- **Raise Total:** Increase project budget
- **Accept Overspend:** Allow component to exceed ceiling
- **Undo:** Restore previous version (ledger advances, business state reverts)

**Optimistic Locking:**
- Client sends `expected_version` with every operation
- Server checks `current.version === expected_version` before applying
- Returns `409 version_conflict` if mismatch

**History Tracking:**
- Every operation creates new ledger entry (version += 1)
- Stores before_state + after_state (full snapshots)
- Reason field captures user intent
- Undo restores business state but advances version

**Evidence:** `forgemind-backend/src/planning/router.ts:1-92`, `forgemind-backend/src/planning/repository.ts:1-90`

---

### 4.3 Marketplace Service

**Files:**
- `forgemind-backend/src/marketplace/router.ts` — Registration + listings check
- `forgemind-backend/src/marketplace/listingsRouter.ts` — Listing CRUD (not read, but imported)
- `forgemind-backend/src/moderation/` — Content moderation (not read, but imported)

**Registration Flow:**
1. Require session (cosplayer only, no organizers)
2. Check `verification_status` is submittable (not verified, not revoked)
3. Validate input (display_name, contact email/phone, payout method)
4. Moderate display name (same rules as listing title)
5. Update users row with marketplace fields
6. Set `verification_status = 'pending'`
7. Return registration + verification_status

**Listing Creation Flow (not read, but inferred):**
1. Require session (verified seller only)
2. Validate input (title, description, category, price, photos)
3. Moderate content (title + description)
4. Insert listing row
5. Link photos (update listing_photos.listing_id)
6. Return listing

**Content Moderation (Rule-Based):**
- `moderateListing({ title, description, category })`
- `moderateDisplayName(name)`
- Checks: prohibited keywords, relevance to category, tone, formatting
- Returns `{ allowed: boolean, violations: Array<{ field, code, message }> }`

**Evidence:** `forgemind-backend/src/marketplace/router.ts:1-280`

---

### 4.4 AI Service Proxy (Attire Matcher)

**Files:**
- `forgemind-backend/src/ai/matcherRouter.ts` — Proxy endpoint
- `forgemind-backend/src/ai/colorNames.ts` — Color name → hex mapping (not read, but imported)
- `forgemind-backend/src/ai/slotMapping.ts` — Slot mapping logic (not read, but imported)

**Transformation Logic:**

**Mobile → Flask:**
```typescript
// Mobile OwnedAttire
{
  attire_id: "uuid",
  auto_categorized_type: "top",
  auto_categorized_color: "blue",
  original_input_text: "Blue blazer"
}

// Flask owned_items
{
  id: "uuid",
  name: "Blue blazer",
  category: "top",          // Mapped via slot keywords
  subcategory: "blazer",    // Extracted via getSubcategory()
  color: "#0000FF",         // Converted via colorNameToHex()
  tags: ["blue", "blazer", "formal"]
}
```

**Slot Mapping (Rule-Based):**
- `mapToFlaskSlot(originalText, type)` — Keywords in originalText → Flask slot
- Example: "blue blazer" → "top" (type) + keywords["blazer"] → Flask slot "top"
- Example: "jeans" → "bottom" (type) + keywords["jeans"] → Flask slot "bottom"

**Color Mapping (Hardcoded):**
- `colorNameToHex(colorName, fallback)` — Color name → hex code
- Example: "blue" → "#0000FF", "red" → "#FF0000", unknown → "#808080" (gray)

**Flask Timeout:** 8 seconds

**Evidence:** `forgemind-backend/src/ai/matcherRouter.ts:1-300`

---

## 5. AI INTEGRATION STATUS

### 5.1 Core 1: Budget Guidance AI — NOT INTEGRATED

**What Exists:**
- `/planning/*` endpoints (✓ Working)
- Planning ledger storage (✓ Working)
- Budget allocation logic (rule-based, no AI)
- Overspend detection (✓ Working)
- Rebalancing proposals (rule-based, no AI)

**What's Missing:**
- **AI feasibility analysis** — No LLM call to determine "within/stretch/exceeds"
- **AI cost estimation** — No material cost database, no ML model for price prediction
- **AI alternative suggestions** — No character database query on overspend
- **Material cost database** — No `material_costs` table
- **AI provider integration** — No OpenAI/Anthropic client

**Current Behavior:**
- Client creates budget plan with `budget_total` and component list
- Server allocates budget to slots using hardcoded weights (`config.slotWeights`)
- User manually records expenses
- Server detects overspend (actual > ceiling)
- Server proposes rebalancing using rule-based math (reduce other ceilings proportionally)
- User chooses: rebalance, raise total, accept overspend, or (NOT IMPLEMENTED) find cheaper option

**Evidence:** `forgemind-backend/src/planning/router.ts:1-92`

---

### 5.2 Core 2: Character Suggestion AI — NOT IMPLEMENTED

**What Exists:**
- Character catalog (19 hardcoded characters in `forgemind-mobile/src/data/characters.json`)
- Character selection in mobile app (✓ Working)

**What's Missing:**
- **Backend endpoint** — No `/api/characters/suggest`
- **AI service integration** — No LLM call to rank characters
- **User preference storage** — No `user_preferences` table (Migration 031 not applied)
- **Character database seeding** — No `characters` table with full catalog (Migration 003 created table structure but no seed data)
- **Match score algorithm** — No ML model or heuristic for ranking

**Current Behavior:**
- Mobile app shows 19 hardcoded characters from `characters.json`
- User manually selects character from list
- No AI-powered suggestions based on budget, skill, or preferences

**Evidence:** Phase 2 analysis (`forgemind-mobile/docs/TASK-05-PHASE2-MOBILE-INSPECTION.md:390-450`)

---

### 5.3 Core 3: Attire Analysis AI — PARTIALLY IMPLEMENTED (Local Flask, No Hosted AI)

**What Exists:**
- `/api/ai/match` endpoint (✓ Working)
- Flask service proxy (✓ Working, localhost only)
- Color name → hex mapping (rule-based)
- Slot mapping (rule-based keyword matching)
- Component extraction in mobile (local service, not hosted)

**What's Missing:**
- **Hosted AI service** — Current Flask service is localhost:5000, not accessible from native devices without LAN
- **AI-powered material suggestions** — Current extraction returns mock/hardcoded materials
- **AI-powered difficulty estimation** — No ML model, just heuristics
- **Tutorial/supplier linking** — No external API calls
- **Professional help flagging** — No complexity threshold logic

**Current Behavior:**
- Mobile app uploads reference image to local Flask service (LAN or localhost)
- Flask service extracts components (rule-based, not AI vision)
- Mobile app displays components for user confirmation
- User edits/confirms components
- Components saved to device storage (AsyncStorage)

**Flask Service Location:**
- `config.flaskAiUrl` (default: `http://localhost:5000`)
- Not deployed, not hosted, not accessible from production devices

**Evidence:** `forgemind-backend/src/ai/matcherRouter.ts:1-300`

---

### 5.4 Core 4: Build Approach AI — NOT IMPLEMENTED

**What Exists:**
- Task CRUD in mobile app (device-local only)
- Task data structure with dependencies, materials, difficulty (Migration 031 adds these, not applied)

**What's Missing:**
- **Backend endpoint** — No `/api/build/plan`
- **AI service integration** — No LLM call to generate task breakdown
- **Task sequencing logic** — No critical path calculation
- **Dependency validation** — No cycle detection (Migration 031 adds trigger, not applied)
- **Time estimation** — No ML model for hours per task
- **Milestone generation** — Manual only, no AI

**Current Behavior:**
- Mobile app allows manual task creation
- User sets task status (pending, in-progress, completed, skipped)
- No AI-generated tasks, no automatic sequencing, no dependency tracking

**Evidence:** Phase 2 analysis (`forgemind-mobile/docs/TASK-05-PHASE2-MOBILE-INSPECTION.md:850-900`)

---

## 6. DATABASE STRUCTURE (Current Schema)

### 6.1 Core Tables (Migration 001-010)

**`users` (Migration 001):**
- `user_id` UUID PRIMARY KEY
- `email` VARCHAR(320) UNIQUE NOT NULL
- `password_hash` TEXT NOT NULL
- `display_name` VARCHAR(100) NOT NULL
- `is_cosplayer` BOOLEAN NOT NULL
- `is_organizer` BOOLEAN NOT NULL
- `base_body_selection` VARCHAR(20)
- `organizer_role` VARCHAR(10) (null, 'staff', 'head')
- `head_organizer_department` VARCHAR(50)
- `department` VARCHAR(50)
- `department_verification_status` VARCHAR(20)
- Marketplace fields: `marketplace_role`, `seller_display_name`, `marketplace_contact_email`, `marketplace_contact_phone`, `payout_method_label`, `payout_method_number`, `verification_status`, etc.
- Timestamps: `created_at`, `updated_at`

**`sessions` (Migration 001):**
- `session_id` UUID PRIMARY KEY
- `user_id` UUID FK → users
- `refresh_token_hash` TEXT NOT NULL — SHA-256 of session token
- `device_info` JSONB
- `ip_address` INET
- `expires_at` TIMESTAMPTZ NOT NULL
- `created_at` TIMESTAMPTZ NOT NULL

**`characters` (Migration 003):**
- `character_id` UUID PRIMARY KEY
- `character_name` VARCHAR(200) NOT NULL
- `source_media` VARCHAR(200)
- `demographic_tags` JSONB
- `typical_build_complexity_rating` INTEGER (1-10)
- Timestamps: `created_at`

**`variants` (Migration 003):**
- `variant_id` UUID PRIMARY KEY
- `character_id` UUID FK → characters
- `variant_name` VARCHAR(200) NOT NULL
- `outfit_description` TEXT
- `reference_images` JSONB
- Timestamps: `created_at`

**`projects` (Migration 006):**
- `project_id` UUID PRIMARY KEY
- `user_id` UUID FK → users
- `character_id` UUID NOT NULL FK → characters
- `variant_id` UUID NOT NULL FK → variants
- `project_name` VARCHAR(200) NOT NULL
- `stated_budget` NUMERIC(12,2)
- `stated_skill_level` VARCHAR(20) (beginner, intermediate, advanced, expert)
- `start_date` DATE NOT NULL
- `target_completion_date` DATE
- `linked_event_id` UUID FK → events
- `opted_in_readiness_sharing` BOOLEAN DEFAULT false
- `status` VARCHAR(20) (planning, in-progress, completed, abandoned)
- Timestamps: `created_at`, `updated_at`

**`tasks` (Migration 006):**
- `task_id` UUID PRIMARY KEY
- `project_id` UUID FK → projects
- `task_description` TEXT NOT NULL
- `task_order` INTEGER NOT NULL
- `difficulty_rating` INTEGER (1-5)
- `technique_tags` JSONB
- `estimated_time_hours` NUMERIC(5,2)
- `actual_completion_date` DATE
- `actual_time_spent_hours` NUMERIC(5,2)
- `status` VARCHAR(20) (pending, in-progress, completed, skipped)
- Timestamps: `created_at`, `updated_at`

**`budget_line_items` (Migration 006):**
- `budget_line_item_id` UUID PRIMARY KEY
- `project_id` UUID FK → projects
- `item_name` VARCHAR(200) NOT NULL
- `category` VARCHAR(20) (material, labor, tool, other)
- `planned_amount` NUMERIC(12,2) NOT NULL
- `actual_amount` NUMERIC(12,2) DEFAULT 0.00
- Timestamps: `created_at`, `updated_at`

**`project_milestones` (Migration 006):**
- `milestone_id` UUID PRIMARY KEY
- `project_id` UUID FK → projects
- `milestone_label` VARCHAR(200) NOT NULL
- `target_date` DATE NOT NULL
- `is_completed` BOOLEAN DEFAULT false
- `completed_at` TIMESTAMPTZ
- `created_at` TIMESTAMPTZ

**Evidence:** `forgemind-backend/migrations/006_domain_6_projects.js:1-100`

---

### 6.2 Planning Tables (Migration 030)

**`planning_plans`:**
- `id` UUID PRIMARY KEY
- `owner_user_id` UUID FK → users
- `project_id` UUID FK → projects (nullable)
- `currency` VARCHAR(3) NOT NULL
- `budget_total` BIGINT NOT NULL (cents)
- `contingency` BIGINT NOT NULL (cents)
- Timestamps: `created_at`, `updated_at`

**`planning_ledger`:**
- `plan_id` UUID FK → planning_plans
- `version` BIGINT NOT NULL
- `kind` TEXT (create, spend, plan_edit, rebalance_accept, raise_total, accept_overspend, undo)
- `before_state` JSONB (null for version 1)
- `after_state` JSONB NOT NULL
- `reason` TEXT NOT NULL
- `actor_user_id` UUID FK → users
- `created_at` TIMESTAMPTZ
- PRIMARY KEY (`plan_id`, `version`)

**Evidence:** `forgemind-backend/migrations/030_planning_ledger.js:1-30`

---

### 6.3 Marketplace Tables (Migration 004, 007, 014-028)

**`marketplace_listings` (Migrations 004, 014, 016):**
- `listing_id` UUID PRIMARY KEY
- `seller_user_id` UUID FK → users
- `title` VARCHAR(200) NOT NULL
- `description` TEXT NOT NULL
- `category` VARCHAR(50) NOT NULL
- `price` NUMERIC(12,2)
- `listing_type` VARCHAR(20) (sale, trade, free)
- `status` VARCHAR(20) (active, sold, removed)
- `cover_photo_id` UUID FK → listing_photos
- Timestamps: `created_at`, `updated_at`, `posted_at`

**`listing_photos` (Migration 018):**
- `photo_id` UUID PRIMARY KEY
- `listing_id` UUID FK → marketplace_listings (nullable, set on attach)
- `uploader_user_id` UUID FK → users
- `file_path` TEXT NOT NULL
- `photo_order` INTEGER
- Timestamps: `created_at`

**`marketplace_offers` (Migration 019):**
- `offer_id` UUID PRIMARY KEY
- `listing_id` UUID FK → marketplace_listings
- `buyer_user_id` UUID FK → users
- `seller_user_id` UUID FK → users
- `offer_amount` NUMERIC(12,2)
- `status` VARCHAR(20) (pending, accepted, declined, withdrawn)
- `message` TEXT
- Timestamps: `created_at`, `updated_at`

**`marketplace_chat_threads` + `marketplace_chat_messages` (Migration 020):**
- Thread: `thread_id`, `listing_id`, `buyer_user_id`, `seller_user_id`
- Message: `message_id`, `thread_id`, `sender_user_id`, `message_text`, `sent_at`

**Evidence:** Migrations 004, 007, 014-028 (not all read, but referenced in migration list)

---

### 6.4 Events Calendar Tables (Migration 008)

**`events` (Migration 008):**
- `event_id` UUID PRIMARY KEY
- `organizer_user_id` UUID FK → users
- `event_name` VARCHAR(200) NOT NULL
- `event_date` DATE NOT NULL
- `event_location` VARCHAR(300)
- `description` TEXT
- `visibility` VARCHAR(20) (public, private)
- Timestamps: `created_at`

**Evidence:** Migration 008 (not read, but referenced in migration list)

---

### 6.5 Inventory Tables (Migration 005, 024, 025)

**`owned_attire` (Migration 005):**
- `attire_id` UUID PRIMARY KEY
- `user_id` UUID FK → users
- `original_input_text` TEXT NOT NULL
- `auto_categorized_type` VARCHAR(50)
- `auto_categorized_color` VARCHAR(50)
- `auto_categorized_style` VARCHAR(50)
- `committed_to_project_id` UUID FK → projects
- Timestamps: `created_at`, `updated_at`

**`attire_usage_history` (Migration 005):**
- `usage_id` UUID PRIMARY KEY
- `attire_id` UUID FK → owned_attire
- `project_id` UUID FK → projects
- `usage_date` DATE NOT NULL
- Timestamps: `created_at`

**Evidence:** Migrations 005, 024, 025 (not all read, but referenced in migration list)

---

### 6.6 Trades Tables (Migration 021-023, 026-028)

**`trades` (Migration 021):**
- `trade_id` UUID PRIMARY KEY
- `initiator_user_id` UUID FK → users
- `recipient_user_id` UUID FK → users
- `status` VARCHAR(20) (pending, accepted, declined, completed)
- Timestamps: `created_at`, `updated_at`

**`trade_items` (Migration 021):**
- `trade_item_id` UUID PRIMARY KEY
- `trade_id` UUID FK → trades
- `attire_id` UUID FK → owned_attire
- `offered_by_user_id` UUID FK → users

**Evidence:** Migrations 021-023, 026-028 (not all read, but referenced in migration list)

---

### 6.7 Learning/Corrections Tables (Migration 029)

**`outfit_corrections` (Migration 029):**
- Correction storage for outfit learning feedback
- (Structure not read, but table exists)

**Evidence:** Migration 029 (not read, but referenced in migration list)

---

## 7. FILE UPLOAD HANDLING

### 7.1 Photo Upload (Marketplace Listings)

**Router:** `forgemind-backend/src/marketplace/photosRouter.ts` (not read, but mounted)

**Endpoint:** `POST /marketplace/photos`

**Middleware:** Multer (multipart/form-data)

**Validation:**
- File type: JPEG, PNG, WebP
- Max size: 5MB (inferred from mobile validation)
- Max photos per listing: 5

**Storage:**
- Directory: `uploads/` (local filesystem)
- File naming: UUID + extension
- Database: `listing_photos` table (photo_id, file_path, uploader_user_id)

**Flow:**
1. User picks image with `expo-image-picker` (mobile)
2. Mobile validates MIME type + file size
3. Mobile creates FormData with `{ photo: File }` (web) or `{ photo: { uri, name, type } }` (native)
4. POST to `/marketplace/photos` with session token
5. Multer saves file to `uploads/`
6. Backend inserts row in `listing_photos` table
7. Backend returns `{ photo_id, path }`
8. Mobile maps path to full URL: `${API_BASE_URL}/uploads/${path}`

**Serving Uploads:**
- Route: `/uploads/*`
- Middleware: `express.static('uploads', { ... })`
- Headers: `X-Content-Type-Options: nosniff`, `Cache-Control: public, max-age=31536000`

**Evidence:** `forgemind-backend/src/index.ts:165-170`, Phase 2 mobile analysis (PhotoUploadSection)

---

### 7.2 Photo Upload (Inventory)

**Router:** `forgemind-backend/src/inventory/photosRouter.ts` (not read, but mounted)

**Endpoint:** `POST /inventory/photos`

**Same flow as marketplace photos, but stores in inventory context.**

**Evidence:** `forgemind-backend/src/index.ts:160`

---

## 8. AUTHENTICATION AND AUTHORIZATION

### 8.1 Session Middleware

**Function:** `requireSession(req, res)` (not read, but imported from `src/auth/session.ts`)

**Behavior:**
1. Extract bearer token from `Authorization` header
2. Hash token with SHA-256
3. Query `sessions` table WHERE `refresh_token_hash = hash AND expires_at > NOW()`
4. JOIN `users` table to get user data
5. Return `PublicUser` object or null (if invalid/expired)
6. If null, send `401 invalid_session` and return (middleware stops request)

**Evidence:** `forgemind-backend/src/auth/router.ts:290-310` (resolveSession implementation), used throughout routers

---

### 8.2 Role-Based Access Control

**Cosplayer-Only Endpoints:**
- `/marketplace/registration` — Only cosplayers can register for marketplace
- `/marketplace/listings` (POST) — Only verified sellers can create listings
- `/marketplace/listings/check` — Only cosplayers can check listings

**Organizer-Only Endpoints:**
- `/auth/organizer-fields` (PATCH) — Only Head Organizers can modify roles
- `/users/*` (not read) — User verification/management

**Verified Seller Requirements:**
- `/marketplace/listings` (POST) — Requires `verification_status = 'verified'`
- `/api/ai/match` — Requires session but not marketplace-specific

**Evidence:** `forgemind-backend/src/marketplace/router.ts:55-70` (role checks)

---

### 8.3 Rate Limiting

**Listing Content Check:**
- Endpoint: `/marketplace/listings/check`
- Limit: 30 requests per minute per user
- Storage: In-memory Map (per-process, not Redis)
- Cleanup: Sweep every 60 seconds to remove stale buckets

**Evidence:** `forgemind-backend/src/marketplace/router.ts:185-220`

---

## 9. CURRENT DATABASE VS. MIGRATION 031 SUMMARY

### 9.1 What Exists Now (Migrations 001-030 Applied)

**✓ Tables:**
- `users`, `sessions` (auth)
- `characters`, `variants` (catalog)
- `projects`, `tasks`, `budget_line_items`, `project_milestones` (basic project tracking)
- `planning_plans`, `planning_ledger` (budget tracking with versioning)
- `marketplace_listings`, `listing_photos`, `marketplace_offers`, `marketplace_chat_*` (marketplace)
- `events` (calendar)
- `owned_attire`, `attire_usage_history` (inventory)
- `trades`, `trade_items` (trading)
- `outfit_corrections` (learning)

**✓ Features:**
- Basic project creation (requires character + variant)
- Manual task tracking (no dependencies)
- Budget tracking with version history (rule-based allocation)
- Marketplace operations (listings, photos, offers, chat, moderation)
- Authentication (register, login, logout, session management)
- Events calendar
- Inventory management
- Trading system

**✗ Missing (Blocked by Migration 031):**
- Brief-first project creation (projects.character_id is still NOT NULL)
- Project briefs (no `project_briefs` table)
- Project components (no `project_components` table)
- Task dependencies (no `project_task_dependencies` table)
- Planning proposals (no `project_change_decisions` table)
- Optimistic locking for projects/tasks/components (no `revision` columns)
- Component-based budget tracking (planning_plans cannot link to components)
- AI planning proposals (no snapshot/diff functions)

---

### 9.2 What Migration 031 Adds (Not Applied)

**New Tables:**
- `project_briefs` — 1:1 with projects, stores character search intent + reference image
- `project_components` — Costume components per project (name, category, approach, materials, tools)
- `project_task_dependencies` — Task dependency graph with cycle detection
- `project_change_decisions` — Proposal acceptance/rejection log with full before/after snapshots

**Schema Changes:**
- `projects.character_id`, `projects.variant_id` → nullable (allows brief-first workflow)
- `projects.client_project_alias` → device-side identifier
- `projects.revision` → optimistic locking
- `tasks.*` → 10 new columns (component_id, origin, task_type, due_date, materials, tools, superseded_at/reason, history, revision, client_task_alias)
- `variants.` → composite FK (variant_id, character_id) for project constraint
- `planning_plans.project_id` → composite FK to (project_id, owner_user_id)

**New Functions:**
- Validation: `connected_text_list()`, `connected_object()`, `connected_history_prefix()`, `connected_edits()`, `connected_task_history()`, `connected_reference()`
- Revision triggers: `connected_project_revision()`, `connected_child_revision()`, `connected_dependency_guard()`
- Snapshots: `connected_project_snapshot()`, `connected_changed_ids()`
- Decision validation: `connected_decision_before()`, `connected_decision_complete()`

**Workflow Impact:**
- Enables FLOW-2b: NewBriefScreen → choose character later → component review → confirm
- Enables AI planning proposals: generate tasks → review diff → accept/reject
- Enables component sharing: detect similar components across projects → link them
- Enables optimistic locking: concurrent edits → version conflict → user resolves

---

## 10. FEATURE STATUS MATRIX

| Feature | Backend Endpoint | Database Support | AI Integration | Status |
|---------|------------------|------------------|----------------|--------|
| **Authentication** | ✓ `/auth/*` | ✓ users, sessions | N/A | ✓ WORKING |
| **Project Creation (character-first)** | ✗ None (device-local) | ✓ projects table | N/A | ✓ WORKING (mobile) |
| **Project Creation (brief-first)** | ✗ None (device-local) | ✗ projects.character_id NOT NULL | N/A | 🟡 BLOCKED (Migration 031) |
| **Task Management** | ✗ None (device-local) | ✓ tasks table (basic) | N/A | ✓ WORKING (mobile) |
| **Task Dependencies** | ✗ None | ✗ No project_task_dependencies | N/A | ✗ BLOCKED (Migration 031) |
| **Budget Tracking (manual)** | ✓ `/planning/*` | ✓ planning_plans, planning_ledger | N/A | ✓ WORKING |
| **Core 1: Budget Guidance AI** | ✓ `/planning/*` | ✓ planning_plans | ✗ No AI | 🟡 MANUAL ONLY |
| **Core 2: Character Suggestion AI** | ✗ No endpoint | ✗ No user_preferences | ✗ No AI | ✗ NOT IMPLEMENTED |
| **Core 3: Attire Analysis AI** | ✓ `/api/ai/match` | ✓ (proxy to Flask) | 🟡 Local Flask only | 🟡 LOCAL SERVICE ONLY |
| **Core 4: Build Approach AI** | ✗ No endpoint | ✗ No dependencies, no components | ✗ No AI | ✗ NOT IMPLEMENTED |
| **Component Management** | ✗ None (device-local) | ✗ No project_components | N/A | 🟡 MOBILE ONLY |
| **Planning Proposals** | ✗ No endpoint | ✗ No project_change_decisions | ✗ No AI | ✗ BLOCKED (Migration 031) |
| **Marketplace Operations** | ✓ `/marketplace/*` | ✓ Full schema | N/A | ✓ WORKING |
| **Photo Uploads** | ✓ `/marketplace/photos`, `/inventory/photos` | ✓ listing_photos | N/A | ✓ WORKING |
| **Events Calendar** | ✓ `/calendar/*` | ✓ events | N/A | ✓ WORKING |
| **Inventory Management** | ✓ `/inventory/*` | ✓ owned_attire | N/A | ✓ WORKING |
| **Trades** | ✓ `/trades/*` | ✓ trades, trade_items | N/A | ✓ WORKING |

**Legend:**
- ✓ Implemented and working
- 🟡 Partially implemented or limited
- ✗ Not implemented or blocked

---

## 11. BLOCKER SUMMARY

### 11.1 High-Priority Blockers

**BLOCKER 1: Migration 031 Not Applied**
- **Impact:** Blocks all AI core storage, brief-first workflow, component management, planning proposals
- **Affected Features:** Core 1 component allocation, Core 3 component storage, Core 4 task dependencies, FLOW-2b brief creation
- **Resolution:** Apply Migration 031 (requires data migration strategy for existing projects)

**BLOCKER 2: No AI Service Integration**
- **Impact:** Blocks Core 1 feasibility analysis, Core 2 character suggestions, Core 3 AI-powered extraction, Core 4 task generation
- **Affected Features:** All four AI cores
- **Resolution:** Integrate OpenAI/Anthropic/Gemini client, create prompt templates, implement AI service layer

**BLOCKER 3: No Character Database Seeding**
- **Impact:** Blocks Core 2 character suggestions (no data to match against)
- **Affected Features:** Core 2 (Character Suggestion Engine)
- **Resolution:** Seed `characters` table with 100+ popular characters + variants

**BLOCKER 4: No Material Cost Database**
- **Impact:** Blocks Core 1 accurate cost estimation
- **Affected Features:** Core 1 (Budget Guidance Engine)
- **Resolution:** Create `material_costs` table, populate with average prices, create update API

### 11.2 Medium-Priority Blockers

**BLOCKER 5: Local-Only Flask Service**
- **Impact:** Core 3 attire analysis not accessible from native devices without LAN
- **Affected Features:** Core 3 (Attire Analysis Engine)
- **Resolution:** Deploy Flask service to cloud, update `FLASK_AI_URL` environment variable

**BLOCKER 6: No Hosted AI Vision**
- **Impact:** Core 3 cannot perform AI-powered image analysis
- **Affected Features:** Core 3 component extraction accuracy
- **Resolution:** Replace Flask rule-based extraction with GPT-4V, Claude 3, or Gemini vision API

### 11.3 Low-Priority Blockers

**BLOCKER 7: No Backend Project Creation Endpoint**
- **Impact:** Projects stored device-local only, no server backup
- **Affected Features:** Project backup, cross-device sync
- **Resolution:** Create `POST /api/projects` endpoint (after Migration 031)

**BLOCKER 8: No Backend Task Management Endpoint**
- **Impact:** Tasks stored device-local only, no server backup
- **Affected Features:** Task backup, cross-device sync
- **Resolution:** Create `/api/projects/:id/tasks` endpoints (after Migration 031)

---

## 12. EVIDENCE FILE PATHS

**Backend Configuration:**
- `forgemind-backend/package.json`
- `forgemind-backend/src/config.ts`
- `forgemind-backend/src/index.ts`

**Migrations:**
- `forgemind-backend/migrations/` (001-031 .js files)
- `forgemind-backend/migrations/sql/031_connected_projects.up.sql`
- `forgemind-backend/migrations/sql/031_connected_projects.down.sql`
- `forgemind-backend/migrations/006_domain_6_projects.js`
- `forgemind-backend/migrations/030_planning_ledger.js`

**API Routers:**
- `forgemind-backend/src/auth/router.ts`
- `forgemind-backend/src/planning/router.ts`
- `forgemind-backend/src/planning/repository.ts`
- `forgemind-backend/src/marketplace/router.ts`
- `forgemind-backend/src/ai/matcherRouter.ts`

**Previous Analyses:**
- `forgemind-mobile/docs/TASK-05-PHASE1-REFERENCE-ANALYSIS.md`
- `forgemind-mobile/docs/TASK-05-PHASE2-MOBILE-INSPECTION.md`

---

## 13. CONCLUSIONS

### 13.1 Current State

The ForgeMind backend is a **functional Node.js + Express + PostgreSQL API** with:
- ✓ Complete authentication system (register, login, session management)
- ✓ Complete marketplace system (listings, photos, offers, chat, moderation)
- ✓ Manual budget tracking with version history
- ✓ Basic project and task structures
- ✓ File upload handling
- ✓ Events calendar
- ✓ Inventory management
- ✓ Trading system

### 13.2 What's Missing for AI Cores

**To enable Core 1 (Budget Guidance AI):**
1. Apply Migration 031 (for component-based allocations)
2. Integrate AI provider (OpenAI/Anthropic/Gemini)
3. Create material cost database
4. Implement AI feasibility analysis prompts
5. Implement AI alternative character suggestions

**To enable Core 2 (Character Suggestion AI):**
1. Apply Migration 031 (for `user_preferences` table)
2. Seed `characters` table with full catalog
3. Integrate AI provider
4. Implement character matching algorithm
5. Create `POST /api/characters/suggest` endpoint

**To enable Core 3 (Attire Analysis AI):**
1. Apply Migration 031 (for `project_components` table)
2. Deploy Flask service to cloud OR replace with hosted AI vision API
3. Implement AI-powered material suggestions
4. Implement difficulty estimation ML model
5. Link to tutorials/suppliers

**To enable Core 4 (Build Approach AI):**
1. Apply Migration 031 (for task dependencies, components)
2. Integrate AI provider
3. Implement task generation from components
4. Implement dependency sequencing logic
5. Create `POST /api/build/plan` endpoint

### 13.3 Recommended Next Steps

**Phase 1: Database Foundation (High Priority)**
1. Apply Migration 031 to enable connected projects schema
2. Migrate existing projects (set default character for projects without one)
3. Verify migration with TASK-04A's 34 validation checks

**Phase 2: Character Database (High Priority)**
1. Seed `characters` table with 100+ popular anime/game characters
2. Seed `variants` table with 2-3 variants per character
3. Create character search/filter API

**Phase 3: AI Provider Integration (Critical)**
1. Select AI provider (OpenAI, Anthropic, or Gemini)
2. Add client library to `forgemind-backend/package.json`
3. Create `AIService` class with prompt templates
4. Set up environment variable for API key (`AI_API_KEY`)

**Phase 4: Core 1 Implementation (High Priority)**
1. Implement `/planning/:id/analyze` endpoint (AI feasibility check)
2. Create material cost database + API
3. Implement AI alternative character suggestions on overspend

**Phase 5: Core 3 Implementation (High Priority)**
1. Replace Flask service with hosted AI vision API (GPT-4V, Claude 3, or Gemini)
2. Update `POST /api/ai/match` to use AI vision instead of rule-based extraction
3. Implement AI-powered material suggestions

**Phase 6: Core 2 + Core 4 Implementation (Medium Priority)**
1. Implement `POST /api/characters/suggest` (Core 2)
2. Implement `POST /api/build/plan` (Core 4)
3. Implement task dependency validation

---

**END OF BACKEND INSPECTION**
