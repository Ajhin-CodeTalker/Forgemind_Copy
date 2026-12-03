# WIRE-GARMENTS â€” 2026-11-03 PHT

## Step 0 â€” complete
- Source inspected read-only: ../forgemind-ai/models/garments/Male_Model.
- Ten male GLBs; ten female files also present, but female remains PENDING per task instruction. No female files will be copied.
- All male files have one mesh node matching the filename without _Male, one Garment_White material, no skins.
- Full names, byte sizes, nodes and materials: docs/evidence/wire-garments/recon.json (generated in step 1).
- No fit table found outside dependency/dataset folders. Add a filename-family/slot/style fit table; do not infer skin weights or alter transforms.
- Shared rendering/body load: src/components/V2CostumeDemo.tsx; V2 asset pairing: src/config/bodyAssets.ts.
- Body-copy and tint: src/utils/costumeBuilder.ts. Hide/show and colors: src/components/OutfitControls.tsx, enabledPieces/pieceColors props.
- Read repository AGENTS.md and required Expo v57 documentation.
- Git branch task/brief-to-wear. Existing unrelated dirty files preserved. No task branches exist yet.

## Step 1 â€” complete
- Copied ten male GLBs to assets/models/garments/blender; originals untouched.
- Generated 20 manifest entries (10 male ready, 10 female pending with null file), recon metadata, and static Metro imports from filenames + garmentFit.json.
- Female files not copied. Fit mapping is selection metadata, not measured fit certification.

## Step 2 â€” complete
- Manifest selector and cached useGLTF loader added, using the same native/web path as the body.
- Pending/missing assets never enter the loader. A local silent error boundary isolates load failures; body-copy remains available.
- Instance helper clones materials; cached geometry and source materials remain shared/read-only.

## Step 3 â€” wired; fit verification pending
- Loaded garment scenes parent directly to the cloned V2 body scene, preserving authored transforms. No centering/scaling/offset adjustments.
- Body mounts independently. Existing body-copy garment remains until the real scene loads.
- Rigid rest-pose meshes follow the body root, NOT individual bone poses. No skin weights invented.
- Geometric alignment/clipping must be checked before claiming this step passed.

## Step 4 â€” wired; runtime verification pending
- Manifest-derived garment chips reuse existing persisted per-slot styles; all ten meshes selectable without a hard-coded list. Dress uses top slot; hide bottom when wearing it.
- Existing sleeve/length/shape styles select matching real meshes automatically. Unsupported combinations (e.g. off-shoulder/fitted knee) retain body-copy.
- Each instance clones every material and tints it with the slot color. Ghost opacity retained. Shared geometry is never disposed by instances.
- Existing enabledPieces gates loading/rendering; hidden slots detach and release instance materials.

## Step 5 â€” wired; runtime verification pending
- Missing manifest match, missing bundled file, pending female entry, and suspended/failed loader all leave the old body-copy + tint path active.
- Wig selection/building is unchanged (no wig manifest entries).

## BLOCKED â€” Step 3 fit gate (confirmed during geometry verification)
- Accessory_Gloves_Male.glb: 95 of 5,906 exported vertices lie inside the app's male V2 bind-pose body according to three independent ray directions. Minimum absolute surface gap 0.0106 mm; maximum 13.0003 mm.
- Real GLTFLoader + world-space skinned-body vertex evaluation + MeshBVH used. All glove vertices tested; inside requires all three rays to agree. This contradicts the supplied zero-inside description for the current app body. Source-body mismatch or glove export needs investigation; exact cause not proven.
- Other nine assets: zero inside vertices in this probe. This does not certify absence of triangle crossings, correct visual drape, or absence of floating. Skirt/dress surface distances up to 296.68 mm may reflect intended flare; not classified as fit success.
- Per user instruction, stopped at this failed fit gate. No mesh modifications, weights, offsets, or female promotion attempted. Implementation is partial and NOT acceptance-passed.

## Step 6 â€” partial evidence only
- Ten real GLBs load in Node; all ten pass instance tint/material-isolation and Object3D hide/show/detach assertions. These are headless scene tests, not app UI tests.
- Forced missing file throws ENOENT. Female selector returns pending. Live React error-boundary/female no-error fallback behavior NOT RUN: stopped at fit gate.
- Typecheck ran: exit 2, 25 diagnostics, none naming the changed implementation files. Full log retained. No claim of a clean baseline.
- Existing regression suites, browser rendering, mobile runtime, bundle export NOT RUN: stopped at fit gate.
- Evidence: recon.json, geometry-tests.json, geometry-run.txt, typecheck.txt in docs/evidence/wire-garments/.

## Step 7 â€” NOT RUN
| Sample | App dressing / screenshot | Reason |
| --- | --- | --- |
| Luck | NOT RUN | Stopped at Step 3 clipping gate |
| D.MON | NOT RUN | Same |
| Anya | NOT RUN | Same; dress length unchecked, adult/child body mismatch unresolved |
| White-ponytail jacket look | NOT RUN | Same; wigs outside scope |
| Inosuke | NOT RUN | Same |

No exact likeness claimed. Cape, collar, trim, tights, props, baggy/flared character cuts and patterns were not added. Existing flare meshes are generic.

## Step 8 â€” documentation closure
- Changelog records partial wiring, female pending, rigid-pose limitation and failed fit gate.

## Step 9 â€” git closure
- Kept existing task/brief-to-wear working branch; historical garment branches and other active worktrees are not WIRE-GARMENTS branches and were not merged blindly.
- Only this task's files staged/committed. Pre-existing unrelated dirty files preserved.
- No push: no task-specific authorization or verified normal delivery flow.

## WIRE-FINISH step 0 — 2026-11-03
- Continued task/brief-to-wear. Unrelated dirty files preserved; repository-local safe.directory override only.
- Read existing evidence and Expo v57 docs. Sources located in ../forgemind-ai/chracters_datasets/{Male,Female}_3D_Model.
- Checking timestamps, hashes and bind matrices before replacing assets. Originals remain read-only.

## WIRE-FINISH step 1 — BLOCKED (evidence: body-audit.json)
- Male source timestamp 2026-10-28T05:57:14.836Z; female 2026-10-28T05:45:12.208Z. Both SHA-256 hashes equal app copies. No new body export exists at the main source paths.
- Bind matrices agree within 0.000001; this alone cannot prove anatomical rest pose: a posed mesh can be baked into the bind pose. Contracts contain landmarks, not pose reset provenance.
- No body assets replaced. Required per gender: open MAIN V2 body source in Blender, run STAGE reset_pose, verify, export; produce *_V2_rigged.glb and *_V2_contract.json in the main gender dataset folder. Female garments working copy is insufficient.
- Steps 2–4 deferred against NEW bodies per explicit no-new-export stop rule. No mesh fixes or female promotion against stale bodies.

## WIRE-FINISH steps 2–5
- Steps 2–4 BLOCKED by unchanged main body exports; no new-body fit pass asserted, no fixed copies created. Female stays pending.
- Female source folder is Female_Models (plural), not Female_Model. All ten GLBs have zero skins and no WEIGHTS_0 (female-skins.json). Modifier icons in Blender do not establish exported skinning.
- Step 5: costume viewer does not animate individual bones; root orbit/framing only. Keep rigid. No weight transfer warranted. Evidence recorded in pose-audit.txt.

## WIRE-FINISH step 6 — running
- Dedicated Expo web port 8097; existing port 8081 untouched. Browser verification uses existing declared local test-account fixtures.

## WIRE-FINISH step 7 — running
- Planning suite 9/9 pass. Pure suite 60 pass / 1 failure: shipped category list has 8 entries (prompt expected 9). Logs retained; baseline comparison pending.

## WIRE-FINISH runtime corrections
- Found controls filtered male entries even on female bodies; now receive the selected body gender.
- Found claimed dress/bottom exclusion absent in renderer. Added manifest hidesSlots metadata; bottom hides only when a ready dress has loaded, preserving fallback while loading/failed/pending. Switching garment restores bottom.
- No garment geometry, body source or measured-fit claims changed. garmentFit.json remains selection metadata; new-body measurements blocked.

## WIRE-FINISH step 6 — follow-up
- Browser opened project without page exceptions. First per-entry automation had a hide/show state race (null color input), not an app crash. Retest waits for each toggle state; partial results saved per garment.
- Male gloves now blocked in manifest using existing 95-inside evidence, so fallback remains visible. Other male entries explicitly fit-unverified; female fit-pending. No new-body fit certification.
- Typecheck first rerun: 26 errors vs recorded 25. Additional diagnostic is inherited tools/test_blender_garments.mts .ts import extension; corrected import, final rerun underway.

## WIRE-FINISH steps 8–10 — dependent work deferred
- Sample outfit screenshots/checklist will use current app bodies only, if live automation completes. These cannot certify fit or dress length on the missing new body.
- Blender/bpy probe PASSED (blender-probe.txt). Step 9 new garment construction deferred because steps 1–4 lack newly exported body inputs; do not misreport Blender unavailable. Specification added in docs/MISSING_GARMENTS_SPEC.md.
- Step 10 optional trim controls NOT IMPLEMENTED; no verified trim garment available. All shipped materials retain single flat-color tint. No patterns or exact likeness claim.

## WIRE-FINISH step 6 — UI selections captured
- All 20 manifest selections exercised with recolor input, hide/show and per-entry canvas screenshots; no uncaught page exceptions. See live/smoke.json for exact per-row outcome; pixel/geometry alignment not certified.
- Female entries remain pending; male gloves blocked. Existing fallback stays available. Screenshots are on unchanged bodies.
- Step 7: 25 current diagnostics, identical to 25 recorded baseline (typecheck-comparison.json); no added/removed diagnostics. 7 new runtime-selection assertions pass. Existing pure suite actual category count is 7 vs test expected 8; source/category baseline unchanged by this task. Planning 9/9 passes.
- Existing geometry probe rerun outside sandbox (sandbox account lookup failed): 10 load, 1 inside failure; not a NEW-body gate. No geometry modifications.

## WIRE-FINISH evidence correction
- Recolor automation initially typed into inputs but failed to find Apply buttons (shared Button has no explicit role attribute). Those screenshots do NOT prove recolor. Corrected automation finds button text, applies and waits for displayed color. Target look disabled so hide/show tests exercise owned garment visibility.
- Original baseline geometry evidence retained; retest reproduces the same 95-inside count. No new-body fit gate run.

## WIRE-FINISH steps 8, 11, 12
- Five sample screenshots captured: Luck, D.MON, Anya, white-ponytail jacket, Inosuke (live/samples.json). Labels: rough silhouette, single flat color. Female samples use fallback, not the pending GLBs. Luck dataset reference inspected; short green shirt differs from long mint tunic/cape reference. Adult/child mismatch and new-body dress length remain unresolved.
- Forced top GLB request aborted: body and body-copy top remain visible, no visible error overlay (live/forced-failure). Two browser load-error events are logged; strict zero-error criterion NOT passed. Do not hide those events.
- Source commit f1b5ca0 on task/brief-to-wear. Existing historical garment branches are unrelated prior tasks, no WIRE-FINISH stray branch found. No blind merges, branch deletion, push or unrelated staging.
- Final regression/evidence review in progress. Changelog and detailed final report will record blocked exports and exact missing checks.

## WIRE-FINISH final verification update
- Corrected live run: 20/20 entries, zero per-entry failures and zero page exceptions. Color Apply clicked and displayed color checked; screenshots retained. Forced-failure run is separate and records its two load-error events explicitly.
- Final typecheck exposed one NEW diagnostic in the new regression test (JSON union inferred includes parameter as never). Replaced includes with some; runtime assertions rerun 7/7. Full final typecheck rerunning; do not treat the intermediate 25 result as final until comparison updates.
- Detailed report written with all 13 step outcomes, 20 garment rows, 5 sample rows and exact Blender re-export requirements.

## WIRE-FINISH closure
- FINAL typecheck: 25 baseline / 25 current, added 0 / removed 0 (typecheck-comparison.json). New test inference error fixed in aadf927; 7/7 runtime assertions rerun pass.
- Normal live: 20 entries / 0 failed / 0 page exceptions. Sample shots: 5. Forced failure: fallback visible / 2 load-error events, recorded limitation.
- No new body exports, mesh repair, female promotion, full measured fit certification, new six-piece construction or optional trim shipped. Exact requirements and reasons in WIRE-FINISH-REPORT.md. No exact likeness claims.
- Task source and evidence committed on task/brief-to-wear; unrelated dirty files preserved; no push. Dedicated 8097 launcher stopped after verification; 8081 untouched.
