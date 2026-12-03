# TASK 05 PHASE 4: AI SERVICES INSPECTION

**Date:** 2025  
**Status:** Inspection Complete  
**Purpose:** Document existing AI services implementation in forgemind-ai Flask application — what AI capabilities exist, what models are loaded, what algorithms are implemented, and what's functional vs. mock/stub.

---

## EXECUTIVE SUMMARY

The ForgeMind AI services are a **Flask + Python + scikit-learn + PyTorch/Transformers** local machine learning system with **THREE implemented cores** and **ONE missing core**. The system uses **rule-based matching, computer vision models, and color analysis** — NOT hosted AI APIs like OpenAI/Anthropic/Gemini for the four main AI cores.

### Critical Findings

1. **Core 1 (Budget Guidance):** **NOT IMPLEMENTED** — No AI service exists for budget analysis
   - Backend planning router exists (forgemind-backend/src/planning/*)
   - Planning engine uses rule-based allocation (no LLM calls)
   - No material cost database
   - No feasibility analysis AI

2. **Core 2 (Character Suggestion):** **NOT IMPLEMENTED** — No AI service exists for character recommendations
   - No endpoint in Flask API
   - Character catalog is hardcoded (19 characters in mobile, 1 in Flask datasets)
   - No user preference storage
   - No matching algorithm

3. **Core 3 (Attire Analysis):** **IMPLEMENTED** — Local computer vision service operational
   - **Reference extraction:** SegFormer B2 semantic segmentation model (mattmdjaga/segformer_b2_clothes)
   - **Pose detection:** MediaPipe pose_landmarker_lite (float16)
   - **Style classification:** OpenAI CLIP-ViT-base-patch32
   - **Color extraction:** Lab color space analysis with palette matching
   - **Rule-based component identification:** 6 costume slots (wig, top, bottom, gloves, shoes, accessory)
   - **Endpoint:** `POST /api/extract-reference` (port 5055)

4. **Core 4 (Build Approach):** **NOT IMPLEMENTED** — No AI service exists for task planning
   - No endpoint in Flask API
   - No planning generation logic
   - No dependency sequencing
   - No time estimation models

5. **Attire Matching (Support Service):** **IMPLEMENTED** — Rule-based matching functional
   - **Endpoint:** `POST /api/match` (port 5000)
   - **Algorithm:** Color similarity (HSV distance) + keyword overlap + category matching
   - **Character dataset:** 1 character (Luck Voltia from Black Clover)
   - **No visual similarity:** Phase 2 feature (CNN embeddings) not yet implemented
   - **Learned model support:** Placeholder for scikit-learn classifier (not trained yet)

6. **Photo Categorization (Support Service):** **PARTIALLY IMPLEMENTED**
   - **Baseline:** Color extraction + filename keyword analysis (always available)
   - **Vision mode:** OpenAI Vision API (gpt-4-vision-preview) with fallback to baseline
   - **Endpoint:** `POST /api/ai/categorize-photo` (port 5000)

7. **Audio Transcription (Support Service):** **IMPLEMENTED**
   - **Provider:** OpenAI Whisper API (whisper-1 model)
   - **Endpoint:** `POST /api/ai/transcribe` (port 5000)
   - **Fallback:** Returns error for typed entry if API key missing

8. **Marketplace Screening (Support Service):** **IMPLEMENTED**
   - **Model:** Logistic regression (TF-IDF + scikit-learn)
   - **Accuracy:** Precision 73.14%, Recall 81.01%
   - **Training data:** 159,716 rows
   - **Endpoint:** `POST /api/screen-listing` (port 5000)

---

## 1. FLASK APPLICATION STRUCTURE

### 1.1 Package Configuration

**File:** `forgemind-ai/requirements.txt`

**Core Dependencies:**
```
Flask==3.1.3
flask-cors==6.0.5
scikit-learn==1.9.1
numpy==2.5.3
pandas==3.0.6
joblib==1.6.0
scipy==1.15.2
openpyxl==3.1.5
```

**Deep Learning Dependencies:**
```
Pillow==11.1.0
torch==2.6.0
torchvision==0.21.0
transformers==4.48.3
mediapipe==0.10.20
```

**Python Version:** 3.10+ (tested with 3.14.7)

**Evidence:** `forgemind-ai/requirements.txt:1-20`

---

### 1.2 API Entry Points

**Two Flask Applications:**

1. **Main API** (`src/api.py`) — Port 5000
   - Attire matching
   - Character listing
   - Photo categorization
   - Audio transcription
   - Marketplace screening

2. **Reference Extraction API** (`src/reference_api.py`) — Port 5055
   - Costume component extraction from reference images
   - Separate service for memory isolation

**Evidence:** `forgemind-ai/src/api.py:476-489`, `forgemind-ai/src/reference_api.py:55-57`

---

### 1.3 Server Configuration

**Main API (api.py):**
```python
if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
```

**Reference API (reference_api.py):**
```python
if __name__ == '__main__':
    create_app().run(host='0.0.0.0', port=int(os.environ.get('EXTRACTION_PORT', '5055')), debug=False)
```

**CORS Policy:**
- Main API: Enabled for all origins (`CORS(app)`)
- Reference API: Enabled for all origins (`CORS(app)`)

**Timeouts:**
- Reference extraction: 45 seconds (default, configurable via parameter)
- Photo categorization: 30 seconds (OpenAI API timeout)
- Audio transcription: 30 seconds (OpenAI Whisper timeout)

**Evidence:** `forgemind-ai/src/api.py:476`, `forgemind-ai/src/reference_api.py:14`

---

## 2. CORE 3: ATTIRE ANALYSIS (IMPLEMENTED)

### 2.1 Reference Extraction Service

**Purpose:** Analyze character reference images to extract costume components with colors, styles, and materials.

**Architecture:** Local computer vision pipeline (no cloud API).

**Endpoint:** `POST /api/extract-reference`  
**Port:** 5055  
**Max Image Size:** 1 MB  
**Timeout:** 45 seconds (configurable)

**Request Format:**
```
POST /api/extract-reference
Content-Type: multipart/form-data

Form field:
  image: (binary JPEG/PNG/WebP, max 1 MB)
```

**Response Format:**
```json
{
  "schema_version": 1,
  "image": {"width": 1920, "height": 1080},
  "method": "segmentation" | "pose" | "fallback",
  "mode": "full" | "baseline",
  "components": [
    {
      "type": "wig" | "top" | "bottom" | "gloves" | "shoes" | "accessory",
      "zone": [x0, y0, x1, y1],
      "colors": [
        {"hex": "#RRGGBB", "share": 0.45, "palette_id": "midnight_blue"}
      ],
      "style": "spiky" | "formal" | "leather" | null,
      "candidates": [
        {"label": "spiky", "score": 15.234},
        {"label": "short", "score": 12.456}
      ],
      "band": "high" | "medium" | "low",
      "warnings": ["Hand regions can include skin or nearby clothing. Please check."]
    }
  ],
  "warnings": []
}
```

**Evidence:** `forgemind-ai/src/reference_api.py:38-52`, `forgemind-ai/src/reference_extraction.py:1-300`

---

### 2.2 Computer Vision Models

#### Model 1: SegFormer B2 Clothing Parser

**Model:** `mattmdjaga/segformer_b2_clothes`  
**Framework:** Hugging Face Transformers (PyTorch)  
**Architecture:** SegFormer B2 semantic segmentation  
**Input:** RGB image (resized to 768x1024 max)  
**Output:** 18-class segmentation mask

**Classes (0-17):**
```python
0: Background
1: Hat/Cap
2: Hair (wig slot)
3: Sunglasses/Goggles
4: Upper-clothes (top slot)
5: Skirt
6: Pants (bottom slot)
7: Dress
8: Belt
9: Left-shoe (shoes slot)
10: Right-shoe (shoes slot)
11: Face (excluded from color analysis)
12: Left-leg (excluded)
13: Right-leg (excluded)
14: Left-arm (excluded)
15: Right-arm (excluded)
16: Bag (accessory slot)
17: Scarf (accessory slot)
```

**Class-to-Component Mapping:**
```python
CLASS_TO_COMPONENT = {
    'wig': [2],           # Hair
    'top': [4],           # Upper-clothes
    'bottom': [5, 6],     # Skirt, Pants
    'shoes': [9, 10],     # Left-shoe, Right-shoe
    'accessory': [1, 8, 16, 17],  # Hat, Belt, Bag, Scarf
    'gloves': []          # No glove class (uses MediaPipe hand landmarks fallback)
}
DRESS_CLASS = 7           # Split at waist (55% ratio)
IGNORED_CLASSES = [0, 11, 12, 13, 14, 15]  # Background + body parts
```

**Post-Processing:**
- Remove small islands (min 1% of total or 100 pixels)
- Morphological cleanup (3x3 kernel opening)
- Prop/effect detection (saturation > 0.8 threshold)
- Body hull computation for zone refinement
- Dress splitting at waist line (55% vertical position)

**Evidence:** `forgemind-ai/src/segmentation.py:1-200`, `forgemind-ai/src/segmentation_config.py` (implied)

---

#### Model 2: MediaPipe Pose Landmarker

**Model:** MediaPipe pose_landmarker_lite (float16)  
**Framework:** MediaPipe (Google)  
**Input:** RGB image  
**Output:** 33 body landmarks + segmentation mask

**Purpose:**
- Person detection (count people in image)
- Bounding box estimation from pose landmarks
- Glove zone refinement (hands region: landmarks 15, 16, 19, 20)
- Primary person isolation (multiple people scenarios)

**Fallback Chain:**
1. **SegFormer** (preferred) → clothing-aware parsing
2. **MediaPipe Pose** (if SegFormer fails) → body-aware zones
3. **Heuristic Box** (if no person detected) → edge-based foreground detection

**Evidence:** `forgemind-ai/src/reference_extraction.py:174-196`, `forgemind-ai/reference_models.py` (implied)

---

#### Model 3: OpenAI CLIP ViT-base-patch32

**Model:** `openai/clip-vit-base-patch32`  
**Framework:** Hugging Face Transformers (PyTorch)  
**Architecture:** Vision-language contrastive learning  
**Input:** RGB crop + text candidates  
**Output:** Logits per text label

**Purpose:** Style classification for each costume component.

**Style Vocabulary (from `outfitKeywords.json`):**
```javascript
{
  "wig": ["spiky", "long", "short", "braided", "curly", "straight", "pigtails", ...],
  "top": ["formal", "casual", "leather", "armor", "school-uniform", ...],
  "bottom": ["skirt", "pants", "shorts", "leggings", ...],
  "shoes": ["boots", "sneakers", "sandals", "heels", ...],
  "accessory": ["belt", "hat", "bag", "scarf", "gloves", ...]
}
```

**Scoring:**
- Returns top 3 style candidates per component
- **Confidence band:**
  - `high`: gap ≥ 4 between 1st and 2nd score
  - `medium`: gap ≥ 2
  - `low`: gap < 2 or fallback method

**Evidence:** `forgemind-ai/src/reference_extraction.py:217-224`

---

### 2.3 Color Analysis Pipeline

**Color Space:** Lab color space (perceptual uniformity)  
**Palette:** 56 predefined colors from `outfitPalette.json`

**Process:**
1. **Crop component zone** (from segmentation or pose)
2. **Apply semantic mask** (exclude background + body parts)
3. **Extract RGB pixels** within mask
4. **Convert to Lab** color space
5. **Cluster by Lab bins** (8, 12, 12 quantization)
6. **Take top 3 clusters** (min 2% of total pixels)
7. **Compute median RGB** per cluster
8. **Match to palette** via Euclidean distance in Lab space

**Output per Color:**
```json
{
  "hex": "#1A2B3C",
  "share": 0.45,
  "palette_id": "midnight_blue"
}
```

**Primary Person Isolation:**
- If multiple people detected (MediaPipe count > 1), identify primary person via:
  - Largest segmentation mask
  - Most centered in image
- Exclude secondary people's pixels from color analysis

**Evidence:** `forgemind-ai/src/reference_extraction.py:50-76`, `forgemind-ai/src/color_quality.py` (implied)

---

### 2.4 Component Extraction Zones

**Six Costume Slots:**

```python
ZONES = {
    'wig':       (0.20, 0.00, 0.80, 0.20),  # Top 20% of body
    'top':       (0.18, 0.20, 0.82, 0.53),  # Upper torso
    'gloves':    (0.00, 0.42, 1.00, 0.64),  # Hands region
    'bottom':    (0.20, 0.50, 0.80, 0.85),  # Lower torso
    'shoes':     (0.15, 0.85, 0.85, 1.00),  # Feet region
    'accessory': (0.25, 0.06, 0.75, 0.22)   # Upper accessories (hats, scarves)
}
```

**Coordinates:** Normalized (0-1) relative to detected body bounding box.

**Zone Refinement:**
- **SegFormer mode:** Use semantic class regions directly (ignores proportional zones if clothing detected)
- **Pose mode:** Use MediaPipe landmarks (e.g., hands for gloves)
- **Fallback mode:** Use proportional zones relative to heuristic bounding box

**Evidence:** `forgemind-ai/src/reference_extraction.py:14-17`

---

### 2.5 Extraction Status (FUNCTIONAL)

**What Works:**
- ✅ Image upload (JPEG/PNG/WebP, max 1 MB)
- ✅ Semantic segmentation (18-class clothing parser)
- ✅ Pose detection (33 landmarks + mask)
- ✅ Style classification (CLIP + keyword vocabulary)
- ✅ Color extraction (Lab space + palette matching)
- ✅ Multi-person handling (primary person isolation)
- ✅ Component zone detection (6 slots)
- ✅ Post-processing (island removal, morphological cleanup)

**What's Missing:**
- ❌ **Hosted deployment:** Currently localhost-only (not accessible from native devices without LAN connection)
- ❌ **Material identification:** No material classification (e.g., "leather", "cotton", "foam")
- ❌ **Difficulty estimation:** No ML model for construction difficulty
- ❌ **Tutorial/supplier linking:** No external API calls
- ❌ **Professional help flagging:** No complexity threshold logic

**API Response Status:**
- `200`: Extraction successful
- `400`: Missing image, unsupported format
- `413`: Image too large (>1 MB)
- `500`: Analysis failed (generic error)
- `503`: Analysis busy (single-threaded executor)
- `504`: Analysis timeout (>45 seconds)

**Evidence:** `forgemind-ai/src/reference_api.py:22-52`

---

## 3. ATTIRE MATCHING SERVICE (SUPPORT FOR CORE 3)

### 3.1 Attire Matcher Algorithm

**Purpose:** Match user's owned items to character costume requirements.

**Algorithm:** Rule-based scoring (Phase 1), learned model support (Phase 2, not trained yet).

**Endpoint:** `POST /api/match`  
**Port:** 5000

**Request Body:**
```json
{
  "character_variant_id": "luck-voltia_black-bulls",
  "owned_items": [
    {
      "id": "item001",
      "name": "Silver Spiky Wig",
      "category": "wig",
      "subcategory": "wig",
      "color": "#C0C0C0",
      "tags": ["silver", "white", "spiky", "short", "anime"]
    }
  ],
  "user_body_settings": {
    "height": 170,
    "size": 0.5
  }
}
```

**Response:**
```json
{
  "character_variant_id": "luck-voltia_black-bulls",
  "character_name": "Luck Voltia",
  "variant_name": "Black Bulls Uniform",
  "suggested_outfit": {
    "wig": {
      "item_id": "item001",
      "name": "Silver Spiky Wig",
      "score": 0.95,
      "confidence": "excellent",
      "breakdown": {
        "color": 0.92,
        "keywords": 0.85,
        "category": 1.0
      }
    }
  },
  "alternatives": {
    "wig": [
      {"item_id": "item002", "name": "Platinum Wig", "score": 0.88, "confidence": "good"}
    ]
  },
  "missing_items": [],
  "match_quality": {
    "overall_score": 0.93,
    "quality_label": "excellent",
    "completeness": 1.0,
    "average_match_score": 0.93
  },
  "matcher_mode": "rule"
}
```

**Evidence:** `forgemind-ai/src/api.py:61-132`, `forgemind-ai/src/attire_matcher.py:1-300`

---

### 3.2 Scoring Algorithm

**Weighted Scoring (Rule-Based):**

```python
total_score = (
    color_similarity * 0.7 +
    keyword_overlap * 0.2 +
    category_match * 0.1
)
```

**1. Color Similarity (70% weight):**
- **Method:** HSV distance (hue=60%, saturation=20%, value=20%)
- **Hue distance:** Circular (0-180 degrees)
- **Output:** 0-1 (1 = identical color)

**2. Keyword Overlap (20% weight):**
- **Method:** Count matching tags in item.tags vs. requirements.keywords
- **Output:** (matched_count / required_count)

**3. Category Match (10% weight):**
- **Exact match:** 1.0
- **Partial match:** 0.7 (substring overlap)
- **No match:** 0.0

**Confidence Labels:**
- `excellent`: score ≥ 0.90
- `good`: score ≥ 0.75
- `fair`: score ≥ 0.60
- `poor`: score ≥ 0.40
- `no-match`: score < 0.40

**Evidence:** `forgemind-ai/src/attire_matcher.py:60-125`

---

### 3.3 Color Matching Implementation

**File:** `forgemind-ai/src/color_matcher.py`

**Functions:**

1. **`hex_to_rgb(hex_color)`** — Parse hex to (R, G, B) tuple
2. **`rgb_to_hsv(r, g, b)`** — Convert to HSV color space
3. **`color_distance(color1, color2)`** — HSV-weighted Euclidean distance
4. **`color_similarity(color1, color2)`** — 1 - distance
5. **`get_color_category(hex_color)`** — Categorize to basic color names
6. **`match_color_by_name(name, item_color)`** — Fallback for name-based matching

**Color Categories:**
- Grayscale: `white`, `black`, `light-gray`, `gray`, `dark-gray` (saturation < 0.1)
- Hue-based: `red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `purple`, `pink`

**Similar Colors Map:**
```python
{
  "white": ["light-gray", "cream", "ivory", "silver"],
  "black": ["dark-gray", "charcoal"],
  "red": ["crimson", "scarlet", "burgundy", "maroon"],
  "blue": ["navy", "azure", "cyan", "teal"],
  # ... etc.
}
```

**Evidence:** `forgemind-ai/src/color_matcher.py:1-220`

---

### 3.4 Character Dataset

**Current Status:** 1 character (Luck Voltia from Black Clover)

**Dataset Location:** `forgemind-ai/chracters_datasets/`

**Structure:**
```
chracters_datasets/
├── cosplay_matches/
│   └── luck voltia - black clover/
│       └── luck-voltia_black-bulls.json
└── character_images/
    └── luck-voltia_black-clover/
        ├── luck-voltia_reference_1.jpg (primary)
        ├── luck-voltia_reference_2.jpg
        └── ... (6 total)
```

**Character JSON Schema:**
```json
{
  "character": "Luck Voltia",
  "series": "Black Clover",
  "variant": "Black Bulls Uniform",
  "slug": "luck-voltia_black-bulls",
  "origin": "canon",
  "reference_images_folder": "luck-voltia_black-clover",
  "primary_reference": "luck-voltia_reference_1.jpg",
  "description": "...",
  "costume_requirements": {
    "wig": {
      "primary_colors": ["#c0c0c0", "#e8e8e8"],
      "secondary_colors": [],
      "keywords": ["silver", "white", "platinum", "spiky", "short"],
      "style_notes": "...",
      "category": "wig",
      "required": true,
      "weight": 1.0
    }
  },
  "character_traits": {...},
  "difficulty_rating": "medium",
  "popularity_score": 8,
  "tags": ["anime", "shonen", "magic-knight"]
}
```

**Required vs. Optional Items:**
- `required: true` → Must match for complete outfit (weight 1.0)
- `required: false` → Optional items (weight 0.6-0.7)

**Evidence:** `forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/luck-voltia_black-bulls.json`

---

### 3.5 Character List Endpoint

**Endpoint:** `GET /api/characters`  
**Port:** 5000

**Response:**
```json
{
  "characters": [
    {
      "id": "luck-voltia_black-bulls",
      "slug": "luck-voltia_black-bulls",
      "character": "Luck Voltia",
      "series": "Black Clover",
      "variant": "Black Bulls Uniform",
      "origin": "canon",
      "reference_images_folder": "luck-voltia_black-clover",
      "primary_reference": "luck-voltia_reference_1.jpg",
      "description": "...",
      "difficulty": "medium",
      "required_items_count": 3,
      "tags": ["anime", "shonen", "magic-knight", "black-clover"]
    }
  ],
  "count": 1
}
```

**Search Paths:**
1. `cosplay_matches/{character_folder}/{slug}.json` (current structure)
2. `custom_variant_refs/{character_folder}/{slug}.json` (future: fan-art variants)

**Evidence:** `forgemind-ai/src/api.py:314-395`

---

### 3.6 Learned Model Support (NOT TRAINED YET)

**Configuration:** `forgemind-ai/ai_config.json`

```json
{
  "matcher_mode": "rule" | "model",
  "matcher_thresholds": {
    "exact": 0.9,
    "close": 0.75,
    "loose": 0.6
  }
}
```

**If `matcher_mode == "model"`:**
- Load `models/matcher_v1.joblib` (scikit-learn pipeline)
- Extract 4 features: color_similarity, keyword_overlap, category_match, slot_match
- Predict label: `exact`, `close`, `loose`, `none`
- Map label to score for ranking

**Current Status:** No trained model exists (`matcher_v1.joblib` not found).

**Evidence:** `forgemind-ai/src/api.py:32-46`, `forgemind-ai/src/api.py:136-220`

---

## 4. PHOTO CATEGORIZATION SERVICE (SUPPORT)

### 4.1 Photo Categorizer

**Purpose:** Categorize cosplay inventory photos (wig, top, bottom, footwear, accessory, fabric, material).

**Endpoint:** `POST /api/ai/categorize-photo`  
**Port:** 5000

**Request:**
```
POST /api/ai/categorize-photo
Content-Type: multipart/form-data

Form field:
  photo: (binary JPEG/PNG/WebP)
```

**Response:**
```json
{
  "category": "wig" | "top" | "bottom" | "footwear" | "accessory" | "fabric" | "material" | "other",
  "slot": "hair" | "upper_body" | "lower_body" | "footwear" | "accessory" | "material",
  "dominant_colors": ["#hex1", "#hex2", "#hex3"],
  "style_tags": ["tag1", "tag2"],
  "confidence": 0.0-1.0,
  "source": "openai_vision" | "baseline"
}
```

**Evidence:** `forgemind-ai/src/api.py:397-442`

---

### 4.2 Two-Tier Categorization

**Tier 1: Baseline (Always Available)**

**Method:** Color extraction + filename keyword analysis.

**Algorithm:**
1. Resize image to 150x150 (fast processing)
2. Remove near-white and near-black pixels (background)
3. Quantize colors to 32-step bins (reduce variation)
4. Count color frequencies
5. Extract 3 most common colors
6. Convert to color names (red, blue, black, white, etc.)
7. Match filename against keyword dictionary

**Keyword Dictionary:**
```python
CATEGORY_KEYWORDS = {
    'wig': ['wig', 'hair', 'spiky', 'hairpiece'],
    'footwear': ['boot', 'shoe', 'sneaker', 'sandal'],
    'fabric': ['fabric', 'cloth', 'meter', 'roll'],
    'top': ['jacket', 'shirt', 'coat', 'blazer', 'uniform', 'dress'],
    'bottom': ['skirt', 'pants', 'shorts', 'trousers', 'jeans'],
    'accessory': ['accessory', 'necklace', 'glove', 'belt', 'armor', 'prop'],
    'material': ['foam', 'eva', 'plastic', 'glue', 'resin']
}
```

**Output:** Confidence 0.5, source `baseline`.

**Tier 2: OpenAI Vision (Optional)**

**Provider:** OpenAI Vision API (gpt-4-vision-preview)  
**Requires:** `OPENAI_API_KEY` environment variable  
**Fallback:** Baseline if API key missing or request fails

**Prompt:**
```
Analyze this cosplay item photo and return ONLY valid JSON with these fields:
{
  "category": "wig" | "top" | "bottom" | "footwear" | "accessory" | "fabric" | "material" | "other",
  "slot": "hair" | "upper_body" | "lower_body" | "footwear" | "accessory" | "material",
  "dominant_colors": ["#hex1", "#hex2", "#hex3"],
  "style_tags": ["tag1", "tag2", "tag3"],
  "confidence": 0.0-1.0
}
```

**Evidence:** `forgemind-ai/src/photo_categorizer.py:1-280`

---

## 5. AUDIO TRANSCRIPTION SERVICE (SUPPORT)

### 5.1 Audio Transcriber

**Purpose:** Transcribe voice memos for cosplay notes/descriptions.

**Endpoint:** `POST /api/ai/transcribe`  
**Port:** 5000

**Request:**
```
POST /api/ai/transcribe
Content-Type: multipart/form-data

Form field:
  audio: (binary WebM/M4A/MP3)
```

**Response (Success):**
```json
{
  "transcript": "transcribed text here",
  "language": "en",
  "confidence": 0.85,
  "source": "openai_whisper",
  "model": "whisper-1"
}
```

**Response (Error):**
```json
{
  "error": "api_key_missing" | "transcription_failed" | "empty_transcript",
  "message": "Voice transcription is not configured. Please type your entry instead.",
  "source": "error"
}
```

**Provider:** OpenAI Whisper API (whisper-1 model)  
**Requires:** `OPENAI_API_KEY` environment variable  
**Timeout:** 30 seconds  
**Language:** Auto-detect (hint: English/Taglish)

**Evidence:** `forgemind-ai/src/api.py:444-535`

---

## 6. MARKETPLACE SCREENING SERVICE (SUPPORT)

### 6.1 Listing Screener

**Purpose:** Screen marketplace listings for inappropriate/off-topic content.

**Endpoint:** `POST /api/screen-listing`  
**Port:** 5000

**Request:**
```json
{
  "text": "Combined listing text (title + description + extra fields)"
}
```

**Response:**
```json
{
  "allowed": true | false,
  "blocked": false | true,
  "confidence": 0.95,
  "model_version": "v1",
  "screener_mode": "words_plus_model" | "words_only"
}
```

**Model:** Logistic Regression (TF-IDF + scikit-learn)  
**File:** `forgemind-ai/models/marketplace_screener_lr.joblib` (6.18 MB)  
**Training Data:** 159,716 rows  
**Accuracy:** Precision 73.14%, Recall 81.01%

**Configuration:** `ai_config.json`

```json
{
  "screener_mode": "words_only" | "words_plus_model"
}
```

**Mode Behavior:**
- `words_only`: Model not used (word list already checked, always returns `allowed: true`)
- `words_plus_model`: Model predicts blocked/allowed (1 = blocked, 0 = allowed)

**Fallback:** Always returns `allowed: true` if model loading fails.

**Evidence:** `forgemind-ai/src/api.py:537-606`, `forgemind-ai/AI_SETUP_PROGRESS.md:76-81`

---

## 7. MISSING AI CORES

### 7.1 Core 1: Budget Guidance AI (NOT IMPLEMENTED)

**Required Functionality:**
- Analyze project budget vs. character complexity
- Return feasibility: `within` | `stretch` | `exceeds`
- Suggest cost breakdown (materials, tools, time)
- Recommend cheaper alternatives when over budget

**What Exists:**
- Backend planning router (`forgemind-backend/src/planning/*`)
- Rule-based allocation logic (no AI)
- Budget tracking (manual entry only)

**What's Missing:**
- Flask AI endpoint (`POST /api/budget/analyze`)
- Material cost database
- LLM integration for feasibility analysis
- Alternative character suggestions

**Impact:** Users cannot get AI-powered budget guidance. Only manual allocation works.

---

### 7.2 Core 2: Character Suggestion AI (NOT IMPLEMENTED)

**Required Functionality:**
- Accept user preferences (fandom, difficulty, budget, body type)
- Match against character database
- Rank suggestions by suitability
- Provide match reasoning

**What Exists:**
- Hardcoded 19-character catalog (mobile `src/data/characters.json`)
- 1-character Flask dataset (Luck Voltia)
- Character selection UI (mobile)

**What's Missing:**
- Flask AI endpoint (`POST /api/characters/suggest`)
- User preference storage (`user_preferences` table)
- Character matching algorithm
- Character database seeding (50-100 characters minimum)

**Impact:** Users must manually browse catalog. No personalized suggestions.

---

### 7.3 Core 4: Build Approach AI (NOT IMPLEMENTED)

**Required Functionality:**
- Generate task breakdown from attire analysis
- Sequence tasks based on dependencies
- Estimate time per task
- Create milestone checkpoints
- Identify critical path

**What Exists:**
- Manual task CRUD (mobile `ProjectsContext`)
- Task data structure (with dependencies, materials)

**What's Missing:**
- Flask AI endpoint (`POST /api/build/plan`)
- Task generation logic
- Dependency sequencing algorithm
- Time estimation model
- Milestone generation

**Impact:** Users must manually create tasks. No AI planning.

---

## 8. DATASET STATUS

### 8.1 Character Dataset

**Current Status:** 1 character (Luck Voltia from Black Clover)

**Location:** `forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/`

**Target:** 5 characters (Phase 1), 15 characters (Phase 2), 50+ characters (Phase 3)

**Recommended Next Characters (from DATASET_CHECKLIST.md):**
- Asta (Black Clover) — Same series
- Nezuko Kamado (Demon Slayer) — Popular anime
- Spider-Man (Marvel) — Western superhero
- Sailor Moon (Sailor Moon) — Female character

**Evidence:** `forgemind-ai/DATASET_CHECKLIST.md:1-150`

---

### 8.2 Attire Images Dataset

**Location:** `forgemind-ai/datasets/attire_images/` (not used yet)

**Source:** Auto-populated from mobile app "My Items" feature (future)

**Current Status:** Empty (no test images)

**Purpose:** Phase 2 visual similarity training (CNN embeddings)

---

### 8.3 Material Cost Database

**Status:** DOES NOT EXIST

**Required For:** Core 1 (Budget Guidance)

**Schema (proposed):**
```sql
CREATE TABLE material_costs (
  id UUID PRIMARY KEY,
  material_name VARCHAR(200),
  average_cost NUMERIC(10,2),
  currency VARCHAR(3),
  unit VARCHAR(50),
  source VARCHAR(200),
  updated_at TIMESTAMPTZ
)
```

**Impact:** Budget AI cannot estimate costs without material pricing data.

---

## 9. AI INTEGRATION GAPS

### 9.1 No Hosted AI API Integration

**Services NOT Used:**
- OpenAI GPT-4/GPT-3.5 (for Cores 1, 2, 4)
- Anthropic Claude (for Cores 1, 2, 4)
- Google Gemini (for Cores 1, 2, 4)

**What IS Used:**
- OpenAI Vision API (photo categorization, optional)
- OpenAI Whisper API (audio transcription, optional)

**Why This Matters:**
- Cores 1, 2, 4 require LLM reasoning (feasibility, matching, planning)
- Local rule-based logic cannot replicate LLM capabilities
- No AI client library integrated yet (openai, anthropic, google-generativeai)

---

### 9.2 Backend AI Service Stubs

**From Phase 3 Backend Inspection:**

Backend planning router (`/planning/*`) calls local `engine.ts` module, NOT Flask AI service.

**No Backend-to-Flask Integration:**
- Backend does NOT proxy to Flask for budget analysis
- Backend does NOT proxy to Flask for character suggestions
- Backend does NOT proxy to Flask for planning generation

**What Backend DOES Proxy:**
- `/api/ai/match` → Flask `POST /api/match` (attire matching)
- `/api/outfit/extract` → Flask `POST /api/extract-reference` (reference extraction)
- `/api/ai/categorize-photo` → Flask `POST /api/ai/categorize-photo`
- `/api/ai/transcribe` → Flask `POST /api/ai/transcribe`

**Evidence:** `forgemind-backend/src/ai/matcherRouter.ts`, Phase 3 Backend Inspection

---

## 10. MODEL FILES STATUS

### 10.1 Loaded Models (VERIFIED)

**From AI_SETUP_PROGRESS.md:**

1. **marketplace_screener_lr.joblib** (6.18 MB)
   - Type: dict (Pipeline with TfidfVectorizer + LogisticRegression)
   - Loads: Yes
   - Precision: 73.14%
   - Recall: 81.01%
   - Training rows: 159,716
   - Compatible: scikit-learn 1.9.1

2. **SegFormer B2 Clothing Parser**
   - Model: `mattmdjaga/segformer_b2_clothes`
   - Downloaded: Yes (Hugging Face cache)
   - Loaded: Yes
   - Config: `segformer_clothes/config.json`
   - Weights: `segformer_clothes/pytorch_model.bin`

3. **MediaPipe Pose Landmarker**
   - Model: `pose_landmarker_lite.task`
   - Downloaded: Yes
   - Loaded: Yes
   - Precision: Float16

4. **OpenAI CLIP ViT-base-patch32**
   - Model: `openai/clip-vit-base-patch32`
   - Downloaded: Yes (Hugging Face cache)
   - Loaded: Yes
   - Processor: CLIPProcessor
   - Model: CLIPModel

**Evidence:** `forgemind-ai/AI_SETUP_PROGRESS.md:76-81`, `forgemind-ai/src/reference_extraction.py:154-184`

---

### 10.2 Models NOT Trained

1. **matcher_v1.joblib** — Attire matching classifier (Phase 2)
2. **budget_guidance_v1.joblib** — Budget feasibility model (not planned)
3. **character_recommender_v1.joblib** — Character matching model (not planned)
4. **task_planner_v1.joblib** — Build planning model (not planned)

**Why Not Trained:**
- Cores 1, 2, 4 require LLM reasoning, not classification models
- Attire matcher currently uses rule-based scoring (works adequately for Phase 1)
- Learned model support is placeholder for future improvement

---

## 11. FEATURE MATRIX: FOUR AI CORES

| Core | AI Capability | Implemented | Models/Algorithms | Input | Output | Datasets | Status |
|------|---------------|-------------|-------------------|-------|--------|----------|--------|
| **Core 1: Budget Guidance** | Feasibility analysis, cost breakdown, alternatives | ❌ No | None | Budget, character, complexity | Feasibility, breakdown, alternatives | ❌ No material costs | NOT IMPLEMENTED |
| **Core 2: Character Suggestion** | Match preferences to characters, rank by suitability | ❌ No | None | Preferences, skill, budget | Ranked suggestions with reasoning | ❌ Only 1 character | NOT IMPLEMENTED |
| **Core 3: Attire Analysis** | Extract components from reference images | ✅ Yes | SegFormer B2, MediaPipe Pose, CLIP ViT | Reference image (JPEG/PNG/WebP) | Components (zone, colors, style) | ✅ Vocabulary files | **IMPLEMENTED** |
| **Core 4: Build Approach** | Generate task breakdown, sequence dependencies | ❌ No | None | Attire analysis, deadline, hours/week | Tasks with dependencies, milestones | ❌ No dataset | NOT IMPLEMENTED |

**Support Services:**

| Service | Purpose | Implemented | Provider | Status |
|---------|---------|-------------|----------|--------|
| **Attire Matching** | Match owned items to character | ✅ Yes | Rule-based (color + keywords) | **FUNCTIONAL** |
| **Photo Categorization** | Categorize inventory photos | 🟡 Partial | Baseline + OpenAI Vision (optional) | **BASELINE WORKS** |
| **Audio Transcription** | Voice memos | ✅ Yes | OpenAI Whisper API | **FUNCTIONAL** |
| **Marketplace Screening** | Content moderation | ✅ Yes | Logistic regression (TF-IDF) | **FUNCTIONAL** |

---

## 12. DEPLOYMENT STATUS

### 12.1 Current Setup (Development Only)

**Main API (port 5000):**
```powershell
cd forgemind-ai
.\start_api.ps1
```

**Reference API (port 5055):**
```powershell
cd forgemind-ai
python src/reference_api.py
```

**Host:** `127.0.0.1` (localhost)  
**CORS:** Enabled for all origins

**Accessible From:**
- ✅ Web browser (localhost)
- ✅ Mobile Expo dev (LAN IP required)
- ❌ Native iOS/Android (not hosted, LAN required)

---

### 12.2 Production Deployment (NOT CONFIGURED)

**Missing Infrastructure:**
- Flask app not containerized (no Dockerfile)
- No cloud hosting (AWS, Azure, GCP)
- No domain/SSL certificate
- No load balancing
- No model version control
- No monitoring/logging service

**Model Loading Issues:**
- SegFormer B2 + MediaPipe + CLIP total ~2 GB disk space
- Models load on startup (~10-30 seconds cold start)
- Single-threaded extraction executor (1 request at a time)
- No horizontal scaling

**Evidence:** `forgemind-ai/src/api.py:476` (host='127.0.0.1')

---

## 13. API CONFIGURATION FILE

**File:** `forgemind-ai/ai_config.json`

**Schema:**
```json
{
  "matcher_mode": "rule" | "model",
  "matcher_thresholds": {
    "exact": 0.9,
    "close": 0.75,
    "loose": 0.6
  },
  "screener_mode": "words_only" | "words_plus_model",
  "photo_categorization": {
    "vision_vendor": "openai" | "baseline",
    "vision_model": "gpt-4-vision-preview",
    "fallback_to_baseline": true
  },
  "voice_transcription": {
    "vendor": "openai",
    "model": "whisper-1",
    "fallback_enabled": true
  }
}
```

**Current Settings:**
- `matcher_mode`: `rule` (learned model not trained)
- `screener_mode`: `words_only` (model loaded but not used by default)
- `photo_categorization.vision_vendor`: `baseline` (no API key required)
- `voice_transcription.vendor`: `openai` (requires API key)

**Evidence:** `forgemind-ai/src/api.py:26-27`, inferred from code

---

## 14. TESTING STATUS

### 14.1 Test Endpoints

**Health Check:**
```bash
curl http://localhost:5000/health
```

**Response:**
```json
{
  "status": "healthy",
  "service": "forgemind-ai",
  "version": "1.0.0"
}
```

**Test Matching (Luck Voltia):**
```bash
curl http://localhost:5000/api/test
```

**Response:** See Section 3.1 for full response format.

**Character List:**
```bash
curl http://localhost:5000/api/characters
```

**Response:**
```json
{
  "characters": [
    {"character": "Luck Voltia", "series": "Black Clover", ...}
  ],
  "count": 1
}
```

**Evidence:** `forgemind-ai/src/api.py:397-417`, `LUCK_VOLTIA_SETUP_COMPLETE.md:50-100`

---

### 14.2 Test Suite Status

**Test Files:** None found (only `tests/.gitkeep`)

**From AI_SETUP_PROGRESS.md:**
> **7b: Existing Tests**  
> No test files found (tests/.gitkeep only).

**Unit Tests Needed:**
- Color matching accuracy (HSV distance)
- Keyword overlap scoring
- Component zone calculation
- Segmentation post-processing
- Primary person isolation

**Integration Tests Needed:**
- Reference extraction end-to-end
- Attire matching end-to-end
- Character JSON loading
- Model loading/unloading

**Evidence:** `forgemind-ai/AI_SETUP_PROGRESS.md:105-107`

---

## 15. CONCLUSIONS

### 15.1 What AI Exists

**Core 3 (Attire Analysis):** ✅ **FULLY IMPLEMENTED**
- Local computer vision pipeline (SegFormer + MediaPipe + CLIP)
- 18-class semantic segmentation
- 33-landmark pose detection
- Style classification with CLIP
- Lab color space analysis
- 6-slot component extraction
- Multi-person handling
- Port 5055, localhost-only

**Attire Matching (Support):** ✅ **FUNCTIONAL**
- Rule-based scoring (color + keywords + category)
- 1 character dataset (Luck Voltia)
- Top-3 matches per slot
- Quality scoring (excellent/good/fair/poor)
- Port 5000, localhost-only

**Photo Categorization (Support):** 🟡 **BASELINE WORKS**
- Color extraction always available
- OpenAI Vision optional (requires API key)
- 7 categories (wig, top, bottom, footwear, accessory, fabric, material)
- Port 5000

**Audio Transcription (Support):** ✅ **FUNCTIONAL**
- OpenAI Whisper API (requires API key)
- Fallback to typed entry if unavailable
- Port 5000

**Marketplace Screening (Support):** ✅ **FUNCTIONAL**
- Logistic regression (TF-IDF)
- Precision 73.14%, Recall 81.01%
- 6.18 MB model, 159,716 training rows
- Port 5000

---

### 15.2 What AI is Missing

**Core 1 (Budget Guidance):** ❌ **NOT IMPLEMENTED**
- No Flask endpoint
- No LLM integration
- No material cost database
- No alternative suggestions

**Core 2 (Character Suggestion):** ❌ **NOT IMPLEMENTED**
- No Flask endpoint
- No matching algorithm
- Only 1 character in dataset (need 50+)
- No user preference storage

**Core 4 (Build Approach):** ❌ **NOT IMPLEMENTED**
- No Flask endpoint
- No task generation logic
- No dependency sequencing
- No time estimation model

---

### 15.3 Critical Gaps

1. **No LLM Integration:** Cores 1, 2, 4 require OpenAI/Anthropic/Gemini clients (not integrated)
2. **Character Dataset Empty:** Only 1 character (need 50+), blocking Core 2 development
3. **Material Cost Database Missing:** Blocks Core 1 budget estimation
4. **Not Hosted:** Localhost-only, not accessible from native devices
5. **No Backend-Flask Integration:** Backend does not proxy Cores 1, 2, 4 to Flask
6. **Migration 031 Unapplied:** Database lacks tables for storing AI results

---

### 15.4 What Works vs. What's Claimed

| Feature | Phase 2 Mobile Claims | Phase 3 Backend Claims | Phase 4 AI Reality |
|---------|----------------------|------------------------|-------------------|
| Reference extraction | "Local Flask service" ✅ | N/A | ✅ **WORKS** (SegFormer + MediaPipe + CLIP) |
| Attire matching | "Backend proxy" ✅ | "Proxy to Flask /api/match" ✅ | ✅ **WORKS** (rule-based) |
| Budget guidance | "Backend endpoints exist" 🟡 | "AI not integrated" ❌ | ❌ **NO AI** |
| Character suggestion | "19-character catalog" ✅ | "No AI" ❌ | ❌ **NO AI** |
| Build planning | "Manual task CRUD" ✅ | "No AI" ❌ | ❌ **NO AI** |

---

### 15.5 Implementation Priority

**Phase 1: Complete Core 3 Deployment** (HIGH)
- Host reference extraction service (port 5055)
- Make accessible from native devices
- Add error handling for timeout/busy states

**Phase 2: Expand Character Dataset** (CRITICAL for Core 2)
- Add 49 more characters (target: 50 total)
- Prioritize popular anime/Marvel/DC characters
- Create JSON matching rules for each

**Phase 3: Integrate LLM for Cores 1, 2, 4** (HIGH)
- Add OpenAI/Anthropic/Gemini client to Flask
- Create prompt templates for each core
- Implement rate limiting and cost tracking

**Phase 4: Material Cost Database** (MEDIUM for Core 1)
- Create `material_costs` table
- Seed with average costs from suppliers
- Add API for cost lookup

**Phase 5: Apply Migration 031** (HIGH)
- Apply database migration (blocks AI result storage)
- Update backend to save AI outputs to new tables

**Phase 6: Backend-Flask Integration** (MEDIUM)
- Create backend proxy routes for Cores 1, 2, 4
- Handle AI timeout/retry logic
- Cache AI responses (reduce redundant calls)

---

## 16. EVIDENCE SUMMARY

**Files Inspected:**

1. `forgemind-ai/requirements.txt` — Python dependencies (20 lines)
2. `forgemind-ai/README.md` — Project overview (230 lines)
3. `forgemind-ai/src/api.py` — Main Flask API (600+ lines)
4. `forgemind-ai/src/reference_api.py` — Reference extraction API (57 lines)
5. `forgemind-ai/src/reference_extraction.py` — Extraction pipeline (300+ lines)
6. `forgemind-ai/src/segmentation.py` — SegFormer integration (200+ lines)
7. `forgemind-ai/src/attire_matcher.py` — Matching algorithm (300+ lines)
8. `forgemind-ai/src/color_matcher.py` — Color similarity (220 lines)
9. `forgemind-ai/src/photo_categorizer.py` — Photo categorization (280 lines)
10. `forgemind-ai/AI_SETUP_PROGRESS.md` — Setup verification report (150 lines)
11. `forgemind-ai/DATASET_CHECKLIST.md` — Dataset collection guide (500+ lines)
12. `forgemind-ai/LUCK_VOLTIA_SETUP_COMPLETE.md` — Character setup report (200 lines)
13. `forgemind-ai/chracters_datasets/cosplay_matches/luck voltia - black clover/luck-voltia_black-bulls.json` — Character requirements (85 lines)

**Previous Phase Reports:**

- Phase 1: Reference document analysis (9 sections, 500+ lines)
- Phase 2: Mobile application inspection (11 sections, 748+ lines)
- Phase 3: Backend and database inspection (10 sections, 700+ lines)

---

**END OF PHASE 4 INSPECTION**
