# ForgeMind AI Components

**Purpose:** AI-powered attire matching system for ForgeMind cosplay app

## Setup

**Requirements:** Python 3.10 or newer

**Installation:**
```powershell
cd forgemind-ai
.\setup.ps1
```

The setup script will create a virtual environment, install all dependencies, and verify imports. Run it again anytime to update packages or fix a broken environment.

**Start the API server:**
```powershell
.\start_api.ps1
```

The server runs on **http://localhost:5000** with endpoints for health checks, character matching, and character listing.

## Directory Structure

```
forgemind-ai/
├── datasets/               # Training and reference data
│   ├── character_images/   # Character reference images (variants)
│   ├── attire_images/      # Individual attire item photos
│   └── cosplay_matches/    # Labeled character-to-attire pairings
├── models/                 # Trained ML models
├── src/                    # Python source code
├── tests/                  # Unit tests
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## What This AI Does

**Primary Goal:** When a user selects a project (e.g., "Gojo — Season 2 Uniform"), automatically match and "dress" their 3D character with owned attire items that best fit the cosplay.

### Features

1. **Image-Based Matching**
   - Analyze character reference image
   - Compare with user's owned attire photos
   - Rank matches by visual similarity (color, style, material)

2. **Rule-Based Fallbacks**
   - When no visual match found, use category/tags
   - Suggest closest alternatives
   - Flag missing items for shopping list

3. **Learning System**
   - Track which matches users accept/reject
   - Improve recommendations over time
   - Per-user preference learning

## Datasets

### 1. Character Images (`datasets/character_images/`)
**Format:** `{character_slug}_{variant_slug}.jpg`
**Example:** `gojo-satoru_season-2-uniform.jpg`
**Content:** High-quality reference images of character variants
**Source:** You provide these manually

### 2. Attire Images (`datasets/attire_images/`)
**Format:** User-uploaded photos from "My Items" feature
**Content:** Photos of real attire items (wigs, tops, bottoms, shoes, accessories)
**Metadata:** JSON with category, color, tags, owner

### 3. Cosplay Matches (`datasets/cosplay_matches/`)
**Format:** JSON files mapping characters to attire requirements
**Example:**
```json
{
  "character_variant_id": "gojo-satoru_season-2-uniform",
  "required_items": {
    "wig": {
      "color": "white",
      "style": "spiky",
      "length": "short"
    },
    "top": {
      "type": "jacket",
      "color": "black",
      "style": "high-collar"
    },
    "bottom": {
      "type": "pants",
      "color": "black"
    },
    "accessory": {
      "type": "blindfold",
      "color": "white"
    }
  }
}
```

## AI Stack

### Computer Vision
- **OpenCV** — Image preprocessing, color extraction
- **PIL/Pillow** — Image manipulation
- **scikit-image** — Feature extraction

### Machine Learning
- **scikit-learn** — Classification, similarity scoring
- **numpy** — Numerical operations
- **pandas** — Data manipulation

### Optional (Future)
- **TensorFlow/PyTorch** — Deep learning (if needed)
- **OpenAI CLIP** — Vision-language matching

## How It Works

### Phase 1: Rule-Based Matching (Current Goal)

```
User selects project "Gojo — Season 2 Uniform"
    ↓
Load character variant metadata (required items)
    ↓
For each required item category (wig, top, bottom, etc):
    ↓
    Query user's owned items in that category
    ↓
    Score each item by:
        - Color similarity (RGB/HSV distance)
        - Tag overlap (e.g., "spiky", "short")
        - Manual user categorization
    ↓
    Return top 3 matches per category
    ↓
Present "Suggested Outfit" in 3D preview
    ↓
User can accept/swap individual items
```

### Phase 2: Visual Matching (Future)

```
Load character reference image
    ↓
Extract visual features (color palette, textures, shapes)
    ↓
Compare with owned attire images
    ↓
Use CNN embeddings for similarity
    ↓
Rank by cosine similarity
    ↓
Present matches
```

## API Endpoints (to be built)

```
POST /api/match
Body: {
  "character_variant_id": "gojo-satoru_season-2-uniform",
  "user_owned_items": [...],
  "user_body_settings": {...}
}
Response: {
  "suggested_outfit": {
    "wig": { "item_id": "...", "confidence": 0.92 },
    "top": { "item_id": "...", "confidence": 0.87 },
    "bottom": { "item_id": "...", "confidence": 0.95 }
  },
  "alternatives": [...],
  "missing_items": [...]
}
```

## Installation

See `requirements.txt` for Python dependencies.

```bash
cd forgemind-ai
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

## Next Steps

1. ✅ Create folder structure
2. ✅ Install Python dependencies
3. ⏳ Populate character_images with reference photos
4. ⏳ Create attire matching algorithm (rule-based)
5. ⏳ Build Flask API endpoint
6. ⏳ Integrate with mobile app
7. ⏳ Add visual similarity (Phase 2)

## Dependencies on Main App

- **Owned Items Context** — User's logged attire
- **Character/Variant Data** — From character browser
- **Project Data** — Selected character variant
- **3D Preview** — To display matched outfit

## Notes

- Start simple with rule-based matching (color + tags)
- Visual matching comes later after collecting training data
- User feedback improves accuracy over time
- Works offline (no cloud API needed)
