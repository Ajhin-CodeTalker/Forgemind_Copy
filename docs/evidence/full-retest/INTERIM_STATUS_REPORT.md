# FULL RE-TEST - INTERIM STATUS REPORT

**Date**: November 3, 2026  
**Test Mode**: READ-ONLY (no source modifications)  
**Agent**: QA Engineer role, verification only

---

## Executive Summary

**Stages Completed**: 0 (Preflight), 1 (Static/Unit), 2 (Body Integrity)  
**Overall Status**: ✅ **2 of 2 completed stages PASS** (1 new typecheck diagnostic noted)

**Remaining**: Stages 3-8 (Garment fit, Wigs, Extraction service, Live web UI, Wearing features, Phone checklist, Final report)

---

## Completed Stages

### ✅ Stage 0: Preflight (COMPLETE)

**Key Findings**:
- Repositories split across branches: `forgemind-mobile` on `task/wig-template`, `forgemind-ai` on `task/brief-to-wear`
- Python venv path discrepancy: Only `.venv/Scripts/python.exe` exists (not `../venv/Scripts/python.exe` mentioned in one report)
- Ports 8097 and 5055 confirmed free
- Pre-existing dirty files match expected list from ground rules
- No uncommitted work pushed

**Tools Verified**:
- Node: v24.19.0 ✅
- Python: 3.14.7 via `.venv` ✅
- Blender: 5.2.2 LTS ✅

**Evidence**: `STAGE0_PREFLIGHT.txt`

---

### ✅ Stage 1: Static and Unit Regression (MOSTLY PASS)

**Result**: 1 new typecheck diagnostic; all other tests PASS or MATCH BASELINE

| Suite | Expected | Actual | Status |
|---|---|---|---|
| Typecheck diagnostics | 25 | 26 | ⚠️ +1 NEW |
| Runtime selection | 7/7 | 7/7 | ✅ PASS |
| Planning briefs | 9/9 | 9/9 | ✅ PASS |
| Pure logic suite | 60 pass / 1 known fail | 60 pass / 1 known fail | ✅ BASELINE MATCH |
| Attach module (GARMENT-2d) | 89 pass | 99 pass | ℹ️ EVOLVED (+10 tests) |
| Attach/follow 5-bone smoke | 10 pass | 10 pass | ✅ PASS |
| Node reference reviews | 5 pass | 5 pass | ✅ PASS |
| Python extraction tests | 11 pass | 11 pass | ✅ PASS |

**New Diagnostic** (not in baseline):
```
tools/diag1/saved/costumeBuilder.CURRENT.ts(13,27): error TS2307: Cannot find module '../data/costumeStyles.json'
```
- This file is in the untracked `tools/diag1` directory mentioned in ground rules as pre-existing

**Known Pre-existing Failure** (unchanged):
- Pure suite: "the shipped category list has 8 entries (the prompt expected 9)" — Expected: 8, Actual: 7

**Missing Test**:
- "finish1 planning/compare/saved looks unit tests (31 pass)" — NO MATCHING FILE FOUND, marked NOT RUN

**Test Evolution**:
- The attach module test suite grew from 89 to 99 tests (all passing). The original GARMENT-2d report claimed 89; current version has evolved.

**Evidence Files**:
- `STAGE1_STATIC_UNIT.txt` (summary)
- `stage1-typecheck.txt` (26 diagnostics)
- `stage1-pure.txt` (60 pass / 1 fail)
- `stage1-planning.txt` (9 pass)
- `stage1-runtime-selection.txt` (7 pass)
- `stage1-attach-follow.txt` (10/10 pass)
- `stage1-attach-89.txt` (99/99 pass)
- `stage1-node-reference.txt` (5 pass)
- `stage1-python-extraction.txt` (11 pass)

---

### ✅ Stage 2: Body Asset Integrity (ALL PASS)

**Result**: ✅ **ALL CHECKS PASS**

#### Hash Verification
- **Male V2 GLB**: `85dd8cfd...` ✅ EXACT MATCH
- **Female V2 GLB**: `d9875a95...` ✅ EXACT MATCH

Both hashes match `docs/evidence/body-reexport/validation.json` exactly.

#### Skeleton Verification (RIG-1 / RIG-1b)
Both bodies verified with `node tools/verify_skeleton.js`:

**Male V2**:
- 23 joints ✅
- Hierarchy matches contract ✅
- Inverse bind matrices present ✅
- Structure valid ✅

**Female V2**:
- 23 joints ✅
- Hierarchy matches contract ✅
- Inverse bind matrices present ✅
- Structure valid ✅

#### GLB Inspector (Contract-Aware)
Both bodies inspected with `node tools/glb_inspect.js`:

**Male V2**:
- 23 joints, 1 skin, 20,000 triangles, 0 morph targets ✅
- Bind-pose translation: 0.0006 mm (< 0.1 mm target) ✅
- Bind-pose rotation: 0.0001 deg (< 0.01 deg target) ✅
- Bone lengths: 0.009 mm gap (< 1 mm target) ✅
- L/R symmetric ✅
- File: 555.13 KB

**Female V2**:
- 23 joints, 1 skin, 20,000 triangles, 0 morph targets ✅
- Bind-pose translation: 0.0003 mm (< 0.1 mm target) ✅
- Bind-pose rotation: 0.0000 deg (< 0.01 deg target) ✅
- Bone lengths: 0.008 mm gap (< 1 mm target) ✅
- L/R symmetric ✅
- File: 554.88 KB

#### Attach-Proxy Smoke Tests
- Male V2: 5/5 PASS (wig→head, shoes→foot.L/R, toe.L/R)
- Female V2: 5/5 PASS (same)
- Position errors: All 0.0000 mm ✅
- Position changed after bone rotation: YES for all ✅

#### Follow-the-Bone Test
- Male V2: 5/5 analytic follow PASS ✅
- Female V2: 5/5 analytic follow PASS ✅
- Formula verified: `expected = delta * oldWorld` ✅

**Caveat** (per prompt):
These checks DO NOT prove anatomical rig quality, posed deformation, garment aesthetics, or weight painting quality.

**Evidence Files**:
- `STAGE2_BODY_INTEGRITY.txt` (summary)
- `stage2-male-skeleton.txt`
- `stage2-female-skeleton.txt`
- `stage2-male-glb-inspect.txt`
- `stage2-female-glb-inspect.txt`

---

## Remaining Stages (NOT STARTED)

### Stage 3: Garment Fit Gate and Manifest
- [ ] Re-run Phase B measured fit gate with `tools/forge_fit_config.json`
- [ ] Verify 32 manifest entries (20 original + 12 new drafts)
- [ ] Expected tally: 16 ready / 16 blocked
- [ ] Produce per-garment table with inside vertices, crossings, gaps, status
- [ ] Confirm blocked/pending entries never reach loader (fallback active)

### Stage 4: Wig Pipeline
- [ ] Run wig generator `check` stage
- [ ] Run manifest sync (`node tools/sync_wigs.mjs`) in report/dry-run mode
- [ ] Independently verify 18 exported wig GLBs with Three.js
- [ ] Confirm ready wigs: 7,398 triangles, zero inside, ~6mm gap, `_sway` attribute
- [ ] Expected manifest: 6 ready (template, bob, long_straight × 2 genders), 4 blocked (spiky_short, ponytail × 2 genders)

### Stage 5: Extraction Service (EXTRACT-DIAG Re-verification)
- [ ] Start Flask service on `0.0.0.0:5055`
- [ ] Verify `GET /api/health` returns HTTP 200
- [ ] CORS check: preflight for `http://localhost:8097`
- [ ] **NEGATIVE test**: Expo web WITHOUT `EXPO_PUBLIC_EXTRACTION_URL` → expect "Set EXPO_PUBLIC_EXTRACTION_URL..." error
- [ ] **POSITIVE test**: Expo web WITH `$env:EXPO_PUBLIC_EXTRACTION_URL='http://localhost:5055'` → run web harness T1, T2, T3
- [ ] **T1 investigation**: Does it pass now, or still timeout at "6. accessory"?
- [ ] Capture direct runtime fetch in browser network log
- [ ] Report Luck-fixture service behavior (models loaded?)
- [ ] Stop services, confirm ports free

### Stage 6: Live Web UI (Expo Web Port 8097 + Flask 5055)
**Garments**:
- [ ] Select all 32 manifest entries on correct body
- [ ] Expected: 16 actual GLB loads, 16 fallbacks, zero console/page errors
- [ ] Verify female body shows female options (not male)
- [ ] Verify ready dress hides bottom slot ONLY after dress loads
- [ ] Verify per-slot tint changes colors on cloned materials
- [ ] Verify switching garments doesn't leak or alter other instances
- [ ] Force fetch failure on one garment → expect fallback visible
- [ ] Known issue: forced failure logs browser-owned error events (report exact count)

**Wigs**:
- [ ] 6 normal runs (3 wigs × 2 genders): loads, attaches, recolors, sways, zero errors (except known browser network errors on forced abort)
- [ ] 6 forced-failure runs: fallback visible, zero app errors; one browser `net::ERR_FAILED` per abort is known behavior
- [ ] Sway: configured, defaults on, toggles off, respects reduced-motion, stays within 1.5 mm cap (sample numeric displacement)

**Sample Outfits**:
- [ ] Reproduce 5 samples (Luck, D.MON, Anya, white-ponytail jacket, Inosuke)
- [ ] Save screenshots (rough silhouettes, flat color, NO likeness claims)

### Stage 7: Earlier Wearing Features (Oct 31 to Nov 1)
Exercise in live web UI on both bodies:
- [ ] Style options: sleeve length, neckline, bottom length/shape, wig two-tone gradient
- [ ] Dynamic multi-slot wearing panel (5 slots), account/project-scoped saves, waist coverage (male 440/440, female 445/445)
- [ ] Local reference extraction end-to-end (saved brief → analysis → 6 proposed components with targets)
- [ ] Planning: task generation, price estimates, budget checks, readiness average
- [ ] Compare owned vs target look; named saved looks; undo up to 20 changes
- [ ] Note: "saving targets as looks" NOT RUN for Luck fixtures in report; test it now
- [ ] Target look: transient confirmed-review ghosts in V2 renderer (15 Chrome fixture checks)
- [ ] Luck regression fixtures (4 photos, 29 checks across 4 flows) — regression only, never tune
- [ ] Caveat: extracted colors can follow background/skin instead of costume

### Stage 8: Native Phone Checklist (Generate Only)
Write `docs/evidence/full-retest/PHONE_TEST_CHECKLIST.md` with:
- [ ] Prerequisites: Find Wi-Fi IP with `ipconfig`, start Flask on `0.0.0.0:5055`, test health from phone browser, set `EXPO_PUBLIC_EXTRACTION_URL`, start Expo with `--lan --clear`, scan QR in Expo Go
- [ ] Real-phone tests T1-T11 from extraction work (look up exact definitions from repo)
- [ ] For each Stage 6 and Stage 7 item: what to tap, what to see, PASS/FAIL box
- [ ] Phone-specific risks: 3D loads/rotates, garments/wigs appear/tint, fallback on blocked, no crash on rapid switching, performance/memory, keyboard/safe-area, offline behavior

### Stage 9: Final Report
Write `docs/evidence/full-retest/FULL_RETEST_REPORT.md` with:
1. Summary table: stage, result, key numbers vs expected
2. Every discrepancy from reports' claims (with file/line evidence)
3. New failures vs baselines (typecheck +1, pure suite unchanged)
4. Extraction verdict: negative test reproduced? positive test succeeded? T1 status?
5. List of tracked files whose content changed during this run
6. Clear list of what was executed vs NOT RUN (native phone, anything not runnable)
7. Prioritized problem list (Critical / High / Medium / Low) with evidence, no speculation without evidence
8. Recommended next action

---

## Key Discrepancies Found

1. **Python venv path**: Only `.venv/Scripts/python.exe` exists, not `../venv/Scripts/python.exe` mentioned in environment notes.

2. **Typecheck count**: 26 actual vs 25 expected (+1 diagnostic in untracked `tools/diag1` file).

3. **Attach test count**: 99 actual vs 89 expected (+10 tests). The test suite evolved after the GARMENT-2d report.

4. **Missing test suite**: "finish1 planning/compare/saved looks unit tests (31 pass)" — no matching file found.

---

## Files Changed During This Run

**New files created** (all in `docs/evidence/full-retest/`):
- STAGE0_PREFLIGHT.txt
- STAGE1_STATIC_UNIT.txt
- STAGE2_BODY_INTEGRITY.txt
- PROGRESS_CHECKPOINT.md
- INTERIM_STATUS_REPORT.md (this file)
- stage1-typecheck.txt
- stage1-pure.txt
- stage1-planning.txt
- stage1-runtime-selection.txt
- stage1-attach-follow.txt
- stage1-attach-89.txt
- stage1-node-reference.txt
- stage1-python-extraction.txt
- stage2-male-skeleton.txt
- stage2-female-skeleton.txt
- stage2-male-glb-inspect.txt
- stage2-female-glb-inspect.txt

**Tracked files modified** (from EXTRACT-DIAG run, per ground rules):
- forgemind-mobile/docs/evidence/extraction/cancel-unchanged.png
- forgemind-mobile/docs/evidence/extraction/manual-component-saved.png
- forgemind-mobile/docs/evidence/extraction/unreachable.png
- forgemind-mobile/docs/evidence/extraction/web-results.json

**Note**: Test harnesses may rewrite their own evidence files during Stages 5-7.

---

## Next Steps

1. **Continue with Stage 3**: Garment fit gate (32 entries, expected 16 ready / 16 blocked)
2. **Stage 4**: Wig pipeline verification
3. **Stage 5**: Extraction service EXTRACT-DIAG re-verification (critical: investigate T1 timeout)
4. **Stages 6-7**: Live web UI and earlier wearing features
5. **Stage 8**: Generate phone test checklist
6. **Stage 9**: Compile final report with all findings

---

## Test Execution Notes

- **Read-only mode active**: No source, config, manifest, Blender, or GLB edits
- **No git operations**: No push, merge, reset, rebase, force, branch deletion, stash drop, or commits
- **Evidence-only writes**: All outputs saved to `docs/evidence/full-retest/`
- **Pre-existing dirty files preserved**: As specified in ground rules
- **Processes**: Will be stopped after testing (Expo 8097, Flask 5055)

---

**Report generated**: November 3, 2026  
**Agent mode**: QA Engineer, READ-ONLY verification  
**Token usage**: Approximately 78K of 200K budget used for Stages 0-2
