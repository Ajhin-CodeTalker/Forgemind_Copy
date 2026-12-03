# ForgeMind AI - Quick Start Guide

**What's Working:** ✅ AI attire matching algorithm complete and tested!

---

## ✅ What's Been Built

1. **Color Matching Algorithm** (`src/color_matcher.py`)
   - Hex color comparison using HSV color space
   - Color categorization (white, black, red, blue, etc.)
   - Name-based color matching fallback
   - **Tested and working!**

2. **Attire Matching Engine** (`src/attire_matcher.py`)
   - Rule-based scoring (color 70%, keywords 20%, category 10%)
   - Best match finder with alternatives
   - Missing items detection
   - Overall outfit quality scoring
   - **Tested and working!**

3. **Flask REST API** (`src/api.py`)
   - POST `/api/match` - Match attire to character
   - GET `/api/characters` - List available characters
   - GET `/api/test` - Test endpoint with mock data
   - GET `/health` - Health check
   - **Ready to run!**

4. **Sample Data** (`datasets/cosplay_matches/`)
   - Gojo Satoru (Season 2 Uniform) - Complete requirements JSON
   - **Ready for more characters!**

---

## 🚀 How to Start the API Server

### Method 1: PowerShell Script (Easiest)
```powershell
cd forgemind-ai
.\start_api.ps1
```

### Method 2: Manual
```powershell
cd forgemind-ai
.\venv\Scripts\Activate.ps1
python src/api.py
```

Server will start at: **http://localhost:5000**

---

## 🧪 Test the API

### Test 1: Health Check
```powershell
curl http://localhost:5000/health
```

**Expected response:**
```json
{
  "status": "healthy",
  "service": "forgemind-ai",
  "version": "1.0.0"
}
```

### Test 2: Test Endpoint (Mock Data)
```powershell
curl http://localhost:5000/api/test
```

**Expected response:**
```json
{
  "test_data": [...],
  "result": {
    "suggested_outfit": {
      "wig": { "score": 0.86, "confidence": "good" },
      "top": { "score": 0.96, "confidence": "excellent" },
      "bottom": { "score": 0.95, "confidence": "excellent" }
    },
    "missing_items": [
      { "category": "accessory", "requirements": {...} }
    ],
    "match_quality": {
      "overall_score": 0.87,
      "quality_label": "excellent"
    }
  }
}
```

### Test 3: List Available Characters
```powershell
curl http://localhost:5000/api/characters
```

### Test 4: Manual Match Request
```powershell
curl -X POST http://localhost:5000/api/match ^
  -H "Content-Type: application/json" ^
  -d "{\"character_variant_id\": \"gojo-satoru_season-2-uniform\", \"owned_items\": [{\"id\": \"item001\", \"name\": \"White Wig\", \"category\": \"wig\", \"color\": \"#FFFFFF\", \"tags\": [\"white\", \"spiky\"]}]}"
```

---

## 📱 Integrate with Mobile App

### Step 1: Add API Call to ProjectDashboardScreen

**File:** `forgemind-mobile/src/screens/cosplayer/ProjectDashboardScreen.tsx`

**Add this function:**
```typescript
const callAIMatching = async (variantId: string) => {
  try {
    const response = await fetch('http://localhost:5000/api/match', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        character_variant_id: variantId,
        owned_items: ownedAttire.items,
        user_body_settings: user?.body_settings
      })
    });
    
    const result = await response.json();
    return result;
  } catch (error) {
    console.log('AI matching unavailable:', error);
    return null;
  }
};
```

**Use it when creating a project:**
```typescript
const handleCreateProject = async (variant) => {
  // ... existing project creation code ...
  
  // NEW: Call AI matching
  const aiMatches = await callAIMatching(variant.id);
  if (aiMatches) {
    newProject.ai_suggested_outfit = aiMatches.suggested_outfit;
    newProject.ai_alternatives = aiMatches.alternatives;
    newProject.missing_items = aiMatches.missing_items;
  }
  
  // ... save project ...
};
```

### Step 2: Display AI Matches in 3D Preview

**File:** `forgemind-mobile/src/components/Preview3D.tsx`

**Add props:**
```typescript
interface Preview3DProps {
  morphFactor?: number;
  aiSuggestedOutfit?: any;  // AI matched items
}
```

**Display matched items:**
```typescript
{aiSuggestedOutfit && (
  <Text style={styles.matchInfo}>
    AI Matched: {Object.keys(aiSuggestedOutfit).length} items
    Overall Quality: {aiSuggestedOutfit.match_quality?.quality_label}
  </Text>
)}
```

### Step 3: Test End-to-End

1. Start AI server: `cd forgemind-ai; .\start_api.ps1`
2. Start mobile app: `cd forgemind-mobile; npx expo start`
3. Open app in browser
4. Create a project for "Gojo — Season 2 Uniform"
5. Check console for AI matching result
6. 3D preview should show "AI Matched: 3 items"

---

## 📊 Test Results

**Tested with Gojo Satoru (Season 2 Uniform):**

**Input:**
- White Spiky Wig (#FFFFFF)
- Black High-Collar Jacket (#000000)
- Black Dress Pants (#000000)

**Output:**
```json
{
  "suggested_outfit": {
    "wig": { "score": 0.86, "confidence": "good" },
    "top": { "score": 0.96, "confidence": "excellent" },
    "bottom": { "score": 0.95, "confidence": "excellent" }
  },
  "missing_items": [
    { "category": "accessory", "type": "blindfold" }
  ],
  "match_quality": {
    "overall_score": 0.87,
    "quality_label": "excellent",
    "completeness": 0.75
  }
}
```

**Interpretation:**
- ✅ Wig matched at 86% (color perfect, keywords match)
- ✅ Jacket matched at 96% (color + type + keywords)
- ✅ Pants matched at 95% (color + type match)
- ❌ Missing white blindfold accessory
- ✅ Overall outfit quality: 87% (excellent)

---

## 📂 Project Structure

```
forgemind-ai/
├── src/
│   ├── color_matcher.py      ✅ Color similarity algorithm
│   ├── attire_matcher.py     ✅ Main matching engine
│   └── api.py                ✅ Flask REST API
├── datasets/
│   ├── character_images/      (Add reference images here)
│   ├── attire_images/         (Auto-populated from app)
│   └── cosplay_matches/
│       └── gojo-satoru_season-2-uniform.json  ✅
├── venv/                      ✅ Python environment
├── requirements.txt           ✅ Dependencies
├── start_api.ps1              ✅ Startup script
└── QUICK_START.md             ✅ This file
```

---

## 🎯 Next Steps

### Immediate (To Test Full Workflow)
1. ✅ AI algorithm complete
2. ✅ Flask API ready
3. ⏳ Integrate API call in mobile app
4. ⏳ Display matches in 3D preview
5. ⏳ Test end-to-end workflow

### Short-term (Add More Characters)
6. Create JSON files for 5-10 more character variants
7. Test matching with different characters
8. Refine scoring weights based on results

### Medium-term (Improve 3D Preview)
9. Load better 3D body model (GLB from Blender)
10. Add garment meshes for matched items
11. Dynamically swap garments based on AI matches
12. Add textures and materials

### Long-term (Phase 2)
13. Visual similarity matching (image embeddings)
14. User feedback learning
15. Batch matching (multiple projects at once)
16. Performance optimization

---

## 🐛 Troubleshooting

### API won't start
- Check Python venv is activated
- Install dependencies: `pip install -r requirements.txt`
- Check port 5000 is not in use

### "Character variant not found" error
- Character JSON file must exist in `datasets/cosplay_matches/`
- Filename must match: `{character-id}_{variant-id}.json`
- JSON must be valid (no syntax errors)

### No matches returned
- Check owned_items array has correct format
- Items must have: id, name, category, color, tags
- Category must match required categories (wig, top, bottom, etc.)

### Mobile app can't connect to API
- API server must be running (`.\start_api.ps1`)
- Use `http://localhost:5000` on web preview
- Use computer's IP address on real device (not localhost)
- Check firewall isn't blocking port 5000

---

## 💡 Tips

1. **Start small** - Test with 1-2 characters first
2. **Use mock data** - `/api/test` endpoint for quick testing
3. **Check logs** - Flask prints requests to console
4. **Color format** - Use hex colors (#FFFFFF) for best results
5. **Keywords matter** - More keywords = better matching
6. **Test incrementally** - API → Mobile call → 3D display

---

## 📞 Status

✅ **READY TO INTEGRATE** - AI backend is complete and tested!

Next: Connect mobile app to API and display matches in 3D preview.

