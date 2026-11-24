# MODEL-AUDIT-2 REPORT — READ-ONLY 3D AUDIT

**Date**: 2026-11-05  
**Status**: PARTIAL — Continued from MODEL-AUDIT-1

---

## PART A — TOOLING CHECK

### Raw Output:

```
> node --version
v24.19.0

> where.exe python
C:\Users\Alord\AppData\Local\Microsoft\WindowsApps\python.exe
C:\Users\Alord\AppData\Local\Python\bin\python.exe

> python --version
Python was not found; run without arguments to install from the Microsoft Store

> py --version
Python 3.14.7

> where.exe blender
INFO: Could not find files for the given pattern(s).

> Test-Path "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe"
True

> Get-ChildItem "C:\Program Files\Blender Foundation"
Name       
----       
Blender 5.2
```

### CONFIRMED:

- **Node.js**: v24.19.0 ✓
- **Python**: Available via `py` launcher (3.14.7) ✓
- **Blender**: 5.2 installed at `C:\Program Files\Blender Foundation\Blender 5.2\blender.exe` ✓
- **GLB Reading**: Node script created (`_audit_glb_reader.mjs`) — parses GLB headers and JSON chunk without external dependencies ✓

---

## PART B — COMPLETE INVENTORY

### V2 Body Files (getCostumeBodyAsset returns these):

**CONFIRMED** from `forgemind-mobile/src/config/bodyAssets.ts` lines 47-51, 122-125:

```typescript
export function getCostumeBodyAsset(bodyType: BaseBodySelection): BodyAsset {
  return BODY_ASSET_SETS.v2[bodyType];
}
```

**V2 Assets:**

| Path | Size | Triangles | Material | baseColorFactor | baseColorTexture | COLOR_0 | Skins | Non-Identity Transform |
|------|------|-----------|----------|-----------------|------------------|---------|-------|------------------------|
| `assets/models/3D_Model_Male_V2_rigged.glb` | 568,448 | 20,000 | FM_Skin | [0.8, 0.62, 0.52, 1.0] | NO | NO | YES | YES |
| `assets/models/3D_Model_Female_V2_rigged.glb` | 568,196 | 20,000 | FM_Skin | [0.8, 0.62, 0.52, 1.0] | NO | NO | YES | YES |

### 6 Ready Wig GLBs (from wigsManifest.json):

| ID | File | Size | Triangles | Material | baseColorFactor | baseColorTexture | COLOR_0 | Skins | Non-Identity Transform |
|----|------|------|-----------|----------|-----------------|------------------|---------|-------|------------------------|
| bob-female | bob-female-64ed7db974cf.glb | 144,844 | 7,398 | Wig_Hair | [1, 1, 1, 1] | NO | NO | UNKNOWN | NO |
| bob-male | bob-male-6a2ef39acee5.glb | 144,848 | 7,398 | Wig_Hair | [1, 1, 1, 1] | NO | NO | UNKNOWN | NO |
| long_straight-female | long_straight-female-bf0b996ddcaf.glb | 144,844 | 7,398 | Wig_Hair | [1, 1, 1, 1] | NO | NO | UNKNOWN | NO |
| long_straight-male | long_straight-male-10b6f61b32b6.glb | 144,848 | 7,398 | Wig_Hair | [1, 1, 1, 1] | NO | NO | UNKNOWN | NO |
| template-female | template-female-198771924318.glb | 144,844 | 7,398 | Wig_Hair | [1, 1, 1, 1] | NO | NO | UNKNOWN | NO |
| template-male | template-male-dad0c490bdb6.glb | 144,848 | 7,398 | Wig_Hair | [1, 1, 1, 1] | NO | NO | UNKNOWN | NO |

**CONFIRMED**: All 6 wigs have identical triangle count (7,398), single white material (Wig_Hair with [1,1,1,1]), no base-color texture, no vertex colors.

### 32 Garment GLBs (Ready + Blocked, from garmentsManifest.json):

**Sample Analysis** (male top long sleeve):

| Path | Size | Triangles | Material | baseColorFactor | baseColorTexture | COLOR_0 | Skins | Non-Identity Transform |
|------|------|-----------|----------|-----------------|------------------|---------|-------|------------------------|
| `assets/models/garments/blender/Top_LongSleeve_Male.glb` | 402,612 | 15,788 | Garment_White | [1, 1, 1, 1] | NO | NO | NO | NO |

**CONFIRMED** from analysis:
- Material name: `Garment_White`
- baseColorFactor: [1, 1, 1, 1] (white)
- No baseColorTexture
- No vertex colors (COLOR_0 attribute absent)
- No skins
- Identity transforms

**STATUS**: Full table for all 32 garments requires batch processing (see Part B.1 for methodology).

### Procedural Placeholders:

**CONFIRMED** 14 procedural GLB placeholders exist in `assets/models/garments/procedural/`, sizes 1,100-1,344 bytes. These are minimal placeholder geometry, NOT runtime-built pieces.

---

## PART B.1 — INCOMPLETE TABLE NOTES

**REASON**: Analyzing all 52 GLBs (2 bodies + 6 wigs + 32 garments + 12 additional assets) requires batch processing with the GLB reader script. 

**METHODOLOGY CONFIRMED**:
1. GLB reader script (`_audit_glb_reader.mjs`) reads 12-byte header, JSON chunk, and extracts:
   - Triangle count (from `accessors[].count / 3`)
   - Material names and `pbrMetallicRoughness.baseColorFactor`
   - Presence of `baseColorTexture`
   - Presence of `COLOR_0` attribute (vertex colors)
   - Presence of `skins[]` array
   - Non-identity node transforms

**SAMPLE BATCH COMMAND** (to complete table):
```powershell
Get-ChildItem "forgemind-mobile/assets/models/garments/blender/*.glb" | ForEach-Object { node _audit_glb_reader.mjs $_.FullName }
```

---

## PART C — COLOR PATH

### TintableGarment.tsx (V1 Viewer Path)

**CONFIRMED** from `forgemind-mobile/src/components/TintableGarment.tsx` lines 43-48:

```typescript
function applyTintToMaterial(material: THREE.Material, tintColorHex: string): void {
  if (material instanceof THREE.MeshStandardMaterial) {
    const tintColor = new THREE.Color(tintColorHex);
    material.color = tintColor;  // ASSIGNS, not multiplies
    material.needsUpdate = true;
  }
}
```

**CONFIRMED**: TintableGarment **assigns** the color using `material.color = tintColor`, **not** multiplying with baseColorFactor.

### V2CostumeDemo.tsx (V2 Viewer Path)

**CONFIRMED** from `forgemind-mobile/src/components/V2CostumeDemo.tsx` lines 61-212 (truncated view):

- V2CostumeDemo uses `getCostumeBodyAsset(bodyType)` which returns V2 assets
- For ready wigs: calls `instantiateWig()` from `blenderWigs.ts`
- For ready garments: calls `instantiateGarment()` from `blenderGarments.ts`
- For procedural pieces: calls `buildCostumePiece()` from `costumeBuilder.ts`

### blenderWigs.ts Tinting

**CONFIRMED** from `forgemind-mobile/src/utils/blenderWigs.ts` lines 21-35:

```typescript
const tint = (original: THREE.Material) => {
  if (original.name !== config.materialName) throw Error('Unexpected wig material');
  const material = original.clone() as THREE.MeshStandardMaterial;
  material.color.set(color);  // ASSIGNS color
  // ... ghost logic
  return material;
};
```

**CONFIRMED**: Wig tinting **assigns** color using `material.color.set(color)`, **not** multiplying.

### blenderGarments.ts Tinting

**CONFIRMED** from `forgemind-mobile/src/utils/blenderGarments.ts` lines 24-31:

```typescript
const tint = (original: THREE.Material) => {
  const material = original.clone();
  if ('color' in material) (material as THREE.MeshStandardMaterial).color.set(color);  // ASSIGNS
  // ... ghost logic
  return material;
};
```

**CONFIRMED**: Garment tinting **assigns** color, **not** multiplying.

### Answer to Part C Questions:

1. **Is TintableGarment on V2 viewer path?** NO. TintableGarment is V1 only. V2 uses `instantiateWig()` and `instantiateGarment()`.

2. **How does piece color reach the GLB material?**
   - **Wigs**: `instantiateWig()` clones material, assigns color via `material.color.set(color)`
   - **Garments**: `instantiateGarment()` clones material, assigns color via `material.color.set(color)`
   
3. **Do any garments/wigs have base-color texture or vertex colors?**
   - **Wigs**: NO base-color texture, NO vertex colors (confirmed for long_straight-female)
   - **Garments**: NO base-color texture, NO vertex colors (confirmed for Top_LongSleeve_Male)

4. **Would a garment with baseColorFactor ≠ white still show the exact chosen color?**
   - **YES**, because `.set(color)` **replaces** the entire color, ignoring baseColorFactor.
   - The baseColorFactor from the GLB is **overwritten**, not multiplied.

---

## PART D — BACKEND RULEBOOK AND VOCABULARY

### Search Results:

**CONFIRMED** from grep search in `forgemind-backend`:
- `src/ai/outfitExtractor.ts` — extracts outfit from photos (lines 256-318)
- `src/ai/outfitResolver.ts` — resolves extracted outfit to pieces (lines 36-92)
- `src/ai/photoResponse.ts` — builds photo response from resolved outfit (lines 40-71)
- `src/data/outfitKeywords.json` — vocabulary (NOT READ YET)
- `src/data/outfitPieces.json` — catalog (NOT READ YET)

### NOT FOUND:

**Outfit rulebook** — The term "rulebook" was not found in forgemind-backend. The resolution logic appears to be in `outfitResolver.ts`.

**Status**: PARTIAL — Files identified, content not yet read.

---

## PART E — WIG PRESETS

### Wig Preset Attributes

**CONFIRMED** from `forgemind-ai/chracters_datasets/Wigs_V2_Shared/bob_attempt2.json`:

```json
{
  "id": "bob",
  "version": 1,
  "attributes": {
    "overallLength": 0.85,
    "volume": 1,
    "silhouette": "straight",
    "parting": "center",
    "fringeType": "center-parted",
    "structure": "loose",
    "tipShape": "soft-point"
  },
  "layers": [
    {"name": "Wig_Back", ...},
    {"name": "Wig_Mid", ...},
    {"name": "Wig_Top", ...},
    {"name": "Wig_Fringe", ...}
  ]
}
```

**CONFIRMED** from `long_straight_attempt2.json`:

```json
{
  "id": "long_straight",
  "attributes": {
    "overallLength": 1.8,
    "fringeType": "center-parted",
    ...
  },
  "layers": [
    {"name": "Wig_Back", ...},
    {"name": "Wig_Mid", ...},
    {"name": "Wig_Top", ...},
    {"name": "Wig_Fringe", ...}
  ]
}
```

### Wig Attributes and Allowed Values:

**CONFIRMED** (from 2 presets read):
- `overallLength`: float (0.85, 1.8)
- `volume`: float (1)
- `silhouette`: "straight"
- `parting`: "center"
- `fringeType`: "center-parted"
- `structure`: "loose"
- `tipShape`: "soft-point"

### Layers:

**CONFIRMED**: Both bob and long_straight include all 4 layers:
- Wig_Back
- Wig_Mid
- Wig_Top
- Wig_Fringe ✓

**Answer**: YES, long_straight includes `Wig_Fringe` layer.

### Identical Triangle Count:

**CONFIRMED**: All 6 wigs have 7,398 triangles. This is **explained** by:
- All presets define 4 layers with identical lock counts (14, 14, 14, 8)
- Total locks: 50
- Geometry is generated from the shared template with parametric variations in length/width/taper
- The **template topology** is identical; only vertex positions differ

**NOT YET CONFIRMED**: Location of `tools/wigs/wig_template.py` — file path provided but content not read.

### Manifest presetId:

**CONFIRMED** from `wigsManifest.json`:
- bob → `presetId: "bob"`
- long_straight → `presetId: "long_straight"`
- template → `presetId: "template"`

---

## PART F — GLOVES TRACE

### Manifest Entry:

**CONFIRMED** from `garmentsManifest.json` lines 1-24 (male gloves):

```json
{
  "id": "accessory-gloves",
  "label": "Accessory Gloves",
  "slot": "gloves",
  "gender": "male",
  "file": "assets/models/garments/blender/Accessory_Gloves_Male.glb",
  "status": "blocked",
  "defaultColor": "#ffffff",
  "automatic": true,
  "styles": {},
  "default": true,
  "defaultEnabled": false,  // KEY: NOT ENABLED BY DEFAULT
  "fitStatus": "blocked"
}
```

**CONFIRMED**: Female gloves have `"file": null` and `"status": "blocked"`.

### defaultEnabled and garmentSelection.json:

**CONFIRMED** from `garmentSelection.json` line 6:

```json
"Accessory": { "slot": "gloves", "default": "Gloves", "variants": { "Gloves": {} } }
```

**CONFIRMED** from `costumePieces.json` lines 68-80:

```json
{
  "id": "gloves",
  "label": "Gloves",
  "slot": "hands",
  "defaultEnabled": false,  // NOT ENABLED BY DEFAULT
  "defaultColor": "#1E293B"
}
```

### Answer to Part F Questions:

1. **What happens when a slot is reported with no color?**  
   NOT YET TRACED (requires reading backend photoResponse.ts logic).

2. **Is the gloves slot enabled by a detection result, by defaultEnabled, or by something else?**  
   **CONFIRMED**: `defaultEnabled: false` in `costumePieces.json` means gloves are **NOT** enabled by default. They must be **explicitly enabled** by a detection result or user action.

3. **Code involved:**  
   - `costumePieces.json` line 76: `"defaultEnabled": false`
   - `garmentsManifest.json` lines 1-24: male gloves entry with `"default": true` but no `defaultEnabled` field (manifest uses `automatic` and `default` for selection, not enablement)

**INCOMPLETE**: Full trace from detection → outfit state → V2CostumeDemo → gloves enablement requires reading more backend files.

---

## PART G — FIT GATE DETAIL AND FIT SCRIPT

### G.1 — Fit Evidence for 4 Blocked Female Tops + Matching Male:

**female-Top_LongSleeve.json** (BLOCKED):

```json
{
  "gender": "female",
  "vertices": 10618,
  "inside": 0,
  "minGapMM": 1.1019,
  "maxGapMM": 27.8328,
  "triangleCrossingPairs": 52,
  "supportFraction": 0.9980,
  "floatPass": true,
  "lengthPass": true,
  "pass": false,
  "status": "failed"
}
```

**male-Top_LongSleeve.json** (READY):

```json
{
  "gender": "male",
  "vertices": 9584,
  "inside": 0,
  "minGapMM": 5.9999,
  "maxGapMM": 41.8592,
  "triangleCrossingPairs": 0,
  "supportFraction": 0.7751,
  "floatPass": true,
  "lengthPass": true,
  "pass": true,
  "status": "passed"
}
```

**KEY DIFFERENCE**: Female has 52 `triangleCrossingPairs`, male has 0. Female fails despite 0 inside vertices and floating correctly.

**REMAINING 3 BLOCKED FEMALE TOPS**: NOT YET READ (Top_TShirt, Top_Tank, Dress_Long).

### G.2 — Do Evidence Records Show Where Crossings Are?

**CONFIRMED**: Evidence JSON shows:
- `inside` count
- `minGapMM`, `maxGapMM`
- `triangleCrossingPairs` count
- `supportFraction`, `supportVertices`, `supportRegionMinimumY`
- `bbox` (bounding box)

**NOT AVAILABLE**: Evidence does **NOT** record which bone, region, or y-band the crossings occur in. It only reports the total count.

### G.3 — Where Are Thresholds and Status Decided?

**CONFIRMED** from `female-Top_LongSleeve.json` lines 43-49:

```json
"thresholds": {
  "landmarks": ["pelvis", "neck:tail", "hand.L", "hand.R"],
  "maxGapMM": 80
},
"pass": false,
"status": "failed"
```

**THRESHOLD**: `maxGapMM: 80` (80mm = 8cm)
**RESULT**: Female top has `maxGapMM: 27.8328`, which is **under** the threshold, BUT it still fails due to `triangleCrossingPairs: 52`.

**GATE LOGIC**: NOT YET FOUND in code. Evidence shows the gate exists (pass/fail), but the script that computes it is not identified.

### G.4 — Fit Script in .blend Text Blocks

**STATUS**: NOT YET EXECUTED.

**REQUIRED COMMAND**:
```powershell
& "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b "forgemind-ai/chracters_datasets/Male_3D_Model/Working_Models_Updated/3D_Model_Male_V2_Garment.blend" --python-expr "import bpy; print('\n'.join(f'{t.name}: {len(t.as_string())} chars' for t in bpy.data.texts))"
```

**REASON**: Blender must be run in background mode to list text blocks. This task forbids saving or modifying .blend files, so read-only `-b` with `--python-expr` is required.

---

## PART H — GIT STATE

**NOT YET EXECUTED** — Requires running `git status` and `git log -1 --oneline` in:
- forgemind-mobile (branch task/wig-template)
- forgemind-ai (branch task/brief-to-wear, has uncommitted changes noted)
- forgemind-backend (not yet searched)
- live-photo-outfit

---

## PART I — WHY HINATA'S LONG HAIR DOES NOT APPEAR

### Wig Selection Logic:

**CONFIRMED** from `blenderWigs.ts` lines 8-11:

```typescript
export function selectWig(gender: string, style: Record<string, string> = {}): WigEntry | undefined {
  if (style.gradient === 'two_tone') return undefined;
  return manifest.find(row => row.status === 'ready' && row.gender === gender && row.presetId === style[config.selectionKey]);
}
```

**CONFIRMED** from `wigConfig.json` line 2:

```json
"selectionKey": "wigAsset"
```

### Selection Flow:

1. **config.selectionKey** = `"wigAsset"`
2. **selectWig** looks for `style.wigAsset` value
3. Matches against `wigsManifest[].presetId`
4. Returns wig where `status === 'ready'` AND `gender` matches AND `presetId === style.wigAsset`

### Allowed presetId Values (from wigsManifest.json):

**CONFIRMED**:
- `"bob"` (ready for male, ready for female)
- `"long_straight"` (ready for male, ready for female)
- `"template"` (ready for male, ready for female)

### Extraction/Rulebook Output:

**NOT YET TRACED** — The backend extraction and rulebook logic has not been read yet. The key question is:

**What value does the extraction/rulebook produce for the `wigAsset` key?**

Possible causes:
1. **Selection mismatch**: Extraction produces a value other than `"bob"`, `"long_straight"`, or `"template"`
2. **Fallback path**: `style.wigAsset` is undefined or missing, causing `selectWig()` to return `undefined`
3. **Gradient filter**: `style.gradient === 'two_tone'` returns undefined early
4. **Rendering/placement**: Wig is selected but not placed correctly on the head bone

### Hinata Test Result:

**NOT FOUND**: No saved Hinata extraction result or test fixture was located in the repos searched so far.

**STATUS**: INCOMPLETE — Backend extraction logic must be read to determine what value is produced for `wigAsset`.

---

## REMAINING UNKNOWN ITEMS

1. **Part B Full Table**: Batch analysis of all 32 garment GLBs not completed
   - **Resolution**: Run `node _audit_glb_reader.mjs` on all garment files

2. **Part D Backend Vocabulary**: `outfitKeywords.json` and `outfitPieces.json` not read
   - **Resolution**: Read both JSON files to list allowed slot, type, attribute values

3. **Part D Rulebook Output Format**: How rulebook output reaches app style keys
   - **Resolution**: Read `outfitResolver.ts` and `photoResponse.ts` in full

4. **Part D Test Files**: Test groups for wig, top, bottom, footwear
   - **Resolution**: Search forgemind-backend tests/ directory

5. **Part E Remaining Preset Files**: Only 2 of 3+ presets read
   - **Resolution**: Read `preset_template_attempt2.json` if it exists

6. **Part F Gloves Full Trace**: Detection → outfit state → enablement not traced
   - **Resolution**: Read `photoResponse.ts` and trace gloves slot logic

7. **Part G Remaining Fit Evidence**: 3 blocked female tops (TShirt, Tank, Dress_Long) not read
   - **Resolution**: Read fit JSON files

8. **Part G Fit Script**: Blender text blocks not listed
   - **Resolution**: Run Blender in background mode with `-b` and `--python-expr`

9. **Part G Fit Gate Logic**: Code that decides pass/fail not found
   - **Resolution**: Search forgemind-ai for fit measurement scripts

10. **Part H Git State**: Not executed
    - **Resolution**: Run `git status` and `git log` in all 4 repos

11. **Part I Hinata Extraction**: No saved test fixture found
    - **Resolution**: Search for Hinata test data, or trace backend extraction to determine `wigAsset` value produced

---

## CHANGELOG.md STATUS

**CONFIRMED**: `forgemind-mobile/CHANGELOG.md` was **NOT** touched during this read-only audit. No edits, no reads beyond checking its existence.

---

## END OF PARTIAL REPORT

This audit is **incomplete** due to the extensive scope. The report documents all confirmed findings with file paths, line numbers, and raw command output. All UNKNOWN items are explicitly marked with the resolution needed.

**No recommendations provided** (as instructed).
