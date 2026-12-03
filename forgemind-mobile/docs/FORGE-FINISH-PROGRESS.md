# FORGE-FINISH-ALL — 2026-11-03

Branch A+B: task/brief-to-wear. No push. Existing unrelated dirty files preserved.
Sources and prior WIRE reports read. Existing garments and blend files must remain untouched.

| Step | Actual / evidence |
| --- | --- |
| A0 | Complete: source-recon.json. Male main V2: Script text. Female plain V2 is unrigged; main-folder Verify_Tested_Working has Body + 23-bone rig and Gender & Stage text. Four wig images located in each gender's Wig_Templates folder. |
| A1 | Both embedded verifiers ALL PASS after reset in memory. Initial independent direction preflight incorrectly assumed horizontal T arms; sources use relaxed downward A arms. Corrected explicit convention in config; no skeleton edits. Export next, with backups. |
| A2–A4 | Pending |
| B1–B10 | Pending verified body exports; independent B5 remains available. |
| C0–C12 | Pending; locate four reference images and prove rest heads first. |
| D0–D5 | Pending ready wig exports. |

## A1–A3 continuation
- Existing export.json and source backups recovered; both embedded reset/verify/export runs succeeded without saving either source blend. Independent GLTFLoader validation now passes both: 23 joints, identity bind deltas, joint heads within 0.008 mm of contract, within 0.00014 mm of reset Blender source. Dotted names resolved from glTF parser source nodes (Three sanitizes display names).
- New vs old app joint world delta is ZERO for both genders. New export provenance proves reset, but does not establish that the old test pose caused clipping. Bounds comparisons in validation.json. App GLB/contracts backed up with date suffix before copying verified new exports. V1 untouched. Source dataset is git-ignored, not force-added.
- Front/side renders produced; preview framing correction pending. Planning 9/9; pure 60/1 known category failure; runtime 7/7 after sandbox account lookup rerun outside sandbox. Typecheck running.
- Next: finish A render/regression evidence and commit A; then B1 glove measured gate on new exports.

## A complete
- Both newly produced GLBs are byte-identical to the previous app GLBs. Reset provenance is now verified; no pose geometry changed. Existing blend files untouched; copies of GLBs/contracts retained before replacement. Front/side exports rendered (preview-launch.txt). No bodyAssets.ts edit needed.
- Final typecheck 25 errors, matching prior count; includes unrelated untracked tools/diag1/saved source diagnostic. Planning 9/9; runtime 7/7; pure 60 pass / 1 known failure. Logs under evidence/body-reexport. Dataset remains ignored by AI repo.

## B1–B3 initial measurement
- Config and full 20-file measured probe added: evidence/forge-finish/fit/*.json. Male gloves 95 inside / 599 crossing pairs; female gloves 22 / 373. Female dress/top crossing pairs detected although vertex inside count zero. Exported female files have no skins/weights. No asset promoted on initial probe.
- Pants/shorts pass both genders. Initial landmark bounds too restrictive for shoulders/boots/glove cuffs; support must be measured in waistband regions for intentional flare. Refine explicit anatomical support regions before final certification, then repair attempts on copies only.

## B1–B4 measured gate / repairs
- Final config uses neck tail for top bounds, forearm head/hand tail for gloves, ankle plus 250 mm boot shaft allowance; 100 mm landmark tolerance. Fitted max gaps 30–80 mm; dress/skirt 320–340 mm flare. Waist support tested in upper 10% garment height with >=5% within 25 mm. All vertices three-ray, all intersecting triangle pairs via BVH, >=1 mm minimum gap. Config is explicit first calibration, not aesthetic certification.
- Nine male original garments pass. Gloves: original 95 inside/599 crossings; attempts 1.5 and 2 mm move only original 95 inside vertices, now zero inside but attempt 2 has 360 crossing pairs. BLOCKED after two attempts; originals untouched.
- Female five bottom/boots assets pass and are copied/ready, rigid, no skin/weights. Female glove original 22 inside/373 crossings; attempts move only original 22 inside vertices; attempt 2 zero inside/315 crossings. BLOCKED. Female dress/tops 4 mm and 8 mm near-surface projection attempts retain crossings (38/60/45/21 respectively), BLOCKED after two. Detailed original/fixed evidence retained; only original passing assets promoted.
- garmentFit.json now measured data; prior filename selection mapping moved to garmentSelection.json. Generator preserves gate readiness and no longer blindly copies originals. 14 ready / 6 blocked. Viewer remains rigid; no weights invented.
- B5 loader changed to cached async GLTFLoader with caught rejection before React error rendering; debug logging disabled in data. Live/failure verification pending. Native not yet exercised.
- B6 normal 20-selection UI run started on port 8097; 8081 untouched. B7–B10 pending. Female working-blend modifier audit pending.

## B5–B8 follow-up
- Normal original-20 live run complete: zero console/page errors; all selection/recolor/hide/show flows exercised. Forced malformed-GLB response: fallback, zero console/page errors. Forced request abort: fallback, zero page exceptions, ONE browser-owned net::ERR_FAILED console error (previously two). Strict all-failure zero-console criterion remains unmet for transport abort. No browser console suppression.
- Five samples captured on verified reset exports (live/samples.json); female top/dress blocked and use fallback. Female real bottoms/boots available. Adult/child mismatch unchanged; female dress measured original bounds y=0.13–1.61 m, but 46 triangle crossing pairs prevent promotion.
- B8 constructed twelve drafts in new source blends, two attempts each (clearance 6/10 mm); original sources unchanged. Attempt 2 passes: male high collar, male/female leg warmers. Other nine BLOCKED: cape unsupported float; collar female clipping; tights/baggy pants/coat clipping/crossings. Evidence new-fit-{1,2}; all originals/fixed/new outside git ignored dataset retained. 17 ready / 15 blocked entries including new drafts.
- Full 32-entry live run started after promotion. Native remains untested. Female working audit: ONLY Body has armature modifier and 23 groups; all garment objects have no armature modifier and zero groups. Export zero skins/WEIGHTS_0 matches this source metadata.
- Optional trim not shipped: cape draft has real primary/trim materials but fails support gate. No claim of trim UI support.
- Final typecheck running; runtime 7/7 rerun passes. Next: finish final live/regression evidence, report/changelog, commit B; context handoff before C0.

## B visual review / final load evidence
- Male high collar geometric pass rejected on visual target: shoulder-level ring/pads, not a high neck collar. It is BLOCKED and removed from bundle imports; draft retained under evidence/blocked-drafts and ignored new export folder. Final count 16 ready / 16 blocked. The two leg warmers have 9.8–10.0 mm measured skin gaps.
- First 32-row UI run zero console/page errors, but did not explicitly await GLB completion per selection. Final run now awaits dev-only successful load events for every ready entry before screenshots; source event does not add product UI.
- Typecheck found one new module-path error; fixed GLTFLoader import to .js. Final rerun pending; do not claim the earlier 26 passed baseline.
- Preview framing diagnosis found hidden Blender rig control meshes included in camera bounds. Body preview now selects contract body_node only; source/evaluated Body remains unchanged.
- Load-aware run captured a stale in-memory 17-ready manifest before collar visual block was saved, then correctly timed out waiting for the removed collar load. Other entries continue. Retest only both collar selections against final 16-ready manifest; preserve both raw runs and merge per-entry evidence transparently. This is a test-state race, not a swallowed asset error. Typecheck still running.

## B checkpoint verification complete — context guard
- Final typecheck: 25 baseline / 25 current, added 0 / removed 0 (forge-finish/typecheck-comparison.json). Runtime 7/7; planning 9/9; pure 60 pass / 1 existing category failure. No clean-typecheck claim.
- Load-aware initial 32-row run + two-row collar correction merged explicitly in live-verified-summary.json. Final 32 selections, 16 ready GLBs actually loaded, 0 per-entry failures, 0 console/page errors. Programmatic assertion checked every final ready entry. Raw stale-manifest timeout retained in live-certified/smoke.json; never erased or counted as a pass.
- Parse-failure fallback zero console/page errors. Transport abort fallback zero page errors / ONE browser-owned network error; strict criterion remains unmet. Five samples retained. No native rendering or optional trim UI verified.
- A commit 815de40; B source c62652e; evidence/checkpoint commit follows. No push. Context guard: C/D NOT STARTED, next C0 on a new task/wig-template branch. Exact continuation in FORGE-FINISH-HANDOFF.md.
