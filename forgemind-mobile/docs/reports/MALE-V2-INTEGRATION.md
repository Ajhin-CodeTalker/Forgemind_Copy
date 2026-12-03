# Male V2 integration evidence — 20 November 2026

## Body provenance

The app V2 male asset is copied from `forgemind-ai/chracters_datasets/Male_3D_Model/Working_Models_Updated/ForgeMind_Export_Current/Body.glb` (SHA-256 `b2beaef6ebb9c74957330e848fd56a299f9ed3c600d32b01184d0337e515d559`). The original app V2 and this export had identical GLB binary payloads and node data; their scene metadata differs. The newer Blender source was inspected without saving. Its Body and the imported export each have 10,002 vertices and 20,000 triangles; corresponding world-space vertices differed by at most 0.000000668 m. Both have one skin material, no UV layers and no shape keys. Thus this export reflects the current source body, but it does not provide visibly new body geometry relative to the previous app V2. The source contains other objects, which are not necessarily exported or verified.

## Model and garment routing

The production general preview uses the V2 male and existing V1 female; the costume viewer retains the existing V2 male and female. The body selection configuration supplies the model and the general preview's bounds independently by body type. The developer switch changes the general-preview female body. The general preview remounts on model change. V1 assets remain in the project.

`FM_hoodie.glb` is an explicit male top option in the existing costume viewer. The current export has 23 matching bones and inverse bind matrices identical to the body. GLTFLoader plus the existing three-ray/BVH method measured 0 inside vertices, 0 body triangle crossings, and 3.33–66.12 mm gap in the rest pose. A real-loader test confirms that a weighted hoodie vertex moves when the shared upper-arm bone rotates. This does not certify fit in all poses or visual quality. Existing costume assets and wigs remain available under their existing manifest statuses; blocked entries are no longer offered by the control or selector. The prior garments were designed as rigid rest-pose pieces; the hoodie is skinned.

The separately exported `FM_tt_nezuko.glb` is not registered: the same rest-pose check found 1,142 inside vertices and 4,245 body triangle crossings. The other source exports and Blender-only objects were not individually fit-certified and are not added by this phase. No source assets were edited.

## Reference suggestions

A confirmed top component explicitly mentioning a hoodie can suggest the existing male hoodie entry. The suggestion checks the manifest and body type, requires manual selection, and does not claim the asset loaded or was applied. This is a narrow keyword match, not a complete image-to-outfit asset matching system. Reference image extraction, suggestion display and applying the hoodie together have not been verified end to end.

## Tests and limits

- `npx tsx --test scripts/test-male-v2-integration.ts tools/test_wig_wiring.mts`: passed (3 new checks and 6 existing wig checks).
- `FORGE_GARMENT_TEST_OUT=<temporary directory> npx tsx tools/test_blender_garments.mts`: passed; 12 male GLBs parsed. The blocked gloves have 95 inside vertices, and are excluded from the ready-asset pass condition. The hoodie has zero inside vertices. This test does not certify triangle crossings or visual fit; the separate BVH check above does check crossings.
- `node --test scripts/test-costume-analysis.mjs scripts/test-costume-coverage.mjs`: 13 passed.
- TypeScript: both before and after this phase produced 571 existing diagnostics; zero new diagnostic lines. The project does not have a clean typecheck.
- Headless Chrome, isolated cached account, general preview: V2 male and V1 female GLBs returned HTTP 200, male/female/male switching and page reload ran, and dragging plus scrolling changed the canvas. No page exceptions in the switching run; backend connection errors occurred in the interaction run. Visual proportions and each direction were not independently reviewed.
- The separate costume-viewer fixture did not reach its expected inventory control; it timed out. Hoodie UI selection, recoloring, navigation in that fixture, AI image analysis and full end-to-end application remain unverified. Android and iOS device tests were not run. Repeated-switch memory usage and posed garment clipping were not measured.

Run from `forgemind-mobile` with `npm start`. The general preview diagnostic is available at `/you/Preview3DTest` on web after signing in; inspect the normal outfit-planning view for the male Hoodie option after assigning a top. Backend services and an account are required for normal connected workflows.
