# Model V2 Migration Guide

**Date:** October 28, 2026  
**Purpose:** Switch from V1 to V2 body models for garment wearing system

---

## Overview

We are migrating from the original body models to V2 models:
- **Female:** `3D_Model_Female_V2.blend` → `3D_Model_Female.glb`
- **Male:** `3D_Model_Male_V2.blend` → `3D_Model_Male.glb`

The V2 models will replace the existing GLB files while keeping the same filenames to maintain compatibility with existing code.

---

## Step 1: Export V2 Models from Blender

### Female Model Export

1. **Open Blender** and load:
   ```
   forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.blend
   ```

2. **Prepare for Export:**
   - Select the body mesh object (usually named "Body" or similar)
   - Ensure the armature is included if rigged
   - Go to `Object > Apply > All Transforms` (Ctrl+A → All Transforms)
   - Verify the object is at world origin (0, 0, 0)

3. **Export Settings:**
   - `File > Export > glTF 2.0 (.glb)`
   - **Format:** glTF Binary (.glb)
   - **Include:**
     - ☑ Selected Objects (or ensure only body + armature are visible)
     - ☑ Apply Modifiers
     - ☑ Materials: Export
     - ☐ Animations (uncheck if no animations needed)
     - ☐ Cameras (uncheck)
     - ☐ Lights (uncheck)
   - **Transform:**
     - ☑ +Y Up (glTF standard)
   - **Geometry:**
     - ☑ Apply Modifiers
     - ☑ Normals
   - **Compression:** Level 6 (optional, reduces file size)

4. **Save As:**
   ```
   forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.glb
   ```

### Male Model Export

1. **Open Blender** and load:
   ```
   forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.blend
   ```

2. Follow the same export process as Female model

3. **Save As:**
   ```
   forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.glb
   ```

---

## Step 2: Backup Old Models

Before replacing, backup the V1 models:

```powershell
# Backup Female V1
Copy-Item "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female.glb" "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V1_backup.glb"
Copy-Item "forgemind-mobile\assets\models\3D_Model_Female.glb" "forgemind-mobile\assets\models\3D_Model_Female_V1_backup.glb"

# Backup Male V1
Copy-Item "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male.glb" "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V1_backup.glb"
Copy-Item "forgemind-mobile\assets\models\3D_Model_Male.glb" "forgemind-mobile\assets\models\3D_Model_Male_V1_backup.glb"
```

---

## Step 3: Replace GLB Files

After exporting V2 models, replace the existing files:

```powershell
# Replace Female model
Copy-Item "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.glb" "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female.glb" -Force
Copy-Item "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.glb" "forgemind-mobile\assets\models\3D_Model_Female.glb" -Force

# Replace Male model
Copy-Item "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.glb" "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male.glb" -Force
Copy-Item "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.glb" "forgemind-mobile\assets\models\3D_Model_Male.glb" -Force
```

**Why we keep the same filename:**
- All code references `3D_Model_Male.glb` and `3D_Model_Female.glb`
- No code changes needed if we overwrite with same name
- Asset imports in React Native use static paths

---

## Step 4: Verify Model Properties

Run the inspection script to verify V2 models match expected properties:

```powershell
cd forgemind-mobile
node scripts/glb_inspect.js
```

**Expected output:**
- Triangle count (ideally <20k per model)
- Bounding box dimensions (~1.9 units tall)
- Joint count (706-707 Rigify bones)
- Material count
- File size (<2MB per model)

**Check for breaking changes:**
- Bone names must match V1 (any garments rigged to specific bones depend on this)
- Bounding box should be similar (garments positioned relative to body center)
- Up axis must be +Y (glTF standard)

---

## Step 5: Test with Existing Garments

### Visual Test
1. Start the app: `npm start`
2. Navigate to the 3D preview/wearing screen
3. Load each existing garment on both body types
4. Verify:
   - Body renders correctly
   - Garments position correctly on body
   - No z-fighting or clipping issues
   - Proportions look correct

### Automated Test (if available)
```powershell
npm test -- --grep "3D.*garment"
```

---

## Step 6: Update Existing Garments (If Needed)

If V2 models have significantly different proportions:

1. **Re-import V2 body into Blender**
   ```
   File > Import > glTF 2.0 > 3D_Model_Female.glb (or Male)
   ```

2. **Load existing garment blend file**

3. **Adjust garment fit** if body proportions changed

4. **Re-export garment** with same settings as before

5. **Test in app** to verify fit

---

## Step 7: Update Documentation

Files to update with V2 references:
- ✅ This migration guide
- `3D_Model_integration.md` - Update model descriptions
- `GARMENT_SPEC.md` - Update measurements table if bounding box changed
- `forgemind-mobile/CHANGELOG.md` - Log the V2 migration

---

## Rollback Plan

If V2 models cause issues:

```powershell
# Restore V1 backups
Copy-Item "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V1_backup.glb" "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female.glb" -Force
Copy-Item "forgemind-mobile\assets\models\3D_Model_Female_V1_backup.glb" "forgemind-mobile\assets\models\3D_Model_Female.glb" -Force

Copy-Item "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V1_backup.glb" "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male.glb" -Force
Copy-Item "forgemind-mobile\assets\models\3D_Model_Male_V1_backup.glb" "forgemind-mobile\assets\models\3D_Model_Male.glb" -Force
```

---

## Known Considerations

### Bone Naming
If V2 models have different bone names than V1, any rigged garments will break. Solution:
1. Check bone names with inspection script
2. If different, either:
   - Rename bones in V2 to match V1 (preferred)
   - OR re-weight all garments to new bone names (time-consuming)

### Proportions
If body proportions changed significantly (height, width, depth):
1. Existing garments may not fit correctly
2. May need to adjust garment scale or position
3. Update `GARMENT_SPEC.md` measurement table

### Materials
If V2 models have different material setup:
1. Existing shader/material code may need updates
2. Check `BodyModel.tsx` for material handling

---

## Checklist

Before considering migration complete:

- [ ] V2 Female model exported to GLB
- [ ] V2 Male model exported to GLB
- [ ] V1 models backed up
- [ ] V2 GLB files copied to both locations (AI dataset + mobile assets)
- [ ] Inspection script run and verified
- [ ] App started and bodies render correctly
- [ ] Existing garments tested on both bodies
- [ ] No console errors related to 3D rendering
- [ ] Documentation updated
- [ ] CHANGELOG entry added

---

## Next Steps After Migration

1. **Create new garments** using V2 bodies as reference
2. **Update garment templates** if body proportions changed
3. **Test thoroughly** on both iOS and Android
4. **Update any AI/ML pipelines** that reference body models
