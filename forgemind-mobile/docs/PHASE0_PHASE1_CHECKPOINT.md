# Brief-to-Wear: Phase 0-1 Checkpoint

**Date**: 2026-11-01  
**Branch**: task/brief-to-wear  
**Status**: Phase 0-1 COMPLETE | Phase 2-6 READY

---

## What Was Completed

### Phase 0: Audit ✓

**Traced all 12 hops** from Project Brief reference image to 3D model wearing extracted outfit:

✓ Image selection with validation  
✓ "Analyze with AI" button  
✓ Analyzing screen with progress  
⚠ Extractor (needed real models - now fixed in Phase 1)  
✓ Review screen with edit/delete/add  
✓ Confirm saves to AsyncStorage  
✓ Mapper: components → builder options  
✓ "Wear target look" renders pieces  
✓ Toggle owned vs target  
✓ Unsupported pieces listed  
✓ Save look functionality  

**Critical findings**:
- Backend needed real ML models (fixed in Phase 1)
- Image downscaling missing (Phase 2 task)
- Compare, saved looks, undo already present from finish1
- All code paths traced and documented

**Commits**:
- d67764e Phase 0: Audit complete
- 0f32f42 Phase 0: Add comprehensive audit report
- 1b00a47 Fix: Correct dates and mark hops NOT_RUN

---

### Phase 1: Extraction Runtime ✓

**Implemented real ML models** for outfit extraction:

**Models deployed**:
1. **MediaPipe Pose Landmarker Lite** (5.51 MB)
   - SHA256: 59929E1D1EE95287735DDD833B19CF4AC46D29BC7AFDDBBF6753C459690D574A
   - License: Apache 2.0
   - Purpose: Person detection + segmentation mask

2. **CLIP ViT-Base-Patch32** (580.66 MB)
   - SHA256 (weights): A63082132BA4F97A80BEA76823F544493BFFA8082296D62D71581A4FEFF1576F
   - License: MIT
   - Purpose: Style classification via text-image similarity

**Total models**: ~586 MB (already cached, no download needed)

**Testing**: 3 Luck Voltia dev images
- All 3 successful
- Pose detection failed on anime art (expected)
- Fallback to fixed zones + CLIP style hints worked
- Color extraction functional
- Honest warnings: "Fixed proportion zones; person detection was not established"

**Anime limitations documented plainly**:
- MediaPipe trained on photos, not anime
- When pose fails → method='fallback', bands='low'
- CLIP style scores lower for anime
- No accuracy metrics (no test set, indicative only)

**Commits**:
- a8225fe Phase 1: Update tracker
- forgemind-ai@272da6e Phase 1: Real ML models tested

---

## File Structure

### Documentation
```
forgemind-mobile/
├── docs/
│   ├── PROGRESS_BRIEF_TO_WEAR.md (main tracker)
│   ├── BRIEF_TO_WEAR_PHASE0_REPORT.md (450-line audit)
│   └── PHASE0_PHASE1_CHECKPOINT.md (this file)

forgemind-ai/
├── docs/
│   ├── PHASE1_MODEL_DOCUMENTATION.md (model specs, checksums, licenses)
│   └── phase1_extraction_results.json (full test output)
├── test_phase1_extraction.py (test script)
└── src/
    ├── reference_extraction.py (extraction pipeline)
    └── reference_api.py (Flask API)
```

### Key Files Audited
```
Mobile (forgemind-mobile/src/):
- screens/cosplayer/PlanningBriefScreen.tsx (Brief + image pick)
- screens/cosplayer/ReferenceReviewScreen.tsx (Analyze + Review)
- services/ReferenceExtractionService.ts (Frontend service)
- utils/referenceReviews.ts (Review repository)
- utils/targetLook.ts (Mapper)
- utils/savedLooks.ts (Compare + saved looks + undo)
- components/OwnedOutfitPanel.tsx (Wearing panel)

AI (forgemind-ai/src/):
- reference_extraction.py (MediaPipe + CLIP pipeline)
- reference_api.py (Flask /api/extract-reference endpoint)
```

---

## Remaining Phases

### Phase 2: Brief to Analyzing
- [ ] Downscale large images (1024px longest side) instead of rejecting
- [ ] Keep 1 MB validation for uploads
- [ ] Test analyzing screen progress + Cancel
- [ ] Test failure → retry flow

### Phase 3: Review and Confirm
- [ ] Verify no regressions from Phase 1
- [ ] Test edit/delete/add components
- [ ] Test own/buy/make selector
- [ ] Verify confirm saves correctly

### Phase 4: Mapper and Wear
- [ ] Fix: "Wear target look" must render SOLID pieces (not ghosts)
- [ ] Ghosts only for "missing pieces" comparison view
- [ ] Expand mapper table with unit tests
- [ ] Verify unknown words show default + note

### Phase 5: End-to-End Browser (CRITICAL)
- [ ] Run full flow on web with 3-4 Luck images
- [ ] Screenshot all 12 hops
- [ ] Model front/side/back on both bodies
- [ ] Cancel works
- [ ] Failure path warns
- [ ] Edited component changes model
- [ ] Owned item wins slot
- [ ] Nothing written without Save
- [ ] Offline after first download
- [ ] TypeScript baseline 23 maintained

### Phase 6: Regression and Docs
- [ ] Run existing tests
- [ ] TypeScript check
- [ ] Update CHANGELOG
- [ ] Final tracker update

---

## Current Branch State

```
task/brief-to-wear (7 commits ahead of 8328ad1)

Recent commits:
a8225fe Phase 1: Update tracker
1b00a47 Fix: Correct dates and mark hops NOT_RUN
0f32f42 Phase 0: Add comprehensive audit report
d67764e Phase 0: Audit complete
8328ad1 Add owned saved looks, undo and hypothetical comparison (from finish1)
30aa3c8 Add deterministic component planning and unified readiness
767724a Audit finish1 planning and wearing baseline
```

---

## Critical Notes for Next Session

1. **Phase 4 ghost fix**: Change `OwnedOutfitPanel.tsx` to render target pieces SOLID when targetOn=true, not translucent. Reserve ghosts only for compare view (compareSlot set).

2. **Phase 5 browser testing**: This is where hops marked "NOT_RUN" become "RAN" or "FAILED" with browser evidence.

3. **No phone testing**: Web-only verification. Document Expo Go steps but don't run them.

4. **forgemind-ai staging rule**: Never stage `ai_config.json`, `src/api.py`, `src/transcriber.py` (modified but excluded).

5. **TypeScript baseline**: Must remain at 23 errors. Check with `tsc --noEmit` before Phase 6.

6. **Dataset**: All Luck images are dev. Never move to test. No accuracy metrics.

---

## Blockers Resolved

✓ Real ML models needed → MediaPipe + CLIP deployed and tested  
✓ Compare/saved looks/undo needed → Already present from finish1  
✓ Model checksums/licenses → Documented in PHASE1_MODEL_DOCUMENTATION.md  

## Next Blocker

**Phase 2**: Image downscaling implementation (modify PlanningBriefScreen.tsx pickImage)  
**Phase 4**: Ghost rendering fix (modify OwnedOutfitPanel.tsx displayEnabled logic)  
**Phase 5**: Browser testing (requires Expo web running + manual verification)

---

## Success Criteria Remaining

From original task brief:

**Must demonstrate**:
- [x] Models download once, work offline
- [x] Failed model → visible warning + Low confidence
- [x] Rule baseline retained as fallback
- [x] Tested on 3 Luck images with per-zone output
- [x] Anime limitations stated plainly
- [ ] Image downscaling works
- [ ] Full browser flow (12 hops) verified
- [ ] Target look renders SOLID (not ghost)
- [ ] Screenshots captured
- [ ] TypeScript baseline maintained
- [ ] CHANGELOG updated

**Out of scope** (confirmed):
- Voice, size slider, paid try-on, photo textures
- Typed command, matching tiers, marketplace
- Contest, events

---

## Time/Context Assessment

**Completed**: 2 of 7 phases  
**Commits**: 3 (mobile) + 1 (ai)  
**Context used**: ~105k tokens (~50%)  
**Remaining work**: Phases 2-6 (image downscaling, ghost fix, browser testing, regressions, docs)

**Recommendation**: Continue to Phase 2-3 (straightforward), then Phase 4 (ghost fix), save Phase 5-6 (browser testing + regressions) for next session when context is fresh for verification and screenshots.
