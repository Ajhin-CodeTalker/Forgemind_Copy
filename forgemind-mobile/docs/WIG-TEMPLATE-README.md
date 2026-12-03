# Wigs V2 procedural first drafts

Use the paths in tools/forge_paths.json. Shared files live at `wigShared`; each gender's new blends/export/preview files live at `wigOutputs`. Dataset outputs are intentionally ignored by the AI repository. Reproducible script/data mirrors are tracked under tools/wigs; do not force-add datasets or blends.

Open `Wigs_V2_Male_Final.blend` / `Wigs_V2_Female_Final.blend` in the corresponding Wigs_V2 folders. They contain the final template, four hidden starter collections, a locked semi-transparent REST reference Body, the generator text, and READ_ME_FIRST. Reveal ONE starter collection at a time and hide the template collection when comparing styles. Blocked drafts are deliberately retained. Original newly generated `Wigs_V2_{gender}.blend`, `_Reviewed.blend`, and every attempt remain unchanged.

Six final entries are ready as rough drafts: template, bob, long_straight on male/female. Four entries are BLOCKED visually: spiky_short and ponytail on both. Read wig_manifest.json and visual_review.json. All labels are UNVERIFIED; labelStatus draft is not verification. There is no trained classifier. C8 has no image-backed labels because configured datasets contains no character images.

For another preset in Blender Scripting, use the embedded generator or latest Wigs_V2_Shared/wig_template.py. Set CONFIG appRoot to the mobile repository once. Default config/preset select final attempt 2. Change only CONFIG preset to the desired JSON path, set STAGE to apply, then run. Relative preset/config paths resolve from appRoot. Existing build names create fresh `-run-N` blend/evidence files; no existing blend is overwritten. New presets should use a descriptive id. The tracked generator auto-discovers appRoot when launched directly from tools/wigs; shared copies and Scripting need CONFIG appRoot.

Headless example from the mobile repository (use the installed Blender executable):

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe' --background --python tools/wigs/wig_template.py -- --stage apply --gender Female --preset tools/wigs/bob_attempt2.json --config tools/wigs/wig_config_attempt2.json
```

Stages: recon appends the verified main body and records landmarks; template/apply builds and checks, saving a NEW blend; check builds/measures without saving a blend; export builds/checks and exports selected wig meshes only. Existing evidence/export names deliberately stop rather than overwrite. Use an unused --attempt for fresh check/export evidence. The --render argument is reserved; actual previews use tools/forge_wig_preview.py. Source bodies and original images are never saved or edited.

Global attributes: overallLength scales lock lengths; volume scales scalp clearance; silhouette controls outward spikes or wave displacement; parting controls sweep; center-parted fringe sweeps the short front locks; structure gathers back locks toward ponytail/twin-tail/bun targets; tipShape selects soft/sharp/round/blunt width profiles. Only the tested preset combinations have measured evidence. Spiky and ponytail currently fail the visual target; schema vocabulary is broader than visually successful output. Other fringe vocabulary values do not yet have distinct shaping implementations. Seed is reserved for future variation; current generator has no random variation. Do not infer every schema value or arbitrary new preset is visually supported.

Per-layer data: lockCount, length (measured head-height scale), width (angular width), taper (tip/root width ratio), rootOffset/clearance (metres), tilt/spread/rootPolar/azimuthStart/azimuthEnd (radians), curl (normalized wave amount), seed. Cap parameters are in wig_config, yielding five scene layers total. Config holds budgets, offsets, colors, thresholds and sampling. Color/accessories are excluded from the style schema. All template seeds are zero; spacing is deterministic and symmetric around the measured head center.

CHECK uses evaluated REST Body BVH, three-ray majority inside votes, nearest surface gap, triangle count, one material, layer presence, sway span, head parenting and a coarse width bound. Final epsilon is 10 micrometres to advance float BVH rays; initial lower-step failure log is retained. This certifies the recorded vertex criteria, not triangle crossings, posed deformation, aesthetic likeness, or arbitrary styles. Final wigs have 7398 triangles, >=1 mm required clearance (measured about 6 mm). _SWAY survives glTF as `_sway` in Three; cap weights zero, hanging locks span 0..1. Selected export excludes Body/armature and uses Y-up; independent Three loader verifies bounds/material/weights. No sidecar is needed for these exports.

Polish by hand on a NEW blend copy: improve center roots, soften seams, vary repeated lock silhouettes, correct overlap and hairline. Re-run check/export on a new named revision before changing readiness. Keep one white Wig_Hair material; use the existing head bone and no new bones. Correct future image-backed labels with source image paths/confidence; never overwrite VERIFIED labels. No existing VERIFIED labels were touched.

Body must remain in verified rest pose. Run reset_pose before any BODY export; wig generation only appends a rest reference and never exports the body. Native and app sway/rendering are not verified yet. D0 is next.
