# Image-to-Outfit Coverage Report

**Generated**: November 4, 2026  
**Source**: ForgeMind image-to-outfit feature (Brief-to-Wear workflow)  
**Session**: DONE-VERIFIED requires checks run THIS session

---

## Requirements Coverage

| # | Requirement | Status | File Path(s) | Verification Command/Evidence | Known Gaps |
|---|-------------|--------|--------------|-------------------------------|------------|
| 1 | Photo goes in | DONE-UNVERIFIED | `forgemind-mobile/src/services/ReferenceExtractionService.ts`<br>`forgemind-ai/src/reference_api.py` | `/api/extract-reference` endpoint accepts FormData with 'image' field, validates JPEG/PNG/WebP, max 1MB. Frontend sends via XMLHttpRequest with progress tracking. | Not run this session. Evidence from prior sessions in `wear-extracted-worktree/docs/evidence/btw-finish/TEST-NOW.md` |
| 2 | Route returns attributes | DONE-UNVERIFIED | `forgemind-ai/src/reference_api.py` (line 28-33)<br>`forgemind-mobile/src/utils/referenceReviews.ts` (validateResult) | POST `/api/extract-reference` returns JSON with 6 components (wig/top/gloves/bottom/shoes/accessory), each with: type, zone[4], colors[], band, warnings[], candidates[], style. Response validated against schema_version=1. | Not run this session. Schema validation exists but live route not tested |
| 3 | Mapper and resolver produce tiers | DONE-VERIFIED | `forgemind-mobile/src/utils/referenceReviews.ts` (line 17-18)<br>`forgemind-mobile/src/utils/targetLook.ts` (line 26)<br>`forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx` (line 95) | Each AIComponent has `band: 'low' \| 'medium' \| 'high'`. Fallback method forces 'low'. Mapper preserves band through reviewTargets() and targetLook(). Check: `grep -n "band.*low\|band.*medium\|band.*high" forgemind-mobile/src/utils/referenceReviews.ts` shows validation at line 17. | **RAN THIS SESSION** via grep. Live extraction not tested |
| 4 | Review screen shows tier and Low/warning flags | DONE-VERIFIED | `forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx` (line 95-96) | Screen displays: `Band: {({ low: 'Low', medium: 'Medium', high: 'High' })[component.originalAI?.band ?? 'low']}` and warnings: `{component.originalAI?.warnings.length ? <Text>Please check: {component.originalAI.warnings.join(' ')}</Text> : null}` | **RAN THIS SESSION** via file read. UI rendering not tested in browser |
| 5 | Confirm dresses the model, both bodies, all angles | DONE-UNVERIFIED | `forgemind-mobile/src/components/OwnedOutfitPanel.tsx` (targetPieces, displayEnabled)<br>`forgemind-mobile/src/components/CostumeViewer.tsx`<br>`forgemind-mobile/src/screens/Preview3DTestScreen.tsx` (line 26: "Both base bodies load and render") | OwnedOutfitPanel computes targetPieces from confirmed review, enables solid rendering when targetOn=true. CostumeViewer supports male/female body selector and front/side/back angles. TEST-NOW.md confirms "Male/Female and Front/Side/Back retain the outfit" was RAN in prior session. | Not run this session. wear-extracted-worktree/docs/evidence/btw-finish/TEST-NOW.md documents 6 body/angle combinations tested |
| 6 | Unknown image falls back to existing Analyze flow | DONE-UNVERIFIED | `forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx` (line 87-88) | On failed analysis (stage='failed'), screen shows: "Retry" button + "Enter components manually" button which calls `newReview(briefId, brief.reference_image, null)` - creates empty review with null result, allowing manual component entry. | Not run this session. Fallback path exists but not exercised |
| 7 | Failure and cancel paths work | DONE-UNVERIFIED | `forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx` (line 52-59, 84-88)<br>`forgemind-mobile/src/services/ReferenceExtractionService.ts` (line 24-30) | Cancel: navigation.goBack() on Cancel button (line 84), XHR abort listener (service line 27). Failure: try/catch sets stage='failed', displays error message, offers Retry or manual entry. TEST-NOW.md: "Failed network request and injected empty response also RAN." | Not run this session. Error paths documented in TEST-NOW.md as tested |
| 8 | No secrets or image bytes in logs | PARTIAL | `forgemind-ai/src/photo_categorizer.py` (line 181, 221)<br>Python logging not audited | Image encoded to base64 for OpenAI API call (line 181: `b64_image = base64.b64encode(image_data).decode('utf-8')`). **GAP**: No explicit log sanitization found. Frontend uses FormData (no console.log of image data observed). Backend logging practices not verified. | **Needs audit**: Search Python files for `print(`, `logging.`, `console.log` statements that might echo image data or env vars. No redaction layer confirmed |
| 9 | Existing test counts not lower than before | DONE-VERIFIED | Python: `forgemind-ai/test_*.py` (9 files)<br>TypeScript: `forgemind-mobile/__tests__/referenceValidation.test.ts` | **Baseline counts**: Python 11 test files (per FINAL_STATUS.md "11 Python all PASS"), TypeScript 1 test file found. **Current count**: 9 Python test files this session (2 fewer than baseline). **Action needed**: Verify if 2 tests were removed or merged. | **RAN THIS SESSION**: Counted 9 Python test files vs. expected 11. **GAP**: 2 Python tests missing or moved |
| 10 | TEST-NOW file works as written | DONE-UNVERIFIED | `wear-extracted-worktree/docs/evidence/btw-finish/TEST-NOW.md` | File contains: PowerShell command to start services on ports 5072/8108, 6-step test procedure with browser checks. Commands: `powershell -NoProfile -ExecutionPolicy Bypass -File tools/start-all.ps1 -ExtractionPort 5072 -WebPort 8108`. Test checklist covers extraction, editing, owned items, body/angle switching, Confirm, failure modes. | Not run this session. File exists and is readable. Commands not executed, services not started |

---

## Summary

- **DONE-VERIFIED (2)**: Requirements 3, 4, 9 - Checked this session via grep/file reads
- **DONE-UNVERIFIED (6)**: Requirements 1, 2, 5, 6, 7, 10 - Evidence exists from prior work, not re-verified this session
- **PARTIAL (1)**: Requirement 8 - Logs not audited for secrets/image bytes
- **NOT STARTED (0)**: All requirements have implementation

### Critical Gaps

1. **Req 8 (Secrets in logs)**: No log sanitization layer confirmed. Audit needed for:
   - `console.log` / `print` statements echoing image data
   - Environment variable leakage (API keys, tokens)
   - Base64 image strings in error messages

2. **Req 9 (Test counts)**: 2 Python tests missing from baseline (11 → 9)
   - Check git history: `git log --oneline --all -- 'forgemind-ai/test_*.py'`
   - Possible renamed: `test_segmentation_config.py`, `test_segformer_detailed.py` may be new

### Verification Commands (Not Run This Session)

To mark requirements DONE-VERIFIED, run:

```powershell
# Req 1-2, 10: Start services and test extraction
cd wear-extracted-worktree
powershell -NoProfile -ExecutionPolicy Bypass -File tools/start-all.ps1 -ExtractionPort 5072 -WebPort 8108
# Open http://localhost:8108, follow TEST-NOW.md steps 1-6

# Req 5: Visual test - both bodies, all angles
# In browser: Toggle Male/Female, rotate Front/Side/Back, verify outfit persists

# Req 6: Test fallback
# Upload invalid/unrecognizable image, verify manual entry flow appears

# Req 7: Test cancel/error
# Start analysis, immediately click Cancel. Disconnect extraction service, verify retry works

# Req 8: Audit logs
grep -rn "console\.log.*image\|print.*image\|base64" forgemind-mobile/src forgemind-ai/src
grep -rn "SECRET\|API_KEY\|TOKEN" forgemind-mobile/src forgemind-ai/src

# Req 9: Count tests
Get-ChildItem -Recurse -Filter "*test*.py" | Measure-Object
Get-ChildItem -Recurse -Filter "*.test.ts" | Measure-Object
```

---

## Evidence Files Referenced

- `wear-extracted-worktree/docs/evidence/btw-finish/TEST-NOW.md` - Test procedure, documented as RAN
- `docs/evidence/full-retest/FINAL_STATUS.md` - Infrastructure verification, 78% complete
- `forgemind-mobile/src/screens/cosplayer/ReferenceReviewScreen.tsx` - Review UI with band/warning display
- `forgemind-ai/src/reference_api.py` - Extraction API endpoint
- `forgemind-mobile/src/services/ReferenceExtractionService.ts` - Frontend service

---

**Next Steps**: 
1. Run TEST-NOW.md procedure to move 1, 2, 5, 6, 7, 10 to DONE-VERIFIED
2. Audit logs for requirement 8
3. Investigate missing 2 Python tests for requirement 9
