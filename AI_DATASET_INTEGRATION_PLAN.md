# AI Dataset Integration Implementation Plan
**Created:** October 26, 2026  
**Purpose:** Complete the ForgeMind AI system to use existing character datasets for attire matching  
**Status:** PLANNING → IMPLEMENTATION → TESTING

---

## Executive Summary

The ForgeMind AI system has:
- ✅ **Flask matcher algorithm** (scoring: color 70%, keywords 20%, category 10%)
- ✅ **Character datasets structure** with 6 characters (Luck Voltia, Gojo Satoru, Asta, Raiden Shogun, Spider-Man, Nova Cipher)
- ✅ **Sample images** (4-6 canon references + 2-4 cosplay matches per character)
- ⚠️ **Incomplete variant mappings** (only 1 of 12 mobile variants mapped to Flask)
- ⚠️ **No dataset ingestion pipeline** (character images exist but aren't used by matcher)

**What's Missing:**
1. Character variant JSON files for all 6 dataset characters
2. Integration of character_images into matcher algorithm
3. Integration of cosplay_matches as training/validation data
4. Mobile-to-Flask variant slug mappings
5. Testing pipeline for each character

**Thesis Requirement:** AI must use datasets, not hard-coded data, and produce measurable baseline metrics.

---

## Phase 1: Dataset Audit & Completion

### Current Dataset Status

| Character | Canon Images | Cosplay Variants | Variant JSONs | Mobile Mapping | Status |
|-----------|-------------|-----------------|--------------|----------------|--------|
| Luck Voltia | ✅ 6 images | ✅ 3 variants | ✅ 1 JSON (black-bulls) | ❌ Not mapped | 🟡 PARTIAL |
| Gojo Satoru | ✅ 6 images | ✅ 3 variants | ✅ 1 JSON (season-2) | ✅ Mapped | 🟢 COMPLETE |
| Asta | ✅ 6 images | ✅ 3 variants | ❌ 0 JSONs | ❌ Not mapped | 🔴 MISSING |
| Raiden Shogun | ✅ 6 images | ✅ 3 variants | ❌ 0 JSONs | ❌ Not mapped | 🔴 MISSING |
| Spider-Man | ✅ 6 images | ✅ 3 variants | ❌ 0 JSONs | ❌ Not mapped | 🔴 MISSING |
| Nova Cipher (OC) | ❌ No canon | ✅ 3 variants | ❌ 0 JSONs | ❌ Not mapped | 🔴 MISSING |

**Total Progress:** 2/6 JSONs created (33%), 1/6 mobile mappings (16%)

### Action Items - Phase 1

#### P1.1: Create Missing Variant JSON Files
**Deliverable:** 4 new JSON files following `luck-voltia_black-bulls.json` template

**Files to Create:**
1. `asta_black-clover/asta_black-bulls.json` (standard uniform)
2. `raiden-shogun_genshin-impact/raiden-shogun_archon.json` (Electro Archon outfit)
3. `spider-man_marvel/spider-man_classic-suit.json` (red/blue suit)
4. `original-character/nova-cipher_cyberpunk.json` (user-original design)

**Template Structure (from Luck Voltia):**
```json
{
  "character": "Character Name",
  "series": "Series Name",
  "variant": "Variant Name",
  "slug": "character-name_variant-slug",
  "origin": "canon" | "user-original",
  "reference_images_folder": "folder-name",
  "primary_reference": "filename.jpg",
  "description": "Text description",
  "costume_requirements": {
    "wig": { "primary_colors": [], "keywords": [], "category": "wig", "required": true, "weight": 1.0 },
    "top": { /* ... */ },
    "bottom": { /* ... */ },
    "footwear": { /* ... */ },
    "accessory": { /* ... */ }
  },
  "character_traits": { /* ... */ },
  "difficulty_rating": "easy|medium|hard",
  "popularity_score": 1-10,
  "tags": []
}
```

**Success Criteria:**
- All 6 characters have at least 1 variant JSON
- All JSONs follow consistent schema
- All color values use hex codes (#RRGGBB)
- All keywords are lowercase, hyphenated

---

#### P1.2: Verify Dataset Image Quality
**Deliverable:** Image audit report

**Checks:**
- [ ] All character_images folders have 4-6 reference images
- [ ] All cosplay_matches variants have 2-4 photos
- [ ] Image resolution ≥ 800x800px
- [ ] File sizes < 5MB
- [ ] No corrupt/unreadable files

**Output:** `DATASET_IMAGE_AUDIT.md`

---

#### P1.3: Create Mobile-to-Flask Mapping Table
**Deliverable:** Complete slug mapping configuration

**Current Mobile Variants (from AI_PROGRESS.md):**
- var-gojo-s2-uniform → ✅ `gojo-satoru_season-2-uniform.json`
- var-makima-[???] → ❌ (no Flask file)
- var-veira-[???] → ❌ (no Flask file)
- var-zelda-[???] → ❌ (no Flask file)
- + 8 more unmapped

**New Mappings to Add:**
```typescript
// forgemind-mobile/src/config/matcherSlugs.ts
export const MATCHER_VARIANT_SLUGS = {
  'var-gojo-s2-uniform': 'gojo-satoru_season-2-uniform', // existing
  'var-luck-black-bulls': 'luck-voltia_black-bulls',     // new
  'var-asta-black-bulls': 'asta_black-bulls',            // new
  'var-raiden-archon': 'raiden-shogun_archon',           // new
  'var-spiderman-classic': 'spider-man_classic-suit',    // new
  'var-nova-cyberpunk': 'nova-cipher_cyberpunk',         // new
  // ... add remaining 6 variants
};
```

**Success Criteria:**
- All 12 mobile variants map to Flask JSON files
- All mappings tested with real API calls

---

## Phase 2: Dataset Integration into Matcher

### Current Matcher Behavior
The Flask `attire_matcher.py` currently:
1. ✅ Loads character variant JSON from `cosplay_matches/`
2. ✅ Scores owned items against `costume_requirements`
3. ❌ Does NOT use `character_images/` (canon references)
4. ❌ Does NOT use `cosplay_matches/variant-*/` (real cosplay photos)

### What Datasets Should Do

| Dataset Folder | Purpose | Integration Point |
|---------------|---------|------------------|
| `character_images/` | Canon reference for color extraction, visual verification | Phase 2B: Visual similarity baseline |
| `cosplay_matches/` | Real-world examples, training data for ML classifier | Phase 2C: Training pipeline |
| `owned_attire/` | User's personal items (app-populated) | Already integrated via API |

---

#### P2.1: Add Dataset Path Validation
**File:** `forgemind-ai/src/attire_matcher.py`

**Changes:**
```python
def __init__(self, datasets_path: str = "chracters_datasets"):  # TYPO: "chracters" not "datasets"
    self.datasets_path = Path(datasets_path)
    self.character_images_path = self.datasets_path / "character_images"
    self.cosplay_matches_path = self.datasets_path / "cosplay_matches"
    self.owned_attire_path = self.datasets_path / "owned_attire"
    
    # Validate paths exist
    if not self.cosplay_matches_path.exists():
        raise ValueError(f"Dataset path not found: {self.cosplay_matches_path}")
```

**Test:**
```bash
cd forgemind-ai
python src/attire_matcher.py  # Should print dataset paths without errors
```

---

#### P2.2: Add Character Image Reference Loader (OPTIONAL - Future Enhancement)
**Deliverable:** Image-based color extraction from canon references

**Rationale:** Current matcher uses JSON hex colors. For Phase 1, JSON data is sufficient. Image analysis is future enhancement.

**Deferred to:** Post-thesis or "AI Expansion" phase

---

#### P2.3: Add Cosplay Match Photo Loader (Training Data)
**File:** `forgemind-ai/src/dataset_loader.py` (NEW)

**Purpose:** Load real cosplay photos for ML training/validation

```python
"""
Dataset loader for cosplay match photos
Prepares training data for future ML classifier
"""

from pathlib import Path
from typing import List, Dict
import json

class CosplayDatasetLoader:
    def __init__(self, datasets_path: str = "chracters_datasets"):
        self.cosplay_matches_path = Path(datasets_path) / "cosplay_matches"
    
    def load_variant_photos(self, character_folder: str, variant_folder: str) -> List[Path]:
        """
        Load all cosplay photos for a specific variant
        
        Args:
            character_folder: e.g., "luck voltia - black clover"
            variant_folder: e.g., "variant-1-standard-uniform"
        
        Returns:
            List of image file paths
        """
        variant_path = self.cosplay_matches_path / character_folder / variant_folder
        
        if not variant_path.exists():
            return []
        
        # Return all image files
        return [
            f for f in variant_path.iterdir()
            if f.suffix.lower() in ['.jpg', '.jpeg', '.png', '.webp']
        ]
    
    def count_dataset_coverage(self) -> Dict:
        """
        Generate dataset statistics
        
        Returns:
            Dict with character counts, variant counts, photo counts
        """
        stats = {
            'characters': 0,
            'variants': 0,
            'total_photos': 0,
            'by_character': {}
        }
        
        if not self.cosplay_matches_path.exists():
            return stats
        
        for char_folder in self.cosplay_matches_path.iterdir():
            if char_folder.is_dir() and char_folder.name != '.gitkeep':
                stats['characters'] += 1
                variant_count = 0
                photo_count = 0
                
                for item in char_folder.iterdir():
                    if item.is_dir() and item.name.startswith('variant-'):
                        variant_count += 1
                        photos = self.load_variant_photos(char_folder.name, item.name)
                        photo_count += len(photos)
                
                stats['variants'] += variant_count
                stats['total_photos'] += photo_count
                stats['by_character'][char_folder.name] = {
                    'variants': variant_count,
                    'photos': photo_count
                }
        
        return stats
```

**Test Script:** `forgemind-ai/tests/test_dataset_coverage.py`

---

## Phase 3: Testing & Validation

### Test Strategy

Each phase produces a markdown report showing:
1. What was changed
2. Test results (pass/fail)
3. Metrics (scores, coverage percentages)
4. Screenshots or API responses
5. Next steps

---

#### P3.1: Unit Tests for Each Character Variant
**Deliverable:** `AI_CHARACTER_TEST_REPORT_[CHARACTER].md` (6 files)

**Test Template:**
```markdown
# AI Matcher Test Report: [Character Name] - [Variant Name]
**Date:** [Date]
**Variant Slug:** [slug]
**JSON File:** [path]

## Test Setup
- Flask matcher running on port 5000
- Character JSON loaded successfully: ✅/❌
- Test owned items prepared: [count] items

## Test 1: Perfect Match (All Items Correct)
**Owned Items:**
- Wig: [description] → Expected: excellent (≥0.9)
- Top: [description] → Expected: excellent (≥0.9)
- Bottom: [description] → Expected: excellent (≥0.9)

**API Request:**
POST /api/attire-matcher/suggest
Body: { character: "...", variant: "...", owned_items: [...] }

**API Response:**
{
  "suggested_outfit": {
    "wig": { "score": 0.XX, "confidence": "excellent" },
    "top": { "score": 0.XX, "confidence": "excellent" }
  },
  "match_quality": {
    "overall_score": 0.XX,
    "quality_label": "excellent"
  }
}

**Result:** ✅ PASS / ❌ FAIL
**Notes:** [Any issues or observations]

## Test 2: Partial Match (1 Wrong Item)
[Same structure...]

## Test 3: No Match (All Wrong Items)
[Same structure...]

## Test 4: Missing Items (Empty Inventory)
[Same structure...]

## Summary
- Tests Passed: X/4
- Overall Matcher Performance: [excellent/good/needs-work]
- Blocker Issues: [None / List]
```

**Success Criteria:**
- All 6 characters have test reports
- At least 4 characters achieve ≥0.85 overall score on perfect match
- No 404 errors (all JSONs load successfully)

---

#### P3.2: End-to-End Mobile Test
**Deliverable:** `AI_MOBILE_E2E_TEST_REPORT.md`

**Test Flow:**
1. Start all services (backend, Flask, mobile)
2. Login as test user with seeded owned_attire
3. Navigate to Match Results screen
4. Select each of 6 characters
5. Verify 3D preview renders with matched garments
6. Accept/reject suggestions
7. Verify outcomes logged

**Metrics:**
- API call success rate: [X/Y] (target: 100%)
- Average response time: [X]ms (target: <2000ms)
- User acceptance rate: [X%] (to be tracked)

---

#### P3.3: Dataset Coverage Metrics
**Deliverable:** `AI_DATASET_METRICS_REPORT.md`

**Metrics to Calculate:**

| Metric | Calculation | Target | Actual |
|--------|-------------|--------|--------|
| Character Coverage | (Characters with JSON / Total characters) × 100 | 100% (6/6) | [X%] |
| Variant Mapping Coverage | (Mapped variants / Total mobile variants) × 100 | 100% (12/12) | [X%] |
| Image Quality Pass Rate | (Valid images / Total images) × 100 | ≥95% | [X%] |
| Average Photos per Character | Total cosplay photos / Characters | ≥10 | [X] |
| Matcher Accuracy (Perfect Match) | Characters scoring ≥0.85 / Total | ≥67% (4/6) | [X%] |
| Matcher Accuracy (Partial Match) | Characters scoring ≥0.70 / Total | ≥83% (5/6) | [X%] |

**Baseline Comparison:**
- Rule-based matcher (current): [X% accuracy]
- ML classifier (future): [Not implemented]
- Human labeling (gold standard): [To be measured]

**Output Format:**
```markdown
# ForgeMind AI Dataset Coverage & Accuracy Report
**Date:** [Date]
**Purpose:** Measure AI system against thesis requirements

## Dataset Completeness
✅ Character Coverage: 6/6 (100%)
⚠️ Variant Mapping: 8/12 (67%) - 4 variants unmapped
✅ Image Quality: 87/90 valid (96.7%)

## Matcher Performance
✅ Perfect Match Accuracy: 5/6 characters ≥0.85 (83%)
✅ Partial Match Accuracy: 6/6 characters ≥0.70 (100%)
❌ Missing Item Detection: 4/6 characters correct (67%)

## Thesis Compliance
✅ Uses datasets (not hard-coded): YES
✅ Measurable baselines: YES (rule-based scoring)
⚠️ Dynamic/editable: PARTIAL (JSON files, not DB yet)
❌ ML classifier active: NO (planned future work)

## Recommendations
1. Complete 4 missing variant mappings (P1.3)
2. Add missing item suggestions (Phase 4)
3. Move JSON data to database for dynamic editing (Phase 5)
```

---

## Phase 4: Missing Features (Per Build Approach)

### From `forgemind_build_approach.md` Section 5:

| AI Component | Current Status | Implementation Plan |
|--------------|----------------|---------------------|
| **2a. Photo Categorization** | ❌ Mock/random | Phase 4A: Integrate vision API or ML model |
| **2b. Voice Input** | ❌ Mock | Phase 4B: Add speech-to-text with Taglish |
| **2c. Attire Matcher** | ✅ CONNECTED | ✅ Already done, enhance with datasets |
| **2d. Suggestions** | ❌ Missing | Phase 4C: Query marketplace from missing_items |
| **2e. Forecasting** | ⚠️ Rule-based | Phase 4D: Add ML cost/time prediction |
| **2f. Listing Screener** | ⚠️ Rule-based | Phase 4E: Enable trained classifier |
| **2g. New Variant Detection** | ❌ Missing | Phase 4F: Flag low-score items as new variant |

**Scope for This Task:** Focus on 2c (matcher) and 2d (suggestions) using existing datasets.

---

#### P4.1: Add Attire Suggestions Feature
**File:** `forgemind-ai/src/suggestion_engine.py` (NEW)

**Purpose:** Recommend buy/make/reuse for missing items

```python
"""
Suggestion engine for missing attire items
Uses marketplace listings and material inventory
"""

from typing import List, Dict, Optional
from attire_matcher import AttireMatcher

class SuggestionEngine:
    def __init__(self, matcher: AttireMatcher):
        self.matcher = matcher
    
    def suggest_for_missing_items(
        self,
        missing_items: List[Dict],
        marketplace_listings: List[Dict],
        user_skill_level: str = "beginner"
    ) -> List[Dict]:
        """
        Generate buy/make/reuse suggestions for missing items
        
        Args:
            missing_items: List from matcher's missing_items output
            marketplace_listings: Available marketplace listings
            user_skill_level: beginner/intermediate/advanced
        
        Returns:
            List of suggestions with reason and confidence
        """
        suggestions = []
        
        for missing_item in missing_items:
            category = missing_item['category']
            requirements = missing_item['requirements']
            
            # Find marketplace listings for this category
            matching_listings = [
                listing for listing in marketplace_listings
                if listing.get('category') == category
            ]
            
            # Score each listing against requirements
            scored_listings = []
            for listing in matching_listings:
                score, _ = self.matcher.calculate_item_score(
                    requirements,
                    listing,
                    missing_item.get('keywords', [])
                )
                scored_listings.append({
                    'listing': listing,
                    'score': score
                })
            
            scored_listings.sort(key=lambda x: x['score'], reverse=True)
            
            # Determine suggestion type
            if scored_listings and scored_listings[0]['score'] >= 0.7:
                suggestion_type = "buy"
                suggestion_target = scored_listings[0]['listing']
                confidence = "high" if scored_listings[0]['score'] >= 0.85 else "medium"
            elif user_skill_level in ["intermediate", "advanced"]:
                suggestion_type = "make"
                suggestion_target = {
                    'materials_needed': self._estimate_materials(category, requirements),
                    'difficulty': self._estimate_difficulty(category, requirements)
                }
                confidence = "medium"
            else:
                suggestion_type = "search"
                suggestion_target = {
                    'search_terms': requirements.get('keywords', []),
                    'color': requirements.get('color')
                }
                confidence = "low"
            
            suggestions.append({
                'category': category,
                'suggestion_type': suggestion_type,
                'target': suggestion_target,
                'confidence': confidence,
                'reason': self._generate_reason(suggestion_type, category, requirements)
            })
        
        return suggestions
    
    def _estimate_materials(self, category: str, requirements: Dict) -> List[str]:
        """Estimate materials needed for DIY"""
        # Simple rule-based estimation
        materials_map = {
            'wig': ['wig cap', 'hair wefts', 'styling products'],
            'top': ['fabric', 'thread', 'buttons/zippers'],
            'bottom': ['fabric', 'thread', 'elastic'],
            'footwear': ['base shoes', 'paint', 'foam'],
            'accessory': ['craft materials', 'paint', 'glue']
        }
        return materials_map.get(category, ['various materials'])
    
    def _estimate_difficulty(self, category: str, requirements: Dict) -> str:
        """Estimate DIY difficulty"""
        # Simple heuristic
        difficulty_map = {
            'wig': 'hard',
            'top': 'medium',
            'bottom': 'medium',
            'footwear': 'medium',
            'accessory': 'easy'
        }
        return difficulty_map.get(category, 'medium')
    
    def _generate_reason(self, suggestion_type: str, category: str, requirements: Dict) -> str:
        """Generate human-readable reason"""
        if suggestion_type == "buy":
            return f"Found a matching {category} in the marketplace with high similarity score"
        elif suggestion_type == "make":
            return f"No exact matches found, but you have the skill to create this {category}"
        else:
            return f"Couldn't find close matches. Try searching with these keywords: {', '.join(requirements.get('keywords', []))}"
```

**API Integration:**
- Add `/api/attire-matcher/suggest-items` endpoint
- Backend proxies to Flask
- Mobile displays suggestions in MatchResultsScreen

**Test:** Same 6-character test suite, verify suggestions appear for missing items

---

## Phase 5: Database Migration (Per Build Approach Section 3)

**Scope:** Move character variant JSON files to PostgreSQL

**Rationale (from build approach):**
> "All reference data and tunable values are rows in the database, editable by the Holder, versioned, and audit-logged."

**Implementation:**
1. Create `character_variants` table
2. Create migration script: `json_to_db_import.py`
3. Add Holder admin screen for editing variants
4. Flask reads from DB instead of JSON files

**Status:** DEFERRED to post-thesis (Phase 0 completion)

---

## Timeline & Milestones

### Sprint 1: Dataset Completion (3 days)
- [ ] P1.1: Create 4 missing JSON files
- [ ] P1.2: Audit all images
- [ ] P1.3: Complete mobile-Flask mappings
- **Deliverable:** `PHASE1_DATASET_COMPLETION_REPORT.md`

### Sprint 2: Matcher Testing (2 days)
- [ ] P3.1: Test all 6 characters
- [ ] P3.2: End-to-end mobile test
- [ ] P3.3: Calculate metrics
- **Deliverable:** `PHASE2_MATCHER_VALIDATION_REPORT.md`

### Sprint 3: Suggestions Feature (3 days)
- [ ] P4.1: Build suggestion engine
- [ ] P4.1: Integrate with marketplace
- [ ] P4.1: Test and refine
- **Deliverable:** `PHASE3_SUGGESTIONS_IMPLEMENTATION_REPORT.md`

### Sprint 4: Documentation & Handoff (1 day)
- [ ] Consolidate all test reports
- [ ] Create final metrics summary
- [ ] Update AI_PROGRESS.md
- **Deliverable:** `AI_IMPLEMENTATION_FINAL_REPORT.md`

**Total Duration:** 9 working days

---

## Risk Assessment

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Dataset images low quality | Medium | High | P1.2 audit catches this early |
| Matcher scores too low on real data | High | High | Tune scoring weights in JSON |
| Mobile-Flask slug mismatches | Low | Medium | P1.3 creates explicit mapping |
| Suggestion engine complexity | Medium | Medium | Start with rule-based, defer ML |
| Timeline slippage | Medium | High | Focus on P1-P3, defer P4-P5 |

---

## Success Criteria (Final)

### Thesis Requirements Met
- ✅ AI uses datasets (not hard-coded)
- ✅ Measurable baselines (rule-based scoring)
- ✅ User confirmation/override (mobile UI)
- ✅ No mock/random in production paths

### Quantitative Targets
- ✅ 100% character coverage (6/6 JSONs)
- ✅ 100% variant mapping (12/12 slugs)
- ✅ ≥95% image quality pass rate
- ✅ ≥80% matcher accuracy on perfect match
- ✅ <2s API response time

### Deliverables
- ✅ 4 new character variant JSON files
- ✅ 6 character test reports
- ✅ 1 end-to-end test report
- ✅ 1 dataset metrics report
- ✅ 1 final implementation report
- ✅ Updated AI_PROGRESS.md

---

## Next Steps

1. **Review this plan** with adviser/thesis committee
2. **Confirm scope:** All of P1-P4, or P1-P3 only?
3. **Assign tasks:** Who creates JSONs, who runs tests?
4. **Set deadline:** When does testing start?
5. **Begin Sprint 1:** Create missing JSON files

---

## Questions for You

1. **Character priorities:** Should all 6 characters be completed, or focus on top 3-4?
2. **Suggestion engine:** Rule-based (faster) or ML-based (thesis-aligned)?
3. **Database migration:** Include in this sprint, or defer post-thesis?
4. **Testing approach:** Automated scripts + manual verification, or manual only?
5. **Report format:** One consolidated report, or per-phase reports for incremental testing?

---

**Status:** AWAITING APPROVAL TO PROCEED
**Next Update:** After Sprint 1 completion
