# FORGE-WIGS D — 2026-11-03

Branch task/wig-template. App wiring complete. No push, merge, reset or deletion. A/B/C assets and unrelated dirty work preserved.

| Step | Target → actual |
|---|---|
| D0 | Recon → body-region fallback, JSON options, head resolver and caught garment loader inspected |
| D1 | Sync → six ready attempt-2 GLBs copied unchanged; shared-relative paths, generated Metro requires/data; blocked excluded |
| D2 | Loader/selection → caught cached promises, gender-filtered manifest options through pieceStyles, fallback until success |
| D3 | Attach/tint → existing head bone, world-body frame retained, cloned tinted materials; shared geometry never disposed |
| D4 | Sway → configured weighted shader displacement, default on/toggle off, reduced motion, bounded damping to rest |
| D5 | Live/regressions → six normal + six forced failures verified on Expo 8097; screenshots and numeric evidence below |
| D6 | Optional image retry → six Luck references located/viewed; UNVERIFIED labels, unclear numeric attributes/parting; four other folders empty |
| D7 | Changelog/delivery → WIG-APP-WIRING entry and logical source/data/evidence commits |

Evidence: [summary](evidence/wig-app/summary.json), [normal browser run](evidence/wig-app/live-verified/smoke.json), [six forced failures](evidence/wig-app/live-failure-all/forced-failure/smoke.json), [real-GLB tests](evidence/wig-app/runtime-wigs.json), [sync/hashes](evidence/wig-app/sync.json).

| id | gender | loads | attached | recolor | sway | fallback* | screenshot |
|---|---|---|---|---|---|---|---|
| bob | male | yes | head | yes | yes | yes | [view](evidence/wig-app/live-verified/bob-male.png) |
| long_straight | male | yes | head | yes | yes | yes | [view](evidence/wig-app/live-verified/long_straight-male.png) |
| template | male | yes | head | yes | yes | yes | [view](evidence/wig-app/live-verified/template-male.png) |
| bob | female | yes | head | yes | yes | yes | [view](evidence/wig-app/live-verified/bob-female.png) |
| long_straight | female | yes | head | yes | yes | yes | [view](evidence/wig-app/live-verified/long_straight-female.png) |
| template | female | yes | head | yes | yes | yes | [view](evidence/wig-app/live-verified/template-female.png) |

*Each row: forced fetch failure retained an actual nonempty visible procedural mesh, plus normal procedural/two-tone switching. Zero app console/page errors in both final runs. Six browser-owned net::ERR_FAILED messages in the forced run are retained separately; no console suppression. Normal run: zero browser network errors. Blocked options absent on both bodies. Hide/show, gender switching, sway toggle and OS reduced-motion verified.

Head frame tests use nonidentity body translation/rotation/scale; maximum recorded matrix error <1e-8. All six screenshots directly reviewed: green tint, face visible, scalp seated, rough repeated locks. Geometry clearance uses C's [final export checks](evidence/wig-template/export-validation-final.json): zero inside vertices, about 6 mm gap. This is not triangle-crossing or posed-fit certification. Sway uses cap/root-zero weights with a configured maximum 1.5 mm displacement; live uniform samples and 30-second numerical simulation demonstrate bounded motion/rest. Motion is subtle at the full-body screenshot scale; screenshots alone do not measure dynamic clearance.

| Regression | Baseline | D result |
|---|---|---|
| Typecheck | 25 diagnostics | 25; added 0, removed 0 |
| Runtime selection | 7/7 | 7/7 |
| Planning | 9/9 | 9/9 |
| Pure | 60 pass / 1 known failure | same; category count mismatch |

[Typecheck comparison](evidence/wig-app/typecheck-comparison.json), [runtime](evidence/wig-app/runtime-regression.json), [planning](evidence/wig-app/planning.txt), [pure](evidence/wig-app/pure.txt), [suite exit codes](evidence/wig-app/regressions.json). Counts are comparisons, not a clean-typecheck claim.

Changed: sync script/config; six content-addressed assets; generated wig data/requires; wig loader/utility/config; V2CostumeDemo and OutfitControls; bone resolver uses isBone across Three module formats; live/runtime/regression/inventory tools; draft Luck labels; progress/report/label review/changelog and wig-app evidence. Existing shared/AI output roots remain ignored; nothing force-added. Original body blends/reference hashes rechecked unchanged in summary.json. No AI-repo edits made.

Add a polished wig: export a NEW revision, set its shared-relative file and status=ready in tools/wigs/wig_manifest.json (retain gender/presetId/label metadata), then run `node tools/sync_wigs.mjs`. Sync copies only ready rows, preserves old GLBs, regenerates static requires/options and reports hashes. No app list edit needed. Removed readiness drops a row from data/requires without deleting old assets. Settings: tools/sync_wigs.config.json and src/data/wigConfig.json.

Known limits: procedural FIRST DRAFTS; flat tint; no strand textures/accessories; draft/UNVERIFIED labels; spiky_short/ponytail remain blocked and unwired. Native untested: no device/simulator run. No animated-body/posed collision or likeness certification. Empty Asta/Gojo/Raiden/Spider-Man folders cannot supply labels. Pillow was unavailable for contact sheets; original images were viewed directly and hashed instead. Earlier failed probe/timeouts and sandbox test logs retained; final evidence supersedes them.
