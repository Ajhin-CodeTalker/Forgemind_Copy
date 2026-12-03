# TASK 05: DATABASE AND API ARCHITECTURE

**Document Version:** 1.0  
**Date:** 2025  
**Status:** Comprehensive Database and API Documentation  
**Purpose:** Authoritative specification of database schema, API endpoints, and data flow for ForgeMind system

---

## DOCUMENT CONTROL

**Source Documents:**
- TASK-05-PHASE3-BACKEND-INSPECTION.md (Backend implementation analysis)
- TASK-05-MASTER-TECHNICAL-SPECIFICATION.md (System requirements)

**Scope:** This document distinguishes EXISTING (implemented and verified) from PROPOSED (designed but not yet applied) database schema and API contracts.

---

## TABLE OF CONTENTS

1. [Current Database Schema](#1-current-database-schema)
2. [Migration 031 Analysis](#2-migration-031-analysis)
3. [Required Schema for Four AI Cores](#3-required-schema-for-four-ai-cores)
4. [Existing API Endpoints](#4-existing-api-endpoints)
5. [Required API Endpoints](#5-required-api-endpoints)
6. [API-Database Mapping](#6-api-database-mapping)
7. [Authentication & Authorization](#7-authentication--authorization)

---

## 1. CURRENT DATABASE SCHEMA

**Database:** PostgreSQL  
**Migrations Applied:** 001-030 (31 migrations designed, 30 applied)  
**Migration 031 Status:** DESIGNED BUT NOT APPLIED

### 1.1 Identity and Authentication (Migration 001)

#### `users` Table

```sql
CREATE TABLE users (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(320) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name VARCHAR(100) NOT NULL,
  
  -- User roles
  is_cosplayer BOOLEAN NOT NULL,
  is_organizer BOOLEAN NOT NULL,
  base_body_selection VARCHAR(20),
  
  -- Organizer fields
  organizer_role VARCHAR(10) CHECK (organizer_role IN ('staff', 'head')),
  head_organizer_department VARCHAR(50),
  department VARCHAR(50),
  department_verification_status VARCHAR(20),
  
  -- Marketplace fields
  marketplace_role VARCHAR(20),
  seller_display_name VARCHAR(100),
  marketplace_contact_email VARCHAR(320),
  marketplace_contact_phone VARCHAR(20),
  payout_method_label VARCHAR(50),
  payout_method_number VARCHAR(100),
  verification_status VARCHAR(20) DEFAULT 'not_submitted',
  verification_reviewed_at TIMESTAMPTZ,
  verification_reviewed_by UUID,
  verification_notes TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_verification_status ON users(verification_status);
```

**Constraints:**
- Email: Valid format, max 320 characters
- Password: bcrypt hash (12 rounds)
- Verification status: `not_submitted`, `pending`, `verified`, `revoked`

---

#### `sessions` Table

```sql
CREATE TABLE sessions (
  session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  refresh_token_hash TEXT NOT NULL,
  device_info JSONB,
  ip_address INET,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_token_hash ON sessions(refresh_token_hash);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
```

**Token Format:**
- Client receives: 256-bit random token (base64)
- Database stores: SHA-256 hash of token
- Lifetime: 30 days (configurable via `SESSION_TTL_DAYS`)

---

### 1.2 Character Catalog (Migration 003)

#### `characters` Table

```sql
CREATE TABLE characters (
  character_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_name VARCHAR(200) NOT NULL,
  source_media VARCHAR(200),
  demographic_tags JSONB,
  typical_build_complexity_rating INTEGER CHECK (typical_build_complexity_rating BETWEEN 1 AND 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_characters_name ON characters(character_name);
```

**Current Data:** 0 rows (catalog exists in mobile app only as hardcoded JSON)

---

#### `variants` Table

```sql
CREATE TABLE variants (
  variant_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES characters(character_id) ON DELETE CASCADE,
  variant_name VARCHAR(200) NOT NULL,
  outfit_description TEXT,
  reference_images JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_variants_character_id ON variants(character_id);
```

**Current Data:** 0 rows

---

### 1.3 Projects and Tasks (Migration 006)

#### `projects` Table

```sql
CREATE TABLE projects (
  project_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES characters(character_id) ON DELETE RESTRICT,
  variant_id UUID NOT NULL REFERENCES variants(variant_id) ON DELETE RESTRICT,
  project_name VARCHAR(200) NOT NULL,
  stated_budget NUMERIC(12,2),
  stated_skill_level VARCHAR(20) CHECK (stated_skill_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  start_date DATE NOT NULL,
  target_completion_date DATE,
  linked_event_id UUID REFERENCES events(event_id) ON DELETE SET NULL,
  opted_in_readiness_sharing BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'planning' CHECK (status IN ('planning', 'in-progress', 'completed', 'abandoned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_character_id ON projects(character_id);
CREATE INDEX idx_projects_status ON projects(status);
```

**BLOCKER:** `character_id` and `variant_id` are NOT NULL, preventing brief-first workflow (FLOW-2b).  
**Resolution:** Migration 031 makes these nullable.

---

#### `tasks` Table

```sql
CREATE TABLE tasks (
  task_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  task_description TEXT NOT NULL,
  task_order INTEGER NOT NULL,
  difficulty_rating INTEGER CHECK (difficulty_rating BETWEEN 1 AND 5),
  technique_tags JSONB,
  estimated_time_hours NUMERIC(5,2),
  actual_completion_date DATE,
  actual_time_spent_hours NUMERIC(5,2),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed', 'skipped')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
```

**Missing Features (added in Migration 031):**
- No `component_id` (cannot link task to costume component)
- No `origin` (cannot distinguish manual vs AI-generated tasks)
- No `task_type` (cannot categorize tasks)
- No `due_date` (cannot schedule tasks)
- No `required_materials`, `required_tools` (cannot track resource requirements)
- No `superseded_at` (cannot soft-delete regenerated tasks)
- No `history` (cannot track status changes with timestamps)
- No `revision` (no optimistic locking)

---

#### `budget_line_items` Table

```sql
CREATE TABLE budget_line_items (
  budget_line_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  item_name VARCHAR(200) NOT NULL,
  category VARCHAR(20) CHECK (category IN ('material', 'labor', 'tool', 'other')),
  planned_amount NUMERIC(12,2) NOT NULL,
  actual_amount NUMERIC(12,2) DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_budget_line_items_project_id ON budget_line_items(project_id);
```

**Note:** This table is independent of the planning ledger system (Migration 030). It stores simple budget line items without version history.

---

#### `project_milestones` Table

```sql
CREATE TABLE project_milestones (
  milestone_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  milestone_label VARCHAR(200) NOT NULL,
  target_date DATE NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_project_milestones_project_id ON project_milestones(project_id);
```

---

### 1.4 Planning Ledger (Migration 030)

#### `planning_plans` Table

```sql
CREATE TABLE planning_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(project_id) ON DELETE SET NULL,
  currency VARCHAR(3) NOT NULL,
  budget_total BIGINT NOT NULL CHECK (budget_total >= 0),
  contingency BIGINT NOT NULL CHECK (contingency >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_planning_plans_owner_user_id ON planning_plans(owner_user_id);
CREATE INDEX idx_planning_plans_project_id ON planning_plans(project_id) WHERE project_id IS NOT NULL;
```

**Budget Storage:** All amounts stored in cents (BIGINT) for precision.

**Migration 031 Adds:**
- UNIQUE INDEX `planning_plans_project_key ON (project_id)` WHERE project_id IS NOT NULL
- FOREIGN KEY `(project_id, owner_user_id)` → `projects(project_id, user_id)` ON DELETE SET NULL

---

#### `planning_ledger` Table

```sql
CREATE TABLE planning_ledger (
  plan_id UUID NOT NULL REFERENCES planning_plans(id) ON DELETE CASCADE,
  version BIGINT NOT NULL CHECK (version > 0),
  kind TEXT NOT NULL,
  before_state JSONB,
  after_state JSONB NOT NULL,
  reason TEXT NOT NULL,
  actor_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (plan_id, version)
);

CREATE INDEX idx_planning_ledger_plan_id ON planning_ledger(plan_id);
```

**Entry Types (`kind`):**
- `create` — Initial plan creation (before_state is null)
- `spend` — Record expense
- `plan_edit` — Change ceiling or confirmed price
- `rebalance_accept` — Accept rebalancing proposal
- `raise_total` — Increase project budget
- `accept_overspend` — Allow component to exceed ceiling
- `undo` — Restore previous version (business state reverts, version advances)

**State Schema (JSONB):**
```typescript
{
  slots: {
    [slotName: string]: {
      ceiling: number,           // Max spending for this component (cents)
      confirmed_price: number,   // Known price (cents)
      actual: number,            // Actual spending (cents)
      owned: boolean             // User already owns this
    }
  },
  unallocated_contingency: number,  // Remaining reserve (cents)
  project_costs: Array<{
    name: string,
    amount: number               // cents
  }>
}
```

---

### 1.5 Marketplace (Migrations 004, 007, 014-028)

#### `marketplace_listings` Table

```sql
CREATE TABLE marketplace_listings (
  listing_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  price NUMERIC(12,2),
  listing_type VARCHAR(20) NOT NULL CHECK (listing_type IN ('sale', 'trade', 'free')),
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'sold', 'removed')),
  cover_photo_id UUID REFERENCES listing_photos(photo_id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  posted_at TIMESTAMPTZ
);

CREATE INDEX idx_marketplace_listings_seller_user_id ON marketplace_listings(seller_user_id);
CREATE INDEX idx_marketplace_listings_status ON marketplace_listings(status);
CREATE INDEX idx_marketplace_listings_category ON marketplace_listings(category);
```

---

#### `listing_photos` Table

```sql
CREATE TABLE listing_photos (
  photo_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID REFERENCES marketplace_listings(listing_id) ON DELETE CASCADE,
  uploader_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  photo_order INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_listing_photos_listing_id ON listing_photos(listing_id);
CREATE INDEX idx_listing_photos_uploader_user_id ON listing_photos(uploader_user_id);
```

**Storage:** Files stored in `uploads/` directory on backend filesystem.  
**Max Photos:** 5 per listing.

---

#### `marketplace_offers` Table

```sql
CREATE TABLE marketplace_offers (
  offer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listings(listing_id) ON DELETE CASCADE,
  buyer_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  seller_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  offer_amount NUMERIC(12,2),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'withdrawn')),
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_marketplace_offers_listing_id ON marketplace_offers(listing_id);
CREATE INDEX idx_marketplace_offers_buyer_user_id ON marketplace_offers(buyer_user_id);
CREATE INDEX idx_marketplace_offers_seller_user_id ON marketplace_offers(seller_user_id);
```

---

#### `marketplace_chat_threads` Table

```sql
CREATE TABLE marketplace_chat_threads (
  thread_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES marketplace_listings(listing_id) ON DELETE CASCADE,
  buyer_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  seller_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (listing_id, buyer_user_id)
);
```

---

#### `marketplace_chat_messages` Table

```sql
CREATE TABLE marketplace_chat_messages (
  message_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id UUID NOT NULL REFERENCES marketplace_chat_threads(thread_id) ON DELETE CASCADE,
  sender_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_marketplace_chat_messages_thread_id ON marketplace_chat_messages(thread_id);
```

---

### 1.6 Inventory (Migrations 005, 024, 025)

#### `owned_attire` Table

```sql
CREATE TABLE owned_attire (
  attire_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  original_input_text TEXT NOT NULL,
  auto_categorized_type VARCHAR(50),
  auto_categorized_color VARCHAR(50),
  auto_categorized_style VARCHAR(50),
  committed_to_project_id UUID REFERENCES projects(project_id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_owned_attire_user_id ON owned_attire(user_id);
CREATE INDEX idx_owned_attire_committed_to_project_id ON owned_attire(committed_to_project_id);
```

**Auto-Categorization:** Powered by OpenAI Vision API (optional) or manual entry.

---

#### `attire_usage_history` Table

```sql
CREATE TABLE attire_usage_history (
  usage_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attire_id UUID NOT NULL REFERENCES owned_attire(attire_id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  usage_date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_attire_usage_history_attire_id ON attire_usage_history(attire_id);
CREATE INDEX idx_attire_usage_history_project_id ON attire_usage_history(project_id);
```

---

### 1.7 Events Calendar (Migration 008)

#### `events` Table

```sql
CREATE TABLE events (
  event_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  event_name VARCHAR(200) NOT NULL,
  event_date DATE NOT NULL,
  event_location VARCHAR(300),
  description TEXT,
  visibility VARCHAR(20) DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_event_date ON events(event_date);
CREATE INDEX idx_events_organizer_user_id ON events(organizer_user_id);
```

---

### 1.8 Trades System (Migrations 021-023, 026-028)

#### `trades` Table

```sql
CREATE TABLE trades (
  trade_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  initiator_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  recipient_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trades_initiator_user_id ON trades(initiator_user_id);
CREATE INDEX idx_trades_recipient_user_id ON trades(recipient_user_id);
```

---

#### `trade_items` Table

```sql
CREATE TABLE trade_items (
  trade_item_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trade_id UUID NOT NULL REFERENCES trades(trade_id) ON DELETE CASCADE,
  attire_id UUID NOT NULL REFERENCES owned_attire(attire_id) ON DELETE CASCADE,
  offered_by_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE INDEX idx_trade_items_trade_id ON trade_items(trade_id);
```

---

### 1.9 Learning and Corrections (Migration 029)

#### `outfit_corrections` Table

```sql
CREATE TABLE outfit_corrections (
  correction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  original_extraction JSONB NOT NULL,
  user_corrections JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_outfit_corrections_user_id ON outfit_corrections(user_id);
```

**Purpose:** Store user feedback on AI outfit extraction for model improvement.

---

### 1.10 Database Relationships Diagram (Text-Based)

```
users
  ├─> sessions (1:N)
  ├─> projects (1:N)
  │     ├─> tasks (1:N)
  │     ├─> budget_line_items (1:N)
  │     ├─> project_milestones (1:N)
  │     └─> planning_plans (1:1 optional)
  │           └─> planning_ledger (1:N versions)
  ├─> marketplace_listings (1:N)
  │     ├─> listing_photos (1:N, max 5)
  │     ├─> marketplace_offers (1:N)
  │     └─> marketplace_chat_threads (1:N)
  │           └─> marketplace_chat_messages (1:N)
  ├─> owned_attire (1:N)
  │     └─> attire_usage_history (1:N)
  ├─> trades (1:N as initiator, 1:N as recipient)
  │     └─> trade_items (1:N)
  └─> events (1:N as organizer)

characters
  ├─> variants (1:N)
  ├─> projects (1:N)

variants
  └─> projects (1:N)

events
  └─> projects (1:N via linked_event_id)
```

---

### 1.11 Data Ownership Model

**User-Scoped Data:**
- Projects, tasks, budgets → owned by `user_id`
- Marketplace listings → owned by `seller_user_id`
- Owned attire → owned by `user_id`
- Sessions → belong to `user_id`

**Global Data:**
- Characters, variants → shared catalog (no user ownership)
- Events → created by organizers, publicly discoverable

**Access Control:**
- Users can only read/write their own projects, tasks, budgets
- Marketplace listings visible to all verified users
- Chat threads require participation (buyer or seller)
- Planning plans owned by `owner_user_id`, optionally linked to project

---

## 2. MIGRATION 031 ANALYSIS

**File:** `forgemind-backend/migrations/031_connected_projects.js`  
**SQL Files:**
- `migrations/sql/031_connected_projects.up.sql` (464 lines)
- `migrations/sql/031_connected_projects.down.sql` (52 lines)

**Status:** DESIGNED IN TASK-04A, NOT APPLIED

---

### 2.1 Full Migration 031 Contents (Summary)

**New Tables:**
1. `project_briefs` (1:1 with projects)
2. `project_components` (N per project)
3. `project_task_dependencies` (task dependency graph)
4. `project_change_decisions` (planning proposal log)

**Schema Modifications:**
1. `projects` table: Add `client_project_alias`, `revision`; drop NOT NULL on `character_id`, `variant_id`
2. `tasks` table: Add 10 new columns (component_id, origin, task_type, due_date, materials, tools, superseded_at/reason, history, revision, client_task_alias)
3. `variants` table: Add composite FK (variant_id, character_id)
4. `planning_plans` table: Add composite FK to projects

**New Functions:**
- 6 validation functions
- 3 revision trigger functions
- 2 snapshot functions
- 2 decision validation triggers

---

### 2.2 Proposed Schema Changes (Migration 031)

#### NEW: `project_briefs` Table

```sql
CREATE TABLE project_briefs (
  brief_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL UNIQUE REFERENCES projects(project_id) ON DELETE CASCADE,
  owner_user_id UUID NOT NULL,
  client_brief_alias VARCHAR(160),
  character_name VARCHAR(200),
  character_description TEXT CHECK (LENGTH(character_description) <= 16384),
  tools JSONB NOT NULL DEFAULT '[]',
  available_resources JSONB NOT NULL DEFAULT '[]',
  preferences JSONB NOT NULL DEFAULT '[]',
  reference_metadata JSONB,
  review_status TEXT NOT NULL DEFAULT 'draft' CHECK (review_status IN ('draft', 'confirmed')),
  review_metadata JSONB,
  revision BIGINT NOT NULL DEFAULT 1 CHECK (revision > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  FOREIGN KEY (project_id, owner_user_id) 
    REFERENCES projects(project_id, user_id) ON DELETE CASCADE,
  
  CHECK (client_brief_alias ~ '^[a-zA-Z0-9_:-]{1,160}$'),
  UNIQUE (owner_user_id, client_brief_alias) WHERE client_brief_alias IS NOT NULL
);

-- Validation constraint: tools/resources/preferences arrays
ALTER TABLE project_briefs 
  ADD CONSTRAINT project_briefs_tools_check 
  CHECK (connected_text_list(tools, 20, 100));

ALTER TABLE project_briefs 
  ADD CONSTRAINT project_briefs_resources_check 
  CHECK (connected_text_list(available_resources, 50, 200));

ALTER TABLE project_briefs 
  ADD CONSTRAINT project_briefs_preferences_check 
  CHECK (connected_text_list(preferences, 20, 200));

ALTER TABLE project_briefs 
  ADD CONSTRAINT project_briefs_reference_check 
  CHECK (reference_metadata IS NULL OR connected_reference(reference_metadata));
```

**Purpose:** Store user's initial planning intent before character selection.

**JSONB Schemas:**

**tools:** `["sewing machine", "heat gun", "airbrush"]` (max 20 items, 100 chars each)

**available_resources:** `["blue fabric 2m", "foam scraps", "old wig"]` (max 50 items, 200 chars each)

**preferences:** `["avoid wigs", "prefer fabric over foam"]` (max 20 items, 200 chars each)

**reference_metadata:**
```json
{
  "storage": "s3" | "local",
  "mime_type": "image/jpeg",
  "width": 1920,
  "height": 1080,
  "sha256": "abc123..."
}
```

---

#### NEW: `project_components` Table

```sql
CREATE TABLE project_components (
  component_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  client_component_alias VARCHAR(160),
  component_name VARCHAR(200) NOT NULL,
  description TEXT CHECK (LENGTH(description) <= 16384),
  category VARCHAR(30),
  ownership_status TEXT NOT NULL CHECK (ownership_status IN ('owned', 'missing')),
  approach TEXT CHECK (approach IN ('MAKE', 'BUY', 'ALTER', 'COMMISSION')),
  materials JSONB NOT NULL DEFAULT '[]',
  tools JSONB NOT NULL DEFAULT '[]',
  user_corrections JSONB NOT NULL DEFAULT '[]',
  review_status TEXT NOT NULL DEFAULT 'draft' CHECK (review_status IN ('draft', 'confirmed')),
  revision BIGINT NOT NULL DEFAULT 1 CHECK (revision > 0),
  removed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  CHECK (client_component_alias ~ '^[a-zA-Z0-9_:-]{1,160}$'),
  UNIQUE (project_id, client_component_alias) WHERE client_component_alias IS NOT NULL AND removed_at IS NULL,
  UNIQUE (component_id, project_id)
);

-- Validation constraints
ALTER TABLE project_components 
  ADD CONSTRAINT project_components_materials_check 
  CHECK (connected_text_list(materials, 30, 200));

ALTER TABLE project_components 
  ADD CONSTRAINT project_components_tools_check 
  CHECK (connected_text_list(tools, 20, 100));

ALTER TABLE project_components 
  ADD CONSTRAINT project_components_corrections_check 
  CHECK (connected_edits(user_corrections));
```

**JSONB Schemas:**

**materials:** `["blue cotton fabric 2m", "interfacing", "invisible zipper 20cm"]` (max 30 items, 200 chars each)

**tools:** `["sewing machine", "iron", "scissors"]` (max 20 items, 100 chars each)

**user_corrections:** Append-only edit history
```json
[
  {
    "timestamp": "2025-01-15T10:30:00Z",
    "field": "materials",
    "before": ["blue fabric"],
    "after": ["blue cotton fabric 2m", "interfacing"],
    "reason": "Added specific fabric type and quantity"
  }
]
```

---

#### NEW: `project_task_dependencies` Table

```sql
CREATE TABLE project_task_dependencies (
  project_id UUID NOT NULL,
  task_id UUID NOT NULL,
  depends_on_task_id UUID NOT NULL,
  
  PRIMARY KEY (task_id, depends_on_task_id),
  
  FOREIGN KEY (task_id, project_id) 
    REFERENCES tasks(task_id, project_id) ON DELETE CASCADE,
  FOREIGN KEY (depends_on_task_id, project_id) 
    REFERENCES tasks(task_id, project_id) ON DELETE CASCADE,
  
  CHECK (task_id <> depends_on_task_id)
);

CREATE INDEX idx_project_task_dependencies_project_id 
  ON project_task_dependencies(project_id);
CREATE INDEX idx_project_task_dependencies_task_id 
  ON project_task_dependencies(task_id);
CREATE INDEX idx_project_task_dependencies_depends_on 
  ON project_task_dependencies(depends_on_task_id);

-- Trigger: Detect cyclic dependencies
CREATE TRIGGER task_dependency_guard
  BEFORE INSERT OR UPDATE ON project_task_dependencies
  FOR EACH ROW
  EXECUTE FUNCTION connected_dependency_guard();
```

**Purpose:** Define task execution order (e.g., "Buy fabric" must complete before "Cut pattern").

**Cycle Detection:** Trigger prevents circular dependencies using graph traversal.

---

#### NEW: `project_change_decisions` Table

```sql
CREATE TABLE project_change_decisions (
  decision_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id VARCHAR(160) NOT NULL,
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  actor_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  affected_component_ids JSONB NOT NULL DEFAULT '[]',
  affected_task_ids JSONB NOT NULL DEFAULT '[]',
  previous_values JSONB NOT NULL,
  proposed_values JSONB NOT NULL,
  reason TEXT CHECK (LENGTH(reason) <= 2000),
  base_project_revision BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('accepted', 'rejected')),
  decided_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE (project_id, proposal_id)
);

CREATE INDEX idx_project_change_decisions_project_id 
  ON project_change_decisions(project_id);

-- Triggers: Validate proposal structure and lock project
CREATE TRIGGER decision_before
  BEFORE INSERT ON project_change_decisions
  FOR EACH ROW
  EXECUTE FUNCTION connected_decision_before();

CREATE TRIGGER decision_complete
  AFTER INSERT ON project_change_decisions
  FOR EACH ROW
  EXECUTE FUNCTION connected_decision_complete();
```

**Purpose:** Log all AI planning proposals (accepted/rejected) with full before/after snapshots.

**JSONB Schemas:**

**affected_component_ids:** `["uuid1", "uuid2"]` (array of component UUIDs)

**affected_task_ids:** `["uuid3", "uuid4"]` (array of task UUIDs)

**previous_values / proposed_values:** Full project snapshot (output of `connected_project_snapshot()`)
```json
{
  "project": { "project_id": "...", "revision": 5, ... },
  "brief": { "brief_id": "...", "character_name": "...", ... },
  "components": [
    { "component_id": "...", "component_name": "Wig", ... }
  ],
  "tasks": [
    { "task_id": "...", "task_description": "Buy wig", ... }
  ],
  "dependencies": [
    { "task_id": "uuid3", "depends_on_task_id": "uuid4" }
  ]
}
```

---

### 2.3 Why Migration 031 Remains Unapplied

**From TASK-04A Analysis:**

1. **Scope Boundary:** TASK-04A was design and validation, not implementation
2. **Breaking Changes:** Dropping NOT NULL on `projects.character_id` requires data migration strategy for existing rows
3. **Feature Dependencies:** Mobile FLOW-2b (brief-first) not implemented when TASK-04A completed
4. **AI Core Readiness:** No AI services integrated yet — applying schema before AI would create unused tables

**Current Decision:** Wait until AI Core 1/2/4 implementation begins, then apply Migration 031 as first step.

---

### 2.4 Impact Analysis

**BLOCKED Features (Cannot Implement Without Migration 031):**

1. **FLOW-2b Brief-First Workflow:**
   - Cannot create project without character (character_id NOT NULL)
   - Cannot store user's initial planning intent (no project_briefs table)

2. **Core 1: Budget Guidance AI:**
   - Cannot track component-based budget allocation (no project_components table)
   - Cannot store planning proposals (no project_change_decisions table)

3. **Core 3: Attire Analysis AI:**
   - Cannot store extracted components (no project_components table)
   - Cannot track user corrections to AI extraction (user_corrections field missing)

4. **Core 4: Build Approach AI:**
   - Cannot generate task dependencies (no project_task_dependencies table)
   - Cannot distinguish AI-generated from manual tasks (no tasks.origin field)
   - Cannot soft-delete regenerated tasks (no tasks.superseded_at field)

5. **Optimistic Locking:**
   - Cannot detect concurrent edits (no revision fields)
   - Risk of lost updates in multi-device scenarios

**WORKS Without Migration 031:**
- Basic project creation (character-first)
- Manual task management (no dependencies)
- Planning ledger budget tracking (component-agnostic)
- All marketplace operations
- All authentication operations

---

## 3. REQUIRED SCHEMA FOR FOUR AI CORES

### 3.1 Core 1: Budget Guidance Engine

**Existing Tables (SUFFICIENT):**
- ✅ `planning_plans` — Budget storage
- ✅ `planning_ledger` — Version history

**Required Tables (MISSING — Migration 031):**
- ❌ `project_components` — Component-based budget allocation
- ❌ `project_change_decisions` — Rebalancing proposals

**PROPOSED: New Table for Material Cost Database**

```sql
CREATE TABLE material_costs (
  material_cost_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  material_name VARCHAR(200) NOT NULL,
  material_category VARCHAR(50) NOT NULL,
  unit VARCHAR(20) NOT NULL, -- 'meter', 'yard', 'piece', 'liter'
  currency VARCHAR(3) NOT NULL DEFAULT 'USD',
  min_price_cents BIGINT NOT NULL,
  avg_price_cents BIGINT NOT NULL,
  max_price_cents BIGINT NOT NULL,
  source VARCHAR(100), -- 'amazon', 'joann', 'community_average'
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_material_costs_name ON material_costs(material_name);
CREATE INDEX idx_material_costs_category ON material_costs(material_category);
```

**Purpose:** Enable AI to estimate costs for materials mentioned in components.

**Data Source:** Seed from web scraping (Joann, Amazon, AliExpress) or community price submissions.

---

### 3.2 Core 2: Character Suggestion Engine

**Existing Tables (EMPTY):**
- ✅ `characters` — Character catalog (0 rows, needs seeding)
- ✅ `variants` — Costume variants (0 rows, needs seeding)

**PROPOSED: New Table for User Preferences**

```sql
CREATE TABLE user_preferences (
  user_id UUID PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  preferred_genres JSONB NOT NULL DEFAULT '[]', -- ['anime', 'game', 'comic']
  skill_confidence VARCHAR(20) CHECK (skill_confidence IN ('beginner', 'intermediate', 'advanced', 'expert')),
  typical_budget_range VARCHAR(20), -- 'under_100', '100_300', '300_500', 'over_500'
  favorite_characters JSONB NOT NULL DEFAULT '[]', -- array of character_id UUIDs
  owned_tools JSONB NOT NULL DEFAULT '[]', -- ['sewing machine', 'heat gun']
  owned_materials JSONB NOT NULL DEFAULT '[]', -- ['blue fabric', 'foam']
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Purpose:** Store user preferences for AI matching algorithm.

**Alternative:** Extract preferences from `project_briefs.tools`, `project_briefs.available_resources`, and `owned_attire` instead of dedicated table.

---

### 3.3 Core 3: Attire Analysis Engine

**Existing Tables (SUFFICIENT for storage):**
- ✅ `owned_attire` — User inventory

**Required Tables (MISSING — Migration 031):**
- ❌ `project_components` — Store extracted components
- ❌ `project_components.user_corrections` — Track AI extraction corrections

**No New Tables Required** (Migration 031 sufficient)

---

### 3.4 Core 4: Build Approach Planner

**Existing Tables (INSUFFICIENT):**
- ✅ `tasks` — Basic task structure

**Required Tables (MISSING — Migration 031):**
- ❌ `project_components` — Link tasks to components
- ❌ `project_task_dependencies` — Task dependency graph
- ❌ `tasks.origin` — Distinguish AI-generated from manual tasks
- ❌ `tasks.task_type` — Categorize tasks (buy, make, style, etc.)
- ❌ `tasks.required_materials`, `tasks.required_tools` — Resource requirements
- ❌ `tasks.superseded_at` — Soft-delete regenerated tasks

**No New Tables Required** (Migration 031 sufficient)

---

### 3.5 Summary: Schema Requirements Matrix

| Core | Existing Schema | Migration 031 | New Tables Needed |
|------|----------------|---------------|-------------------|
| **Core 1: Budget Guidance** | ✅ planning_plans, planning_ledger | ❌ project_components, project_change_decisions | 🆕 material_costs |
| **Core 2: Character Suggestion** | ✅ characters, variants (empty) | ❌ project_briefs | 🆕 user_preferences (optional) |
| **Core 3: Attire Analysis** | ✅ owned_attire | ❌ project_components | None |
| **Core 4: Build Approach** | ✅ tasks (basic) | ❌ Enhanced tasks, project_components, project_task_dependencies | None |

**Conclusion:** Migration 031 is critical blocker for all four AI cores.

---

## 4. EXISTING API ENDPOINTS

**Backend Base URL:** `http://localhost:3000`  
**Flask Base URL:** `http://localhost:5000` (dev), `http://localhost:5055` (reference extraction)

### 4.1 Authentication (`/auth`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/auth/register` | POST | No | `{ email, password, display_name, is_cosplayer, is_organizer }` | `{ user, session_token, expires_at }` | ✅ Working |
| `/auth/login` | POST | No | `{ email, password }` | `{ user, session_token, expires_at }` | ✅ Working |
| `/auth/logout` | POST | Yes | `{}` | `{ ok: true }` | ✅ Working |
| `/auth/me` | GET | Yes | N/A | `{ user }` | ✅ Working |
| `/auth/organizer-fields` | PATCH | Yes (Head only) | `{ organizer_role, department }` | `{ user }` | ✅ Working |

**Request Headers:**
```
Authorization: Bearer <session_token>
Content-Type: application/json
```

**Response Codes:**
- `200` — Success
- `400` — Validation error
- `401` — Invalid session or credentials
- `403` — Insufficient permissions
- `409` — Email already exists (register)
- `503` — Database unavailable

---

### 4.2 Planning / Budget (`/planning`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/planning/` | POST | Yes | `{ budget_total, currency, skill, owned_items, locks }` | `{ plan, state, version }` | ✅ Working |
| `/planning/linked/:localId` | GET | Yes | N/A | `{ plan, state, version }` | ✅ Working |
| `/planning/:id` | GET | Yes | N/A | `{ plan, state, version }` | ✅ Working |
| `/planning/:id/history` | GET | Yes | N/A | `{ entries: [...] }` | ✅ Working |
| `/planning/:id/rebalance` | GET | Yes | N/A | `{ proposal }` | ✅ Working |
| `/planning/:id/add_expense` | POST | Yes | `{ slot, amount, reason, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/set_actual_total` | POST | Yes | `{ slot, amount, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/set_ceiling` | POST | Yes | `{ slot, ceiling, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/set_confirmed_price` | POST | Yes | `{ slot, confirmed_price, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/project_cost` | POST | Yes | `{ name, amount, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/components` | POST | Yes | `{ components, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/spend` | POST | Yes | `{ slot, amount, reason, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/plan_edit` | POST | Yes | `{ edits, reason, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/accept` | POST | Yes | `{ kind, reason, expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id/undo` | POST | Yes | `{ expected_version }` | `{ state, version }` | ✅ Working |
| `/planning/:id` | DELETE | Yes | N/A | `{ ok: true }` | ✅ Working |

**Optimistic Locking:**
- All mutation endpoints require `expected_version` in request body
- Returns `409 version_conflict` if `current.version !== expected_version`

**Overspend Detection:**
- When `actual > ceiling`, `/planning/:id` response includes `{ overspend: true, overspent_slots: [...] }`
- Client calls `/planning/:id/rebalance` to get proposal
- User chooses: rebalance, raise_total, accept_overspend, or (NOT IMPLEMENTED) cheaper_option

---

### 4.3 Marketplace (`/marketplace`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/marketplace/registration` | POST | Yes (cosplayer) | `{ seller_display_name, contact_email, contact_phone, payout_method }` | `{ registration, verification_status }` | ✅ Working |
| `/marketplace/registration/me` | GET | Yes | N/A | `{ registration, verification_status }` | ✅ Working |
| `/marketplace/listings/check` | POST | Yes (cosplayer) | `{ title, description, category }` | `{ allowed, violations }` | ✅ Working |
| `/marketplace/listings` | GET | No | `?category=...&status=active` | `{ listings }` | ✅ Working |
| `/marketplace/listings` | POST | Yes (verified) | `{ title, description, category, price, listing_type, photo_ids }` | `{ listing }` | ✅ Working |
| `/marketplace/listings/mine` | GET | Yes | N/A | `{ listings }` | ✅ Working |
| `/marketplace/listings/:id` | GET | No | N/A | `{ listing }` | ✅ Working |
| `/marketplace/listings/:id` | PUT | Yes (owner) | `{ title, description, price, status }` | `{ listing }` | ✅ Working |
| `/marketplace/listings/:id` | DELETE | Yes (owner) | N/A | `{ ok: true }` | ✅ Working |
| `/marketplace/photos` | POST | Yes | FormData `{ photo: File }` | `{ photo_id, path }` | ✅ Working |
| `/marketplace/photos/:id` | DELETE | Yes (owner) | N/A | `{ ok: true }` | ✅ Working |
| `/marketplace/offers` | POST | Yes | `{ listing_id, offer_amount, message }` | `{ offer }` | ✅ Working |
| `/marketplace/offers/:id` | GET | Yes (buyer or seller) | N/A | `{ offer }` | ✅ Working |
| `/marketplace/offers/:id` | PUT | Yes (buyer or seller) | `{ status }` | `{ offer }` | ✅ Working |
| `/marketplace/chat/:threadId` | GET | Yes (participant) | N/A | `{ messages }` | ✅ Working |
| `/marketplace/chat/:threadId` | POST | Yes (participant) | `{ message_text }` | `{ message }` | ✅ Working |

**Rate Limiting:**
- `/marketplace/listings/check`: 30 requests/minute per user

**Photo Upload:**
- Content-Type: `multipart/form-data`
- Validation: JPEG/PNG/WebP, max 5MB
- Storage: `uploads/` directory
- Serving: `GET /uploads/:path`

---

### 4.4 AI Service Proxy (`/api/ai`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/api/ai/match` | POST | Yes | `{ character_variant_id, owned_attire }` | `{ suggested_outfit, alternatives, missing_items, match_quality }` | ✅ Working (Flask proxy) |
| `/api/ai/categorize-photo` | POST | Yes | `{ image_data_url }` | `{ category, confidence }` | ✅ Working (OpenAI Vision optional) |
| `/api/ai/transcribe` | POST | Yes | FormData `{ audio: File }` | `{ transcription }` | ✅ Working (OpenAI Whisper optional) |

**Flask Proxy Behavior:**
- Backend transforms mobile format → Flask format
- Proxies to `config.flaskAiUrl` (default `http://localhost:5000`)
- Timeout: 8 seconds
- Error mapping: 404 (character not found), 503 (service unavailable), 502 (service error)

---

### 4.5 Events Calendar (`/calendar`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/calendar/events` | GET | No | `?date=...` | `{ events }` | ✅ Working (inferred) |
| `/calendar/events` | POST | Yes (organizer) | `{ event_name, event_date, event_location, description, visibility }` | `{ event }` | ✅ Working (inferred) |
| `/calendar/events/:id/rsvp` | POST | Yes | `{}` | `{ ok: true }` | ✅ Working (inferred) |

**Note:** Router not read, endpoints inferred from mount.

---

### 4.6 Inventory (`/inventory`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/inventory/items` | GET | Yes | N/A | `{ items }` | ✅ Working (inferred) |
| `/inventory/items` | POST | Yes | `{ original_input_text, auto_categorized_type, auto_categorized_color }` | `{ item }` | ✅ Working (inferred) |
| `/inventory/items/:id` | PUT | Yes | `{ ... }` | `{ item }` | ✅ Working (inferred) |
| `/inventory/items/:id` | DELETE | Yes | N/A | `{ ok: true }` | ✅ Working (inferred) |
| `/inventory/photos` | POST | Yes | FormData `{ photo: File }` | `{ photo_id, path }` | ✅ Working |

---

### 4.7 Trades (`/trades`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/trades` | POST | Yes | `{ recipient_user_id, offered_attire_ids, requested_attire_ids }` | `{ trade }` | ✅ Working (inferred) |
| `/trades/:id` | GET | Yes (participant) | N/A | `{ trade }` | ✅ Working (inferred) |
| `/trades/:id/accept` | POST | Yes (recipient) | `{}` | `{ trade }` | ✅ Working (inferred) |
| `/trades/:id/decline` | POST | Yes (recipient) | `{}` | `{ trade }` | ✅ Working (inferred) |

---

### 4.8 Health Check (`/health`)

| Endpoint | Method | Auth | Request Body | Response | Status |
|----------|--------|------|--------------|----------|--------|
| `/health` | GET | No | N/A | `{ status: "ok", database: "ok" \| "unavailable" }` | ✅ Working |

---

### 4.9 Flask AI Service (`localhost:5000`)

| Endpoint | Method | Request Body | Response | Status |
|----------|--------|--------------|----------|--------|
| `/api/characters` | GET | N/A | `{ characters }` | ✅ Working (1 character: Luck Voltia) |
| `/api/match` | POST | `{ character_variant_id, owned_items }` | `{ suggested_outfit, alternatives, missing_items, match_quality }` | ✅ Working (rule-based) |
| `/api/screen-listing` | POST | `{ title, description, category }` | `{ allowed, violations }` | ✅ Working (logistic regression) |

---

### 4.10 Flask Reference Extraction (`localhost:5055`)

| Endpoint | Method | Request Body | Response | Status |
|----------|--------|--------------|----------|--------|
| `/api/extract-reference` | POST | `{ image_data_url, character_name? }` | `{ components: [...], confidence, processing_time }` | ✅ Working (SegFormer + MediaPipe + CLIP) |

**Component Structure:**
```json
{
  "name": "Wig",
  "category": "wig",
  "description": "Spiky white hair",
  "confidence": 0.85,
  "bounding_box": { "x": 100, "y": 50, "width": 200, "height": 150 },
  "suggested_materials": ["wig fiber", "wig cap"],
  "suggested_approach": "BUY"
}
```

---

## 5. REQUIRED API ENDPOINTS

**Status:** PROPOSED (not implemented)

### 5.1 Core 1: Budget Guidance AI

#### POST `/api/budget/analyze`

**Purpose:** Analyze budget feasibility and propose initial allocation

**Request:**
```json
{
  "project_id": "uuid",
  "budget_total": 30000, // cents
  "currency": "USD",
  "character_id": "uuid",
  "variant_id": "uuid",
  "skill_level": "intermediate",
  "owned_components": ["uuid1", "uuid2"],
  "deadline_days": 60
}
```

**Response:**
```json
{
  "feasibility": "within" | "stretch" | "exceeds",
  "explanation": "This budget is sufficient for an intermediate cosplayer...",
  "component_allocations": [
    {
      "component_id": "uuid1",
      "component_name": "Wig",
      "suggested_ceiling": 5000, // cents
      "estimated_cost": 4500,
      "reasoning": "Average wig cost for this character is $40-50"
    }
  ],
  "total_estimated": 28000,
  "contingency": 2000,
  "warnings": [
    "Wig may require professional styling ($20-30 additional)"
  ]
}
```

**Priority:** HIGH (Core 1 primary endpoint)

---

#### POST `/api/budget/alternatives`

**Purpose:** Suggest cheaper alternatives when component exceeds budget

**Request:**
```json
{
  "project_id": "uuid",
  "component_id": "uuid",
  "current_cost": 8000, // cents
  "ceiling": 5000,
  "budget_remaining": 2000
}
```

**Response:**
```json
{
  "alternatives": [
    {
      "option": "Use owned black wig, style and dye",
      "estimated_cost": 1500,
      "feasibility": "within",
      "trade_offs": "Requires wig styling skills, 2-3 hours labor"
    },
    {
      "option": "Commission lower-quality wig from AliExpress",
      "estimated_cost": 3000,
      "feasibility": "within",
      "trade_offs": "Lower fiber quality, may require restyling"
    }
  ],
  "raise_total_recommendation": 3000 // suggested budget increase if no alternative accepted
}
```

**Priority:** HIGH (Core 1 overspend resolution)

---

### 5.2 Core 2: Character Suggestion AI

#### POST `/api/characters/suggest`

**Purpose:** Recommend characters matching user resources and preferences

**Request:**
```json
{
  "user_id": "uuid",
  "budget_total": 30000, // cents
  "skill_level": "intermediate",
  "deadline_days": 60,
  "owned_tools": ["sewing machine", "heat gun"],
  "owned_materials": ["blue fabric 2m", "foam scraps"],
  "owned_attire": ["uuid1", "uuid2"],
  "preferences": ["avoid wigs", "prefer fabric over foam"],
  "character_hint": "magical girl", // optional
  "reference_image": "data:image/jpeg;base64,..." // optional
}
```

**Response:**
```json
{
  "suggestions": [
    {
      "character_id": "uuid",
      "variant_id": "uuid",
      "character_name": "Sailor Moon",
      "variant_name": "Classic Uniform",
      "match_score": 0.92,
      "reasoning": "Budget sufficient, matches owned blue fabric, no wig required (your preference), intermediate difficulty",
      "estimated_cost": 25000,
      "estimated_time_hours": 40,
      "reusable_items": ["uuid1"], // owned attire IDs that can be reused
      "missing_components": [
        { "name": "Gloves", "estimated_cost": 1500 }
      ]
    }
  ]
}
```

**Priority:** HIGH (Core 2 primary endpoint)

---

### 5.3 Core 3: Attire Analysis AI (Enhancement)

**Current:** `/api/extract-reference` (Flask, localhost only)

**Required:** Deploy Flask service to cloud, add HTTPS, update `FLASK_AI_URL`

**No New Endpoint** (existing Flask endpoint sufficient, needs hosting)

**Priority:** MEDIUM (Core 3 works locally, needs deployment)

---

### 5.4 Core 4: Build Approach AI

#### POST `/api/build/plan`

**Purpose:** Generate task breakdown with dependencies and timeline

**Request:**
```json
{
  "project_id": "uuid",
  "components": [
    {
      "component_id": "uuid1",
      "component_name": "Wig",
      "approach": "BUY",
      "materials": [],
      "deadline": "2025-03-15"
    },
    {
      "component_id": "uuid2",
      "component_name": "Jacket",
      "approach": "MAKE",
      "materials": ["blue fabric 2m", "interfacing", "zipper"],
      "deadline": "2025-03-20"
    }
  ],
  "skill_level": "intermediate",
  "available_tools": ["sewing machine", "iron"],
  "project_deadline": "2025-04-01",
  "hours_per_week": 10
}
```

**Response:**
```json
{
  "tasks": [
    {
      "task_id": "uuid", // client generates, server confirms
      "component_id": "uuid1",
      "task_description": "Purchase wig from recommended seller",
      "task_type": "buy",
      "task_order": 1,
      "estimated_time_hours": 2,
      "due_date": "2025-03-10",
      "required_materials": [],
      "required_tools": [],
      "dependencies": []
    },
    {
      "task_id": "uuid",
      "component_id": "uuid1",
      "task_description": "Style wig with heat and hairspray",
      "task_type": "style",
      "task_order": 2,
      "estimated_time_hours": 3,
      "due_date": "2025-03-15",
      "required_materials": ["hairspray", "wig styling gel"],
      "required_tools": ["heat gun", "wig head"],
      "dependencies": ["uuid"] // previous task
    }
  ],
  "dependencies": [
    { "task_id": "uuid2", "depends_on_task_id": "uuid1" }
  ],
  "critical_path": ["uuid1", "uuid2", "uuid5"], // task IDs on critical path
  "total_estimated_hours": 45,
  "timeline_feasible": true,
  "warnings": [
    "Wig styling requires heat gun (not in your tools list)"
  ]
}
```

**Priority:** HIGH (Core 4 primary endpoint)

---

### 5.5 Connected Projects (Shared Context)

#### POST `/api/projects/:id/connect`

**Purpose:** Link related projects to enable component reuse

**Request:**
```json
{
  "related_project_id": "uuid",
  "shared_components": ["uuid1", "uuid2"],
  "reason": "Both projects use same base jacket pattern"
}
```

**Response:**
```json
{
  "connection_id": "uuid",
  "shared_components": [
    {
      "component_id": "uuid1",
      "original_project_id": "uuid",
      "reused_in_project_id": "uuid"
    }
  ]
}
```

**Priority:** LOW (Phase 7 feature)

---

### 5.6 Material Cost Database

#### GET `/api/materials/cost-estimate`

**Purpose:** Estimate cost for list of materials

**Request:**
```json
{
  "materials": [
    { "name": "blue cotton fabric", "quantity": 2, "unit": "meter" },
    { "name": "invisible zipper", "quantity": 1, "unit": "piece" }
  ],
  "currency": "USD"
}
```

**Response:**
```json
{
  "estimates": [
    {
      "material_name": "blue cotton fabric",
      "quantity": 2,
      "unit": "meter",
      "min_cost_cents": 1000,
      "avg_cost_cents": 1500,
      "max_cost_cents": 2000,
      "sources": ["Joann", "Amazon"]
    }
  ],
  "total_min_cents": 1200,
  "total_avg_cents": 1700,
  "total_max_cents": 2300
}
```

**Priority:** MEDIUM (Core 1 dependency)

---

## 6. API-DATABASE MAPPING

### 6.1 Authentication Endpoints → Database

| Endpoint | Tables Used | Operations |
|----------|-------------|------------|
| `POST /auth/register` | `users` | INSERT user row |
| `POST /auth/login` | `users`, `sessions` | SELECT user, INSERT session |
| `POST /auth/logout` | `sessions` | DELETE session |
| `GET /auth/me` | `users`, `sessions` | SELECT user via session token hash |

**Query Pattern (Session Resolution):**
```sql
SELECT u.* FROM users u
JOIN sessions s ON u.user_id = s.user_id
WHERE s.refresh_token_hash = $1 
  AND s.expires_at > NOW();
```

---

### 6.2 Planning Endpoints → Database

| Endpoint | Tables Used | Operations |
|----------|-------------|------------|
| `POST /planning/` | `planning_plans`, `planning_ledger` | INSERT plan, INSERT ledger v1 |
| `GET /planning/:id` | `planning_plans`, `planning_ledger` | SELECT plan, SELECT latest ledger entry |
| `GET /planning/:id/history` | `planning_ledger` | SELECT all versions for plan_id |
| `POST /planning/:id/add_expense` | `planning_plans`, `planning_ledger` | SELECT plan (lock), INSERT ledger v+1 |
| `POST /planning/:id/accept` | `planning_plans`, `planning_ledger` | SELECT plan (lock), INSERT ledger v+1 |
| `POST /planning/:id/undo` | `planning_plans`, `planning_ledger` | SELECT plan (lock), SELECT version v-1, INSERT ledger v+1 with old state |

**Query Pattern (Optimistic Locking):**
```sql
-- Read current version
SELECT * FROM planning_plans WHERE id = $1;
SELECT * FROM planning_ledger 
WHERE plan_id = $1 
ORDER BY version DESC 
LIMIT 1;

-- Verify expected_version
IF current.version != expected_version THEN
  RETURN 409 version_conflict
END IF;

-- Apply change
INSERT INTO planning_ledger (plan_id, version, kind, before_state, after_state, reason, actor_user_id)
VALUES ($1, current.version + 1, $2, current_state, new_state, $3, $4);
```

**Transaction Boundary:** Each planning operation is a single transaction (read → verify → write).

---

### 6.3 Marketplace Endpoints → Database

| Endpoint | Tables Used | Operations |
|----------|-------------|------------|
| `POST /marketplace/listings` | `marketplace_listings`, `listing_photos` | INSERT listing, UPDATE photos.listing_id |
| `GET /marketplace/listings` | `marketplace_listings`, `listing_photos` | SELECT listings WHERE status='active', JOIN photos |
| `POST /marketplace/photos` | `listing_photos` | INSERT photo row (listing_id NULL until attached) |
| `POST /marketplace/offers` | `marketplace_offers` | INSERT offer |
| `POST /marketplace/chat/:threadId` | `marketplace_chat_messages` | INSERT message |

**Query Pattern (Listing with Photos):**
```sql
SELECT 
  l.*,
  json_agg(
    json_build_object('photo_id', p.photo_id, 'file_path', p.file_path, 'photo_order', p.photo_order)
    ORDER BY p.photo_order
  ) AS photos
FROM marketplace_listings l
LEFT JOIN listing_photos p ON l.listing_id = p.listing_id
WHERE l.status = 'active'
GROUP BY l.listing_id;
```

---

### 6.4 AI Proxy Endpoints → Database

| Endpoint | Tables Used | Operations |
|----------|-------------|------------|
| `/api/ai/match` | `owned_attire`, `characters`, `variants` | SELECT owned items, proxy to Flask |
| `/api/ai/categorize-photo` | None | Proxy to OpenAI Vision API |
| `/api/ai/transcribe` | None | Proxy to OpenAI Whisper API |

**No Direct Database Writes** (read-only proxy operations)

---

### 6.5 Proposed AI Endpoints → Database (Migration 031 Required)

| Endpoint | Tables Used | Operations |
|----------|-------------|------------|
| `POST /api/budget/analyze` | `projects`, `project_components`, `material_costs` | SELECT project, components, JOIN material costs |
| `POST /api/characters/suggest` | `characters`, `variants`, `owned_attire`, `project_briefs` | SELECT characters, calculate match scores |
| `POST /api/build/plan` | `projects`, `project_components`, `tasks`, `project_task_dependencies` | INSERT tasks, INSERT dependencies |

---

## 7. AUTHENTICATION & AUTHORIZATION

### 7.1 Current Implementation

**Session Token Format:**
- Client receives: 256-bit random token (base64, ~43 characters)
- Database stores: SHA-256 hash of token (64 hex characters)
- Lifetime: 30 days (configurable via `SESSION_TTL_DAYS` env var)

**Token Generation (Registration/Login):**
```typescript
const token = crypto.randomBytes(32).toString('base64'); // 256-bit random
const hash = crypto.createHash('sha256').update(token, 'utf8').digest('hex');

await db.query(
  `INSERT INTO sessions (user_id, refresh_token_hash, device_info, ip_address, expires_at)
   VALUES ($1, $2, $3, $4, NOW() + INTERVAL '30 days')`,
  [user_id, hash, device_info, ip_address]
);

return { session_token: token, expires_at: ... };
```

**Token Verification (Middleware):**
```typescript
const authHeader = req.headers.authorization; // "Bearer <token>"
if (!authHeader?.startsWith('Bearer ')) {
  return res.status(401).json({ error: 'missing_token' });
}

const token = authHeader.slice(7);
const hash = crypto.createHash('sha256').update(token, 'utf8').digest('hex');

const result = await db.query(
  `SELECT u.* FROM users u
   JOIN sessions s ON u.user_id = s.user_id
   WHERE s.refresh_token_hash = $1 AND s.expires_at > NOW()`,
  [hash]
);

if (result.rows.length === 0) {
  return res.status(401).json({ error: 'invalid_session' });
}

req.user = sanitizeUser(result.rows[0]); // remove password_hash
```

---

### 7.2 Required Controls

**Role-Based Access:**

| Role | Permissions |
|------|-------------|
| **Cosplayer** | Create projects, manage own data, marketplace participation |
| **Verified Seller** | Create listings, manage offers, chat with buyers |
| **Organizer (Staff)** | Event management, user verification (read) |
| **Organizer (Head)** | User verification (write), role assignment |

**Resource Ownership:**
- Projects: User can only read/write their own projects
- Planning plans: User can only read/write plans where `owner_user_id = user_id`
- Marketplace listings: Seller can only edit/delete their own listings
- Chat threads: User can only access threads where they are buyer or seller

**Verification Status:**
- `not_submitted` — Cannot create listings
- `pending` — Cannot create listings (awaiting approval)
- `verified` — Can create listings, make offers, chat
- `revoked` — Cannot access marketplace (banned)

---

### 7.3 Gaps

**MISSING: API Key Authentication for AI Services**
- Current: No authentication between backend and Flask services
- Risk: Flask services accessible to anyone on LAN
- Required: Shared secret or JWT for backend ↔ Flask communication

**MISSING: Rate Limiting (Except Listing Check)**
- Current: Only `/marketplace/listings/check` has rate limiting (30/min per user)
- Risk: API abuse for auth endpoints, AI endpoints
- Required: Global rate limiter (e.g., 100 requests/min per user, 1000 requests/min per IP)

**MISSING: CSRF Protection**
- Current: No CSRF tokens for state-changing operations
- Risk: Cross-site request forgery
- Mitigation: Expo apps don't run in browser context (lower risk), but web version vulnerable
- Required: CSRF tokens for web version

**MISSING: Refresh Token Rotation**
- Current: Session tokens are long-lived (30 days), no rotation
- Risk: Stolen tokens valid until expiry
- Required: Short-lived access tokens (15 min) + long-lived refresh tokens with rotation

**MISSING: Multi-Factor Authentication**
- Current: Email + password only
- Risk: Account takeover via password compromise
- Required: Optional 2FA (TOTP or SMS)

---

## APPENDICES

### A. Glossary

**AsyncStorage:** React Native device-local storage (key-value, persistent)  
**Brief:** Planning brief with budget, skill, deadline, character search intent  
**Component:** Costume piece (wig, top, bottom, shoes, accessory, gloves)  
**FLOW-2b:** Brief-first workflow (create project without character selection)  
**Migration 031:** Unapplied connected projects schema (project_briefs, project_components, dependencies)  
**Optimistic Locking:** Concurrency control using version numbers (prevents lost updates)  
**Planning Ledger:** Version history for budget plans (immutable log of all changes)  
**Variant:** Character costume variation (e.g., "Gojo Satoru" → "Season 2 Uniform")

---

### B. Evidence File Paths

**Backend:**
- `forgemind-backend/src/index.ts` — Server entry point
- `forgemind-backend/src/config.ts` — Configuration
- `forgemind-backend/src/auth/router.ts` — Authentication endpoints
- `forgemind-backend/src/planning/router.ts` — Budget planning endpoints
- `forgemind-backend/src/planning/repository.ts` — Planning database operations
- `forgemind-backend/src/marketplace/router.ts` — Marketplace endpoints
- `forgemind-backend/src/ai/matcherRouter.ts` — Attire matcher proxy

**Migrations:**
- `forgemind-backend/migrations/` — All migration files (001-031)
- `forgemind-backend/migrations/sql/031_connected_projects.up.sql` — Migration 031 full SQL (464 lines)
- `forgemind-backend/migrations/sql/031_connected_projects.down.sql` — Migration 031 rollback SQL

**Documentation:**
- `forgemind-mobile/docs/TASK-05-PHASE3-BACKEND-INSPECTION.md` — Backend implementation details
- `forgemind-mobile/docs/TASK-05-MASTER-TECHNICAL-SPECIFICATION.md` — System overview
- `forgemind-mobile/docs/TASK-04A-MIGRATION-REVIEW.md` — Migration 031 design and validation

---

### C. SQL Type Reference

**PostgreSQL Types Used:**
- `UUID` — 128-bit universally unique identifier
- `VARCHAR(n)` — Variable-length string, max n characters
- `TEXT` — Unlimited-length string
- `BIGINT` — 64-bit integer (used for cents to avoid floating-point errors)
- `NUMERIC(p,s)` — Arbitrary precision decimal (p digits total, s after decimal)
- `BOOLEAN` — true/false
- `JSONB` — Binary JSON (indexed, validated)
- `TIMESTAMPTZ` — Timestamp with time zone
- `DATE` — Date without time
- `INET` — IPv4 or IPv6 address

---

### D. Cross-References

**For complete implementation details, see:**

1. **TASK-05-PHASE3-BACKEND-INSPECTION.md**
   - Section 1: Backend structure and package configuration
   - Section 2: Complete migration history and Migration 031 full specification
   - Section 3: All API routes with request/response contracts
   - Section 4: Services and business logic
   - Section 5: AI integration status
   - Section 6: Current database structure
   - Section 11: Feature blocker analysis

2. **TASK-05-MASTER-TECHNICAL-SPECIFICATION.md**
   - Section 3: Four AI core specifications
   - Section 7: Database schema overview
   - Section 8: API architecture overview
   - Section 10: Development roadmap

3. **TASK-04A-MIGRATION-REVIEW.md**
   - Complete Migration 031 design rationale
   - 34 validation checks performed
   - Rollback-only clone transaction testing methodology

---

## DOCUMENT END

**Document Version:** 1.0  
**Date:** 2025  
**Status:** Comprehensive Database and API Architecture Documentation  
**Purpose:** Distinguish EXISTING from PROPOSED schema and API contracts for ForgeMind system

**Critical Findings:**
1. Migration 031 is a blocker for all AI core implementations
2. Material cost database required for Core 1 (Budget Guidance)
3. Character database seeding required for Core 2 (Character Suggestion)
4. No hosted AI service integration (Cores 1, 2, 4 use no LLM yet)
5. Flask Core 3 service is localhost-only (not deployed)

**Next Steps:**
1. Apply Migration 031 (Phase 2)
2. Create `material_costs` table and seed data
3. Seed `characters` and `variants` tables (50-100 characters)
4. Integrate AI provider (OpenAI/Anthropic/Gemini) for Cores 1, 2, 4
5. Deploy Flask service to cloud for Core 3

---
