# ForgeMind Complete System Documentation

**Created:** October 19, 2026  
**Purpose:** Comprehensive documentation of the entire ForgeMind system - what is built, how it works, testing procedures, and development guidelines  
**Status:** Living Document - Updated with each major feature release

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture](#2-architecture)
3. [Components Built](#3-components-built)
4. [Features Inventory](#4-features-inventory)
5. [Database Schema](#5-database-schema)
6. [API Documentation](#6-api-documentation)
7. [Testing Procedures](#7-testing-procedures)
8. [Development Guidelines](#8-development-guidelines)
9. [Deployment Guide](#9-deployment-guide)
10. [Troubleshooting](#10-troubleshooting)
11. [Screenshots & Visual Reference](#11-screenshots--visual-reference)
12. [Future Roadmap](#12-future-roadmap)

---

## 1. System Overview

### What is ForgeMind?

ForgeMind is an AI-assisted cosplay planning and community platform that helps cosplayers:
- Find character references and plan cosplay projects
- Log and track their owned costume items
- Get AI-powered matching of owned items to character components
- Budget and manage projects
- Connect with other cosplayers through events
- Buy/sell costume items in the marketplace

### Technology Stack

**Frontend (Mobile App):**
- **Framework:** React Native with Expo SDK 57.0.0
- **Language:** TypeScript 5.3
- **State Management:** React Context API
- **Storage:** AsyncStorage (device-local)
- **3D Rendering:** @react-three/fiber + drei
- **Navigation:** React Navigation 6.x
- **Styling:** StyleSheet (React Native)

**Backend (API Server):**
- **Runtime:** Node.js 18+
- **Framework:** Express.js 4.x
- **Language:** TypeScript 5.x
- **Database:** PostgreSQL 14+
- **Authentication:** bcrypt + secure sessions
- **File Storage:** Local filesystem (uploads/)
- **API Style:** RESTful JSON

**AI Services (Flask):**
- **Runtime:** Python 3.10+
- **Framework:** Flask 3.x
- **ML Libraries:** scikit-learn, numpy
- **Models:** Attire matcher (character component matching)

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      FORGEMIND SYSTEM                        │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌────────────────┐    ┌──────────────┐
│ forgemind-    │    │ forgemind-     │    │ forgemind-   │
│   mobile      │    │   backend      │    │     ai       │
│  (React       │◄───┤  (Express.js   │◄───┤  (Flask ML)  │
│   Native)     │    │   + Node.js)   │    │              │
└───────────────┘    └────────────────┘    └──────────────┘
        │                     │
        │                     ▼
        │            ┌────────────────┐
        │            │  PostgreSQL    │
        │            │   Database     │
        │            └────────────────┘
        │
        ▼
┌───────────────┐
│ AsyncStorage  │
│ (Device)      │
└───────────────┘
```

### Current Version Status

- **Mobile App:** FE-5 (Owned-Item Logging) + E1 (3D Garment Pipeline) + E4 (Trim Safety Fix)
- **Backend:** BE-1 + D6 (Matcher Integration) + Chat Curated Terms
- **AI Services:** Attire Matcher connected end-to-end
- **Database:** Schema v0.2 (reconciled, locked)

---

## 2. Architecture

### 2.1 Three-Tier Architecture

**Presentation Tier (forgemind-mobile)**
- React Native mobile application
- Runs on iOS, Android, and Web browsers
- Handles all user interactions
- Stores user session locally (AsyncStorage)
- Makes HTTP requests to backend API

**Application Tier (forgemind-backend)**
- Express.js REST API server
- Handles authentication and authorization
- Validates all incoming data
- Proxies AI requests to Flask
- Manages database transactions
- Serves health endpoints

**Data Tier**
- **PostgreSQL Database:** Persistent storage for users, projects, listings, events
- **Flask AI Service:** Machine learning models for attire matching
- **Device Storage:** AsyncStorage for offline capability

### 2.2 Data Flow

**User Registration/Login:**
```
Mobile App → POST /auth/register or /auth/login
          → Backend validates credentials
          → Backend creates session in database
          → Backend returns session token
          → Mobile stores token in AsyncStorage
          → All subsequent requests include session header
```

**Attire Matching (AI Feature):**
```
Mobile App → AiMatcherService.requestMatch()
          → POST /api/ai/match (with session token)
          → Backend authenticates session
          → Backend transforms data format
          → Backend → POST Flask /api/attire-matcher/suggest
          → Flask loads character reference JSON
          → Flask scores each owned item against components
          → Flask returns matches (suggested_outfit, missing_items)
          → Backend validates response
          → Backend returns to mobile
          → Mobile displays 3D preview with matched garments
```

**Marketplace Listing Creation:**
```
Mobile App → CreateListingScreen
          → Client-side screener checks (word list)
          → POST /api/marketplace/listings
          → Backend authenticates session
          → Backend checks marketplace access
          → Backend runs content moderation (term lists)
          → Backend inserts into database
          → Backend returns created listing
          → Mobile navigates to listing detail
```

### 2.3 Authentication Flow

**Session-Based Authentication:**
1. User enters email + password
2. Backend hashes password with bcrypt
3. Backend queries users table
4. On success: generates session record in database
5. Returns session_id to client
6. Client stores session_id in AsyncStorage
7. Client sends `x-session-id` header with every request
8. Backend middleware validates session on each request

**Security Features:**
- Passwords hashed with bcrypt (10 rounds)
- Sessions stored server-side (not JWT)
- Session expiry after inactivity
- CORS configured for allowed origins
- Input validation on all endpoints
- SQL injection prevention (parameterized queries)

### 2.4 Directory Structure

**forgemind-mobile/**
```
src/
├── components/       # Reusable UI components (Button, Card, Input, etc.)
├── screens/          # Screen components organized by role
│   ├── cosplayer/   # Cosplayer-specific screens
│   ├── organizer/   # Organizer-specific screens
│   └── shared/      # Shared screens (welcome, onboarding)
├── navigation/       # Navigation structure (tabs, stacks)
├── contexts/         # React Context providers (User, Auth, Projects, etc.)
├── services/         # API services (AuthService, AiMatcherService)
├── types/            # TypeScript interfaces (mirror database schema)
├── data/             # Mock data seeds and registries
├── utils/            # Helper functions (readiness formula, validation, etc.)
└── theme/            # Design system tokens (colors, typography, spacing)

assets/
└── models/
    ├── 3D_Model_Male.glb
    ├── 3D_Model_Female.glb
    └── garments/
        ├── Wig_White_Cap_Male.glb
        └── Wig_White_Cap_Female.glb
```

**forgemind-backend/**
```
src/
├── auth/            # Authentication routes and middleware
├── marketplace/     # Marketplace listings and moderation
├── ai/              # AI proxy routes (matcher, screener)
├── moderation/      # Content moderation rules and terms
├── db.ts            # PostgreSQL connection pool
├── config.ts        # Environment configuration
└── index.ts         # Express app entry point

migrations/
└── [timestamp]_*.sql  # Database schema migrations
```

**forgemind-ai/**
```
src/
├── api.py                 # Flask application entry point
├── attire_matcher.py      # Matching algorithm implementation
└── character_attire/      # Character reference JSON files
    └── [character]/
        └── [variant].json
```

---

## 3. Components Built

### 3.1 Mobile App Screens (Complete List)

**Authentication Screens:**
- ✅ Welcome Screen (role selection)
- ✅ Login Screen
- ✅ Register Screen
- ✅ Onboarding Flow (4 screens: intro, role, account, body settings)

**Cosplayer Screens:**
- ✅ Character Browse (search + filter)
- ✅ Variant Selection (character details + variants list)
- ✅ Match Results (3D body preview + suggested outfit)
- ✅ Projects List
- ✅ Project Dashboard (tasks, budget, milestones)
- ✅ Create Project
- ✅ Owned Attire Dashboard (filterable inventory)
- ✅ Add Item (method selection: photo/text/voice)
- ✅ Item Confirmation (edit categorized fields)
- ✅ Item Detail (view/edit/delete, condition history)
- ✅ Profile Screen (logout, test mode switcher)
- ✅ Marketplace Home (browse listings)
- ✅ Create Listing
- ✅ Listing Detail
- ✅ My Listings
- ✅ Offer Detail
- ✅ Incoming/Outgoing Offers

**Organizer Screens:**
- ✅ Events List
- ✅ Event Detail (with participant readiness)
- ✅ Create Event
- ✅ Meetups/Group Management (placeholder)
- ✅ Chat/Calendar (placeholder)

**Shared Screens:**
- ✅ Settings
- ✅ Notifications (placeholder)

### 3.2 Reusable Components

**UI Components:**
- ✅ Button (primary, secondary, tertiary, destructive)
- ✅ Card (base, project, character, listing)
- ✅ Input (text, password, search, email)
- ✅ Badge (status indicators)
- ✅ Tag (chips for filters)
- ✅ Slider (body size, condition rating)
- ✅ DatePicker (calendar modal)
- ✅ StatusNotificationModal
- ✅ ConfirmationModal
- ✅ ErrorBoundary (crash recovery)
- ✅ ServerStatusBanner (offline indicator)

**3D Components:**
- ✅ Preview3D (Three.js scene wrapper)
- ✅ BodyModel (male/female GLB loader)
- ✅ GarmentLayer (runtime garment rendering)
- ✅ CameraControls (orbit, auto-rotate)

**Context Providers:**
- ✅ AuthContext (session management)
- ✅ UserContext (profile data)
- ✅ SelectionContext (character/variant selection)
- ✅ ProjectsContext (project CRUD)
- ✅ OwnedAttireContext (inventory CRUD)
- ✅ ThemeContext (design tokens)
- ✅ LogisticsContext (events, meetups)
- ✅ CalendarContext (calendar events)

### 3.3 Backend API Endpoints

**Authentication (/auth):**
- ✅ POST /auth/register - Create new user account
- ✅ POST /auth/login - Authenticate and create session
- ✅ POST /auth/logout - End session
- ✅ GET /auth/session - Validate current session

**AI Proxy (/api/ai):**
- ✅ POST /api/ai/match - Attire matching (proxies to Flask)
- ⚠️ POST /api/ai/categorize-photo - Photo categorization (mocked)
- ⚠️ POST /api/ai/transcribe-voice - Voice transcription (mocked)

**Marketplace (/api/marketplace):**
- ✅ GET /api/marketplace/listings - Browse listings
- ✅ POST /api/marketplace/listings - Create listing (with moderation)
- ✅ GET /api/marketplace/listings/:id - Get listing details
- ✅ PATCH /api/marketplace/listings/:id - Update listing
- ✅ DELETE /api/marketplace/listings/:id - Delete listing
- ✅ POST /api/marketplace/listings/:id/offers - Create offer
- ✅ GET /api/marketplace/offers/incoming - View received offers
- ✅ GET /api/marketplace/offers/outgoing - View sent offers
- ✅ PATCH /api/marketplace/offers/:id - Update offer status

**Health:**
- ✅ GET /health - Server health check (returns `{status: "ok", db: "ok"}`)

### 3.4 Database Tables

**Core Tables:**
- ✅ users (authentication and profiles)
- ✅ sessions (active user sessions)
- ✅ cosplayer_body_settings (body measurements)
- ✅ projects (cosplay projects)
- ✅ owned_attire (inventory items)
- ✅ marketplace_listings (items for sale/trade)
- ✅ marketplace_offers (buy/trade offers)
- ✅ community_events (conventions, meetups)
- ✅ calendar_events (user calendars)

**Junction Tables:**
- ✅ project_tasks (checklist items)
- ✅ project_budget_items (budget tracking)
- ✅ event_participants (event registrations)

**Full Schema:** See Section 5 below

---

## 4. Features Inventory

### 4.1 Implemented Features (✅)

**Authentication & User Management:**
- Multi-account support (email + password)
- Secure session-based authentication
- Profile management (display name, role, body settings)
- Test mode persona switcher (development only)

**Character Browse & Matching:**
- Search characters by name
- Filter by media type (Anime, Manga, Game, Original)
- View character variants
- **AI-Powered Attire Matching** (Flask ML model)
  - Scores owned items against character components
  - Returns suggested outfit with quality ratings
  - Shows missing items
  - Color matching (70%), keyword matching (20%), category matching (10%)

**Project Management:**
- Create cosplay projects linked to character variants
- Task checklist with status tracking
- Budget tracking (planned vs actual)
- Milestone creation and event linking
- **Readiness score formula** (task completion 40%, item match 30%, budget health 30%)

**Owned Attire Logging:**
- Three entry methods: Photo, Text Description, Voice Input
- Auto-categorization (type, color, style) - currently rule-based
- Flexibility tags (exact match, adaptable, crafting material)
- Condition rating (1-5 scale)
- Acquisition tracking (date, cost)
- Availability status (free, committed, damaged, lost)
- Condition history
- Item search and filtering

**3D Visualization (NEW - E1):**
- Male/Female body models (GLB files)
- Real garment rendering (white wig caps)
- Placeholder shapes for unmapped items
- **RULE-BASED garment mapping** (not AI)
- 3D preview in match results
- Camera controls (orbit, rotate)

**Marketplace:**
- Browse listings (filterable by type, condition)
- Create listings with photos
- **Content moderation** (rule-based term lists + language detection)
- Make offers (buy or trade)
- Manage incoming/outgoing offers
- Listing status workflow (available → sold/unavailable)

**Community & Events:**
- Browse community events
- Event detail with participant list
- **Group readiness calculation** (organizer view)
- Event creation and management
- Calendar integration (personal events)

**Design System:**
- 17-color palette (primary, secondary, accent, neutrals, status colors)
- Typography scale (H1-H3, Body, Caption, Button)
- Consistent spacing system (xs, sm, md, lg, xl)
- Border radius tokens
- Component library (18+ reusable components)

### 4.2 Partially Implemented Features (⚠️)

**Budgeting:**
- Basic budget tracking exists
- **NO ML cost forecasting** - uses static JSON budget templates
- Manual entry of planned vs actual costs

**Listing Screener:**
- Rule-based content moderation (term lists)
- Trained classifier exists (81% recall) but **NOT deployed**
- Currently uses 5 term categories (vulgar, adult, hate, prohibited, unrelated)

**Readiness Forecast:**
- Formula-based calculation (not ML)
- Does not predict future completion dates
- Static score based on current state

### 4.3 Missing Features (❌)

**AI Features Not Built:**
- ❌ Attire Suggestions (AI-recommended items to buy/make)
- ❌ Photo Categorization for Marketplace (auto-tagging listing photos)
- ❌ Voice Transcription (voice-to-text for descriptions)

**Core Features Not Built:**
- ❌ Real-time chat between users
- ❌ Photo editing/cropping in-app
- ❌ Push notifications
- ❌ Social sharing
- ❌ Reviews/ratings system
- ❌ Payment integration
- ❌ Shipping management
- ❌ Advanced search (location, price range)

**UI Enhancements Not Built:**
- ❌ Custom Inter font (using system fonts)
- ❌ Dark mode
- ❌ Accessibility features (screen reader, high contrast)
- ❌ Localization (currently English only)

---

## 5. Database Schema

### 5.1 Schema Version

**Current Version:** 0.2  
**Last Updated:** October 2026  
**Status:** Locked (no breaking changes without migration)

### 5.2 Core Tables

**users**
```sql
CREATE TABLE users (
  user_id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT,
  user_role TEXT NOT NULL CHECK (user_role IN ('cosplayer', 'organizer')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**sessions**
```sql
CREATE TABLE sessions (
  session_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);
```

**cosplayer_body_settings**
```sql
CREATE TABLE cosplayer_body_settings (
  user_id TEXT PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
  body_size NUMERIC(3,2) CHECK (body_size >= 0.0 AND body_size <= 1.0),
  condition_level INTEGER CHECK (condition_level BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**projects**
```sql
CREATE TABLE projects (
  project_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  character_id TEXT NOT NULL,
  variant_id TEXT NOT NULL,
  project_name TEXT NOT NULL,
  stated_budget NUMERIC(10,2),
  stated_skill_level TEXT,
  start_date DATE,
  target_completion_date DATE,
  linked_event_id TEXT,
  opted_in_readiness_sharing BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**owned_attire**
```sql
CREATE TABLE owned_attire (
  attire_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  entry_method TEXT NOT NULL CHECK (entry_method IN ('photo', 'text', 'voice')),
  photo_urls TEXT[],
  original_input_text TEXT,
  entry_language TEXT CHECK (entry_language IN ('english', 'taglish')),
  auto_categorized_type TEXT,
  auto_categorized_color TEXT,
  auto_categorized_style TEXT,
  flexibility_tag TEXT CHECK (flexibility_tag IN ('exact-match', 'adaptable', 'crafting-material')),
  condition_rating INTEGER CHECK (condition_rating BETWEEN 1 AND 5),
  acquisition_cost NUMERIC(10,2),
  acquired_date DATE,
  availability_status TEXT DEFAULT 'free' CHECK (availability_status IN ('free', 'committed', 'damaged', 'lost')),
  linked_project_id TEXT REFERENCES projects(project_id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**marketplace_listings**
```sql
CREATE TABLE marketplace_listings (
  listing_id TEXT PRIMARY KEY,
  seller_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  condition_rating INTEGER CHECK (condition_rating BETWEEN 1 AND 5),
  price_php NUMERIC(10,2),
  listing_type TEXT NOT NULL CHECK (listing_type IN ('sale', 'trade', 'free')),
  photo_urls TEXT[],
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'pending', 'sold', 'unavailable')),
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**marketplace_offers**
```sql
CREATE TABLE marketplace_offers (
  offer_id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES marketplace_listings(listing_id) ON DELETE CASCADE,
  buyer_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  offer_type TEXT NOT NULL CHECK (offer_type IN ('buy', 'trade')),
  offered_amount NUMERIC(10,2),
  offered_items TEXT[],
  message TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**community_events**
```sql
CREATE TABLE community_events (
  event_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL CHECK (event_type IN ('convention', 'photoshoot', 'meetup', 'workshop', 'other')),
  date DATE NOT NULL,
  location TEXT,
  organizer_id TEXT REFERENCES users(user_id) ON DELETE SET NULL,
  is_confirmed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.3 Junction Tables

**project_tasks**
```sql
CREATE TABLE project_tasks (
  task_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  status TEXT DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**project_budget_items**
```sql
CREATE TABLE project_budget_items (
  budget_item_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category TEXT,
  planned_amount NUMERIC(10,2) NOT NULL,
  actual_amount NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**event_participants**
```sql
CREATE TABLE event_participants (
  participant_id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES community_events(event_id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  project_id TEXT REFERENCES projects(project_id) ON DELETE SET NULL,
  registered_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);
```

### 5.4 Schema Documentation

**Full Schema File:** `forgemind-backend/migrations/001_initial_schema.sql`  
**Reconciliation Doc:** `forgemind-mobile/docs/database/SCHEMA_RECONCILIATION.md`  
**Lock Status:** Schema v0.2 locked - no breaking changes without migration plan

---

## 6. API Documentation

### 6.1 Base URL

**Development:**
- Local: `http://localhost:3000`
- LAN: `http://192.168.x.x:3000` (printed by backend on startup)
- Tunnel (cellular testing): Cloudflare or ngrok URL

**Headers Required:**
```
Content-Type: application/json
x-session-id: <session_token> (for authenticated endpoints)
```

### 6.2 Authentication Endpoints

**POST /auth/register**

Create a new user account.

Request:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "displayName": "John Doe",
  "role": "cosplayer"
}
```

Response (201):
```json
{
  "user": {
    "user_id": "user-abc123",
    "email": "user@example.com",
    "display_name": "John Doe",
    "user_role": "cosplayer"
  },
  "session": {
    "session_id": "sess-xyz789",
    "expires_at": "2026-10-26T12:00:00Z"
  }
}
```

Errors:
- 400: Invalid input (email format, password length)
- 409: Email already exists

---

**POST /auth/login**

Authenticate existing user.

Request:
```json
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

Response (200):
```json
{
  "user": {
    "user_id": "user-abc123",
    "email": "user@example.com",
    "display_name": "John Doe",
    "user_role": "cosplayer"
  },
  "session": {
    "session_id": "sess-xyz789",
    "expires_at": "2026-10-26T12:00:00Z"
  }
}
```

Errors:
- 400: Missing email or password
- 401: Invalid credentials

---

**POST /auth/logout**

End current session.

Headers:
```
x-session-id: sess-xyz789
```

Response (200):
```json
{
  "success": true
}
```

---

### 6.3 AI Endpoints

**POST /api/ai/match**

Match owned attire items to character variant components using Flask ML model.

**Authentication:** Required (session-only)

Request:
```json
{
  "characterId": "char-gojo-satoru",
  "variantId": "var-gojo-s2-uniform",
  "attireItems": [
    {
      "id": "item-123",
      "name": "White Wig",
      "type": "wig",
      "primaryColor": "#FFFFFF",
      "keywords": ["white", "short", "spiky"]
    }
  ]
}
```

Response (200):
```json
{
  "suggested_outfit": {
    "wig": {
      "item_id": "item-123",
      "score": 0.914,
      "confidence": "excellent",
      "breakdown": {
        "color": 1.0,
        "keywords": 0.75,
        "category": 1.0
      }
    },
    "top": null,
    "bottom": null,
    "accessory": null
  },
  "missing_items": ["top", "bottom", "accessory"],
  "match_quality": "good",
  "overall_score": 0.759
}
```

Errors:
- 400: Invalid character/variant ID format
- 401: No session (not logged in)
- 404: Character variant not found
- 502: Flask service returned invalid response
- 503: Flask service unavailable (timeout or crash)

**Timeout:** 8 seconds  
**Max Items:** 100 per request

---

### 6.4 Marketplace Endpoints

**GET /api/marketplace/listings**

Browse marketplace listings.

Query Parameters:
- `type` (optional): Filter by listing type (sale, trade, free)
- `category` (optional): Filter by category
- `status` (optional): Filter by status (available, sold)
- `limit` (optional): Max results (default 50, max 100)
- `offset` (optional): Pagination offset (default 0)

Response (200):
```json
{
  "listings": [
    {
      "listing_id": "list-abc123",
      "seller_id": "user-xyz789",
      "title": "White Cosplay Wig",
      "description": "Short spiky white wig...",
      "category": "wigs",
      "condition_rating": 5,
      "price_php": 500,
      "listing_type": "sale",
      "photo_urls": ["https://..."],
      "status": "available",
      "created_at": "2026-10-15T10:00:00Z"
    }
  ],
  "total": 42,
  "limit": 50,
  "offset": 0
}
```

---

**POST /api/marketplace/listings**

Create new marketplace listing (with content moderation).

**Authentication:** Required (marketplace access)

Request:
```json
{
  "title": "White Cosplay Wig",
  "description": "Short spiky white wig, excellent condition",
  "category": "wigs",
  "conditionRating": 5,
  "pricePHP": 500,
  "listingType": "sale",
  "photoUrls": ["data:image/jpeg;base64,..."]
}
```

Response (201):
```json
{
  "listing_id": "list-abc123",
  "status": "available",
  "created_at": "2026-10-15T10:00:00Z"
}
```

Errors:
- 400: Invalid input (title too long, negative price)
- 401: Not logged in
- 403: Marketplace access not granted
- 422: Content moderation failed (vulgar/prohibited terms)

---

### 6.5 Health Endpoint

**GET /health**

Server health check.

Response (200):
```json
{
  "status": "ok",
  "db": "ok"
}
```

Errors:
- 503: Database connection failed (`{status: "ok", db: "error"}`)

---

## 7. Testing Procedures

### 7.1 Local Development Testing

**Prerequisites:**
1. Backend running on port 3000
2. Flask AI running on port 5000 (optional, for matcher testing)
3. PostgreSQL database running
4. Metro bundler running

**Start All Services:**

Terminal 1 - Backend:
```powershell
cd forgemind-backend
npm run dev
# Should show: forgemind-backend listening on 0.0.0.0:3000
```

Terminal 2 - Flask (optional):
```powershell
cd forgemind-ai
.\venv\Scripts\python.exe src\api.py
# Should show: Running on http://localhost:5000
```

Terminal 3 - Mobile:
```powershell
cd forgemind-mobile
npm run web
# Opens browser at http://localhost:8081
```

### 7.2 Testing Checklist

**Authentication Flow:**
- [ ] Register new account (valid email format, password 8+ chars)
- [ ] Register fails with duplicate email (409 error)
- [ ] Login with correct credentials succeeds
- [ ] Login with wrong password fails (401 error)
- [ ] Logout clears session
- [ ] Subsequent requests after logout fail (401 error)

**Character Browse & Matching:**
- [ ] Search characters by name
- [ ] Filter by media type (Anime, Manga, Game, Original)
- [ ] Select character variant
- [ ] Match button navigates to results screen
- [ ] **WITH FLASK RUNNING:** Match shows real scores and suggestions
- [ ] **WITHOUT FLASK:** Match shows error message (503 unavailable)
- [ ] 3D preview renders body model
- [ ] White wig shows real GLB model (not placeholder)
- [ ] Other items show placeholder shapes

**Project Management:**
- [ ] Create new project
- [ ] Add task to project
- [ ] Mark task complete
- [ ] Add budget item
- [ ] Readiness percentage updates
- [ ] Link project to event
- [ ] Project appears in projects list

**Owned Attire:**
- [ ] Add item via photo (opens image picker)
- [ ] Add item via text description
- [ ] Add item via voice input (shows mock recorder)
- [ ] Item confirmation screen shows categorized fields
- [ ] Edit auto-categorized type/color/style
- [ ] Save item to inventory
- [ ] Item appears in Owned Attire dashboard
- [ ] Filter items by type/color/availability
- [ ] View item detail
- [ ] Edit item
- [ ] Delete item

**Marketplace:**
- [ ] Browse marketplace listings
- [ ] Filter by type/category
- [ ] Create listing (fills all required fields)
- [ ] **Content moderation blocks vulgar terms** (test with "test [vulgar word]")
- [ ] Listing appears in My Listings
- [ ] Make offer on listing
- [ ] View incoming offers
- [ ] Accept/reject offer
- [ ] Listing status updates to sold

**3D Garments (E1):**
- [ ] Match results show 3D preview
- [ ] White wig renders as GLB (not red placeholder)
- [ ] Black wig renders as red placeholder (no GLB exists)
- [ ] Camera controls work (drag to rotate, pinch to zoom)
- [ ] Disclaimer text shows: "Only items with a 3D garment are shown"

### 7.3 Cross-Platform Testing

**Web Testing:**
- Browser: Chrome, Firefox, Safari, Edge
- Viewport: Desktop (1920x1080), Tablet (768x1024), Mobile (375x667)
- Check: Responsive layout, touch events, keyboard navigation

**iOS Testing:**
- Expo Go app on iOS device
- Check: AsyncStorage persistence, camera permissions, 3D rendering performance

**Android Testing:**
- Expo Go app on Android device
- Check: AsyncStorage persistence, camera permissions, back button behavior

### 7.4 Error Testing

**Network Errors:**
- Turn off backend → App shows "Server unavailable" banner
- Slow network → Requests timeout after 10 seconds
- Turn off Flask → Matcher returns 503 error

**Validation Errors:**
- Submit empty form → Shows field-specific errors
- Invalid email format → "Please enter a valid email address"
- Short password → "Password must be at least 8 characters"

**Content Moderation:**
- Try to create listing with vulgar term → 422 error with details
- Try to create listing with prohibited item → 422 error with details

### 7.5 Automated Tests

**Backend Tests:**
```powershell
cd forgemind-backend
npm test
```

**Mobile Tests:**
```powershell
cd forgemind-mobile

# Type checking
npx tsc --noEmit

# Garment registry validation
node scripts/check_garment_registry.js

# Garment mapping tests
node scripts/check_garment_mapping.mjs

# Trim safety tests
npx tsx scripts/check_trim_safety.ts

# ErrorBoundary validation
node scripts/check_error_boundary.mjs
```

---

## 8. Development Guidelines

### 8.1 Code Style

**TypeScript:**
- Use `interface` for data shapes, `type` for unions/intersections
- Prefer `const` over `let`, avoid `var`
- Use explicit return types for functions
- Enable strict mode in tsconfig.json

**React Native:**
- Functional components with hooks (no class components except ErrorBoundary)
- Use React Context for global state (not Redux/MobX)
- StyleSheet.create() for all styles (not inline objects)
- No third-party UI libraries (Ant Design, Material UI) - use custom components

**Naming Conventions:**
- **Database fields:** snake_case (user_id, created_at)
- **TypeScript interfaces:** PascalCase (UserProfile, ProjectData)
- **Functions/variables:** camelCase (getUserById, isLoading)
- **Components:** PascalCase (Button, ProjectCard)
- **Files:** PascalCase for components (Button.tsx), camelCase for utils (readiness.ts)

**File Organization:**
```
// Component structure
ComponentName.tsx           # Component implementation
ComponentName.styles.ts     # Styles (if separated)
ComponentName.test.tsx      # Unit tests (if exist)
```

### 8.2 Git Workflow

**Branch Strategy:**
- `main` - Production-ready code (locked)
- `feature/*` - Feature branches (e.g., `feature/chat-app`)
- `bugfix/*` - Bug fix branches
- `hotfix/*` - Critical production fixes

**Commit Messages:**
Format: `<type>: <description>`

Types:
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation update
- `style:` - Code formatting (no logic change)
- `refactor:` - Code restructure (no behavior change)
- `test:` - Add/update tests
- `chore:` - Build/config changes

Examples:
```
feat: Add 3D garment rendering to match results
fix: Trim safety guard against undefined values
docs: Update API documentation with matcher endpoint
refactor: Extract garment mapping to separate function
```

**Pull Request Template:**
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] New feature
- [ ] Bug fix
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] All existing tests pass
- [ ] New tests added (if applicable)
- [ ] Manually tested on web/mobile

## Screenshots (if UI change)
[Add screenshots here]

## Checklist
- [ ] TypeScript compiles without errors
- [ ] No console errors in development
- [ ] Updated CHANGELOG.md
- [ ] Updated relevant documentation
```

### 8.3 Adding New Features

**Step 1: Plan**
1. Define feature scope (what's included, what's excluded)
2. Design database schema changes (if needed)
3. Design API endpoints (request/response formats)
4. Design UI screens (wireframes or sketches)
5. Estimate effort (small: 1-2 days, medium: 3-5 days, large: 1+ week)

**Step 2: Database**
1. Create migration file: `migrations/[timestamp]_feature_name.sql`
2. Write SQL for table creation/modification
3. Test migration on local database
4. Update TypeScript interfaces in `src/types/`

**Step 3: Backend**
1. Create route file in `src/[feature]/`
2. Implement request validation
3. Implement business logic
4. Add error handling
5. Test with curl or Postman

**Step 4: Mobile**
1. Create TypeScript interface in `src/types/`
2. Create service file in `src/services/`
3. Create context provider (if needed)
4. Create screen components
5. Add navigation routes
6. Test in web browser first, then device

**Step 5: Documentation**
1. Update README.md with feature description
2. Update CHANGELOG.md with changes
3. Add API documentation (if new endpoints)
4. Create/update testing guide
5. Record any known limitations

### 8.4 Debugging Tips

**Backend Debugging:**
- Check logs in terminal (all requests logged)
- Use `console.log()` liberally (removed before commit)
- Check database state: `psql -U postgres -d forgemind`
- Test endpoints with curl:
  ```powershell
  curl.exe -X POST http://localhost:3000/api/ai/match `
    -H "Content-Type: application/json" `
    -H "x-session-id: YOUR_SESSION_ID" `
    -d "{\"characterId\":\"char-gojo\",\"variantId\":\"var-s2\",\"attireItems\":[]}"
  ```

**Mobile Debugging:**
- Open React DevTools in browser (F12)
- Check Metro logs in terminal
- Use React Native Debugger (standalone app)
- Add console.log() statements
- Check AsyncStorage: `AsyncStorage.getAllKeys()` in console

**Common Issues:**
- **"Cannot read property 'trim' of undefined"** → Check if value can be null/undefined before calling .trim()
- **"Network request failed"** → Backend not running or wrong URL
- **"401 Unauthorized"** → Session expired or not logged in
- **"CORS error"** → Backend ALLOWED_ORIGINS not configured for your origin
- **White screen** → Check for JavaScript errors in console, ErrorBoundary should catch render errors

---

## 9. Deployment Guide

### 9.1 Environment Setup

**Production Environment Requirements:**
- Node.js 18+ LTS
- PostgreSQL 14+
- Python 3.10+ (for Flask)
- Domain name with SSL certificate
- Minimum 2GB RAM, 20GB disk space

### 9.2 Backend Deployment

**Option 1: Traditional Server (VPS)**

1. **Install Dependencies:**
   ```bash
   # Ubuntu/Debian
   sudo apt update
   sudo apt install nodejs npm postgresql python3 python3-pip
   
   # Install PM2 for process management
   sudo npm install -g pm2
   ```

2. **Clone Repository:**
   ```bash
   git clone <repository-url>
   cd CosForge_System
   ```

3. **Setup Database:**
   ```bash
   sudo -u postgres psql
   CREATE DATABASE forgemind;
   CREATE USER forgemind_user WITH PASSWORD 'secure_password';
   GRANT ALL PRIVILEGES ON DATABASE forgemind TO forgemind_user;
   \q
   
   # Run migrations
   cd forgemind-backend
   psql -U forgemind_user -d forgemind -f migrations/001_initial_schema.sql
   ```

4. **Configure Backend:**
   ```bash
   cd forgemind-backend
   cp .env.example .env
   nano .env
   ```
   
   Edit .env:
   ```
   NODE_ENV=production
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=forgemind
   DB_USER=forgemind_user
   DB_PASSWORD=secure_password
   SESSION_SECRET=generate_random_32_char_string
   ALLOWED_ORIGINS=https://yourdomain.com
   FLASK_AI_URL=http://localhost:5000
   ```

5. **Build and Start:**
   ```bash
   npm install
   npm run build
   pm2 start dist/index.js --name forgemind-backend
   pm2 save
   pm2 startup  # Follow instructions to enable startup on boot
   ```

6. **Setup Flask:**
   ```bash
   cd ../forgemind-ai
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   pm2 start src/api.py --name forgemind-ai --interpreter python
   ```

7. **Configure Nginx:**
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

8. **SSL Certificate:**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

**Option 2: Cloud Platform (Heroku, Railway, Render)**

See platform-specific documentation for deployment steps.

### 9.3 Mobile App Deployment

**Build for Production:**

1. **Configure app.json:**
   ```json
   {
     "expo": {
       "name": "ForgeMind",
       "slug": "forgemind",
       "version": "1.0.0",
       "ios": {
         "bundleIdentifier": "com.yourcompany.forgemind",
         "buildNumber": "1"
       },
       "android": {
         "package": "com.yourcompany.forgemind",
         "versionCode": 1
       }
     }
   }
   ```

2. **Set Production API URL:**
   ```bash
   # In .env.local
   EXPO_PUBLIC_API_URL=https://api.yourdomain.com
   ```

3. **Build with EAS:**
   ```bash
   npm install -g eas-cli
   eas login
   eas build:configure
   
   # Build for Android
   eas build --platform android --profile production
   
   # Build for iOS
   eas build --platform ios --profile production
   ```

4. **Submit to Stores:**
   ```bash
   # Android (Google Play)
   eas submit --platform android
   
   # iOS (App Store)
   eas submit --platform ios
   ```

### 9.4 Monitoring & Maintenance

**Health Checks:**
- Backend: `GET https://api.yourdomain.com/health`
- Expected: `{status: "ok", db: "ok"}`
- Monitor with UptimeRobot or similar service

**Logs:**
```bash
# Backend logs
pm2 logs forgemind-backend

# Flask logs
pm2 logs forgemind-ai

# Nginx logs
sudo tail -f /var/log/nginx/error.log
```

**Database Backups:**
```bash
# Daily backup script
pg_dump -U forgemind_user forgemind > backup_$(date +%Y%m%d).sql

# Restore from backup
psql -U forgemind_user forgemind < backup_20261019.sql
```

---

## 10. Troubleshooting

### 10.1 Common Issues

**Issue: "Cannot connect to backend"**

Symptoms: Mobile app shows "Server unavailable" banner

Solutions:
1. Check backend is running: `curl http://localhost:3000/health`
2. Check firewall allows port 3000: `netsh firewall show state`
3. Verify CORS origins include your origin
4. Check mobile app uses correct URL (not localhost on device)
5. For cellular testing: Use ngrok/cloudflared tunnel

---

**Issue: "TypeError: Cannot read property 'trim' of undefined"**

Symptoms: Hundreds of errors in Metro logs after ProjectDashboard

Solutions:
1. **FIXED in E4** - Update to latest code (commit dbf53df or later)
2. Root cause: Old owned_attire items missing auto_categorized_color field
3. Fix adds guards: `(value ?? '').trim()` instead of `value.trim()`

---

**Issue: "Matcher returns 404 not found"**

Symptoms: Match button shows error "character variant not found"

Solutions:
1. Check Flask is running: `curl http://localhost:5000/health`
2. Verify character reference JSON exists in `forgemind-ai/src/character_attire/`
3. Check variant ID mapping in mobile app's matcherSlugs.ts
4. Only 1 of 12 variants currently mapped (Gojo Season 2 Uniform)

---

**Issue: "ErrorBoundary crash loop"**

Symptoms: App shows error screen, clicking "Try again" crashes again

Solutions:
1. **FIXED in D7c** - ErrorBoundary no longer uses Button component
2. Clear AsyncStorage: Delete app data, or run `AsyncStorage.clear()`
3. Check browser console for actual error message
4. Look for render errors (not event handler errors)

---

**Issue: "White wig not showing in 3D preview"**

Symptoms: Match results show red placeholder instead of white wig model

Solutions:
1. **REQUIRES VISUAL TEST** - Not tested yet (E1 Step 5)
2. Check bundle includes GLB files: Look in build output
3. Verify garment mapping returns wig: Test with check_garment_mapping.mjs
4. Check browser console for GLB loading errors
5. Ensure owned item has `auto_categorized_color: "white"`

---

**Issue: "Session expired" after every request**

Symptoms: User keeps getting logged out

Solutions:
1. Check backend logs for session validation failures
2. Verify session_id stored in AsyncStorage: `await AsyncStorage.getItem('@forgemind:session')`
3. Check session expiry time in database: `SELECT expires_at FROM sessions WHERE session_id = 'xxx'`
4. Ensure x-session-id header sent with every request

---

**Issue: "Marketplace listing rejected by moderation"**

Symptoms: Create listing fails with 422 error

Solutions:
1. Check error message for flagged terms
2. Review listing title/description for prohibited words
3. Check backend logs for moderation details
4. See term lists in `forgemind-backend/src/moderation/`
5. If false positive: Rephrase text or report issue

---

### 10.2 Performance Issues

**Issue: 3D preview laggy on device**

Solutions:
1. Reduce polygon count in GLB models
2. Limit number of garments rendered simultaneously
3. Disable auto-rotate on low-end devices
4. Use lower quality textures

**Issue: Slow database queries**

Solutions:
1. Add indexes on frequently queried columns
2. Use EXPLAIN ANALYZE to identify slow queries
3. Consider pagination for large result sets
4. Cache frequently accessed data

---

## 11. Screenshots & Visual Reference

> **NOTE:** Screenshots should be captured and inserted in this section. Below are placeholders for required screenshots.

### 11.1 Authentication Flow

**📸 Screenshot Needed: Welcome Screen**
- Location: Open app for first time
- Shows: Role selection buttons (Cosplayer, Organizer)
- File: `docs/screenshots/01_welcome_screen.png`

**📸 Screenshot Needed: Register Screen**
- Location: Click "Create Account" from welcome
- Shows: Email, password, display name, role fields
- File: `docs/screenshots/02_register_screen.png`

**📸 Screenshot Needed: Login Screen**
- Location: Click "Sign In" from welcome
- Shows: Email and password fields, login button
- File: `docs/screenshots/03_login_screen.png`

### 11.2 Character Browse & Matching

**📸 Screenshot Needed: Character Browse**
- Location: Characters tab (bottom nav)
- Shows: Search bar, media filter chips, character cards
- File: `docs/screenshots/04_character_browse.png`

**📸 Screenshot Needed: Variant Selection**
- Location: Select character from browse
- Shows: Character details, variant list
- File: `docs/screenshots/05_variant_selection.png`

**📸 Screenshot Needed: Match Results - 3D Preview**
- Location: Click "Match" on variant
- Shows: 3D body with garments, suggested outfit list
- File: `docs/screenshots/06_match_results_3d.png`

**📸 Screenshot Needed: Match Results - White Wig Rendered**
- Location: Same as above, with white wig matched
- Shows: Real white wig GLB model on head (not red placeholder)
- File: `docs/screenshots/07_match_white_wig.png`

### 11.3 Project Management

**📸 Screenshot Needed: Projects List**
- Location: Home tab (bottom nav)
- Shows: Project cards with readiness percentages
- File: `docs/screenshots/08_projects_list.png`

**📸 Screenshot Needed: Project Dashboard**
- Location: Click project from list
- Shows: Tasks section, budget section, milestones
- File: `docs/screenshots/09_project_dashboard.png`

**📸 Screenshot Needed: Create Project**
- Location: Click "+" button on projects list
- Shows: Character selection, project name, budget fields
- File: `docs/screenshots/10_create_project.png`

### 11.4 Owned Attire

**📸 Screenshot Needed: Owned Attire Dashboard**
- Location: Items tab (bottom nav)
- Shows: Filter chips, item cards with photos
- File: `docs/screenshots/11_owned_attire_dashboard.png`

**📸 Screenshot Needed: Add Item - Method Selection**
- Location: Click "+" on owned attire
- Shows: Three method buttons (Photo, Text, Voice)
- File: `docs/screenshots/12_add_item_methods.png`

**📸 Screenshot Needed: Item Confirmation Screen**
- Location: After selecting entry method
- Shows: Categorized fields, flexibility tag, condition slider
- File: `docs/screenshots/13_item_confirmation.png`

**📸 Screenshot Needed: Item Detail**
- Location: Click item card from dashboard
- Shows: Full item details, edit/delete buttons
- File: `docs/screenshots/14_item_detail.png`

### 11.5 Marketplace

**📸 Screenshot Needed: Marketplace Home**
- Location: Marketplace tab (bottom nav)
- Shows: Browse listings, filter options
- File: `docs/screenshots/15_marketplace_home.png`

**📸 Screenshot Needed: Create Listing**
- Location: Click "Sell Item" from marketplace
- Shows: Title, description, photo upload, price fields
- File: `docs/screenshots/16_create_listing.png`

**📸 Screenshot Needed: Listing Detail**
- Location: Click listing card
- Shows: Photos, description, price, make offer button
- File: `docs/screenshots/17_listing_detail.png`

**📸 Screenshot Needed: Offer Management**
- Location: Offers tab from marketplace
- Shows: Incoming and outgoing offers
- File: `docs/screenshots/18_offers.png`

### 11.6 Community & Events

**📸 Screenshot Needed: Events List**
- Location: Events tab (organizer role)
- Shows: Community events, create event button
- File: `docs/screenshots/19_events_list.png`

**📸 Screenshot Needed: Event Detail**
- Location: Click event card
- Shows: Event info, participant list with readiness
- File: `docs/screenshots/20_event_detail.png`

### 11.7 Error States

**📸 Screenshot Needed: ErrorBoundary Screen**
- Location: Force an error in render
- Shows: Error icon, "Something went wrong" message, Try again button
- File: `docs/screenshots/21_error_boundary.png`

**📸 Screenshot Needed: Server Unavailable Banner**
- Location: Turn off backend, open app
- Shows: Red banner at top "Server unavailable"
- File: `docs/screenshots/22_server_unavailable.png`

### 11.8 Backend Testing

**📸 Screenshot Needed: Postman/curl Test**
- Shows: Health endpoint returning `{status: "ok", db: "ok"}`
- File: `docs/screenshots/23_backend_health.png`

**📸 Screenshot Needed: Database Schema**
- Shows: PostgreSQL tables list from pgAdmin or psql
- File: `docs/screenshots/24_database_schema.png`

**📸 Screenshot Needed: Flask Matcher Response**
- Shows: JSON response from Flask /api/attire-matcher/suggest
- File: `docs/screenshots/25_flask_matcher.png`

---

### How to Capture Screenshots

**For Mobile App (Web):**
1. Start Metro: `npm run web`
2. Open browser at http://localhost:8081
3. Open DevTools (F12) → Toggle device toolbar (Ctrl+Shift+M)
4. Select iPhone 12 Pro or Pixel 5
5. Navigate to screen
6. Use browser screenshot tool or Snipping Tool (Windows+Shift+S)
7. Save to `docs/screenshots/[filename].png`

**For Mobile App (Device):**
1. Open Expo Go on physical device
2. Scan QR code from Metro
3. Navigate to screen
4. Take screenshot (volume down + power on most devices)
5. Transfer to computer via USB or cloud
6. Save to `docs/screenshots/[filename].png`

**For Backend/Database:**
1. Use Postman or curl for API requests
2. Screenshot the request/response
3. Use pgAdmin or DBeaver for database views
4. Screenshot the schema or query results
5. Save to `docs/screenshots/[filename].png`

---

## 12. Future Roadmap

### 12.1 Near-Term (Next 1-3 Months)

**Priority 1: Complete AI Features**
- [ ] Deploy trained listing screener classifier (81% recall vs 48% current)
- [ ] Build attire suggestion engine (recommend items to buy/make)
- [ ] Implement real photo categorization for marketplace
- [ ] Add voice transcription for text inputs

**Priority 2: Visual Testing & Polish**
- [ ] Manual test 3D garment rendering on web
- [ ] Manual test 3D garment rendering on device
- [ ] Generate 10+ additional garment GLB files
- [ ] Improve garment positioning (bone attachment)
- [ ] Add loading animations
- [ ] Improve error messages

**Priority 3: Marketplace Enhancements**
- [ ] Add payment integration (PayMongo, GCash, PayPal)
- [ ] Add shipping address management
- [ ] Add buyer/seller ratings system
- [ ] Add advanced search (location, price range)
- [ ] Add saved searches / favorites

### 12.2 Mid-Term (3-6 Months)

**Core Features:**
- [ ] Real-time chat between users
- [ ] Push notifications (offers, messages, events)
- [ ] Photo editing/cropping in-app
- [ ] Social sharing (projects, achievements)
- [ ] Referral system
- [ ] Achievements/badges

**Technical Improvements:**
- [ ] Migrate to Inter font
- [ ] Add dark mode
- [ ] Improve accessibility (screen reader, high contrast)
- [ ] Add localization (Tagalog, Japanese)
- [ ] Optimize bundle size
- [ ] Add unit tests (Jest, React Testing Library)
- [ ] Add E2E tests (Detox)

**Content:**
- [ ] Add 50+ more characters
- [ ] Add 200+ more variants
- [ ] Create 100+ garment GLB files
- [ ] Build Blender plugin for garment creation

### 12.3 Long-Term (6-12 Months)

**Advanced Features:**
- [ ] AR try-on (use device camera + 3D garments)
- [ ] Custom body scanning (photo-based measurement)
- [ ] AI-generated costume mockups (DALL-E/Midjourney integration)
- [ ] Skill tutorials (video guides for crafting)
- [ ] Event ticket sales
- [ ] Convention schedule integration

**Platform Expansion:**
- [ ] Web version (full React app, not just Expo web)
- [ ] Desktop app (Electron)
- [ ] API for third-party integrations
- [ ] Public API documentation
- [ ] Developer portal

**Business Features:**
- [ ] Premium subscription (advanced features)
- [ ] Commission marketplace (request custom work)
- [ ] Vendor directory (fabric shops, 3D printing services)
- [ ] Sponsorship/advertising system
- [ ] Convention partnership program

---

## 13. Appendix

### 13.1 Related Documentation Files

**Mobile App:**
- `forgemind-mobile/README.md` - Quick start guide
- `forgemind-mobile/HOW_TO_TEST.md` - Testing procedures
- `forgemind-mobile/HOW_TO_RUN_SERVER.md` - Server setup
- `forgemind-mobile/CHANGELOG.md` - Detailed change history
- `forgemind-mobile/CELLULAR_TESTING_GUIDE.md` - Ngrok/tunnel setup
- `forgemind-mobile/docs/GARMENT_SPEC.md` - 3D garment specification
- `forgemind-mobile/docs/AI_PROGRESS.md` - AI feature inventory
- `forgemind-mobile/docs/database/SCHEMA_RECONCILIATION.md` - Schema v0.2 lock

**Backend:**
- `forgemind-backend/README.md` - API setup guide
- `forgemind-backend/migrations/` - Database migration scripts
- `forgemind-backend/src/moderation/` - Content moderation term lists

**AI Service:**
- `forgemind-ai/README.md` - Flask setup guide
- `forgemind-ai/src/character_attire/` - Character reference data

**Root Directory:**
- `FORGEMIND_COMPLETE_SYSTEM_DOCUMENTATION.md` - This file
- `ForgeMind_Phase0_Foundation.md` - Original phase 0 specification
- Various session report files (FE-1, FE-2, E1, D6, etc.)

### 13.2 Key Contacts & Resources

**Project Owner:** [Your Name]  
**Repository:** [Repository URL]  
**Issue Tracker:** [Issue Tracker URL]  
**Documentation:** This file + related docs above

**External Resources:**
- Expo Documentation: https://docs.expo.dev/
- React Native Documentation: https://reactnative.dev/
- PostgreSQL Documentation: https://www.postgresql.org/docs/
- Three.js Documentation: https://threejs.org/docs/

### 13.3 Glossary

**Terms:**
- **Attire:** Costume item (wig, jacket, pants, accessory)
- **Variant:** Specific costume version of a character (e.g., Gojo Season 2 Uniform)
- **Matcher:** AI service that matches owned items to character components
- **Readiness:** Project completion percentage (0-100%)
- **GLB:** 3D model file format (binary glTF)
- **AsyncStorage:** React Native's device-local storage API
- **Session:** Backend authentication token stored in database
- **Moderation:** Content screening for marketplace listings

**Acronyms:**
- **FE:** Frontend (mobile app feature)
- **BE:** Backend (API feature)
- **E1:** 3D garment pipeline task
- **D6:** Matcher integration task
- **ML:** Machine Learning
- **AI:** Artificial Intelligence
- **CRUD:** Create, Read, Update, Delete
- **API:** Application Programming Interface
- **REST:** Representational State Transfer
- **JSON:** JavaScript Object Notation
- **SQL:** Structured Query Language

---

## Document Maintenance

**Last Updated:** October 19, 2026  
**Next Review:** November 2026  
**Maintained By:** Development Team

**Update Triggers:**
- Major feature release
- API endpoint changes
- Database schema changes
- Architecture changes
- Deployment procedure changes

**How to Update:**
1. Make changes to relevant section
2. Update "Last Updated" date
3. Add note in CHANGELOG.md
4. Commit with message: `docs: Update system documentation - [section changed]`

---

**END OF DOCUMENT**
