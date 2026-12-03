# ForgeMind AI Setup Guide

**Created:** September 16, 2026  
**Status:** Folders created, Python dependencies ready to install

---

## 📁 What's Been Created

### Folder Structure
```
forgemind-ai/
├── datasets/
│   ├── character_images/    ← PUT CHARACTER REFERENCE IMAGES HERE
│   ├── attire_images/        ← User uploaded attire photos (from app)
│   └── cosplay_matches/      ← JSON mappings (character → required items)
├── models/                   ← Trained ML models (future)
├── src/                      ← Python AI code
├── tests/                    ← Unit tests
├── venv/                     ← Python virtual environment
├── requirements.txt          ← Full Python dependencies
├── requirements-minimal.txt  ← Minimal dependencies (faster install)
├── README.md                 ← Full documentation
└── SETUP_GUIDE.md           ← This file
```

### Key Files Created
1. **README.md** — Complete AI system documentation
2. **requirements.txt** — Full Python package list
3. **requirements-minimal.txt** — Essential packages only (recommended to start)

---

## 🎯 What This AI Will Do

**Primary Goal:** Automatically dress the 3D character with user's owned attire when they select a project.

### Example Workflow
```
User selects project: "Gojo — Season 2 Uniform"
    ↓
AI loads character requirements:
  - Wig: white, spiky, short
  - Top: black high-collar jacket
  - Bottom: black pants
  - Accessory: white blindfold
    ↓
AI searches user's owned items:
  - Photo analysis (color, style)
  - Tag matching (categories)
  - Rule-based scoring
    ↓
AI returns best matches:
  - Top match per category
  - 2-3 alternatives
  - Missing items flagged
    ↓
3D preview automatically "wears" the matched outfit
    ↓
User can accept or swap individual items
```

---

## 🚀 Installation (When Ready)

### Option 1: Minimal Install (Recommended First)
```powershell
cd forgemind-ai
.\venv\Scripts\python.exe -m pip install -r requirements-minimal.txt
```

**Includes:**
- Flask (web server)
- OpenCV (image processing)
- Pillow (image manipulation)
- scikit-learn (ML algorithms)
- numpy, pandas (data processing)

### Option 2: Full Install
```powershell
cd forgemind-ai
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

**Adds:**
- scikit-image (advanced image features)
- Color analysis tools
- Testing frameworks
- Optional: TensorFlow/PyTorch (deep learning, Phase 2)

---

## 📸 Datasets You Need to Provide

### 1. Character Reference Images

**Location:** `datasets/character_images/`

**Format:** `{character-slug}_{variant-slug}.jpg`

**Examples:**
```
gojo-satoru_season-2-uniform.jpg
gojo-satoru_casual-outfit.jpg
nezuko-kamado_demon-form.jpg
spider-man_homecoming-suit.jpg
```

**What to include:**
- High-quality full-body shots
- Clear view of all outfit pieces
- Multiple angles (front, side, back) if possible
- Official art or high-quality cosplay photos

**Where to get them:**
- Anime screenshots
- Official character art
- High-quality fan art (with permission)
- Professional cosplay photos

### 2. Attire Item Photos

**Location:** `datasets/attire_images/`

**Source:** Automatically populated from app's "My Items" feature

**Format:** User-uploaded photos with metadata JSON

**The app already handles this** — users upload photos when logging owned items.

### 3. Cosplay Match Rules

**Location:** `datasets/cosplay_matches/`

**Format:** JSON files defining what items each character variant needs

**Example:** `gojo-satoru_season-2-uniform.json`
```json
{
  "character_id": "gojo-satoru",
  "variant_id": "season-2-uniform",
  "character_name": "Gojo Satoru",
  "variant_name": "Season 2 Uniform",
  "source": "Jujutsu Kaisen",
  "required_items": {
    "wig": {
      "required": true,
      "attributes": {
        "color": "white",
        "style": "spiky",
        "length": "short"
      },
      "keywords": ["white", "spiky", "short", "messy"]
    },
    "top": {
      "required": true,
      "attributes": {
        "type": "jacket",
        "color": "black",
        "style": "high-collar"
      },
      "keywords": ["black", "jacket", "high-collar", "long-sleeve"]
    },
    "bottom": {
      "required": true,
      "attributes": {
        "type": "pants",
        "color": "black"
      },
      "keywords": ["black", "pants", "dress-pants"]
    },
    "shoes": {
      "required": false,
      "attributes": {
        "type": "dress-shoes",
        "color": "black"
      },
      "keywords": ["black", "formal", "dress-shoes"]
    },
    "accessory": {
      "required": true,
      "attributes": {
        "type": "blindfold",
        "color": "white"
      },
      "keywords": ["white", "blindfold", "eye-cover"]
    }
  },
  "color_palette": {
    "primary": "#000000",
    "secondary": "#FFFFFF",
    "accent": "#1E3A8A"
  }
}
```

**You'll need to create these manually** for each character variant in your app.

---

##  🔄 Integration with Mobile App

### Data Flow

```
Mobile App (React Native)
    ↓
User selects project → sends character_variant_id
    ↓
Flask API (/api/match)
    ↓
AI matching algorithm
    ↓
Returns suggested outfit + alternatives
    ↓
Mobile App displays in 3D Preview
```

### API Endpoint (To Be Built)

```python
# forgemind-ai/src/api.py

from flask import Flask, request, jsonify
from matcher import match_attire  # To be implemented

app = Flask(__name__)

@app.route('/api/match', methods=['POST'])
def match():
    data = request.json
    character_variant_id = data['character_variant_id']
    user_owned_items = data['owned_items']
    
    # Run matching algorithm
    matches = match_attire(character_variant_id, user_owned_items)
    
    return jsonify(matches)
```

### Mobile App Changes Needed

**In Project Dashboard (when user selects variant):**
```typescript
// Call AI API
const response = await fetch('http://localhost:5000/api/match', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    character_variant_id: project.linked_variant_id,
    owned_items: ownedAttireContext.items,
    user_body_settings: user.body_settings
  })
});

const matches = await response.json();

// Pass to 3D Preview
<Preview3D 
  bodySettings={user.body_settings}
  outfit={matches.suggested_outfit}  // AI-matched items
  alternatives={matches.alternatives}
/>
```

---

## 🎨 3D Preview Enhancement Plan

### Current State (Your Screenshot)
- Procedural body (cylinders + spheres)
- Very basic appearance
- Proof-of-concept only

### Recommended Approach

**Option 1: Improve React Three Fiber (Recommended)**
- Replace procedural body with proper 3D model (GLB from Blender)
- Add texture maps (skin tone, clothing)
- Implement proper body morphing (blend shapes)
- Add garment meshes that swap dynamically

**Benefits:**
- Already working
- Fast iteration
- No Unity needed
- Full control

**Next steps:**
1. Create/download base body model in Blender
2. Export as GLB with morph targets
3. Load in Preview3D component via `useGLTF` hook
4. Replace procedural shapes with loaded model

**Option 2: Switch to Unity WebGL**
- Better graphics quality
- Access to Unity Asset Store
- More realistic rendering
- Professional 3D tools

**Drawbacks:**
- Requires Unity installation (5-8GB)
- Longer iteration cycle (5-10min builds)
- Steeper learning curve
- More complex setup

### My Recommendation

**Start with React Three Fiber improvements:**
1. Get AI matching working first (core feature)
2. Improve 3D visuals gradually
3. Consider Unity later if needed

**Reasons:**
- AI matching is more important than perfect graphics (thesis priority)
- React Three Fiber is "good enough" for proof-of-concept
- Can always upgrade to Unity in Sprint 2-3 if needed
- Faster to iterate and test

---

## 📝 Next Steps (In Order)

### Immediate (This Week)
1. ✅ Folders created
2. ⏳ Install Python dependencies (minimal)
3. ⏳ Populate character_images/ with 5-10 reference images
4. ⏳ Create cosplay_matches/ JSON for those characters

### Short-term (Next 2 Weeks)
5. Build basic matching algorithm (rule-based)
6. Create Flask API endpoint
7. Test matching with mock data
8. Integrate with mobile app

### Medium-term (Weeks 3-4)
9. Improve 3D preview visuals (better body model)
10. Add garment swapping to 3D preview
11. Test full workflow (select project → AI match → 3D preview)
12. Refine matching algorithm based on results

### Long-term (Sprint 5)
13. Add visual similarity matching (Phase 2)
14. User feedback learning
15. Performance optimization
16. Consider Unity upgrade if needed

---

## 🤔 Your Decision Needed

### Question 1: 3D Approach
- **Option A:** Keep React Three Fiber, improve visuals gradually ✅ (My recommendation)
- **Option B:** Switch to Unity WebGL now (requires installation)

### Question 2: AI Priority
- **Option A:** Build AI matching first, 3D visuals later ✅ (My recommendation)
- **Option B:** Perfect 3D visuals first, AI later

### Question 3: Scope
- **Option A:** Start simple (rule-based matching, basic 3D) ✅ (My recommendation)
- **Option B:** Go all-in (visual ML matching, photorealistic 3D)

---

## 📦 What's Ready to Use

✅ **Folder structure** — Organized and documented  
✅ **Python virtual environment** — Created in `venv/`  
✅ **Requirements files** — Full and minimal options  
✅ **Documentation** — README.md + this guide  
✅ **3D proof-of-concept** — Already working in app  
⏳ **Python packages** — Ready to install (run pip command above)  
⏳ **Character images** — You need to provide these  
⏳ **Match rules JSON** — You need to create these  
⏳ **AI code** — To be built next

---

## 🆘 If You Need Help

### Installing Python packages is slow?
- Use `requirements-minimal.txt` instead of `requirements.txt`
- Only installs essential packages
- Can add more later

### Don't have character reference images?
- Google Images: "{character name} full body"
- Pinterest: cosplay references
- Official anime/game art sites
- Start with 3-5 characters for testing

### Don't know how to create match rules JSON?
- I can generate templates for you
- Just tell me which characters
- Follow the example in this guide

### Want to stick with Unity instead?
- Install Unity Hub + Unity 2022.3 LTS
- Follow original SPRINT_PLAN.md
- I can help with WebGL export

---

## 💬 My Recommendation

Based on your screenshots and goals:

1. **Keep React Three Fiber** — It's working, iterate on it
2. **Prioritize AI matching** — That's the thesis core feature
3. **Improve 3D gradually** — Better models, textures, morphing
4. **Start simple** — Rule-based matching, basic visuals
5. **Test early** — Get AI working with mock data first

**Timeline:**
- Week 1: AI matching algorithm + API
- Week 2: Integrate with app + test
- Week 3: Improve 3D visuals
- Week 4: Refine and polish

Sound good?

