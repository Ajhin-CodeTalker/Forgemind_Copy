#!/usr/bin/env python3
"""Build Master Technical Specification from sections"""

SECTIONS = [
    # Section 2: System Architecture
    """
## 2. SYSTEM ARCHITECTURE OVERVIEW

### 2.1 Mobile Application Architecture

**Framework:** React Native 0.88.0 + Expo SDK 58.0.17  
**Storage:** AsyncStorage (device-local, account-scoped)  
**State Management:** 19 Context providers  
**Navigation:** React Navigation (stack + bottom tabs)

**Key Screens (42 total):**
- Project creation: `CreateProjectScreen`, `NewBriefScreen`
- Planning: `ProjectDashboardScreen`, `ProjectPlanningScreen`, `PlanningBriefScreen`
- Characters: `CharacterBrowseScreen`, `CharacterVariantListScreen`
- Reference: `ReferenceReviewScreen`, `ReferenceReviewProjectScreen`
- Marketplace: `MarketplaceHomeScreen`, `CreateListingScreen`
- Inventory: `OwnedAttireScreen`, `OwnedGarmentScreen` (3D preview)

### 2.2 Backend Architecture

**Framework:** Node.js + Express 4.19.2 + PostgreSQL  
**Port:** 3000 (default)  
**Migrations:** 30 applied, 1 unapplied (031)

**Key Routes:**
- `/auth/*` — Authentication (register, login, session)
- `/planning/*` — Budget tracking (14 endpoints, rule-based)
- `/marketplace/*` — Listings, photos, offers, chat
- `/calendar/*` — Events and meetups
- `/api/ai/*` — AI proxy (attire matcher, photo categorization)

### 2.3 AI Services Architecture

**Framework:** Flask 3.1.3 + PyTorch + Transformers  
**Ports:** 5000 (main), 5055 (reference extraction)

**Implemented Services:**
- Core 3 (Reference Extraction): SegFormer B2 + MediaPipe + CLIP
- Attire Matcher: Rule-based color similarity + keyword overlap
- Photo Categorization: OpenAI Vision API (optional) + baseline color analysis
- Audio Transcription: OpenAI Whisper API
- Marketplace Screening: Logistic regression (73% precision)

**Not Implemented:**
- Core 1 (Budget Guidance AI)
- Core 2 (Character Suggestion AI)
- Core 4 (Build Approach AI)

---
""",

    # Section 3: Four AI Core Specifications
    """
## 3. FOUR AI CORE SPECIFICATIONS

### 3.1 CORE 1: BUDGET GUIDANCE ENGINE

**Purpose:** Analyze project budget feasibility and provide adaptive spending guidance.

#### Required Behavior
1. Accept project budget, character, skill level, owned items
2. Analyze feasibility: `within` | `stretch` | `exceeds`
3. Propose component allocations with spending ceilings
4. Track actual spending vs. planned
5. Detect overspending (actual > ceiling)
6. Present 4 options: Rebalance, Raise Total, Cheaper Option, Accept Overspend
7. Update shared project context after user confirmation

#### Current Implementation Status
- **Backend:** ✅ Planning router exists (`/planning/*`, 14 endpoints)
- **Database:** ✅ `planning_plans` and `planning_ledger` tables (Migration 030)
- **Frontend:** ✅ `BudgetGuidancePanel` component
- **AI Integration:** ❌ NOT IMPLEMENTED (no LLM calls)
- **Material Costs:** ❌ NOT IMPLEMENTED (no `material_costs` table)

#### Input/Output Contract

**API Endpoint:** `POST /api/budget/analyze` (NOT IMPLEMENTED)

**Request:**
```json
{
  "projectId": "uuid",
  "budget": 15000,
  "currency": "USD",
  "characterId": "gojo-satoru",
  "skillLevel": "intermediate",
  "ownedItems": ["wig", "boots"]
}
```

**Response:**
```json
{
  "feasibility": "within" | "stretch" | "exceeds",
  "recommendations": [{
    "tier": "basic" | "moderate" | "premium",
    "estimatedCost": 12000,
    "breakdown": {
      "materials": 8000,
      "tools": 2000,
      "shipping": 1000,
      "contingency": 1000
    }
  }],
  "alternatives": [
    {"characterId": "luck-voltia", "reason": "Similar style, 40% cheaper"}
  ],
  "componentAllocations": [
    {"slot": "wig", "ceiling": 3000, "estimate": 2500},
    {"slot": "uniform", "ceiling": 5000, "estimate": 4500}
  ]
}
```

#### What Exists vs What's Missing

**Exists:**
- Manual budget allocation (user enters ceilings manually)
- Spending tracking (actual vs. planned)
- Overspend detection
- Version history (planning_ledger)

**Missing:**
- AI feasibility analysis (requires LLM)
- Material cost estimation (requires `material_costs` database)
- Character alternative suggestions (requires Core 2 integration)
- Automatic component allocation (currently hardcoded weights)

#### Dependencies
- **Core 2:** Character alternative suggestions when over budget
- **Core 3:** Component list for allocation
- **Material Cost DB:** Average prices per material type
- **LLM API:** OpenAI/Anthropic/Gemini for feasibility reasoning

---

### 3.2 CORE 2: CHARACTER SUGGESTION ENGINE

**Purpose:** Recommend cosplay characters matching user preferences, resources, and constraints.

#### Required Behavior
1. Accept user preferences (fandoms, difficulty, body type, budget)
2. Query character database
3. Match against skill level, budget, owned items
4. Rank suggestions by suitability score (0-100)
5. Provide match reasoning per character
6. Track user rejections to improve future suggestions

#### Current Implementation Status
- **Character Catalog:** ✅ 19 hardcoded characters (mobile `src/data/characters.json`)
- **Character Dataset:** 🟡 1 character (Flask `chracters_datasets/luck-voltia`)
- **Selection UI:** ✅ `CharacterBrowseScreen` with search and filters
- **AI Endpoint:** ❌ NOT IMPLEMENTED
- **User Preferences Storage:** ❌ NOT IMPLEMENTED (no `user_preferences` table)

#### Input/Output Contract

**API Endpoint:** `POST /api/characters/suggest` (NOT IMPLEMENTED)

**Request:**
```json
{
  "userId": "uuid",
  "preferences": {
    "fandoms": ["anime", "jujutsu-kaisen"],
    "difficulty": "intermediate",
    "budget": 15000,
    "bodyType": "average",
    "timeframe": "3-months",
    "ownedItems": ["wig-silver", "boots-black"]
  },
  "excludeCharacterIds": ["gojo-satoru"]
}
```

**Response:**
```json
{
  "suggestions": [
    {
      "characterId": "luck-voltia",
      "name": "Luck Voltia",
      "fandom": "Black Clover",
      "variantId": "black-bulls-uniform",
      "matchScore": 92,
      "reasoning": "Silver wig matches owned item. Similar combat aesthetic. Budget-friendly.",
      "difficulty": "intermediate",
      "estimatedCost": 12000,
      "matchBreakdown": {
        "ownedItemsMatch": 85,
        "budgetFit": 95,
        "difficultyMatch": 100,
        "fandomSimilarity": 88
      }
    }
  ],
  "totalCount": 15
}
```

#### What Exists vs What's Missing

**Exists:**
- 19-character catalog with metadata (name, series, complexity, demographic tags)
- Character variants (1-3 per character)
- Search and filter UI
- Character selection persistence (in-memory `SelectionContext`)

**Missing:**
- AI matching algorithm (no LLM, no scoring logic)
- Character database seeding (need 50-100 characters minimum)
- User preference storage (`user_preferences` table)
- Match reasoning generation (requires LLM)
- User rejection tracking (no `character_suggestions` log table)

#### Dependencies
- **Character Database:** 50-100 seeded characters with:
  - Costume complexity score
  - Typical cost range
  - Required materials
  - Body type compatibility
  - Reference images
- **User Preferences Table:** Store fandom interests, past projects, rejections
- **LLM API:** Generate match reasoning and rank characters

---

### 3.3 CORE 3: ATTIRE ANALYSIS ENGINE

**Purpose:** Break down character costumes into buildable components with materials and difficulty.

#### Required Behavior
1. Accept character image or description
2. Identify costume components (6 slots: wig, top, bottom, gloves, shoes, accessory)
3. Extract colors per component (Lab color space + palette matching)
4. Classify component styles (CLIP text-image matching)
5. Estimate component difficulty
6. Recommend assembly order
7. Flag complex components requiring professional help

#### Current Implementation Status
- **Computer Vision:** ✅ SegFormer B2 (18-class segmentation) + MediaPipe (pose detection) + CLIP (style classification)
- **Color Analysis:** ✅ Lab color space + 56-color palette matching
- **Flask Service:** ✅ Operational on localhost:5055
- **Mobile Integration:** ✅ `extractReference()` service + `ReferenceReviewScreen`
- **Deployment:** ❌ NOT HOSTED (localhost only, requires LAN for native devices)

#### Input/Output Contract

**API Endpoint:** `POST /api/extract-reference` (IMPLEMENTED, localhost:5055)

**Request:**
```
POST /api/extract-reference
Content-Type: multipart/form-data

Form field:
  image: (binary JPEG/PNG/WebP, max 1 MB)
```

**Response:**
```json
{
  "schema_version": 1,
  "image": {"width": 1920, "height": 1080},
  "method": "segmentation" | "pose" | "fallback",
  "components": [
    {
      "type": "wig",
      "zone": [0.20, 0.00, 0.80, 0.20],
      "colors": [
        {"hex": "#C0C0C0", "share": 0.65, "palette_id": "silver"}
      ],
      "style": "spiky",
      "candidates": [
        {"label": "spiky", "score": 15.234},
        {"label": "short", "score": 12.456}
      ],
      "band": "high"
    }
  ],
  "warnings": []
}
```

#### What Exists vs What's Missing

**Exists:**
- ✅ Semantic segmentation (18 clothing classes)
- ✅ Pose detection (33 landmarks)
- ✅ Color extraction (Lab space, 56-color palette)
- ✅ Style classification (CLIP + keyword vocabulary)
- ✅ Multi-person handling (primary person isolation)
- ✅ Component zone detection (6 slots)
- ✅ Review/confirmation workflow

**Missing:**
- ❌ Hosted deployment (not accessible from physical devices)
- ❌ Material identification (no "leather", "cotton", "foam" classification)
- ❌ Difficulty estimation (no ML model, just heuristics)
- ❌ Tutorial/supplier linking (no external API calls)
- ❌ Professional help flagging (no complexity threshold logic)

#### Dependencies
- **Hosting:** Deploy Flask service to cloud (AWS/GCP/Azure)
- **Material Database:** Train classifier for material types
- **Difficulty Model:** Train ML model on historical project data
- **External APIs:** Tutorial search (YouTube API), supplier search (Amazon API)

---

### 3.4 CORE 4: BUILD APPROACH PLANNER

**Purpose:** Generate step-by-step construction plans with task sequencing and resource management.

#### Required Behavior
1. Accept attire analysis result + user constraints (hours/week, deadline)
2. Generate task breakdown per component
3. Sequence tasks based on dependencies
4. Estimate time per task
5. Identify critical path
6. Create milestone checkpoints
7. Support task reordering with dependency warnings

#### Current Implementation Status
- **Task Data Structure:** ✅ `tasks` table with dependencies, materials, status
- **Task CRUD:** ✅ `ProjectsContext` methods (device-local)
- **Task UI:** ✅ `ProjectDashboardScreen` task list
- **AI Endpoint:** ❌ NOT IMPLEMENTED
- **Planning Logic:** ❌ NOT IMPLEMENTED

#### Input/Output Contract

**API Endpoint:** `POST /api/build/plan` (NOT IMPLEMENTED)

**Request:**
```json
{
  "projectId": "uuid",
  "attireAnalysisId": "uuid",
  "userConstraints": {
    "availableHoursPerWeek": 10,
    "deadline": "2025-12-31",
    "parallelCapacity": 2
  }
}
```

**Response:**
```json
{
  "tasks": [
    {
      "id": "task-001",
      "name": "Order silver wig",
      "description": "Purchase SegFormer-approved silver spiky wig",
      "component_id": "comp-wig-001",
      "task_type": "buy",
      "dependencies": [],
      "estimatedHours": 0.5,
      "materials": ["wig"],
      "dueDate": "2025-10-15",
      "milestone": false
    },
    {
      "id": "task-002",
      "name": "Style wig spikes",
      "description": "Heat-set wig fibers to spiky shape",
      "component_id": "comp-wig-001",
      "task_type": "make",
      "dependencies": ["task-001"],
      "estimatedHours": 3.0,
      "materials": ["got2b glue", "heat gun"],
      "dueDate": "2025-10-22",
      "milestone": true
    }
  ],
  "criticalPath": ["task-001", "task-002", "task-010"],
  "totalEstimatedHours": 45,
  "estimatedCompletionDate": "2025-12-15",
  "warnings": ["Deadline is tight. Consider reducing scope or increasing hours/week."]
}
```

#### What Exists vs What's Missing

**Exists:**
- Manual task creation (user adds tasks manually)
- Task status tracking (pending, in-progress, completed, skipped)
- Task ordering (`task_order` field)
- Task list UI with status badges

**Missing:**
- AI task generation from components
- Dependency sequencing algorithm
- Time estimation model (no ML, no historical data)
- Critical path calculation
- Milestone generation
- Task reordering with dependency validation

#### Dependencies
- **Core 3:** Component list for task generation
- **Migration 031:** `project_task_dependencies` table
- **LLM API:** Task description generation, dependency reasoning
- **Time Estimation Model:** Train on historical task completion times

---

""",

    # Section 4: Shared Project Context
    """
## 4. SHARED PROJECT CONTEXT SYSTEM

### 4.1 Purpose

The Shared Project Context enables component reuse across related cosplay projects. When a user works on multiple projects with similar components (e.g., two characters with capes), the system detects similarities and offers to link the projects, sharing materials, tutorials, and progress.

### 4.2 Current Status

**Implementation:** ❌ NOT IMPLEMENTED (Migration 031 unapplied)

**Required Tables (Missing):**
- `project_briefs` — Character description, tools, resources per project
- `project_components` — Costume components with materials, approach (MAKE/BUY/ALTER/COMMISSION)
- `connected_projects` — Many-to-many project links for component sharing

### 4.3 Workflow

1. User creates Project A ("Red Cape Character")
2. Core 3 analyzes → generates components including "red cape"
3. User creates Project B ("Blue Cape Character")
4. Core 3 detects similar component (cape construction)
5. **Consent Gate:** "Reuse cape pattern from Project A?"
6. If yes → create `connected_projects` link
7. System shares:
   - Materials list (reduce duplicates)
   - Tutorials (same construction technique)
   - Progress updates (if cape completed in A, mark B as having reference)

### 4.4 Database Schema (Migration 031)

**`connected_projects` table:**
```sql
CREATE TABLE connected_projects (
  id UUID PRIMARY KEY,
  project_id UUID NOT NULL,
  connected_project_id UUID NOT NULL,
  connection_type TEXT, -- 'shared_component', 'series', 'group'
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL,
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (connected_project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);
```

### 4.5 API Endpoints (Not Implemented)

```
POST   /api/projects/:id/connect       — Link projects
GET    /api/projects/:id/connected     — Get connected projects
DELETE /api/projects/:id/connect/:connectedId — Unlink
```

---

""",

    # Section 5: User Workflows
    """
## 5. USER WORKFLOWS

### 5.1 Project Creation Workflow (FLOW-2b: Brief-First)

**Status:** ✅ IMPLEMENTED (device-layer only)

**Steps:**
1. User opens NewBriefScreen
2. Enters: project name (optional), skill level, budget, target date, owned items
3. Optionally uploads reference image
4. Saves brief → creates Project with `brief_status: 'needs_character'`
5. ProjectDashboard shows "Choose a character" button
6. User navigates to CharacterCatalog in project-picker mode
7. Selects character/variant → updates project, `brief_status: 'character_chosen'`
8. Dashboard shows "Check Pieces" button
9. User reviews/confirms components → `brief_status: 'look_confirmed'`
10. Project ready for planning

**Backend Involvement:** NONE (all device-local AsyncStorage)

---

### 5.2 Legacy Project Creation (Character-First)

**Status:** ✅ IMPLEMENTED

**Steps:**
1. User selects character+variant from Characters tab
2. Stored in `SelectionContext` (in-memory)
3. Navigates to CreateProjectScreen
4. Enters project details (pre-filled with character name)
5. Creates project with character_id + variant_id
6. Navigates to ProjectDashboard

**Limitation:** Requires pre-selection from Characters tab (less flexible than FLOW-2b)

---

### 5.3 Budget Guidance Workflow (Manual)

**Status:** 🟡 PARTIALLY IMPLEMENTED (no AI)

**Steps:**
1. User creates project with budget
2. Backend creates `planning_plan` entry
3. User adds components manually
4. For each component: enters estimated cost, sets ceiling
5. User records expenses → backend tracks actual spending
6. If actual > ceiling → backend detects overspend
7. Backend proposes rebalancing options
8. User chooses: Rebalance / Raise Total / Accept Overspend
9. Backend creates new version in `planning_ledger`

**AI Gap:** No feasibility analysis, no alternative suggestions, no automatic allocation

---

### 5.4 Character Selection Workflow (Manual Catalog)

**Status:** ✅ IMPLEMENTED (no AI suggestions)

**Steps:**
1. User opens Characters tab
2. Browses 19-character catalog
3. Searches by name or series
4. Filters by demographic tags
5. Selects character → views variants
6. Selects variant → stored in `SelectionContext`
7. Can create project or browse outfit details

**AI Gap:** No personalized recommendations, no match scoring

---

### 5.5 Component Extraction Workflow

**Status:** ✅ IMPLEMENTED (local Flask only)

**Steps:**
1. User uploads reference image in PlanningBriefScreen
2. Mobile calls Flask `POST /api/extract-reference` (localhost or LAN IP)
3. Flask runs SegFormer + MediaPipe + CLIP
4. Returns components with colors, styles, zones
5. Mobile navigates to ReferenceReviewScreen
6. User confirms/edits components
7. Saves to device (`ReferenceReviewRepository`)
8. Updates project `brief_status: 'look_confirmed'`

**Deployment Gap:** Flask runs localhost-only (not accessible from native devices without LAN)

---

### 5.6 Task Management Workflow (Manual)

**Status:** ✅ IMPLEMENTED (no AI generation)

**Steps:**
1. User opens ProjectDashboard
2. Views task list
3. Taps "Add Task" → enters description
4. Task created with status `pending`
5. User taps task → status cycles to `in-progress` → `completed`
6. No dependencies, no automatic sequencing

**AI Gap:** No task generation from components, no dependency graph, no time estimation

---

""",

    # Section 6: Technical Stack
    """
## 6. TECHNICAL STACK

### 6.1 Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React Native | 0.88.0 | Cross-platform mobile framework |
| Expo | 58.0.17 | Development platform + native modules |
| React | 19.3.0 | UI library |
| React Navigation | 7.4.0 | Navigation (stack + tabs) |
| TypeScript | 5.6.3 | Type-safe JavaScript |
| AsyncStorage | 2.2.0 | Device-local storage |
| Three.js (React Three Fiber) | 9.8.1 | 3D rendering (inventory preview) |
| expo-image-picker | 58.0.10 | Photo selection |
| expo-camera | 58.0.12 | Camera access |

**Platform Support:** iOS + Android (web via Expo)

---

### 6.2 Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | >=20 | Runtime |
| Express | 4.19.2 | Web framework |
| TypeScript | Latest | Type-safe backend code |
| PostgreSQL | Latest | Relational database |
| pg | 8.12.0 | PostgreSQL driver |
| bcryptjs | 3.0.3 | Password hashing |
| Multer | 2.4.0 | File upload middleware |
| node-pg-migrate | 9.0.0 | Database migrations |

---

### 6.3 AI/ML Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| Flask | 3.1.3 | Python web framework |
| PyTorch | 2.6.0 | Deep learning |
| Transformers (Hugging Face) | 4.48.3 | Pre-trained models |
| scikit-learn | 1.9.1 | Classical ML |
| MediaPipe | 0.10.20 | Pose detection |
| Pillow | 11.1.0 | Image processing |
| NumPy | 2.5.3 | Numerical computing |
| Pandas | 3.0.6 | Data manipulation |

**Models:**
- SegFormer B2 (`mattmdjaga/segformer_b2_clothes`) — 18-class clothing segmentation
- MediaPipe Pose Landmarker (float16) — 33-landmark pose detection
- CLIP ViT-base-patch32 (`openai/clip-vit-base-patch32`) — Text-image style matching
- Logistic Regression — Marketplace screening (73% precision)

**Optional APIs:**
- OpenAI Vision API (gpt-4-vision-preview) — Photo categorization fallback
- OpenAI Whisper API (whisper-1) — Audio transcription

---

### 6.4 Database Schema

**Database:** PostgreSQL  
**Migrations Applied:** 30 (001-030)  
**Migration Pending:** 031 (Connected Projects)

**Core Tables (30 migrations):**
- `users` — User accounts
- `sessions` — Authentication tokens
- `projects` — Cosplay projects
- `tasks` — Project tasks
- `budget_items` — Budget line items (deprecated, replaced by planning_ledger)
- `project_milestones` — Project checkpoints
- `characters` — Character catalog
- `variants` — Character variants
- `marketplace_listings` — Item listings
- `marketplace_photos` — Listing photos
- `marketplace_offers` — Structured offers
- `marketplace_chat` — Chat threads
- `calendar_events` — Events calendar
- `owned_attire` — User inventory
- `planning_plans` — Budget plans (Migration 030)
- `planning_ledger` — Budget version history (Migration 030)

**Missing Tables (Migration 031 unapplied):**
- `project_briefs` — Character descriptions, tools, resources
- `project_components` — Costume components
- `project_task_dependencies` — Task dependency graph
- `project_change_decisions` — Planning proposal log
- `connected_projects` — Project links for component sharing

---

""",

    # Section 7: Database Schema Detail
    """
## 7. DATABASE SCHEMA (DETAILED)

### 7.1 Current Schema (Migrations 001-030)

#### `projects` Table (Migration 006)
```sql
CREATE TABLE projects (
  project_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  character_id UUID NOT NULL REFERENCES characters(character_id),
  variant_id UUID NOT NULL REFERENCES variants(variant_id),
  project_name VARCHAR(200) NOT NULL,
  stated_budget NUMERIC(12,2),
  stated_skill_level VARCHAR(20),
  start_date DATE NOT NULL,
  target_completion_date DATE,
  linked_event_id UUID REFERENCES calendar_events(event_id),
  opted_in_readiness_sharing BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'planning',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Constraints:**
- `character_id` and `variant_id` are NOT NULL (blocks brief-first workflow)
- `status` IN ('planning', 'in-progress', 'completed', 'abandoned')
- `stated_skill_level` IN ('beginner', 'intermediate', 'advanced', 'expert')

---

#### `tasks` Table (Migration 006)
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
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Missing Fields (Migration 031 adds):**
- `client_task_alias` VARCHAR(240) — Device-side task identifier
- `component_id` UUID — Link to costume component
- `origin` TEXT — 'legacy' | 'manual' | 'generated'
- `task_type` VARCHAR(30) — 'buy' | 'make' | 'style' | 'break-in'
- `due_date` DATE
- `required_materials` JSONB
- `required_tools` JSONB
- `superseded_at` TIMESTAMPTZ — Soft delete for regenerated tasks
- `history` JSONB — Status change log

---

#### `planning_plans` Table (Migration 030)
```sql
CREATE TABLE planning_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(project_id) ON DELETE SET NULL,
  currency VARCHAR(3) NOT NULL,
  budget_total BIGINT NOT NULL CHECK (budget_total >= 0),
  contingency BIGINT NOT NULL DEFAULT 0 CHECK (contingency >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Budget stored in cents** (e.g., $150.00 = 15000 cents)

---

#### `planning_ledger` Table (Migration 030)
```sql
CREATE TABLE planning_ledger (
  plan_id UUID NOT NULL REFERENCES planning_plans(id) ON DELETE CASCADE,
  version BIGINT NOT NULL CHECK (version > 0),
  kind TEXT NOT NULL,
  before_state JSONB,
  after_state JSONB NOT NULL,
  reason TEXT,
  actor_user_id UUID REFERENCES users(user_id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (plan_id, version)
);
```

**Version history:** Every budget change creates new version (1, 2, 3, ...)

**Entry kinds:**
- `create` — Initial plan
- `spend` — Add expense
- `plan_edit` — Update allocation
- `rebalance_accept` — Accept rebalancing
- `raise_total` — Increase budget
- `accept_overspend` — Allow component to exceed ceiling
- `undo` — Rollback to previous version

---

### 7.2 Proposed Schema (Migration 031, Unapplied)

#### `project_briefs` Table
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
  FOREIGN KEY (project_id, owner_user_id) REFERENCES projects(project_id, user_id)
);
```

**1:1 relationship with projects** (UNIQUE on project_id)

---

#### `project_components` Table
```sql
CREATE TABLE project_components (
  component_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  client_component_alias VARCHAR(160),
  component_name VARCHAR(200) NOT NULL,
  description TEXT CHECK (LENGTH(description) <= 16384),
  category VARCHAR(30),
  ownership_status TEXT NOT NULL DEFAULT 'missing' CHECK (ownership_status IN ('owned', 'missing')),
  approach TEXT NOT NULL DEFAULT 'MAKE' CHECK (approach IN ('MAKE', 'BUY', 'ALTER', 'COMMISSION')),
  materials JSONB NOT NULL DEFAULT '[]',
  tools JSONB NOT NULL DEFAULT '[]',
  user_corrections JSONB NOT NULL DEFAULT '[]',
  review_status TEXT NOT NULL DEFAULT 'draft' CHECK (review_status IN ('draft', 'confirmed')),
  revision BIGINT NOT NULL DEFAULT 1 CHECK (revision > 0),
  removed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, client_component_alias) WHERE client_component_alias IS NOT NULL
);
```

**Component approach:** User decides how to acquire (MAKE from scratch, BUY pre-made, ALTER existing, COMMISSION professional)

---

#### `project_task_dependencies` Table
```sql
CREATE TABLE project_task_dependencies (
  project_id UUID NOT NULL,
  task_id UUID NOT NULL,
  depends_on_task_id UUID NOT NULL,
  PRIMARY KEY (task_id, depends_on_task_id),
  FOREIGN KEY (task_id, project_id) REFERENCES tasks(task_id, project_id) ON DELETE CASCADE,
  FOREIGN KEY (depends_on_task_id, project_id) REFERENCES tasks(task_id, project_id) ON DELETE CASCADE,
  CHECK (task_id <> depends_on_task_id)
);
```

**Cycle detection:** Trigger function prevents circular dependencies

---

#### `project_change_decisions` Table
```sql
CREATE TABLE project_change_decisions (
  decision_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id VARCHAR(160) NOT NULL,
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  actor_user_id UUID NOT NULL REFERENCES users(user_id),
  affected_component_ids JSONB NOT NULL DEFAULT '[]',
  affected_task_ids JSONB NOT NULL DEFAULT '[]',
  previous_values JSONB NOT NULL,
  proposed_values JSONB NOT NULL,
  reason TEXT CHECK (LENGTH(reason) <= 2000),
  base_project_revision BIGINT NOT NULL CHECK (base_project_revision > 0),
  status TEXT NOT NULL CHECK (status IN ('accepted', 'rejected')),
  decided_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (project_id, proposal_id)
);
```

**Planning proposals:** AI generates plan → user accepts/rejects → decision logged

---

""",

    # Section 8: API Architecture
    """
## 8. API ARCHITECTURE

### 8.1 Backend API Endpoints (Implemented)

**Base URL:** `http://localhost:3000` (development)

#### Authentication (`/auth`)
- `POST /auth/register` — Create account
- `POST /auth/login` — Sign in, issue session token
- `POST /auth/logout` — Revoke session
- `GET /auth/me` — Get current user

#### Planning (`/planning`)
- `POST /planning/` — Create budget plan
- `GET /planning/:id` — Get plan
- `GET /planning/:id/history` — Get version history
- `GET /planning/:id/rebalance` — Propose rebalancing
- `POST /planning/:id/add_expense` — Record expense
- `POST /planning/:id/set_ceiling` — Set component ceiling
- `POST /planning/:id/accept` — Accept proposal
- `POST /planning/:id/undo` — Rollback

#### Marketplace (`/marketplace`)
- `POST /marketplace/registration` — Register as seller
- `GET /marketplace/listings` — Browse listings
- `POST /marketplace/listings` — Create listing
- `POST /marketplace/photos` — Upload photo (multipart)
- `POST /marketplace/offers` — Create offer
- `GET /marketplace/chat/:threadId` — Get messages

#### AI Proxy (`/api/ai`)
- `POST /api/ai/match` — Attire matching (proxies to Flask)
- `POST /api/ai/categorize-photo` — Photo categorization
- `POST /api/ai/transcribe` — Audio transcription

---

### 8.2 Flask API Endpoints (Implemented)

**Main API (port 5000):**

- `GET /api/characters` — List character dataset
- `POST /api/match` — Match owned items to character
- `POST /api/ai/categorize-photo` — Categorize inventory photo
- `POST /api/ai/transcribe` — Transcribe audio memo
- `POST /api/screen-listing` — Screen marketplace listing

**Reference Extraction API (port 5055):**

- `POST /api/extract-reference` — Extract costume components from image

---

### 8.3 API Endpoints Not Implemented

**Core 1 (Budget Guidance):**
- `POST /api/budget/analyze` — AI feasibility analysis

**Core 2 (Character Suggestion):**
- `POST /api/characters/suggest` — AI character recommendations

**Core 4 (Build Approach):**
- `POST /api/build/plan` — AI task generation
- `PUT /api/build/plan/:taskId/reorder` — Reorder with dependency validation

**Connected Projects:**
- `POST /api/projects/:id/connect` — Link projects
- `GET /api/projects/:id/connected` — Get connected projects

---

""",

    # Section 9: Testing Status
    """
## 9. TESTING AND VERIFICATION STATUS

### 9.1 What's Been Tested

**Browser Testing (Web):**
- ✅ Project creation workflow
- ✅ Character catalog browsing
- ✅ Reference image upload
- ✅ Budget panel UI
- ✅ Marketplace listings
- ✅ Navigation between screens

**Unit Testing:**
- ✅ Backend endpoints (84 tests passing from TASK-02)
- ✅ Planning ledger version history
- ✅ Budget overspend detection
- ✅ Navigation history (104 tests from TASK-04C)

**Integration Testing:**
- ✅ Backend → PostgreSQL connectivity
- ✅ Backend → Flask proxy (attire matcher)
- ✅ Mobile → Backend API calls (marketplace)

**Device Testing (Android Expo Go):**
- ✅ Basic navigation
- ✅ AsyncStorage persistence
- ✅ Camera/photo picker
- ✅ 3D model rendering (inventory preview)

---

### 9.2 What's Unverified

**Physical Device Testing:**
- ❌ iOS physical device (iPhone) — NOT TESTED
- ❌ Android physical device (non-Expo Go) — NOT TESTED
- ❌ Native builds (EAS Build) — NOT TESTED

**AI Services on Native Devices:**
- ❌ Flask service accessibility from physical device (requires LAN connection)
- ❌ Reference extraction on native (currently localhost-only)

**Migration 031:**
- ✅ SQL validated in rollback-only transactions (TASK-04A)
- ❌ Applied to production database — NOT APPLIED

**AI Cores:**
- ❌ Core 1 AI — NO TESTS (not implemented)
- ❌ Core 2 AI — NO TESTS (not implemented)
- ❌ Core 3 deployment — NOT TESTED (localhost only)
- ❌ Core 4 AI — NO TESTS (not implemented)

---

### 9.3 Known Issues and Limitations

**Issue 1: Migration 031 Unapplied**
- **Impact:** Blocks connected projects, AI core data storage
- **Status:** Designed, validated, awaiting application

**Issue 2: Flask Services Localhost-Only**
- **Impact:** Reference extraction inaccessible from native devices without LAN
- **Status:** No deployment plan yet

**Issue 3: Character Catalog Too Small**
- **Impact:** Limited character selection, Core 2 cannot provide diverse suggestions
- **Status:** Need 50-100 character seeding

**Issue 4: No Material Cost Database**
- **Impact:** Core 1 cannot estimate costs
- **Status:** No data collection plan yet

**Issue 5: No LLM Integration**
- **Impact:** Cores 1, 2, 4 cannot provide AI guidance
- **Status:** No AI provider selected (OpenAI vs. Anthropic vs. Gemini)

---

""",

    # Section 10: Development Roadmap
    """
## 10. DEVELOPMENT ROADMAP

### Phase 1: Foundation (COMPLETE ✅)

**Status:** Complete (TASK-02, TASK-03, TASK-04A/B/C)

**Deliverables:**
- ✅ Basic project CRUD operations
- ✅ Project-brief linking
- ✅ Backend + PostgreSQL setup
- ✅ 84 backend tests passing
- ✅ Responsive UI (42 breakpoints)
- ✅ Browser Back navigation
- ✅ Navigation history (104 tests)

---

### Phase 2: Database Migration (NEXT — BLOCKER)

**Priority:** CRITICAL (blocks all AI core work)

**Tasks:**
1. Apply Migration 031 to production database
2. Verify schema changes (34 checks from TASK-04A)
3. Test project creation with new schema
4. Update mobile app to use `project_briefs` table

**Deliverables:**
- ✅ `project_briefs`, `project_components`, `project_task_dependencies`, `project_change_decisions` tables created
- ✅ Projects can be created without character (brief-first workflow)
- ✅ Component storage ready for AI cores

**Estimated Duration:** 1 week

---

### Phase 3: Core 1 — Budget Guidance AI

**Priority:** HIGH (foundational for all projects)

**Dependencies:** Phase 2 complete, AI provider selected

**Tasks:**
1. Select AI provider (OpenAI/Anthropic/Gemini)
2. Add AI client library to backend
3. Create `material_costs` table + seed data
4. Implement `POST /api/budget/analyze` endpoint
5. Write AI prompt for feasibility analysis
6. Integrate with planning ledger
7. Add consent gate UI in mobile app
8. Test with 10 sample projects

**Deliverables:**
- ✅ AI feasibility analysis (within/stretch/exceeds)
- ✅ Cost breakdown per component
- ✅ Character alternative suggestions (requires Core 2)
- ✅ Consent gate UI

**Estimated Duration:** 3 weeks

---

### Phase 4: Core 2 — Character Suggestion AI

**Priority:** HIGH (early workflow step)

**Dependencies:** Phase 2 complete, character database seeded

**Tasks:**
1. Seed character database (50-100 characters)
2. Create `user_preferences` table
3. Implement `POST /api/characters/suggest` endpoint
4. Write AI prompt for character matching
5. Add match scoring logic
6. Create suggestion UI in mobile app
7. Test with 20 user profiles

**Deliverables:**
- ✅ Personalized character recommendations
- ✅ Match reasoning per suggestion
- ✅ User preference storage
- ✅ Rejection tracking for improvement

**Estimated Duration:** 3 weeks

---

### Phase 5: Core 3 Deployment — Attire Analysis Hosting

**Priority:** CRITICAL (already implemented, needs deployment)

**Dependencies:** Phase 2 complete

**Tasks:**
1. Select hosting provider (AWS/GCP/Azure)
2. Deploy Flask service to cloud
3. Configure HTTPS + authentication
4. Update mobile app to use hosted URL
5. Test from physical iOS and Android devices
6. Monitor latency and costs

**Deliverables:**
- ✅ Hosted reference extraction service (accessible from native devices)
- ✅ HTTPS endpoint
- ✅ Authentication (API key or OAuth)
- ✅ Physical device verification

**Estimated Duration:** 2 weeks

---

### Phase 6: Core 4 — Build Approach AI

**Priority:** HIGH (completes workflow)

**Dependencies:** Phase 5 complete (needs attire analysis results)

**Tasks:**
1. Implement `POST /api/build/plan` endpoint
2. Write AI prompt for task generation
3. Implement dependency sequencing algorithm
4. Add critical path calculation
5. Create task reordering UI with dependency validation
6. Test with 10 sample projects

**Deliverables:**
- ✅ AI task generation from components
- ✅ Dependency graph creation
- ✅ Time estimation per task
- ✅ Critical path identification
- ✅ Milestone generation

**Estimated Duration:** 4 weeks

---

### Phase 7: Connected Projects

**Priority:** MEDIUM (advanced feature)

**Dependencies:** Phase 6 complete

**Tasks:**
1. Implement component similarity detection in Core 3
2. Create `POST /api/projects/:id/connect` endpoint
3. Add consent gate for component reuse
4. Create project linking UI
5. Implement shared component progress synchronization
6. Test with linked project scenarios

**Deliverables:**
- ✅ Component sharing between projects
- ✅ Material list deduplication
- ✅ Progress synchronization
- ✅ Project linking UI

**Estimated Duration:** 2 weeks

---

### Phase 8: UI/UX Polish

**Priority:** ONGOING

**Tasks:**
- Dark mode theming
- Accessibility audit (WCAG compliance)
- Loading states for AI calls
- Error recovery for AI timeouts
- Offline mode indicators
- Tutorial/onboarding flow

**Deliverables:**
- ✅ Dark mode support
- ✅ WCAG AA compliance
- ✅ Loading states
- ✅ Error handling

**Estimated Duration:** Ongoing

---

### Phase 9: Physical Device Acceptance

**Priority:** HIGH (before production release)

**Tasks:**
- Test on physical iOS devices (iPhone)
- Test on physical Android devices (non-Expo Go)
- Create EAS Build for TestFlight (iOS)
- Create EAS Build for Google Play Internal Testing (Android)
- Fix iOS-specific bugs (see IOS-COMPATIBILITY-AUDIT.md)
- Verify all features on both platforms

**Deliverables:**
- ✅ iOS physical device verification
- ✅ Android physical device verification
- ✅ Native builds tested

**Estimated Duration:** 2 weeks

---

### Phase 10: Production Deployment

**Priority:** FINAL

**Dependencies:** Phases 2-9 complete

**Tasks:**
- Deploy backend to production (AWS/GCP/Azure)
- Deploy Flask AI services to production
- Configure production PostgreSQL database
- Set up CI/CD pipeline
- Configure monitoring and logging
- Submit to App Store (iOS) and Google Play (Android)

**Deliverables:**
- ✅ Production backend deployed
- ✅ Production AI services deployed
- ✅ iOS App Store release
- ✅ Android Google Play release

**Estimated Duration:** 3 weeks

---

### Timeline Summary

| Phase | Duration | Dependencies | Status |
|-------|----------|--------------|--------|
| Phase 1: Foundation | — | — | ✅ COMPLETE |
| Phase 2: Migration 031 | 1 week | Phase 1 | ⏳ NEXT |
| Phase 3: Core 1 | 3 weeks | Phase 2 | ⏸️ BLOCKED |
| Phase 4: Core 2 | 3 weeks | Phase 2 | ⏸️ BLOCKED |
| Phase 5: Core 3 Deploy | 2 weeks | Phase 2 | ⏸️ BLOCKED |
| Phase 6: Core 4 | 4 weeks | Phase 5 | ⏸️ BLOCKED |
| Phase 7: Connected Projects | 2 weeks | Phase 6 | ⏸️ BLOCKED |
| Phase 8: UI/UX Polish | Ongoing | — | 🔄 IN PROGRESS |
| Phase 9: Device Testing | 2 weeks | Phase 7 | ⏸️ BLOCKED |
| Phase 10: Production | 3 weeks | Phase 9 | ⏸️ BLOCKED |

**Total Estimated Time:** 20 weeks (5 months) from Phase 2 start

---

## APPENDIX A: GLOSSARY

**AsyncStorage:** React Native local storage API for persisting data on device  
**Brief:** Planning brief containing project constraints (budget, skill, deadline)  
**Component:** Individual costume piece (wig, top, bottom, shoes, accessory, gloves)  
**Context:** React Context API provider for global state management  
**FLOW-2b:** Brief-first project creation workflow (create brief without character first)  
**Migration 031:** Unapplied database migration adding connected projects schema  
**Planning Ledger:** Version history for budget plans  
**Shared Context:** Component reuse system across related projects  
**Variant:** Character costume variation (e.g., "Season 1 Uniform", "Casual Outfit")

---

## APPENDIX B: REFERENCES

**Task Reports:**
- TASK-02-FOUNDATION.md — Backend foundation, 84 tests
- TASK-04A-MIGRATION-REVIEW.md — Migration 031 design
- TASK-04B-UI-UX-IMPROVEMENTS.md — Responsive UI, 42 breakpoints
- TASK-04C-NAVIGATION-AND-DEVICE-ACCEPTANCE.md — Navigation history, 104 tests

**Phase Analyses:**
- TASK-05-PHASE1-REFERENCE-ANALYSIS.md — Framework requirements
- TASK-05-PHASE2-MOBILE-INSPECTION.md — Mobile app implementation
- TASK-05-PHASE3-BACKEND-INSPECTION.md — Backend and database
- TASK-05-PHASE4-AI-SERVICES-INSPECTION.md — AI services implementation

---

## DOCUMENT END

**Document Version:** 1.0  
**Date:** 2025  
**Total Pages:** N/A (Markdown)  
**Last Updated:** 2025-01-XX

---
"""
]

# Write all sections to file
output_file = r"C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-mobile\docs\TASK-05-MASTER-TECHNICAL-SPECIFICATION.md"

with open(output_file, 'a', encoding='utf-8') as f:
    for section in SECTIONS:
        f.write(section)

print(f"Master Technical Specification completed: {output_file}")
