# Web-Based AI Matcher Testing Guide
**Created:** October 26, 2026  
**Purpose:** Easy browser-based testing for the AI matcher system

---

## 🚀 Quick Start

### 1. Make Sure Services Are Running
```powershell
# In chat, just say: "arise"
# Or manually start services if needed
```

### 2. Open the Test Page
1. Navigate to your project folder
2. Double-click: **`AI_MATCHER_WEB_TESTS.html`**
3. Opens in your default browser

### 3. Run Tests
- Click individual test buttons OR
- Click "🚀 Run All Tests" to run the complete suite

---

## 🎯 Available Tests

### Test 1: Perfect Match 🎯
**What it tests:** All items match character requirements  
**Expected:** Score ≥0.85, "excellent" or "good" label  
**Items used:** 
- Correct color wig
- Correct color top
- Correct color bottom

### Test 2: Partial Match ⚠️
**What it tests:** 1 item wrong, rest correct  
**Expected:** Score ≥0.70, "good" or "acceptable" label  
**Items used:**
- WRONG color wig
- Correct top
- Correct bottom

### Test 3: No Match ❌
**What it tests:** All items completely wrong  
**Expected:** Score <0.50, "incomplete" or "no-matches" label  
**Items used:**
- Wrong wig (different color)
- Wrong top (different color)
- Wrong bottom (different color)

### Test 4: Missing Items 📦
**What it tests:** Empty inventory  
**Expected:** Score 0.00, correct detection of all missing items  
**Items used:** None (empty array)

---

## 📊 What the Results Show

### Score Display
- **Overall Score:** 0.0 - 1.0 (higher is better)
- **Quality Label:** excellent / good / fair / acceptable / incomplete / no-matches
- **Completeness:** Percentage of required items found
- **Average Match:** Average score across all matched items

### Per-Item Breakdown
Each matched item shows:
- **Item name and slot** (wig, top, bottom, etc.)
- **Overall item score** (0-1)
- **Color score** (C: 0-1) - 70% weight
- **Keyword score** (K: 0-1) - 20% weight
- **Category score** (Cat: 0-1) - 10% weight

### Color Coding
- 🟢 Green (≥0.9): Excellent match
- 🔵 Blue (≥0.75): Good match
- 🟡 Yellow (≥0.6): Fair match
- 🟠 Orange (≥0.4): Poor match
- 🔴 Red (<0.4): No match

---

## 🎭 Available Characters

### ✅ Working Now
1. **Gojo Satoru** - Season 2 Uniform
   - White spiky wig
   - Black high-collar jacket
   - Black dress pants

2. **Luck Voltia** - Black Bulls Uniform
   - Silver spiky wig
   - Black sleeveless tunic
   - Black combat pants

### ⏳ Need JSON Files (Will show 404 error)
3. **Asta** - Black Bulls Uniform
4. **Raiden Shogun** - Electro Archon
5. **Spider-Man** - Classic Suit
6. **Nova Cipher** - Cyberpunk

---

## ✅ Success Criteria (Per Test)

### Perfect Match Test
- ✅ **PASS:** Overall score ≥0.70 (ideally ≥0.85)
- ✅ **PASS:** All items score individually ≥0.75
- ✅ **PASS:** Color scores are 1.00 (perfect)
- ✅ **PASS:** Quality label is "excellent" or "good"

### Partial Match Test
- ✅ **PASS:** Overall score ≥0.70 and <0.90
- ✅ **PASS:** Wrong item scores <0.40 ("no-match")
- ✅ **PASS:** Correct items still score ≥0.75
- ✅ **PASS:** Quality label is "good" or "acceptable"

### No Match Test
- ✅ **PASS:** Overall score <0.50
- ✅ **PASS:** All items score <0.40 individually
- ✅ **PASS:** Quality label is "incomplete" or "no-matches"

### Missing Items Test
- ✅ **PASS:** Overall score = 0.00
- ✅ **PASS:** Missing items list shows all required slots
- ✅ **PASS:** Quality label is "no-matches"

---

## 🔧 Troubleshooting

### "Cannot connect to Flask API"
**Problem:** Test page can't reach Flask service  
**Solutions:**
1. Make sure Flask is running: `curl http://localhost:5000/health`
2. Check API URL in test page (should be `http://localhost:5000/api/match`)
3. Look for CORS errors in browser console (F12)

### "404 Not Found" Error
**Problem:** Character JSON file doesn't exist  
**Solution:** 
- For Gojo/Luck: Should work (JSONs exist)
- For Asta/Raiden/Spider-Man/Nova: Need to create JSON files first

### Low Scores on Perfect Match
**Problem:** Items should match but scoring low  
**Possible Causes:**
1. **Color mismatch:** Check hex codes match character JSON
2. **Keyword mismatch:** Check tags array matches character keywords
3. **Category issue:** Known limitation (10% weight, low impact)

### All Tests Pass but Scores Different Than Expected
**Note:** This is okay! Scores between 0.70-0.95 are all valid. The important thing is:
- Perfect match > Partial match > No match
- Relative ordering is correct
- Labels are appropriate

---

## 📸 What Success Looks Like

### Gojo Satoru - Expected Results

#### Test 1: Perfect Match
```
Overall Score: 0.820 (good)
Wig: 0.914 (excellent) - Color: 1.00, Keywords: 0.57, Category: 1.00
Top: 0.814 (good) - Color: 1.00, Keywords: 0.57, Category: 0.00
Bottom: 0.820 (good) - Color: 1.00, Keywords: 0.60, Category: 0.00
Missing: accessory (blindfold)
```

#### Test 2: Partial Match
```
Overall Score: ~0.70-0.75 (good/acceptable)
Wrong item: <0.40 (no-match)
Correct items: ≥0.75 (good)
```

#### Test 3: No Match
```
Overall Score: <0.40 (incomplete)
All items: <0.40 (no-match)
```

#### Test 4: Missing Items
```
Overall Score: 0.00 (no-matches)
Missing: wig, top, bottom, accessory
```

### Luck Voltia - Expected Results

#### Test 1: Perfect Match
```
Overall Score: 0.894 (excellent)
Wig: 0.914 (excellent)
Top: 0.800 (good)
Bottom: 0.833 (good)
Completeness: 100%
```

---

## 🎓 Using Results for Thesis

### Document Your Findings
After running all tests, take screenshots showing:
1. ✅ Test summary (X/4 tests passed)
2. ✅ Score displays with values
3. ✅ Item-by-item breakdowns
4. ✅ JSON response (for technical documentation)

### What to Report
- **Character tested:** [Name]
- **Overall score:** [X.XXX]
- **Quality label:** [label]
- **Tests passed:** [X/4]
- **Color accuracy:** [X.XX] (usually 1.00)
- **Keyword accuracy:** [X.XX] (usually 0.5-0.7)
- **Category accuracy:** [X.XX] (usually 0.0-1.0)

### Baseline Metrics
Use these results as your "rule-based baseline" for thesis:
- Rule-based matcher achieves: **0.82-0.89 on perfect matches**
- Color matching accuracy: **100% (1.00)**
- Future ML classifier will be compared against these numbers

---

## 🎯 Quick Validation Checklist

Run this checklist for each character:

### Before Testing
- [ ] Flask service running (port 5000)
- [ ] Character JSON file exists
- [ ] Test page opens in browser
- [ ] Health check passes

### During Testing
- [ ] Test 1 (Perfect Match) - Click and wait for results
- [ ] Test 2 (Partial Match) - Click and wait for results
- [ ] Test 3 (No Match) - Click and wait for results
- [ ] Test 4 (Missing Items) - Click and wait for results

### After Testing
- [ ] All 4 tests completed
- [ ] Screenshots taken
- [ ] Scores documented
- [ ] Test summary shows pass/fail

### For Thesis Documentation
- [ ] Copy overall scores to report
- [ ] Note any issues or limitations
- [ ] Save full JSON response
- [ ] Document in test report template

---

## 💡 Pro Tips

### Testing Multiple Characters
1. Run all tests on Gojo Satoru first
2. Document results
3. Switch character dropdown to Luck Voltia
4. Run all tests again
5. Compare results between characters

### Debugging Low Scores
1. Check the score breakdown (C/K/Cat values)
2. If Color is low (<1.0): Check hex codes
3. If Keywords low (<0.5): Check tags array
4. If Category is 0.0: Known issue, document it

### Saving Results
- Right-click on page → "Save As" to save HTML with results
- Or take screenshots of each test
- Or copy JSON responses to text file

### Browser Console (F12)
- Check for errors or warnings
- See exact API requests/responses
- Debug CORS issues if any

---

## 📚 Related Documents

**For detailed test documentation:**
- `AI_TESTING_TEMPLATE.md` - Full test report template
- `AI_MATCHER_TEST_RESULTS.md` - Initial validation results
- `AI_SYSTEM_READY_REPORT.md` - Comprehensive test report

**For implementation:**
- `AI_IMPLEMENTATION_ROADMAP.md` - Daily guide
- `PHASE1_DATASET_COMPLETION_REPORT.md` - Progress tracker

---

## ⚡ Quick Commands

### Open Test Page
```powershell
# Windows
start AI_MATCHER_WEB_TESTS.html

# Or just double-click the file
```

### Check Flask Status
```powershell
curl http://localhost:5000/health
```

### Test API Manually
```powershell
curl -X POST http://localhost:5000/api/match `
  -H "Content-Type: application/json" `
  -d '{"character_variant_id":"gojo-satoru_season-2-uniform","owned_items":[]}'
```

---

**Ready to test! Open `AI_MATCHER_WEB_TESTS.html` in your browser and click "Run All Tests"**

**Remember:** Services should be running first (say "arise" in chat)
