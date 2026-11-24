# AI Matcher Testing Template
**Purpose:** Standardized test format for each character variant  
**Use:** Copy this template for each character test report

---

# AI Matcher Test Report: [CHARACTER NAME] - [VARIANT NAME]
**Test Date:** [YYYY-MM-DD]  
**Tester:** [Name]  
**Character Slug:** `[character-slug]_[variant-slug]`  
**JSON File:** `chracters_datasets/cosplay_matches/[character-folder]/[slug].json`

---

## Pre-Test Setup

### Environment
- [ ] Flask matcher running on `http://localhost:5000`
- [ ] Backend API running on `http://localhost:3000`
- [ ] Mobile app connected (optional, for E2E)
- [ ] Character JSON file loaded successfully

### Test Data Prepared
**Perfect Match Items (all correct):**
```json
[
  {
    "id": "test-wig-001",
    "name": "[Description]",
    "category": "wig",
    "subcategory": "wig",
    "color": "#HEXCODE",
    "tags": ["keyword1", "keyword2", "keyword3"]
  },
  {
    "id": "test-top-001",
    "name": "[Description]",
    "category": "top",
    "subcategory": "[type]",
    "color": "#HEXCODE",
    "tags": ["keyword1", "keyword2", "keyword3"]
  },
  {
    "id": "test-bottom-001",
    "name": "[Description]",
    "category": "bottom",
    "subcategory": "[type]",
    "color": "#HEXCODE",
    "tags": ["keyword1", "keyword2", "keyword3"]
  },
  {
    "id": "test-footwear-001",
    "name": "[Description]",
    "category": "footwear",
    "subcategory": "[type]",
    "color": "#HEXCODE",
    "tags": ["keyword1", "keyword2"]
  },
  {
    "id": "test-accessory-001",
    "name": "[Description]",
    "category": "accessory",
    "subcategory": "[type]",
    "color": "#HEXCODE",
    "tags": ["keyword1", "keyword2"]
  }
]
```

**Wrong Items (deliberate mismatches):**
```json
[
  {
    "id": "wrong-wig-001",
    "name": "Completely wrong wig",
    "category": "wig",
    "subcategory": "wig",
    "color": "#FF0000",  // Wrong color
    "tags": ["wrong", "tags"]
  }
  // ... (create 5 wrong items)
]
```

---

## Test 1: Perfect Match (All Correct Items)

### Test Objective
Verify that perfect matches score ≥0.85 overall with "excellent" or "good" confidence labels.

### API Request
```bash
curl -X POST http://localhost:5000/api/attire-matcher/suggest \
  -H "Content-Type: application/json" \
  -d '{
    "character_variant_id": "[character-slug]_[variant-slug]",
    "owned_items": [
      { /* perfect wig item */ },
      { /* perfect top item */ },
      { /* perfect bottom item */ },
      { /* perfect footwear item */ },
      { /* perfect accessory item */ }
    ]
  }'
```

### API Response
```json
{
  "character_variant_id": "[slug]",
  "character_name": "[Character Name]",
  "variant_name": "[Variant Name]",
  "suggested_outfit": {
    "wig": {
      "item_id": "test-wig-001",
      "name": "[Name]",
      "score": 0.XXX,
      "confidence": "excellent|good",
      "breakdown": {
        "color": 0.XXX,
        "keywords": 0.XXX,
        "category": 0.XXX
      }
    },
    "top": { /* ... */ },
    "bottom": { /* ... */ },
    "footwear": { /* ... */ },
    "accessory": { /* ... */ }
  },
  "alternatives": { /* ... */ },
  "missing_items": [],
  "match_quality": {
    "overall_score": 0.XXX,
    "quality_label": "excellent|good",
    "completeness": 1.0,
    "average_match_score": 0.XXX
  }
}
```

### Results Analysis

| Slot | Score | Confidence | Color Score | Keyword Score | Category Score | Expected | Pass/Fail |
|------|-------|-----------|------------|--------------|---------------|----------|-----------|
| Wig | 0.XXX | [label] | 0.XXX | 0.XXX | 0.XXX | ≥0.75 | ✅/❌ |
| Top | 0.XXX | [label] | 0.XXX | 0.XXX | 0.XXX | ≥0.75 | ✅/❌ |
| Bottom | 0.XXX | [label] | 0.XXX | 0.XXX | 0.XXX | ≥0.75 | ✅/❌ |
| Footwear | 0.XXX | [label] | 0.XXX | 0.XXX | 0.XXX | ≥0.60 | ✅/❌ |
| Accessory | 0.XXX | [label] | 0.XXX | 0.XXX | 0.XXX | ≥0.60 | ✅/❌ |
| **Overall** | **0.XXX** | **[label]** | — | — | — | **≥0.85** | **✅/❌** |

### Test 1 Verdict
- **PASS** ✅ / **FAIL** ❌
- **Issues Found:** [None / List specific issues]
- **Notes:** [Any observations about scoring behavior]

---

## Test 2: Partial Match (1 Wrong Item)

### Test Objective
Verify that 1 wrong item still produces a "good" overall score (≥0.70).

### Test Setup
Replace ONE perfect item with a deliberately wrong item:
- Option A: Wrong color wig
- Option B: Wrong category top
- Option C: Wrong keyword bottom

**Selected:** [Option X]

### API Request
```bash
curl -X POST http://localhost:5000/api/attire-matcher/suggest \
  -H "Content-Type: application/json" \
  -d '{
    "character_variant_id": "[slug]",
    "owned_items": [
      { /* WRONG item here */ },
      { /* correct top */ },
      { /* correct bottom */ },
      { /* correct footwear */ },
      { /* correct accessory */ }
    ]
  }'
```

### API Response
```json
{
  "suggested_outfit": {
    "[wrong-slot]": {
      "score": 0.XXX,  // Should be low (0.2-0.4)
      "confidence": "no-match|poor"
    },
    "[correct-slots]": { /* Should still be high */ }
  },
  "match_quality": {
    "overall_score": 0.XXX,  // Should be 0.70-0.80
    "quality_label": "good|acceptable"
  }
}
```

### Results Analysis

| Slot | Score | Confidence | Pass/Fail | Notes |
|------|-------|-----------|-----------|-------|
| [Wrong Slot] | 0.XXX | [label] | ✅ (low as expected) | [Notes] |
| [Correct Slot 1] | 0.XXX | [label] | ✅ (still high) | [Notes] |
| [Correct Slot 2] | 0.XXX | [label] | ✅ (still high) | [Notes] |
| [Correct Slot 3] | 0.XXX | [label] | ✅ (still high) | [Notes] |
| [Correct Slot 4] | 0.XXX | [label] | ✅ (still high) | [Notes] |
| **Overall** | **0.XXX** | **[label]** | **✅/❌** (≥0.70) | [Notes] |

### Test 2 Verdict
- **PASS** ✅ / **FAIL** ❌
- **Resilience:** Matcher correctly downgraded only the wrong item
- **Issues:** [None / List]

---

## Test 3: No Match (All Wrong Items)

### Test Objective
Verify that completely wrong items score <0.50 overall with "incomplete" or "no-matches" label.

### API Request
```bash
curl -X POST http://localhost:5000/api/attire-matcher/suggest \
  -H "Content-Type: application/json" \
  -d '{
    "character_variant_id": "[slug]",
    "owned_items": [
      { /* wrong wig */ },
      { /* wrong top */ },
      { /* wrong bottom */ },
      { /* wrong footwear */ },
      { /* wrong accessory */ }
    ]
  }'
```

### API Response
```json
{
  "suggested_outfit": {
    "wig": { "score": 0.XXX, "confidence": "no-match" },
    "top": { "score": 0.XXX, "confidence": "no-match" },
    /* ... all low scores */
  },
  "match_quality": {
    "overall_score": 0.XXX,  // Should be <0.50
    "quality_label": "incomplete|no-matches"
  }
}
```

### Results Analysis

| Slot | Score | Confidence | Expected | Pass/Fail |
|------|-------|-----------|----------|-----------|
| Wig | 0.XXX | [label] | <0.40 | ✅/❌ |
| Top | 0.XXX | [label] | <0.40 | ✅/❌ |
| Bottom | 0.XXX | [label] | <0.40 | ✅/❌ |
| Footwear | 0.XXX | [label] | <0.40 | ✅/❌ |
| Accessory | 0.XXX | [label] | <0.40 | ✅/❌ |
| **Overall** | **0.XXX** | **[label]** | **<0.50** | **✅/❌** |

### Test 3 Verdict
- **PASS** ✅ / **FAIL** ❌
- **Correctly rejected:** Matcher identified all items as poor matches
- **Issues:** [None / List]

---

## Test 4: Missing Items (Empty Inventory)

### Test Objective
Verify that missing items are correctly identified and reported.

### API Request
```bash
curl -X POST http://localhost:5000/api/attire-matcher/suggest \
  -H "Content-Type: application/json" \
  -d '{
    "character_variant_id": "[slug]",
    "owned_items": []
  }'
```

### API Response
```json
{
  "suggested_outfit": {},
  "missing_items": [
    {
      "category": "wig",
      "requirements": { "color": "#HEXCODE", /* ... */ },
      "keywords": ["keyword1", "keyword2"]
    },
    { "category": "top", /* ... */ },
    { "category": "bottom", /* ... */ },
    { "category": "footwear", /* ... */ },
    { "category": "accessory", /* ... */ }
  ],
  "match_quality": {
    "overall_score": 0.0,
    "quality_label": "no-matches"
  }
}
```

### Results Analysis

| Required Slot | Reported Missing? | Requirements Correct? | Pass/Fail |
|--------------|-------------------|-----------------------|-----------|
| Wig | YES/NO | ✅/❌ | ✅/❌ |
| Top | YES/NO | ✅/❌ | ✅/❌ |
| Bottom | YES/NO | ✅/❌ | ✅/❌ |
| Footwear | YES/NO (if required) | ✅/❌ | ✅/❌ |
| Accessory | YES/NO (if required) | ✅/❌ | ✅/❌ |

### Test 4 Verdict
- **PASS** ✅ / **FAIL** ❌
- **Missing item detection:** Working / Not working
- **Issues:** [None / List]

---

## Test 5: Edge Cases (Optional)

### 5A: Hex Color vs Name Matching
**Test:** Item with color name instead of hex code  
**Expected:** Fallback to name-based color matching

### 5B: Case Sensitivity
**Test:** Keywords with different casing (SILVER vs silver vs Silver)  
**Expected:** Case-insensitive matching

### 5C: Partial Keyword Match
**Test:** "high-collar" in JSON vs "high" or "collar" in item tags  
**Expected:** Partial match should score >0

### 5D: Missing Optional Slots
**Test:** Character with optional footwear/accessory, user has none  
**Expected:** Overall score not penalized, missing_items lists optional items

---

## Performance Metrics

| Metric | Value | Target | Pass/Fail |
|--------|-------|--------|-----------|
| API Response Time | [X]ms | <2000ms | ✅/❌ |
| JSON Load Time | [X]ms | <100ms | ✅/❌ |
| Scoring Time | [X]ms | <500ms | ✅/❌ |

---

## Character-Specific Observations

### Color Accuracy
- **Primary colors accurate?** YES / NO
- **Color extraction method:** [Manual picker / Reference image analysis]
- **Color matching behavior:** [Good / Needs tuning]

### Keyword Coverage
- **Keywords comprehensive?** YES / NO
- **Missing keywords:** [List any important keywords not in JSON]
- **Keyword match rate:** [X%] (how often user tags match character keywords)

### Scoring Balance
- **Color weight (70%):** Appropriate / Too high / Too low
- **Keyword weight (20%):** Appropriate / Too high / Too low
- **Category weight (10%):** Appropriate / Too high / Too low

### Suggested Adjustments
- [ ] Adjust color palette
- [ ] Add missing keywords
- [ ] Change required/optional flags
- [ ] Adjust weight values

---

## Overall Character Verdict

### Summary
- **Tests Passed:** X/4 (or X/5 with edge cases)
- **Overall Matcher Performance:** EXCELLENT / GOOD / NEEDS WORK / FAILING
- **Ready for Production:** YES / NO
- **Blocker Issues:** [None / List critical issues]

### Confidence in Results
- **High Confidence:** All tests passed, scores align with expectations
- **Medium Confidence:** Most tests passed, minor tuning needed
- **Low Confidence:** Multiple test failures, requires investigation

### Recommendations
1. [Action item 1]
2. [Action item 2]
3. [Action item 3]

---

## Appendix: Raw Test Data

### Full API Responses
```json
// Test 1 Perfect Match - Full Response
{
  // Paste complete response here
}

// Test 2 Partial Match - Full Response
{
  // Paste complete response here
}

// Test 3 No Match - Full Response
{
  // Paste complete response here
}

// Test 4 Missing Items - Full Response
{
  // Paste complete response here
}
```

### Screenshots (if applicable)
- [ ] Mobile app Match Results screen
- [ ] 3D preview with matched garments
- [ ] Error states

---

## Sign-Off

**Tester:** [Name]  
**Date:** [Date]  
**Test Duration:** [X] hours  
**Character Status:** APPROVED / NEEDS REVISION / BLOCKED

**Next Steps:**
- [ ] Fix identified issues
- [ ] Re-test after fixes
- [ ] Proceed to next character

---

**Report Complete:** YES / NO  
**Added to Final Report:** YES / NO
