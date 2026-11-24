# V2 Model Migration — Quick Start

**Goal:** Switch to improved V2 body models for garment wearing

---

## ⚡ Quick Steps

### 1. Export V2 Models in Blender

**Female Model:**
```
Open: forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.blend
File > Export > glTF 2.0 (.glb)
Settings:
  - Format: glTF Binary (.glb) ✓
  - Selected Objects ✓
  - +Y Up ✓
  - Apply Modifiers ✓
Save as: 3D_Model_Female_V2.glb (same folder)
```

**Male Model:**
```
Open: forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.blend
File > Export > glTF 2.0 (.glb)
(Same settings as Female)
Save as: 3D_Model_Male_V2.glb (same folder)
```

### 2. Run Migration Script

```powershell
# From project root
.\migrate-to-v2-models.ps1
```

This will:
- ✅ Backup V1 models automatically
- ✅ Copy V2 to both AI dataset and mobile assets
- ✅ Prompt for confirmation before changes

### 3. Verify

```powershell
cd forgemind-mobile
node scripts/glb_inspect.js
```

Check output for:
- File sizes (~1-2MB each)
- Triangle counts (~20k)
- Bounding boxes (~1.9 units tall)

### 4. Test

```powershell
npm start
```

In app:
- Navigate to 3D preview
- Load existing garments on both bodies
- Verify fit and positioning

---

## 🔄 Rollback If Needed

```powershell
.\migrate-to-v2-models.ps1 -Rollback
```

---

## 📚 Full Documentation

See `MODEL_V2_MIGRATION_GUIDE.md` for complete details

---

## ✅ Success Checklist

- [ ] Exported Female V2 to GLB
- [ ] Exported Male V2 to GLB
- [ ] Ran migration script successfully
- [ ] Verified with inspection script
- [ ] App renders V2 bodies correctly
- [ ] Existing garments still fit properly
- [ ] No console errors

---

**Current Model Paths:**

V2 Blender Sources:
```
forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.blend
forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.blend
```

Active GLB Files (after migration):
```
forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female.glb
forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male.glb
forgemind-mobile\assets\models\3D_Model_Female.glb
forgemind-mobile\assets\models\3D_Model_Male.glb
```

V1 Backups (auto-created):
```
*_V1_backup.glb (in same folders)
```
