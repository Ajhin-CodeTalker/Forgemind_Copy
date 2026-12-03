# Missing garments specification — WIRE-FINISH

Status: DEFERRED. Blender 5.2.2 headless/bpy runs (blender-probe.txt). Construction and certification await newly reset MAIN male and female body exports. Creating against the unchanged test-pose exports would repeat the source mismatch. No new garments shipped.

| Piece | Samples | Fit / shape rules |
| --- | --- | --- |
| Cape | Luck | Shoulder support; open neck; back clearance; deliberate drape volume excluded from floating threshold only by region config |
| High stand collar | White-ponytail jacket | Neck support; chin clearance; open front; no body crossing |
| Tights | D.MON, Anya | Close leg surface; ankle/waist landmarks; 1 mm minimum clearance |
| Leg warmers | White-ponytail jacket | Calf support; ankle/knee bounds; controlled flare |
| Baggy pants | Inosuke | Waist support; crotch clearance; intentional leg volume; ankle hem |
| Flared coat | White-ponytail jacket | Shoulder/torso support; lower flare; sleeve/wrist bounds |

Each gender needs an independently measured asset. Keep originals read-only; new exports go into a separate folder. Discover entries through manifest data. Match V2 authored metres/transforms. No auto-centering or guessed scale. Test all vertices with three independent rays, all garment/body triangle crossings, signed closest-surface gaps, support-region gap thresholds, bounds and landmark lengths. Threshold config must distinguish intended drape from unsupported floating. Pass requires 0 inside and 0 crossings plus configured support/length criteria. No threshold has yet been calibrated against the new bodies.

Current viewer uses rigid rest pose; no weights invented. Material names may be Garment_Primary and Garment_Trim for future optional independent tinting. No pattern, props or likeness claims. Child body and wigs remain outside scope.
