# FORGE-WIGS progress — 2026-11-03

Branch: task/wig-template, created from completed task/brief-to-wear. No push.
Unrelated mobile and AI dirty files retained; initial AI changes: ai_config.json, src/api.py, src/transcriber.py, garment_catalog/, docs/evidence/audit-review/.

| Step | Target / actual |
|---|---|
| C0 | Complete. recon.json: seven old GLBs, no wig objects in main blends, origins/TRS/triangles/materials/parent audit; 23 bones, head attachment; weighted head bounds male 836 / female 1068 vertices. Source hashes identical before/after. Four viewed references hashed. Current viewer builds body-region fallback; old catalog GLBs separate. |
| C1 | Schema/data mirrored to ignored shared folder. Supported-keyword validation exercised in every build; broader vocabulary/seed limitations documented. |
| C2 | Neutral deterministic five-layer preset, final attempt2. Names/colors/budgets/thresholds/paths configured. |
| C3 | Staged headless/Scripting generator exercised through recon/template/apply/check-via-build/export. Main rest Body appended; no source saves. Arbitrary visual styles not achieved. |
| C4–C6 | Both final templates accepted as procedural drafts after TWO fixes. 7398 tris, zero inside, ~6 mm min gap; layers/material/sway/parent/bounds pass. Original/new attempts retained. |
| C7 | Four styles × two genders built, two DATA fixes each. Bob/long_straight ready. Spiky/ponytail visually BLOCKED; see breaking attributes below. |
| C8 | BLOCKED: configured datasets has only labels/pairs_to_label.csv, zero character images; no labels invented/changed. |
| C9 | New original/review/final blends, five wig roots each, locked rest Body, embedded generator. Final scenes reopened/audited PASS. 120 preview PNGs mirrored to evidence. |
| C10 | 18 GLBs independently opened in Three, final ten selected. _SWAY retained; body/bones excluded, material/tris/Y-up bounds match. |
| C11 | Shared + tracked manifest six ready/four blocked; README and label review written. All draft/UNVERIFIED. |
| C12 | WIG-TEMPLATE changelog and source/data/evidence checkpoint commits; no push. |
| D0–D5 | NOT STARTED. Context guard; exact next D0 in FORGE-WIGS-HANDOFF.md. |

Reference observations: symmetric center part, broad flat tapered locks, roof-tile overlap, shorter top/fringe over middle and longest back, cap with sideburns. Fit to V2 geometry, not image mannequin proportions.
Repository AGENTS.md requires Expo v57 docs before code; read https://docs.expo.dev/versions/v57.0.0/. Installed package currently Expo 58; no dependency change planned.

C0 launch includes nonfatal Blender extensions cache permission warning; audit completed. System python alias inaccessible; use ../forgemind-ai/venv/Scripts/python.exe for non-Blender scripts. Tracked pipeline mirrors preserve reproducibility because chracters_datasets is ignored; no force-add.

Attempt 1: both vertex gates still pass 7398 tris / 0 inside / ~6 mm gap; all eight new previews reviewed. Back tile structure improved; triangular cap exposure persists at front. Final bounded fix attempt 2 next: broaden fringe, cover top azimuth fully, reduce center-part spread. No source or prior output overwritten.
C8 recon: configured BASE/datasets contains only labels/pairs_to_label.csv, zero character image files. No draft labels invented; image-based labeling/generation blocked on missing images. Other unrelated source locations are outside requested dataset scope.

Attempt 2 complete: both 7398 tris / zero inside / ~6 mm gap, cap panel covered in reviewed previews. Accepted only as procedural FIRST DRAFTS: broad layered tiles/center part, rough root seams and repeated shapes require polish. Evidence visual-attempt-2.json. Both earlier attempts preserved. No more template fixes allowed under two-attempt limit.

C7 first batch stopped on long_straight male: BVH ray iteration limit, not a fit pass. First three male presets measured-ready. Numeric checker correction 1: ray stepping epsilon 0.1 micrometre was near float precision at 1.9 m; use 10 micrometres to advance reliably. Geometry/preset unchanged. Resume remaining builds and independently recheck all with corrected checker; retain raw failure log.

C7 resumed: all eight starter builds saved, measured-ready (7398 triangles each, zero inside, min gap 5.65–6 mm). Shared generator/data only; no per-style script. Corrected checker recheck/export and 32 starter previews next. C10 exports will include custom _SWAY float attribute and be independently opened in Three before readiness.

C7 visual review: starter geometry/export passes, but spiky_short splays outward like an umbrella; ponytail converges to a beak; long_straight length multiplier hides face; bob has narrow cap exposure. Do not promote initial starter GLBs. Two bounded DATA-only corrections authored for each: preserve top/fringe coverage independently of global length, broaden fringe; vary spiky volume/length and ponytail length. Generate/check then review. Any remaining failures blocked with breaking attribute identified.
C10 initial ten exports independently open in Three: Wig_Hair, _SWAY, 7398 tris, no bones/body, world bounds match Blender after Y-up conversion. export-validation.json. Export success does not imply starter visual readiness.

C7 final: all 16 bounded correction builds pass vertex gate; 64 correction previews retained. Final bob and long_straight accepted as rough drafts, both genders. Spiky_short and ponytail BLOCKED after TWO data fixes: silhouette=spiky splays umbrella-like; structure=ponytail converges to beak, not gathered hanging tail. Failed assets retained. visual_review.json controls readiness independently of geometry.
C9: new Wigs_V2_{Male,Female}_Reviewed.blend scenes include locked rest Body, visible final template, four hidden selectable draft collections and embedded generator/readme. Original new Wigs_V2_{gender}.blend remains untouched. 120 total preview PNGs across all attempts/styles (including 24 template previews); exact inventory final report.
C10 final: 18 GLBs independently opened (initial ten + final eight); custom _SWAY retained, no sidecar needed. Tris 7398, one white Wig_Hair, five layers, no body/bones, transformed bounds match. Corrected 10-micrometre checker used for all final ten; export-validation-final.json.

C11/C12 checkpoint: shared/tracked manifest finalized 6 ready /4 blocked; latest new Wigs_V2_{Male,Female}_Final.blend embeds latest generator. Final scenes reopened: five head-parented roots, identity world-frame error <0.001 mm, reference locked/REST. original source blends + four reference hashes unchanged. Shared script/data synchronized to tracked mirrors; AI ignore confirmed, no force-add. README/report/handoff/changelog written. No app source/assets changed; D0 next. No new typecheck/regression/native/live claim. Earlier chronological notes above are superseded by the table and final report.
