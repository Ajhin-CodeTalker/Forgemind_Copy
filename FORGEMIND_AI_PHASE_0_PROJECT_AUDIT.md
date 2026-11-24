# FORGEMIND AI PHASE 0 — PROJECT AUDIT (CORRECTED)

**Date**: November 23, 2026  
**Revision**: CORRECTED after user clarifications  
**Status**: INVESTIGATION COMPLETE  
**Auditor**: Kiro AI Agent  
**Thesis**: FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

---

## EXECUTIVE SUMMARY

This audit documents the existing FORGEMIND project architecture before implementing the **Image-to-3D Reconstruction and AI Integration** system. The project has a working foundation with React Native Expo mobile frontend, Node.js Express backend, PostgreSQL database, Python AI services, and existing 3D viewer infrastructure.

**CRITICAL FINDINGS (CORRECTED):**
1. **NO existing image-to-3D reconstruction** — Must implement from scratch
2. **Existing AI**: Gemini and Groq (text/vision for analysis) — NOT connected to 3D generation
3. **Existing 3D viewer**: Working CostumeViewer component with Three.js/react-three-fiber
4. **Body models**: **Male V9 and Female V3** (NOT V2) — 1.9m height, 23 bones, A-pose, currently deployed
5. **API keys**: Backend .env EXISTS but **remove.bg and Meshy API keys NOT FOUND** (0 matches)
6. **Datasets**: Large fashion/character datasets present but NOT connected to new pipeline
7. **Blender**: **NOT INSTALLED** on this system — Cannot execute Blender scripts locally
8. **live-photo-outfit**: Git worktree with existing photo-to-outfit analysis (backend route exists)

---

## 1. PROJECT ARCHITECTURE

### 1.1 WORKSPACE STRUCTURE

**Root**: `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy`

| Component | Location | Branch | Status |
|-----------|----------|--------|--------|
| **Backend** | `forgemind-backend` | `feature/forgemind-learning-outfit` | ACTIVE |
| **Mobile** | `forgemind-mobile` | `feature/live-photo-outfit` | ACTIVE |
| **AI Services** | `forgemind-ai` | (Python Flask) | ACTIVE |
| **Live Photo Outfit** | `live-photo-outfit` | `feature/live-photo-outfit` | WORKTREE (Separate git) |
| **Datasets** | `forgemind-ai/datasets` | N/A | READ-ONLY |
| **Character Models** | `forgemind-ai/chracters_datasets` | N/A | READ-ONLY |
| **3D Assets** | `assets/models/garments` | N/A | STATIC |

**KEY FINDING**: `live-photo-outfit` is a SEPARATE git worktree, not a subdirectory of `forgemind-mobile`. It appears to be a parallel implementation or testing environment.

---

### 1.2 TECHNOLOGY STACK

#### **Frontend (Mobile)**
- **Framework**: React Native with Expo SDK 58.0.17
- **Navigation**: React Navigation 7.x (Bottom Tabs + Native Stack)
- **3D Rendering**: Three.js 0.170.0 + @react-three/fiber 9.8.1 + @react-three/drei 10.7.8
- **State**: AsyncStorage for persistence, Context API for state
- **UI**: Custom component library (no external UI framework)
- **Image Handling**: expo-image-picker, expo-file-system
- **Platform Support**: Android, iOS, Web (via expo-web)

#### **Backend**
- **Runtime**: Node.js 20+ with TypeScript 5.5.3
- **Framework**: Express 4.19.2
- **Database**: PostgreSQL 8.12.0 (local development: `forgemind_dev`)
- **Migrations**: node-pg-migrate 9.0.0
- **Auth**: bcryptjs 3.0.3 (password hashing)
- **File Upload**: multer 2.4.0
- **CORS**: Enabled for local development

#### **AI Services (Python)**
- **Flask API** (Python): Character matching, marketplace screening
- **Models**: TensorFlow/PyTorch (in forgemind-ai)
- **Vision**: Google Gemini API (backend proxy)
- **Transcription**: Not actively used (OpenAI Whisper placeholder)

#### **Database**
- **Type**: PostgreSQL (local development)
- **Applied Migrations**: 30 migrations (as of DB-1 changelog entry)
- **Key Tables**: 
  - `users`, `sessions`
  - `owned_attire` (inventory with `photo_urls` as JSONB)
  - `listings`, `structured_offers`, `trades`
  - `projects`, `characters`, `events`
  - `planning_plans`, `planning_ledger`

---

## 2. EXISTING AI INTEGRATIONS

### 2.1 GOOGLE GEMINI

**Configuration**: `forgemind-backend/src/ai/geminiConfig.json`

```json
{
  "activeCandidate": "primary",
  "candidates": {
    "primary": { "model": "gemini-3.5-flash", "status": "unconfirmed" },
    "fallback": { "model": "gemini-3.6-flash", "status": "unconfirmed" }
  }
}
```

**Current Usage**:
- **Text Analysis**: Planning assistance, costume analysis
- **Vision (Photo Categorization)**: Via `photoRouter.ts` and `costumeRouter.ts`
- **Structured Outputs**: JSON schema mode for consistent responses
- **Rate Limiting**: Max 10 calls per session, busy guard

**Key Files**:
- `src/ai/geminiAdapter.ts` — Transport and retry logic
- `src/ai/geminiConfig.json` — Model selection
- `src/ai/providers/geminiProvider.ts` — Provider implementation
- `src/ai/costumeRouter.ts` — Costume analysis endpoint
- `src/ai/photoRouter.ts` — Photo analysis endpoint

**Status**: ✅ WORKING (text and basic vision)  
**Limitation**: NO connection to 3D reconstruction pipeline

---

### 2.2 GROQ

**Configuration**: Environment variables in `.env`

```
FORGEMIND_AI_PROVIDER=groq
FORGEMIND_GROQ_BILLING=free
GROQ_API_KEY=[PRESENT]
FORGEMIND_GROQ_TEXT_MODEL=openai/gpt-oss-120b
FORGEMIND_GROQ_VISION_MODEL=qwen/qwen3.8-27b
```

**Current Usage**:
- **Alternative Provider**: Can replace Gemini for text/vision tasks
- **Free Tier**: Declared as free tier (no paid billing)
- **Vision Support**: Recently fixed (see CHANGELOG 2026-11-11)

**Key Files**:
- `src/ai/providers/groqProvider.ts` — Provider implementation
- `src/ai/providerConfig.ts` — Provider selection logic
- `src/ai/groqCredentials.ts` — Credential handling

**Status**: ✅ WORKING (text, vision recently fixed)  
**Limitation**: NO connection to 3D reconstruction pipeline

---

### 2.3 MISSING INTEGRATIONS

| Service | Purpose | Status |
|---------|---------|--------|
| **remove.bg** | Background removal | ❌ NOT INTEGRATED — API key MISSING |
| **Meshy AI** | Image-to-3D reconstruction | ❌ NOT INTEGRATED — API key MISSING |
| **Blender Python** | Automated garment fitting | ❌ NOT INTEGRATED — Scripts MISSING |

**CRITICAL**: The three essential services for image-to-3D reconstruction are COMPLETELY ABSENT.

---

## 3. EXISTING 3D IMPLEMENTATION

### 3.1 3D VIEWER — CostumeViewer Component

**Location**: `forgemind-mobile/src/components/CostumeViewer.tsx`

**Technology**:
- Three.js with @react-three/fiber (React renderer)
- @react-three/drei (helpers: OrbitControls, useGLTF)
- expo-gl for native WebGL support

**Features**:
- ✅ Loads GLB models dynamically
- ✅ Displays male/female body models
- ✅ Supports multiple garment layers
- ✅ Interactive camera (orbit controls)
- ✅ Lighting setup (ambient + directional)
- ✅ Works on Android, iOS, Web

**Current Limitations**:
- ❌ NO dynamic outfit switching (requires app reload)
- ❌ NO independent garment visibility toggles
- ❌ NO color editing in-app
- ❌ NO reference-image comparison view
- ❌ NO saved outfit configurations

**Key Code Signatures**:
```typescript
interface CostumeViewerProps {
  bodyType: 'male' | 'female';
  pieces: Array<{ slot: string; url: string; color?: string }>;
  camera?: { position: [number, number, number]; fov: number };
}

function CostumeViewer({ bodyType, pieces, camera }: CostumeViewerProps)
```

**Status**: ✅ WORKING (basic display)  
**Needs**: Enhanced outfit management, independent piece controls, saved configurations

---

### 3.2 BODY MODELS

#### **Male Body V9 (CURRENT PRODUCTION MODEL)**
**Location**: `forgemind-mobile/assets/models/3D_Model_Male_V9_rigged.glb`  
**Contract**: `forgemind-mobile/assets/models/3D_Model_Male_V9_contract.json`  
**Source Assets**: `forgemind-ai/chracters_datasets/ForgeMind_Male_Runtime_Assets_V9/bodies/Body.glb`

**Specifications**:
- Height: 1.9 meters
- Triangles: ~20,000
- Bones: 23 (root → pelvis → spine × 3 → neck → head, arms, legs)
- Pose: A-pose (arms extended horizontally)
- Origin: Floor center
- Axes: Blender Z-up → GLTF Y-up (exporter conversion)
- Body Node: `Body`
- Armature Node: `FM_Armature`

**Bone Names**:
- Body core: `root`, `pelvis`, `spine_01`, `spine_02`, `spine_03`, `neck`, `head`
- Arms: `clavicle.{L,R}`, `upperarm.{L,R}`, `forearm.{L,R}`, `hand.{L,R}`
- Legs: `thigh.{L,R}`, `shin.{L,R}`, `foot.{L,R}`, `toe.{L,R}`

**Attachment Points**:
- Wigs: `head` bone
- Shoes: `foot.L`, `foot.R`, `toe.L`, `toe.R`

**Garments Available**: 27 garments in `ForgeMind_Male_Runtime_Assets_V9/garments/`
- Includes: T-shirts, long sleeves, hoodies, jackets, pants, shorts, skirts, dresses, boots, sneakers, socks

#### **Female Body V3 (CURRENT PRODUCTION MODEL)**
**Location**: `forgemind-mobile/assets/models/3D_Model_Female_V3_rigged.glb`  
**Contract**: `forgemind-mobile/assets/models/3D_Model_Female_V3_contract.json`  
**Source Assets**: `forgemind-ai/chracters_datasets/ForgeMind_Female_Runtime_Assets_V3/bodies/3D_Model_Female.glb`

**Specifications**: (IDENTICAL structure to Male V9, different proportions)
- Height: 1.9 meters
- Triangles: ~20,000
- Bones: 23 (same names as Male V9)
- Pose: A-pose
- Origin: Floor center
- **Body Node**: `Body.001` (NOTE: Different from Male V9's `Body`)
- Armature Node: `FM_Armature`

**KEY FINDING**: Both bodies share the SAME bone names and hierarchy. The bodies differ only in proportions and body node names (`Body` vs `Body.001`). This simplifies garment retargeting.

---

### 3.3 EXISTING GARMENT ASSETS

**Location**: `forgemind-ai/chracters_datasets/ForgeMind_Male_Runtime_Assets_V9/garments/`

**Available GLB Files** (27 garments for Male V9):
- Tops: `Top_TShirt.glb`, `Top_Tank.glb`, `Top_LongSleeve.glb`, `FM_tshirt.glb`, `FM_long_sleeve.glb`, `FM_school_summer_shirt.glb`, `FM_kimono_top.glb`, `FM_mage_layered_tunic.glb`
- Outerwear: `FM_hoodie.glb`, `FM_hoodie_oversized.glb`, `FM_jacket_cropped.glb`, `FM_coat_top.glb`
- Bottoms: `Bottom_Pants.glb`, `Bottom_Shorts.glb`, `Bottom_Skirt.glb`, `Bottom_LongSkirt.glb`, `FM_pants.glb`, `FM_cargo_pants.glb`, `FM_skirt_circle.glb`
- Dresses: `Dress_Long.glb`
- Footwear: `Footwear_Boots.glb`, `FM_boots_ankle.glb`, `FM_boots_knee.glb`, `FM_cowboy_boots.glb`, `FM_rain_boots.glb`, `FM_sneakers.glb`
- Accessories: `FM_socks.glb`

**Status**: ✅ RIGGED GARMENTS FOR MALE V9  
**Female V3 Garments**: Available in `ForgeMind_Female_Runtime_Assets_V3/garments/` (not audited in detail)

**CRITICAL FINDING**: These garments are **PRE-RIGGED to the V9/V3 skeletons** with proper weight painting. They use the SAME bone names, confirming that generated garments from Meshy must be retargeted to this exact skeleton structure.

---

### 3.4 BLENDER ENVIRONMENT

**Installation Status**: ❌ **BLENDER NOT INSTALLED**

**Investigation Results**:
- Command line `blender --version`: Command not found
- Common Windows installation paths checked: None found
  - `C:\Program Files\Blender Foundation\Blender 4.2\`
  - `C:\Program Files\Blender Foundation\Blender 4.1\`
  - `C:\Program Files\Blender Foundation\Blender 4.0\`
  - `C:\Program Files\Blender Foundation\Blender 3.6\`

**Blender Files Found** (source assets, not executable):
- `Male_3D_Model/Working_Models_Updated/3D_Model_Male_V2_Garment.blend`
- `Female_3D_Model/3D_Model_Female_V2.blend`
- `Male_3D_Model/Working_Models_Updated/ForgeMind_Showcase.blend`

**Current Workflow** (inferred from existing files):
1. Manual garment modeling in Blender (on another machine or at different time)
2. Manual weight painting/skinning to body armature
3. Manual export to GLB
4. Manual placement in runtime assets folder

**Status**: ⚠️ **BLENDER REQUIRED BUT NOT AVAILABLE**  
**Impact**: 
- **CRITICAL**: Cannot execute Blender Python scripts for automated garment fitting on THIS system
- Must either:
  1. Install Blender on this development machine
  2. Use a separate machine with Blender for garment processing
  3. Use headless Blender in cloud/server environment
  4. Implement garment fitting WITHOUT Blender (alternative approach)

## 4. LIVE-PHOTO-OUTFIT IMPLEMENTATION

### 4.1 LOCATION AND PURPOSE

**Location**: `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\live-photo-outfit`

**Git Status**: 
- Separate git repository (worktree)
- Branch: `feature/live-photo-outfit`
- Git root confirmed

**Relationship to forgemind-mobile**:
- **IDENTICAL** package.json (same name: "forgemind-mobile")
- **IDENTICAL** dependencies and structure
- **PARALLEL IMPLEMENTATION**: Working branch for photo-to-outfit feature

**Key Implementation**:
- `src/services/OutfitPhotoService.ts` — Photo upload and analysis service
- `src/components/PhotoOutfitCard.tsx` — Photo analysis UI component
- `src/components/PhotoSendConsentModal.tsx` — User consent for AI analysis
- `src/types/outfitPhoto.ts` — Types for outfit photo analysis
- Backend endpoint: `POST /api/outfit/fromphoto` (exists in backend)

### 4.2 EXISTING PHOTO-TO-OUTFIT FEATURE

**Current Functionality** (from live-photo-outfit):
1. ✅ User uploads character reference photo
2. ✅ Consent modal for AI analysis (Gemini/Groq)
3. ✅ Backend analyzes photo via `/api/outfit/fromphoto`
4. ✅ Returns outfit slots (hair, top, bottom, footwear, accessories)
5. ✅ Returns suggested template IDs for each slot
6. ⚠️ **NO 3D generation** — Only template selection from existing catalog

**What It Does NOT Do**:
- ❌ Image-to-3D reconstruction
- ❌ Clothing segmentation
- ❌ Background removal
- ❌ Meshy AI generation
- ❌ Custom garment creation

**How to Reuse**:
1. **Backend route exists**: `/api/outfit/fromphoto` can be enhanced
2. **Service layer ready**: `OutfitPhotoService.ts` handles upload/consent
3. **UI components ready**: `PhotoOutfitCard.tsx` displays results
4. **Type system**: `outfitPhoto.ts` can be extended for 3D results
5. **Integration point**: Planning Brief Screen already uses `PhotoOutfitCard`

**Status**: ✅ **BASIC PHOTO ANALYSIS EXISTS** — Can be extended with 3D generation

---

## 5. INVENTORY AND PHOTO MANAGEMENT

### 5.1 INVENTORY DATABASE SCHEMA

**Table**: `owned_attire`

**Key Columns**:
- `attire_id` (UUID, PK)
- `user_id` (UUID, FK → users)
- `original_input_text` (TEXT) — User's description
- `auto_categorized_type` (TEXT) — AI-detected category
- `auto_categorized_color` (TEXT) — AI-detected color
- `photo_urls` (**JSONB**) — Array of photo URLs
- `created_at`, `updated_at`

**Photo Storage Pattern**:
```sql
photo_urls = '["http://localhost:3000/inventory/photos/abc123.jpg"]'::jsonb
```

**Access Pattern** (from code):
- Insert: `JSON.stringify(input.photo_urls || [])`
- Query: `jsonb_array_elements_text(COALESCE(a.photo_urls, '[]'::jsonb))`
- First photo: `photo_urls->>0`

**Status**: ✅ WORKING  
**Issue Found**: `listingsRouter.ts` incorrectly uses SQL array syntax `photo_urls[1]` instead of JSONB operator (see CHANGELOG 2026-11-23)

---

### 5.2 PHOTO UPLOAD SERVICES

#### **Backend Endpoint**
**Route**: `POST /inventory/photos`  
**Handler**: `forgemind-backend/src/inventory/photosRouter.ts`  
**Features**:
- Accepts multipart/form-data
- Validates file type (JPEG, PNG, WebP)
- Validates file size
- Stores in `uploads/` directory
- Returns `photo_id` and full URL

#### **Frontend Service**
**File**: `forgemind-mobile/src/services/OwnedItemPhotoService.ts`

**Features**:
- Client-side validation (type, size)
- Platform-specific upload (native vs web)
- Auth token injection
- Error handling
- Progress tracking

**Status**: ✅ WORKING (photo storage)  
**Missing**: AI analysis of uploaded photos, automatic categorization, 3D reconstruction trigger

---

### 5.3 EXISTING AI PHOTO ANALYSIS

**Service**: `forgemind-mobile/src/services/ItemPhotoDescriptionService.ts`

**Current Functionality**:
- Sends photo to backend `/ai/item-photo/describe`
- Uses Gemini vision for analysis
- Returns description text only

**Missing Functionality**:
- NO clothing segmentation
- NO color extraction
- NO pattern recognition
- NO category classification
- NO 3D model generation trigger
- NO background removal

**Status**: ⚠️ BASIC TEXT DESCRIPTION ONLY

---

## 6. DATASETS

### 6.1 FASHION DATASETS

**Location**: `forgemind-ai/datasets/`

**Available Datasets**:
1. **Fashionpedia** — Large fashion attribute dataset
   - Parquet files downloaded (per CHANGELOG 2026-11-16)
   - API and documentation folders present
2. **DeepFashion2** — Fashion detection and segmentation
3. **Simple Clothing Images (Public Domain)** — Basic clothing images
4. **anime2clothing** — Anime character to clothing mapping
5. **dtd-r1.0.1** — Describable Textures Dataset

**Status**: ✅ DATASETS PRESENT  
**Issue**: NO integration with new image-to-3D pipeline

---

### 6.2 CHARACTER DATASETS

**Location**: `forgemind-ai/chracters_datasets/`

**Contents**:
- Character reference images
- Cosplay matching photos
- Male/Female 3D models
- Wig templates
- Custom variant references

**Status**: ✅ DATASETS PRESENT  
**Note**: User instructed to EXCLUDE character recommendations from current implementation

---

## 7. EXISTING FEATURES (WORKING - CAN BE PRESERVED)

### 7.1 AUTHENTICATION & USER MANAGEMENT
- ✅ User registration and login
- ✅ Session management (session tokens in AsyncStorage)
- ✅ Password hashing (bcryptjs)
- ✅ Protected API routes
- ✅ Profile management

### 7.2 INVENTORY MANAGEMENT
- ✅ Add items (text input)
- ✅ Upload item photos
- ✅ View owned items grid
- ✅ Edit/delete items
- ✅ Photo authorization (owner + trade parties)
- ✅ AI photo categorization (basic description)

### 7.3 MARKETPLACE
- ✅ Create listings
- ✅ Browse listings
- ✅ Make offers
- ✅ Accept/decline offers
- ✅ Trade management
- ✅ Photo display (recently fixed per CHANGELOG 2026-11-23)

### 7.4 PROJECT PLANNING
- ✅ Create cosplay projects
- ✅ Budget planning with AI assistance
- ✅ Task management
- ✅ Planning ledger (financial tracking)
- ✅ Expense CRUD operations
- ✅ Planning Brief Screen with photo upload

### 7.5 EVENT COORDINATION
- ✅ Create events
- ✅ Invite system
- ✅ Calendar integration
- ✅ Group meetups
- ✅ Event moderation

### 7.6 COMMUNITY
- ✅ User profiles
- ✅ Organizer permissions
- ✅ Marketplace registration
- ✅ Shareable cards

### 7.7 3D VISUALIZATION (BASIC)
- ✅ CostumeViewer component (Three.js)
- ✅ Body type switching (Male V9 / Female V3)
- ✅ Camera controls (front/side/back)
- ✅ Existing garment templates display
- ⚠️ Limited outfit management (needs enhancement)

**PRESERVATION STRATEGY**: All features in sections 7.1-7.6 can remain UNCHANGED during AI integration. Only 3D visualization (7.7) and inventory photo analysis (7.2) need enhancement.

---

## 8. MISSING FEATURES (REQUIRED FOR AI INTEGRATION)

### 8.1 API KEYS STATUS

**VERIFIED**: Backend .env file EXISTS

**API Keys Found** (by counting pattern matches, not values):
- ✅ GEMINI keys: Present
- ✅ GROQ keys: Present
- ❌ **REMOVEBG_API_KEY**: **NOT FOUND** (0 matches)
- ❌ **MESHY_API_KEY**: **NOT FOUND** (0 matches)

**Action Required**:
1. Sign up for remove.bg: https://www.remove.bg/users/sign_up
2. Sign up for Meshy AI: https://www.meshy.ai
3. Add keys to `forgemind-backend/.env`:
   ```
   REMOVEBG_API_KEY=your_key_here
   MESHY_API_KEY=your_key_here
   ```
4. Verify `.gitignore` excludes `.env` (should already be configured)
5. **IMPORTANT**: Verify Meshy account has ACTIVE PAID PLAN (API key alone does not guarantee task creation access)

### 8.2 IMAGE RECOGNITION & ANALYSIS
- ❌ Full-body image validation
- ❌ Clothing piece segmentation
- ❌ Layer detection (inner/outer shirts, jackets, etc.)
- ❌ Automatic category classification
- ❌ Main and secondary color extraction
- ❌ Pattern and texture recognition
- ❌ Material appearance analysis
- ❌ Hair style and color analysis
- ❌ Accessory identification
- ❌ Visibility checking (cropped parts detection)
- ❌ Front-and-back image handling

### 8.3 BACKGROUND REMOVAL
- ❌ remove.bg integration
- ❌ Transparent background detection
- ❌ White background preservation
- ❌ Edge preservation for clothing

### 8.4 IMAGE-TO-3D RECONSTRUCTION
- ❌ Meshy AI API integration
- ❌ Image-to-3D generation workflow
- ❌ Task polling and status tracking
- ❌ GLB download and storage
- ❌ Error handling for failed generations
- ❌ Cost tracking

### 8.5 BLENDER AUTOMATION

❌ Python scripts for garment loading
❌ Automatic weight transfer to body skeleton (Male V9 / Female V3)
❌ Clothing layer positioning
❌ Collision detection
❌ Mesh optimization
❌ Batch export pipeline

**CRITICAL BLOCKER**: Blender NOT INSTALLED on this system  
**Options**:
1. Install Blender locally (recommended for development)
2. Use cloud Blender instance (AWS/GCP with headless Blender)
3. Use separate Blender workstation
4. Implement THREE.js-based weight transfer (complex alternative)

### 8.6 3D VIEWER ENHANCEMENTS
- ❌ Multiple saved outfit configurations
- ❌ Individual garment visibility toggles
- ❌ Dynamic outfit switching (no reload)
- ❌ Reference image comparison (side-by-side)
- ❌ Color editing controls
- ❌ Clothing layer reordering
- ❌ Independent piece replacement

### 8.7 UI/UX FOR AI FEATURES
- ❌ Photo upload with AI analysis flow
- ❌ Clothing recognition confirmation screen
- ❌ 3D generation progress indicator
- ❌ Preview/Wardrobe navigation screen
- ❌ Outfit combination interface
- ❌ Accuracy evaluation display

---

## 9. TECHNICAL RISKS & CONSTRAINTS

### 9.1 API COSTS & VERIFICATION
| Service | Pricing | Key Status | Account Verification Required |
|---------|---------|------------|-------------------------------|
| **Gemini** | Free tier (60 requests/min) | ✅ PRESENT | ✅ Already working |
| **Groq** | Free tier (developer allowance) | ✅ PRESENT | ✅ Already working |
| **remove.bg** | 50 free, then $0.20/image | ❌ MISSING | ⚠️ Sign up + verify credits |
| **Meshy AI** | $0.20–$0.40 per generation | ❌ MISSING | ⚠️ **Sign up + VERIFY PAID PLAN** |

**CRITICAL**: Meshy AI requires investigation:
1. Create account
2. Add API key to `.env`
3. **VERIFY** account has paid plan access
4. Test small generation task via API
5. Confirm task creation succeeds (not just 401/402 error)

**Recommendation**: Implement robust caching to avoid duplicate API calls. Warn user before expensive operations.

---

### 9.2 3D GENERATION ACCURACY
- **Target**: 85% visual similarity
- **Minimum Acceptable**: 75% visual similarity
- **Challenge**: Meshy AI output quality depends on:
  - Input image clarity
  - Visible garment details
  - Lighting conditions
  - Multiple views (front/back)

**Mitigation**: 
- Clear user instructions for photo quality
- Multi-view support
- Fallback to template selection when AI fails

---

### 9.3 GARMENT FITTING COMPLEXITY
- **Challenge**: Generated garments may not fit body proportions
- **Issue**: Mesh topology differences between male/female bodies
- **Issue**: Clipping/intersection between layers
- **Issue**: Weight painting inaccuracies

**Mitigation**:
- Use Blender's data transfer modifier for weight copying
- Implement collision detection
- Manual review step before final export
- Keep garments as separate meshes (not merged)

---

### 8.4 PLATFORM COMPATIBILITY
| Platform | 3D Viewer | Photo Upload | Blender Scripts |
|----------|-----------|--------------|-----------------|
| **Android** | ✅ Working | ✅ Working | N/A (server-side) |
| **iOS** | ⚠️ Untested | ⚠️ Untested | N/A |
| **Web** | ✅ Working | ✅ Working | N/A |

**Requirement**: Maintain Android + iOS support (per AGENTS.md)  
**Risk**: iOS-specific issues may emerge during testing

---

### 9.5 PERFORMANCE CONSTRAINTS
- **Large GLB files**: Generated garments may be 1–5 MB each
- **Multiple layers**: 5–10 garments per outfit = 10–50 MB total
- **Network loading**: Slow on mobile data
- **WebGL limits**: Mobile devices have memory constraints

**Mitigation**:
- Optimize mesh poly count (target 15,000 triangles per garment)
- Implement progressive loading
- Cache downloaded GLB files locally
- Provide low-res preview option

---

## 10. EXISTING DOCUMENTATION

### 10.1 CHANGELOG FILES
- `forgemind-backend/CHANGELOG.md` — Backend changes (up to 2026-11-23)
- `forgemind-mobile/CHANGELOG.md` — Mobile changes
- `forgemind-ai/CHANGELOG.md` — AI service changes

**Key Recent Entries**:
- 2026-11-22: Marketplace photo authorization fix
- 2026-11-21: Trade offer crash fix (JSONB vs SQL array)
- 2026-11-16: AI dataset review tools prepared
- 2026-11-15: Gemini structured output repair
- 2026-11-13: Project deletion and vision regression fixes
- 2026-11-12: Four-core integration (planning, reasoning)
- 2026-11-11: Groq consent backend, Groq vision fix
- 2026-11-07: AI-ENV-1 offline baseline tests, planning engine

**Finding**: Active development on AI features, but NO image-to-3D work yet.

---

### 10.2 TECHNICAL REPORTS
- `docs/reports/photo-fix-backup/STEP1-INVESTIGATION.md` — Marketplace photo display bug
- `docs/reports/SESSION-2026-11-16-FIX.md` — Dataset review/AI UI session
- `docs/reports/DATA-AI-UI-1-2026-11-16.md` — AI attire analysis improvements
- Multiple task-specific reports in `.agents/tasks/`

**Finding**: Comprehensive documentation culture. Good sign for future implementation tracking.

---

## 11. PROPOSED IMPLEMENTATION ORDER (REVISED)

### PHASE 0 ✅ COMPLETE (CORRECTED)
- [x] Inspect entire project
- [x] Document existing architecture
- [x] Identify missing features
- [x] Assess technical risks
- [x] **Verify body models**: Male V9 and Female V3 (NOT V2)
- [x] **Verify API keys**: remove.bg and Meshy MISSING
- [x] **Verify Blender**: NOT INSTALLED
- [x] **Identify live-photo-outfit**: Existing photo analysis worktree
- [x] **Identify existing garments**: 27 rigged garments for Male V9
- [x] **Identify preservable features**: Auth, Marketplace, Events, Planning
- [x] Create corrected audit report

### PHASE 0.5 — PREREQUISITES (NEW)
**Goal**: Set up required tools and verify API access

**Tasks**:
1. **Install Blender** (if local processing desired)
   - Download Blender 4.2 LTS or later
   - Verify command line access: `blender --version`
   - Test Python API: `blender --background --python test.py`
2. **Obtain API keys**
   - Sign up for remove.bg
   - Sign up for Meshy AI
   - Add keys to `forgemind-backend/.env`
3. **Verify Meshy AI access**
   - Confirm paid plan is active
   - Test image-to-3D task creation via API
   - Document task flow and polling intervals
4. **Test remove.bg**
   - Confirm API key works
   - Test background removal on sample image
   - Verify edge preservation quality

**Deliverables**:
- Blender installation (or cloud Blender setup documentation)
- API keys in `.env` (verified working)
- Meshy AI test report (task creation successful)
- remove.bg test report (background removal quality)

### PHASE 1 — AI SERVICE PREPARATION
**Goal**: Integrate remove.bg, Meshy AI, enhance Gemini analysis

**Tasks**:
1. Add API keys to `forgemind-backend/.env`
2. Create `src/ai/removebgAdapter.ts` — Background removal service
3. Create `src/ai/meshyAdapter.ts` — Image-to-3D service
4. Enhance `src/ai/geminiAdapter.ts` — Add structured clothing analysis
5. Create backend routes:
   - `POST /ai/analyze-clothing` — Full clothing recognition
   - `POST /ai/remove-background` — Background removal
   - `POST /ai/generate-3d` — Trigger Meshy generation
   - `GET /ai/generation-status/:taskId` — Poll Meshy status
6. Write offline unit tests (no live API calls yet)
7. Prepare manual API testing guide for user

**Deliverables**:
- Backend service modules (4 files)
- Backend routes (3 files)
- Unit tests (3 test files)
- Testing guide (1 markdown file)

---

### PHASE 2 — BLENDER COMPATIBILITY (REVISED)
**Goal**: Prepare Blender scripts for garment fitting to V9/V3 skeletons

**Prerequisites**:
- Blender installed (from Phase 0.5)
- Sample generated garment GLB from Meshy (from Phase 1 testing)

**Tasks**:
1. Inspect existing Male V9 garment GLB structure
   - Load `FM_tshirt.glb` in Blender
   - Examine vertex groups and weight painting
   - Document bone weights and mesh topology
2. Create Python script: `fit_garment_to_v9_v3.py`
   - Load generated garment GLB
   - Load body GLB (Male V9 or Female V3)
   - Transfer weights using data transfer modifier
   - Handle different body nodes (`Body` vs `Body.001`)
   - Position garment correctly
   - Export fitted GLB
3. Test with 3 garment types: Top, Bottom, Footwear
4. Document manual testing procedure in Blender
5. Create verification script to check bone compatibility

**Deliverables**:
- Python fitting script for V9/V3 (1 file)
- Blender testing guide (1 markdown file)
- Verification report with actual garment tests (1 markdown file)

---

### PHASE 3 — HAIR AND ACCESSORIES
**Goal**: Extend pipeline for hair and accessories

**Tasks**:
1. Analyze hair reconstruction requirements
2. Create hair-specific Meshy parameters
3. Create accessory segmentation logic
4. Test hair fitting to `head` bone
5. Test accessory placement (belts, gloves, headbands)

**Deliverables**:
- Hair reconstruction workflow
- Accessory placement scripts
- Testing report

---

### PHASE 4 — BACKEND INTEGRATION
**Goal**: Connect all AI services through backend

**Tasks**:
1. Implement task polling for Meshy
2. Add error handling for all AI services
3. Implement result caching
4. Store generated GLB files
5. Create asset management system
6. Add cost tracking

**Deliverables**:
- Backend integration code
- Error handling improvements
- Caching system
- Asset storage system

---

### PHASE 5 — INVENTORY INTEGRATION
**Goal**: Connect AI analysis to inventory

**Tasks**:
1. Add AI analysis to inventory photo upload
2. Create confirmation screen for AI results
3. Trigger 3D generation from inventory
4. Store generated asset references
5. Link inventory items to 3D assets

**Deliverables**:
- Enhanced inventory upload flow
- Confirmation UI
- Asset linking system

---

### PHASE 6 — 3D PREVIEW INTEGRATION (REVISED)
**Goal**: Integrate generated assets into existing CostumeViewer

**Tasks**:
1. Enhance existing `CostumeViewer.tsx` (do NOT replace)
2. Extend `useOutfit` hook for generated garment references
3. Add garment loading from server URLs (not just static assets)
4. Implement multiple saved outfit configurations
5. Add individual garment visibility toggles
6. Implement reference image comparison view
7. Fix Home navigation (always return to root)
8. **Consider** replacing Plan button with Preview (pending adviser approval)

**Deliverables**:
- Enhanced CostumeViewer (preserve existing structure)
- Outfit management UI
- Navigation improvements
- User testing guide

---

### PHASE 7 — ACCURACY EVALUATION
**Goal**: Measure visual similarity

**Tasks**:
1. Create original vs generated comparison tool
2. Implement automated similarity checks
3. Prepare human evaluation guide
4. Test with 10 sample outfits
5. Document accuracy results

**Deliverables**:
- Comparison tool
- Evaluation methodology
- Accuracy report

---

### PHASE 8 — FINAL APPLICATION PREPARATION
**Goal**: Prepare complete app for user testing

**Tasks**:
1. Integration testing (all features)
2. Error boundary implementation
3. Loading states for all AI operations
4. User testing guide
5. Known issues documentation

**Deliverables**:
- Fully integrated application
- Testing checklist
- User testing guide

---

## 12. FILE LOCATIONS REFERENCE (CORRECTED)

### BACKEND KEY FILES
```
forgemind-backend/
├── src/
│   ├── ai/
│   │   ├── geminiAdapter.ts          ✅ EXISTING
│   │   ├── geminiConfig.json         ✅ EXISTING
│   │   ├── providers/
│   │   │   ├── geminiProvider.ts     ✅ EXISTING
│   │   │   └── groqProvider.ts       ✅ EXISTING
│   │   ├── costumeRouter.ts          ✅ EXISTING (basic analysis)
│   │   ├── photoRouter.ts            ✅ EXISTING (basic vision)
│   │   ├── removebgAdapter.ts        ❌ TO CREATE
│   │   └── meshyAdapter.ts           ❌ TO CREATE
│   ├── inventory/
│   │   └── photosRouter.ts           ✅ EXISTING
│   └── index.ts                      ✅ EXISTING
├── .env                              ✅ EXISTS (keys present, need additions)
└── package.json                      ✅ EXISTING
```

### MOBILE KEY FILES
```
forgemind-mobile/
├── src/
│   ├── components/
│   │   └── CostumeViewer.tsx         ✅ EXISTING (needs enhancement)
│   ├── services/
│   │   ├── InventoryService.ts       ✅ EXISTING
│   │   ├── OwnedItemPhotoService.ts  ✅ EXISTING
│   │   ├── ItemPhotoDescriptionService.ts ✅ EXISTING (basic)
│   │   └── OutfitGenerationService.ts ❌ TO CREATE
│   ├── screens/
│   │   └── Preview3DTestScreen.tsx   ✅ EXISTING (test screen)
│   └── utils/
│       └── outfitStore.ts            ✅ EXISTING
└── package.json                      ✅ EXISTING
```

### BODY MODELS (CORRECTED - V9 and V3)
```
forgemind-mobile/assets/models/
├── 3D_Model_Male_V9_rigged.glb           ✅ CURRENT MALE BODY
├── 3D_Model_Male_V9_contract.json        ✅ 23 bones, same as V3
├── 3D_Model_Female_V3_rigged.glb         ✅ CURRENT FEMALE BODY
├── 3D_Model_Female_V3_contract.json      ✅ 23 bones, Body.001 node
├── 3D_Model_Male_V2_rigged.glb           ⚠️ LEGACY (not used)
└── 3D_Model_Female_V2_rigged.glb         ⚠️ LEGACY (not used)

forgemind-ai/chracters_datasets/
├── ForgeMind_Male_Runtime_Assets_V9/
│   ├── bodies/Body.glb                   ✅ Source body
│   ├── garments/                         ✅ 27 rigged garments
│   │   ├── FM_tshirt.glb
│   │   ├── FM_hoodie.glb
│   │   ├── Bottom_Pants.glb
│   │   └── ... (24 more)
│   └── hair/                             ✅ Wig assets
└── ForgeMind_Female_Runtime_Assets_V3/
    ├── bodies/3D_Model_Female.glb        ✅ Source body
    ├── garments/                         ✅ Female garments
    └── hair/                             ✅ Wig assets
```

### DATASETS
```
forgemind-ai/datasets/
├── fashionpedia/                     ✅ Large attribute dataset
├── DeepFashion2-master/              ✅ Detection & segmentation
├── Cosplay Image Recognition/        ✅ Cosplay-specific
└── Simple Clothing Images (Public Domain)/ ✅ Basic clothing
```

---

## 13. NEXT STEPS (REVISED)

### IMMEDIATE ACTIONS (Before Phase 1)
1. ✅ **Review this corrected audit** — Confirm findings with user
2. ⏳ **Install Blender** — Required for garment fitting automation
   - Download from https://www.blender.org/download/
   - Verify installation: `blender --version`
   - Alternative: Set up cloud Blender instance
3. ⏳ **Obtain API keys** — User must sign up for:
   - remove.bg account (https://www.remove.bg/users/sign_up)
   - Meshy AI account (https://www.meshy.ai)
4. ⏳ **Verify Meshy paid plan** — Confirm account can create tasks
   - Add API key to `.env`
   - Test small generation via API
   - Document task creation success/failure
5. ⏳ **Add keys to `.env`** — User adds keys, verifies they're not in git
6. ⏳ **Confirm dataset licensing** — User confirms dataset usage rights
7. ⏳ **Review Framework PDF** — Read `Progression_Files/ForgeMind_Learning_Outfit_Framework.pdf`

### PHASE 0.5 START AUTHORIZATION (NEW)
**Prerequisites**:
- [x] Phase 0 audit complete and corrected
- [ ] User approval of corrected audit findings
- [ ] Blender installed (or cloud setup documented)
- [ ] API keys obtained
- [ ] Meshy AI paid plan verified
- [ ] Framework PDF read

**User Instruction**:
> Review this CORRECTED audit report. When ready to proceed:
> 1. Reply "PROCEED TO PHASE 0.5" to begin prerequisite setup
> 2. Confirm whether you want local Blender or cloud-based solution
> 3. Provide any corrections to findings above

---

## 14. CONCLUSION (REVISED)

**PROJECT MATURITY**: ✅ **READY FOR AI INTEGRATION** (after prerequisites)

The FORGEMIND project has a solid foundation with working authentication, inventory management, marketplace, 3D viewer (using Male V9 and Female V3 bodies), and basic photo analysis (via live-photo-outfit worktree). The architecture supports the planned image-to-3D reconstruction pipeline. Key missing components are clearly identified.

**CRITICAL BLOCKERS IDENTIFIED**:
1. ❌ **Blender NOT INSTALLED** — Required for garment fitting
2. ❌ **remove.bg API key MISSING** — Required for background removal
3. ❌ **Meshy AI API key MISSING** — Required for 3D generation
4. ⚠️ **Meshy paid plan UNVERIFIED** — Must confirm task creation works

**CRITICAL SUCCESS FACTORS**:
1. ✅ Existing 3D viewer works with V9/V3 bodies
2. ✅ Body models (V9/V3) are production-ready with 27 rigged garments
3. ✅ Photo upload infrastructure exists
4. ✅ Database schema supports new features
5. ✅ live-photo-outfit provides integration point
6. ⚠️ Blender installation required (or cloud setup)
7. ⚠️ API costs require careful management
8. ⚠️ Accuracy target (75-85%) is ambitious

**CONFIDENCE LEVEL**: **MEDIUM-HIGH** — Implementation is feasible once prerequisites (Blender + API keys) are satisfied.

**ESTIMATED TIMELINE** (with prerequisites and user testing):
- Phase 0.5: 1-2 days (Blender setup, API key verification, Meshy testing)
- Phase 1: 2-3 days (AI service preparation)
- Phase 2: 2-3 days (Blender compatibility with V9/V3)
- Phase 3: 1-2 days (Hair and accessories)
- Phase 4: 2-3 days (Backend integration)
- Phase 5: 1-2 days (Inventory integration)
- Phase 6: 2-3 days (3D preview integration)
- Phase 7: 1-2 days (Accuracy evaluation)
- Phase 8: 1-2 days (Final preparation)

**TOTAL**: 14-22 days of implementation + user testing time

---

**END OF PHASE 0 CORRECTED AUDIT**

**Status**: COMPLETE (CORRECTED) — AWAITING USER APPROVAL TO PROCEED TO PHASE 0.5

**Key Corrections Made**:
1. ✅ Body models: Changed from V2 to V9 (male) and V3 (female)
2. ✅ API keys: Confirmed remove.bg and Meshy keys NOT FOUND in .env
3. ✅ Blender: Confirmed NOT INSTALLED on this system
4. ✅ live-photo-outfit: Identified as working photo analysis worktree
5. ✅ Garments: Found 27 rigged garments for Male V9
6. ✅ Existing features: Identified preservable features (Auth, Marketplace, etc.)
7. ✅ Body node difference: Female V3 uses `Body.001` instead of `Body`

