# FORGE-WIGS checkpoint — 2026-11-03

Phase C implemented with visual/dataset blockers. Phase D NOT STARTED; context guard. Branch task/wig-template. No push.

| Step | Target → actual |
|---|---|
| C0 | Four references/body/old wigs/app audit → complete, hashes and measured head bounds in recon.json |
| C1 | Extensible data schema → global attributes + per-layer params; color/accessories excluded; some schema vocabulary remains unimplemented (README) |
| C2 | Neutral five-layer preset → deterministic cap + four flat-lock layers; two bounded visual fixes retained |
| C3 | Staged generator → recon/template/apply/check/export, Scripting/headless, measured rest heads; no source saves; arbitrary style quality not achieved |
| C4 | Layered broad tapered locks → both final neutral drafts accepted as rough first drafts, visible seams/repetition |
| C5 | Head attachment/material/sway/budget → head bone, no new bones, one white Wig_Hair, cap0/hanging0..1, 7398 tris |
| C6 | Vertex fit gate/evidence → final ten zero inside, >=5.999 mm min gap, budget/material/layers/parent/sway/bounds pass; not triangle-crossing certification |
| C7 | Four styles × two bodies → all built/checked; bob/long_straight ready, spiky/ponytail visually BLOCKED after two fixes each |
| C8 | Image-backed draft labels → BLOCKED, configured datasets has only pairs_to_label.csv and no character images; no labels guessed/changed |
| C9 | Review scenes/previews → original + revised new blends retained, final scenes have locked rest reference/five wig roots; 120 PNG previews |
| C10 | Selected Y-up glTF → 18 exports independently opened in Three; final ten selected; _SWAY/material/tris/bounds preserved, no Body/bones |
| C11 | Manifest/README → ten data rows, six ready/four blocked; draft/UNVERIFIED throughout; open instructions and limitations recorded |
| C12 | Changelog/commit → WIG-TEMPLATE checkpoint, source/data and evidence committed separately; see git log |
| D0–D5 | App integration/live checks → NOT STARTED; next D0 |

| id | gender | tris | inside | min gap mm | sway/material | exported | source | label | status | app wired |
|---|---|---:|---:|---:|---|---|---|---|---|---|
| bob | Female | 7398 | 0 | 6.000 | yes/yes | yes | preset | draft / UNVERIFIED | ready | no |
| bob | Male | 7398 | 0 | 6.000 | yes/yes | yes | preset | draft / UNVERIFIED | ready | no |
| long_straight | Female | 7398 | 0 | 6.000 | yes/yes | yes | preset | draft / UNVERIFIED | ready | no |
| long_straight | Male | 7398 | 0 | 6.000 | yes/yes | yes | preset | draft / UNVERIFIED | ready | no |
| ponytail | Female | 7398 | 0 | 6.000 | yes/yes | yes | preset | draft / UNVERIFIED | blocked | no |
| ponytail | Male | 7398 | 0 | 5.985 | yes/yes | yes | preset | draft / UNVERIFIED | blocked | no |
| spiky_short | Female | 7398 | 0 | 6.000 | yes/yes | yes | preset | draft / UNVERIFIED | blocked | no |
| spiky_short | Male | 7398 | 0 | 6.000 | yes/yes | yes | preset | draft / UNVERIFIED | blocked | no |
| template | Female | 7398 | 0 | 6.000 | yes/yes | yes | template | draft / UNVERIFIED | ready | no |
| template | Male | 7398 | 0 | 6.000 | yes/yes | yes | template | draft / UNVERIFIED | ready | no |

Evidence: [final GLB verification](evidence/wig-template/export-validation-final.json), [unchanged originals](evidence/wig-template/originals-unchanged.json), [scene audit](evidence/wig-template/final-scenes-audit.json), [visual decisions](../tools/wigs/visual_review.json). Ready uses geometric plus visual draft review; initial geometry-only readiness does not override final visual blocks.

Files: tools/forge_wig_*.py/mjs, tools/wigs schema/config/presets/generator/manifest/review; .gitignore bytecode rules; WIG-TEMPLATE-README, wig_label_review, FORGE-WIGS progress/handoff/report, CHANGELOG; docs/evidence/wig-template. Ignored AI shared/output directories hold new blends/GLBs/previews and copies of tracked pipeline data. No force-add. App source/assets unchanged. Unrelated dirty files preserved.

Known limits: procedural FIRST DRAFTS, flat tint, no strand texture/accessories, unverified labels, no trained classifier; adult bodies do not address child-proportion mismatch. Repeated tile shapes/root seams need hand polish. Spiky silhouette and gathered ponytail are not achieved. Some schema vocabulary/seed options lack shaping implementations (README); no universal-style claim. Checker is a three-ray vertex/gap gate with coarse bbox, not triangle intersection, hair self-collision, posed fit, or likeness proof.

Not run/verified: C8 image review/labels/dataset draft generation (no configured character images); D app loading/selection/tint/head attachment/sway/fallback/live screenshots/regressions/typecheck (context guard before D0); native rendering (no device run). No new clean-typecheck claim: prior A/B baseline25 remains the comparison target for D. Blender extension cache/thumbnail permission warnings occurred, but required blends/previews/exports were saved and independently verified; initial preview World error and BVH epsilon failure logs retained.

Next: D0, using only six ready manifest rows. See FORGE-WIGS-HANDOFF.md.
