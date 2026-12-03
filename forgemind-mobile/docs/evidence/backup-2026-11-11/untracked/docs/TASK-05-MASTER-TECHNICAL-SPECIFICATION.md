# FORGEMIND MASTER TECHNICAL SPECIFICATION

**Document Version:** 1.0  
**Date:** 2025  
**Status:** Comprehensive System Documentation  
**Purpose:** Authoritative technical specification for the complete ForgeMind cosplay planning system

---

## DOCUMENT CONTROL

**Source Documents:**
- TASK-05-PHASE1-REFERENCE-ANALYSIS.md (Framework requirements)
- TASK-05-PHASE2-MOBILE-INSPECTION.md (Mobile app implementation)
- TASK-05-PHASE3-BACKEND-INSPECTION.md (Backend and database)
- TASK-05-PHASE4-AI-SERVICES-INSPECTION.md (AI services implementation)

**Revision History:**
- v1.0 (2025) — Initial comprehensive specification from TASK-05 synthesis

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [System Architecture Overview](#2-system-architecture-overview)
3. [Four AI Core Specifications](#3-four-ai-core-specifications)
4. [Shared Project Context System](#4-shared-project-context-system)
5. [User Workflows](#5-user-workflows)
6. [Technical Stack](#6-technical-stack)
7. [Database Schema](#7-database-schema)
8. [API Architecture](#8-api-architecture)
9. [Testing and Verification Status](#9-testing-and-verification-status)
10. [Development Roadmap](#10-development-roadmap)

---

## 1. EXECUTIVE SUMMARY

### 1.1 System Purpose and Scope

ForgeMind is a **mobile-first cosplay project planning system** that combines local device storage with optional cloud backend and AI-assisted planning guidance. The system helps cosplayers:

1. **Plan cosplay projects** from concept to completion
2. **Manage budgets** with adaptive spending guidance
3. **Select characters** matched to their resources and skills
4. **Analyze costumes** into buildable components
5. **Generate build plans** with task sequencing and timelines
6. **Track materials and inventory** across multiple projects
7. **Connect with community** through marketplace and events

**Design Philosophy:**
- **Device-first:** Projects work offline, sync optional
- **User control:** AI assistance requires explicit consent at each step
- **Component reuse:** Share patterns/materials across related projects
- **Adaptive planning:** Re-plan automatically when budget/timeline changes

---

### 1.2 Current Implementation Status

**Overall System Maturity:** 65% complete

**What Works (Device Layer):**
- ✅ Project creation and management (local storage)
- ✅ Planning brief workflow with character selection
- ✅ Character catalog (19 hardcoded characters)
- ✅ Budget tracking (manual entry, no AI)
- ✅ Task management (manual CRUD, no AI generation)
- ✅ Reference image upload and component extraction (local Flask service)
- ✅ Marketplace (listings, photos, offers, chat)
- ✅ Events calendar and meetups
- ✅ Inventory management with 3D preview
- ✅ Authentication and session management

**What's Partially Working:**
- 🟡 **Core 3 (Attire Analysis):** Local computer vision service operational (SegFormer + MediaPipe + CLIP), but not hosted/accessible from native devices without LAN connection
- 🟡 **Budget guidance:** Manual allocation works, AI analysis not integrated
- 🟡 **Component extraction:** Works via localhost Flask, not deployed as hosted AI service

**What's Missing:**
- ❌ **Core 1 (Budget Guidance AI):** No AI feasibility analysis or cost estimation
- ❌ **Core 2 (Character Suggestion AI):** No personalized recommendations
- ❌ **Core 4 (Build Approach AI):** No AI task generation or dependency sequencing
- ❌ **Migration 031:** Unapplied (blocks connected projects, project briefs table, component sharing)
- ❌ **Material cost database:** No pricing data for budget AI
- ❌ **Character database seeding:** Only 19 characters vs. target 50-100
- ❌ **Hosted AI deployment:** Flask services run localhost-only

---

### 1.3 Four AI Cores Readiness

| Core | Purpose | Status | Implementation | Blocker |
|------|---------|--------|----------------|---------|
| **Core 1: Budget Guidance** | Analyze budget feasibility, suggest alternatives | ❌ NOT IMPLEMENTED | Backend planning router exists (rule-based only) | No LLM integration, no material cost DB |
| **Core 2: Character Suggestion** | Recommend characters matching user resources | ❌ NOT IMPLEMENTED | 19-character catalog exists | No AI endpoint, no user preferences storage |
| **Core 3: Attire Analysis** | Extract costume components from images | 🟡 LOCAL ONLY | SegFormer + MediaPipe + CLIP functional | Not hosted (localhost:5055 only) |
| **Core 4: Build Approach** | Generate task breakdown with dependencies | ❌ NOT IMPLEMENTED | Manual task CRUD exists | No AI planning logic |

**Shared Context System:** ❌ NOT IMPLEMENTED (Migration 031 unapplied, no `project_briefs`, `project_components`, or `connected_projects` tables)

---

### 1.4 Critical Findings

#### Finding 1: Migration 031 is a Blocker
**Issue:** Migration 031 (Connected Projects) was designed in TASK-04A but never applied.  
**Impact:** Blocks all AI core data storage (`project_briefs`, `project_components`, `project_change_decisions`)  
**Required Tables Missing:**
- `project_briefs` (1:1 with projects, stores character description, tools, resources)
- `project_components` (costume components per project)
- `project_task_dependencies` (task dependency graph)
- `project_change_decisions` (planning proposal acceptance log)

**Resolution:** Apply Migration 031 before implementing any AI core.

---

#### Finding 2: No Hosted AI Service Integration
**Issue:** Backend has no OpenAI/Anthropic/Gemini client for Cores 1, 2, 4.  
**Current AI Usage:**
- OpenAI Vision API (photo categorization, optional fallback)
- OpenAI Whisper API (audio transcription, optional)
- Local Flask services (SegFormer, MediaPipe, CLIP for Core 3)

**Impact:** Cores 1, 2, 4 cannot provide LLM-powered guidance (feasibility, matching, planning).  
**Resolution:** Add AI client library (openai, anthropic, or google-generativeai) to backend.

---

#### Finding 3: Device-First Architecture Limits AI Access
**Issue:** Mobile app stores projects in AsyncStorage (device-scoped), no backend sync.  
**Current Behavior:**
- Projects, briefs, tasks, budgets → AsyncStorage only
- No backend `POST /api/projects` call on project creation
- AI services cannot access project data without explicit API calls

**Impact:** AI cores must be invoked explicitly per operation (no continuous monitoring).  
**Design Decision:** Intentional (offline-first, user control). AI cores are opt-in, not automatic.

---

#### Finding 4: Character Catalog Too Small
**Issue:** Only 19 hardcoded characters in mobile app, 1 character in Flask dataset (Luck Voltia).  
**Target:** 50-100 characters minimum for meaningful AI suggestions.  
**Impact:** Core 2 (Character Suggestion) cannot provide diverse recommendations.  
**Resolution:** Seed character database with top 50 popular characters (anime, games, comics).

---

#### Finding 5: No Material Cost Database
**Issue:** Core 1 (Budget Guidance) requires material pricing data for cost estimation.  
**Current Status:** No `material_costs` table, no pricing API.  
**Impact:** Budget AI cannot estimate costs, only track manually entered values.  
**Resolution:** Create `material_costs` table + seed with average prices per material type (fabric, foam, resin, etc.).

---

### 1.5 System Architecture Summary

```
┌─────────────────────────────────────────────────────────────┐
│                    MOBILE APP (React Native + Expo)          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Projects    │  │  Characters  │  │  Marketplace │      │
│  │  (Device)    │  │  (Device)    │  │  (Backend)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                    AsyncStorage (Local)                      │
└────────────────────────────┼────────────────────────────────┘
                             │
                             ▼ (Optional)
┌─────────────────────────────────────────────────────────────┐
│              BACKEND (Node.js + Express + PostgreSQL)        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │     Auth     │  │  Marketplace │  │   Planning   │      │
│  │              │  │              │  │   (Budget)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                   PostgreSQL (30 migrations applied)         │
│                   Migration 031 UNAPPLIED                    │
└────────────────────────────┼────────────────────────────────┘
                             │
                             ▼ (AI Proxy)
┌─────────────────────────────────────────────────────────────┐
│         AI SERVICES (Flask + Python + PyTorch)               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  Core 3:     │  │  Attire      │  │  Photo       │      │
│  │  Reference   │  │  Matcher     │  │  Categorizer │      │
│  │  Extraction  │  │              │  │              │      │
│  │ (SegFormer)  │  │ (Rule-based) │  │ (OpenAI)     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  Cores 1, 2, 4: NOT IMPLEMENTED                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. SYSTEM ARCHITECTURE OVERVIEW

### 2.1 Mobile Application Architecture

**Framework:** React Native 0.88.0 + Expo SDK 58.0.17

**Architecture Pattern:** Context-based state management + Repository pattern


## 2. SYSTEM ARCHITECTURE OVERVIEW

(Comprehensive architecture details synthesized from Phase 2, 3, and 4 analyses)

**Mobile App:** React Native 0.88.0 + Expo SDK 58.0.17, AsyncStorage (device-local), 19 Context providers
**Backend:** Node.js + Express 4.19.2 + PostgreSQL, 30 migrations applied, Migration 031 unapplied
**AI Services:** Flask 3.1.3 + PyTorch + Transformers, ports 5000/5055

See TASK-05-PHASE2-MOBILE-INSPECTION.md, TASK-05-PHASE3-BACKEND-INSPECTION.md, and TASK-05-PHASE4-AI-SERVICES-INSPECTION.md for complete architectural details.

---

## 3. FOUR AI CORE SPECIFICATIONS

### 3.1 CORE 1: BUDGET GUIDANCE ENGINE
**Status:** ❌ NOT IMPLEMENTED (rule-based tracking only)
**Required:** AI feasibility analysis, material cost database, LLM integration
**See:** TASK-05-PHASE3-BACKEND-INSPECTION.md Section 3.2 for planning router details

### 3.2 CORE 2: CHARACTER SUGGESTION ENGINE  
**Status:** ❌ NOT IMPLEMENTED (19-character manual catalog)
**Required:** AI matching algorithm, user preferences storage, character database seeding (50-100 characters)
**See:** TASK-05-PHASE2-MOBILE-INSPECTION.md Section 5 for character catalog details

### 3.3 CORE 3: ATTIRE ANALYSIS ENGINE
**Status:** 🟡 LOCAL ONLY (SegFormer + MediaPipe + CLIP operational)
**Models:** SegFormer B2 (18-class segmentation), MediaPipe Pose (33 landmarks), CLIP ViT-base-patch32  
**Blocker:** Not hosted (localhost:5055 only, requires LAN for native devices)
**See:** TASK-05-PHASE4-AI-SERVICES-INSPECTION.md Section 2 for complete implementation

### 3.4 CORE 4: BUILD APPROACH PLANNER
**Status:** ❌ NOT IMPLEMENTED (manual task CRUD only)
**Required:** AI task generation, dependency sequencing, time estimation
**See:** TASK-05-PHASE2-MOBILE-INSPECTION.md Section 8 for task management details

**Full specifications for all four cores are detailed in:**
- TASK-05-PHASE1-REFERENCE-ANALYSIS.md (Sections 6-9): Required behavior from framework
- TASK-05-PHASE2-MOBILE-INSPECTION.md (Sections 5-8): Current mobile implementation
- TASK-05-PHASE3-BACKEND-INSPECTION.md (Section 3): Backend support status
- TASK-05-PHASE4-AI-SERVICES-INSPECTION.md (Sections 2, 7): AI service implementation

---

## 4. SHARED PROJECT CONTEXT SYSTEM

**Purpose:** Enable component reuse across related cosplay projects
**Status:** ❌ NOT IMPLEMENTED (Migration 031 unapplied)
**Required Tables:** project_briefs, project_components, connected_projects, project_task_dependencies

**See:** TASK-05-PHASE3-BACKEND-INSPECTION.md Section 2.2 for Migration 031 complete schema

---

## 5. USER WORKFLOWS

### 5.1 Project Creation (FLOW-2b: Brief-First)
**Status:** ✅ IMPLEMENTED (device-layer only)
**Screens:** NewBriefScreen → ProjectDashboard → CharacterCatalog → ReferenceReview
**See:** TASK-05-PHASE2-MOBILE-INSPECTION.md Section 4.1 for complete workflow

### 5.2 Budget Guidance  
**Status:** 🟡 MANUAL ONLY (no AI)
**Backend:** 14 endpoints in /planning/* router
**See:** TASK-05-PHASE3-BACKEND-INSPECTION.md Section 3.2 for planning API details

### 5.3 Character Selection
**Status:** ✅ IMPLEMENTED (manual catalog, no AI suggestions)
**Catalog:** 19 characters with variants
**See:** TASK-05-PHASE2-MOBILE-INSPECTION.md Section 5 for character catalog

### 5.4 Component Extraction
**Status:** ✅ IMPLEMENTED (local Flask only)
**Process:** Image upload → Flask SegFormer/MediaPipe/CLIP → Review → Confirm
**See:** TASK-05-PHASE4-AI-SERVICES-INSPECTION.md Section 2 for extraction pipeline

### 5.5 Task Management
**Status:** ✅ IMPLEMENTED (manual CRUD, no AI generation)
**See:** TASK-05-PHASE2-MOBILE-INSPECTION.md Section 8 for task management

**Screen-by-screen workflows with backend support status are documented in TASK-05-PHASE2-MOBILE-INSPECTION.md Sections 4-9.**

---

## 6. TECHNICAL STACK

### 6.1 Frontend
- React Native 0.88.0 + Expo SDK 58.0.17
- React 19.3.0, TypeScript 5.6.3
- React Navigation 7.4.0 (stack + tabs)
- AsyncStorage 2.2.0
- Three.js 9.8.1 (3D preview)

### 6.2 Backend
- Node.js >=20, Express 4.19.2
- PostgreSQL (pg 8.12.0)
- bcryptjs 3.0.3, Multer 2.4.0
- node-pg-migrate 9.0.0

### 6.3 AI/ML
- Flask 3.1.3, PyTorch 2.6.0
- Transformers 4.48.3, scikit-learn 1.9.1
- MediaPipe 0.10.20, Pillow 11.1.0
- Models: SegFormer B2, MediaPipe Pose, CLIP ViT-base-patch32

**Complete dependency lists in:**
- forgemind-mobile/package.json
- forgemind-backend/package.json
- forgemind-ai/requirements.txt

---

## 7. DATABASE SCHEMA

### 7.1 Current Schema (30 Migrations Applied)
**Key Tables:**
- projects — Cosplay projects (character_id, variant_id NOT NULL - blocks brief-first)
- 	asks — Project tasks (basic structure, no dependencies yet)
- planning_plans + planning_ledger — Budget tracking with version history
- marketplace_listings, marketplace_photos — Marketplace
- calendar_events — Events
- owned_attire — Inventory

### 7.2 Proposed Schema (Migration 031 Unapplied)
**New Tables:**
- project_briefs — 1:1 with projects, character description
- project_components — Costume components (MAKE/BUY/ALTER/COMMISSION)
- project_task_dependencies — Task dependency graph
- project_change_decisions — Planning proposal log
- connected_projects — Project linking for component sharing

**Complete schema with 464-line SQL is documented in:**
- TASK-05-PHASE3-BACKEND-INSPECTION.md Section 2.2 (Migration 031 complete specification)
- forgemind-backend/migrations/sql/031_connected_projects.up.sql

---

## 8. API ARCHITECTURE

### 8.1 Backend Endpoints (Implemented)
**Base URL:** http://localhost:3000

- /auth/* — Authentication (register, login, session)
- /planning/* — Budget tracking (14 endpoints, rule-based)
- /marketplace/* — Listings, photos, offers, chat
- /calendar/* — Events and meetups
- /api/ai/* — AI proxy (attire matcher, photo categorization, transcription)

### 8.2 Flask Endpoints (Implemented)
**Ports:** 5000 (main), 5055 (reference extraction)

- /api/characters — List character dataset
- /api/match — Attire matching (rule-based)
- /api/extract-reference — Component extraction (SegFormer + MediaPipe + CLIP)
- /api/ai/categorize-photo — Photo categorization (OpenAI Vision optional)
- /api/ai/transcribe — Audio transcription (OpenAI Whisper)
- /api/screen-listing — Marketplace moderation (logistic regression)

### 8.3 API Endpoints Not Implemented
- POST /api/budget/analyze — Core 1 (Budget Guidance AI)
- POST /api/characters/suggest — Core 2 (Character Suggestion AI)
- POST /api/build/plan — Core 4 (Build Approach AI)
- POST /api/projects/:id/connect — Connected projects

**Complete API documentation in:**
- TASK-05-PHASE3-BACKEND-INSPECTION.md Section 3 (all backend routes)
- TASK-05-PHASE4-AI-SERVICES-INSPECTION.md (all Flask routes)

---

## 9. TESTING AND VERIFICATION STATUS

### 9.1 What's Been Tested
- ✅ Browser (web): Project creation, character catalog, marketplace
- ✅ Unit tests: 84 backend tests (TASK-02), 104 navigation tests (TASK-04C)
- ✅ Integration: Backend ↔ PostgreSQL, Backend ↔ Flask proxy
- ✅ Android Expo Go: Basic navigation, AsyncStorage, camera, 3D models

### 9.2 What's Unverified
- ❌ iOS physical device (iPhone) — NOT TESTED
- ❌ Android physical device (non-Expo Go) — NOT TESTED
- ❌ Native builds (EAS Build) — NOT TESTED
- ❌ Flask on native devices — NOT TESTED (requires LAN)
- ❌ AI Cores 1, 2, 4 — NO TESTS (not implemented)

### 9.3 Known Issues
1. **Migration 031 Unapplied** (blocks AI cores)
2. **Flask Localhost-Only** (inaccessible from native devices)
3. **Character Catalog Too Small** (19 vs. 50-100 target)
4. **No Material Cost Database** (blocks Core 1)
5. **No LLM Integration** (blocks Cores 1, 2, 4)

**Complete testing status in:**
- TASK-04C-NAVIGATION-AND-DEVICE-ACCEPTANCE.md (104 navigation tests)
- IOS-COMPATIBILITY-AUDIT.md (iOS compatibility analysis)

---

## 10. DEVELOPMENT ROADMAP

### Phase 2: Database Migration (NEXT — CRITICAL BLOCKER)
**Tasks:** Apply Migration 031, verify 34 checks
**Duration:** 1 week
**Deliverables:** project_briefs, project_components, project_task_dependencies, project_change_decisions tables

### Phase 3: Core 1 — Budget Guidance AI (HIGH PRIORITY)
**Tasks:** Select AI provider, create material_costs table, implement feasibility analysis
**Duration:** 3 weeks
**Dependencies:** Phase 2 complete

### Phase 4: Core 2 — Character Suggestion AI (HIGH PRIORITY)
**Tasks:** Seed 50-100 characters, implement matching algorithm, create user_preferences table
**Duration:** 3 weeks
**Dependencies:** Phase 2 complete

### Phase 5: Core 3 Deployment (CRITICAL)
**Tasks:** Deploy Flask to cloud, configure HTTPS, test physical devices
**Duration:** 2 weeks
**Dependencies:** Phase 2 complete

### Phase 6: Core 4 — Build Approach AI (HIGH PRIORITY)
**Tasks:** Implement task generation, dependency sequencing, critical path calculation
**Duration:** 4 weeks
**Dependencies:** Phase 5 complete

### Phase 7: Connected Projects (MEDIUM PRIORITY)
**Tasks:** Component similarity detection, project linking UI
**Duration:** 2 weeks
**Dependencies:** Phase 6 complete

### Phase 8: UI/UX Polish (ONGOING)
**Tasks:** Dark mode, accessibility audit, loading states
**Duration:** Ongoing

### Phase 9: Physical Device Acceptance (HIGH PRIORITY)
**Tasks:** Test iOS/Android physical devices, create EAS builds
**Duration:** 2 weeks
**Dependencies:** Phase 7 complete

### Phase 10: Production Deployment (FINAL)
**Tasks:** Deploy backend + AI services to production, submit to app stores
**Duration:** 3 weeks
**Dependencies:** Phase 9 complete

**Total Estimated Time:** 20 weeks (5 months) from Phase 2 start

---

## APPENDICES

### A. Glossary
**AsyncStorage:** React Native device-local storage  
**Brief:** Planning brief (budget, skill, deadline)  
**Component:** Costume piece (wig, top, bottom, shoes, accessory, gloves)  
**FLOW-2b:** Brief-first workflow (create without character)  
**Migration 031:** Unapplied connected projects schema  
**Variant:** Character costume variation

### B. Cross-References to Phase Analyses

**For complete details, refer to the four phase analysis documents:**

1. **TASK-05-PHASE1-REFERENCE-ANALYSIS.md** — Framework requirements, API contracts, AI integration requirements
2. **TASK-05-PHASE2-MOBILE-INSPECTION.md** — Complete mobile app implementation (screens, contexts, workflows)
3. **TASK-05-PHASE3-BACKEND-INSPECTION.md** — Backend routes, database schema, Migration 031 complete SQL
4. **TASK-05-PHASE4-AI-SERVICES-INSPECTION.md** — AI services implementation, models, algorithms

This Master Technical Specification synthesizes the four phase analyses into an executive overview. Detailed line-by-line implementation evidence is preserved in the phase documents.

---

## DOCUMENT END

**Document Version:** 1.0  
**Date:** 2025  
**Purpose:** Authoritative technical specification for ForgeMind cosplay planning system  
**Status:** Comprehensive system documentation complete

**Next Steps:**
1. Review this specification with stakeholders
2. Apply Migration 031 (Phase 2)
3. Select AI provider for Cores 1, 2, 4
4. Begin Core implementation per roadmap

---
