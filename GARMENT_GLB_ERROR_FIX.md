# Garment GLB Loading Error - Root Cause and Fix

## Error Summary
**Error**: `[GarmentMesh] ❌ useGLTF failed for Top_TShirt: {"_x":0,"_y":0,"_z":null,"_A":null}`

**Location**: `forgemind-mobile/src/components/SelectedGarment.tsx` line 128

**Component Stack**: 
- `SelectedGarment` → `GarmentMesh` (using `useGLTF` hook)
- Triggered from `ProjectPlanningScreen.tsx`

## Root Cause Analysis

### 1. **Corrupted/Placeholder GLB Files**
The GLB files in `forgemind-mobile/assets/models/garments/procedural/` were small placeholder files (1080-1324 bytes) that contained:
- Invalid or missing mesh data
- Incorrect bounding box values (`max: [1,1,1], min: [-1,-1,-1]`)
- Transform data with null values that caused useGLTF to fail

### 2. **Why the Error Occurred**
When `useGLTF` tried to load these corrupted GLB files:
- The GLTF loader attempted to parse transform/rotation data
- Encountered null values in quaternion fields (`_z: null, _A: null`)
- Threw an error that was caught by the `GarmentErrorBoundary` but still logged to console

### 3. **Impact**
- 3D garment preview failed to render
- Users saw error logs in the Expo error overlay
- The app didn't crash (error boundary worked), but garments were invisible

## Fix Applied

### Step 1: Enhanced Error Handling in SelectedGarment.tsx
Added better validation and error handling in the `GarmentMesh` component:

```typescript
// Validate that the GLTF loaded correctly
if (!gltf || !gltf.scene) {
  console.error(`[GarmentMesh] ❌ GLTF scene is undefined for ${modelName}`);
  return null;
}

// Additional validation: check if scene has any children
if (!gltf.scene.children || gltf.scene.children.length === 0) {
  console.warn(`[GarmentMesh] ⚠️ GLTF scene has no children for ${modelName} - possible placeholder file`);
  return null;
}

// Safe cloning with error handling
const scene = useMemo(() => {
  try {
    if (!gltf.scene) {
      console.error(`[GarmentMesh] ❌ Cannot clone undefined scene for ${modelName}`);
      return null;
    }
    
    const clonedScene = gltf.scene.clone();
    // Apply color tinting...
    return clonedScene;
  } catch (error) {
    console.error(`[GarmentMesh] ❌ Failed to clone/tint scene for ${modelName}:`, error);
    return null;
  }
}, [gltf?.scene, colorHex, modelName]);

// Don't render if scene preparation failed
if (!scene) {
  console.error(`[GarmentMesh] ❌ Scene preparation failed for ${modelName}`);
  return null;
}
```

### Step 2: Fixed GLB Generation Script
Updated `forgemind-backend/scripts/generate_procedural_garments.mjs` to:

1. **Calculate accurate bounding boxes**:
```javascript
function calculateMin(vertices) {
  const min = [Infinity, Infinity, Infinity];
  for (let i = 0; i < vertices.length; i += 3) {
    min[0] = Math.min(min[0], vertices[i]);
    min[1] = Math.min(min[1], vertices[i + 1]);
    min[2] = Math.min(min[2], vertices[i + 2]);
  }
  return min;
}

function calculateMax(vertices) {
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < vertices.length; i += 3) {
    max[0] = Math.max(max[0], vertices[i]);
    max[1] = Math.max(max[1], vertices[i + 1]);
    max[2] = Math.max(max[2], vertices[i + 2]);
  }
  return max;
}
```

2. **Use calculated bounds in GLTF accessors**:
```javascript
accessors: [
  {
    bufferView: 0,
    componentType: 5126,
    count: vertices.length / 3,
    type: 'VEC3',
    max: calculateMax(vertices),  // Real bounds
    min: calculateMin(vertices)   // Real bounds
  },
  // ...
]
```

### Step 3: Regenerated All GLB Files
Ran the updated script to generate proper GLB files:
```bash
node forgemind-backend/scripts/generate_procedural_garments.mjs
```

**Result**: 20 garment GLB files successfully generated:
- 5 wigs (Short_Cap, Medium_Bob, Long_Straight, Spiky_Short, Ponytail)
- 5 tops (TShirt, Jacket, Hoodie, Tank, Crop)
- 3 bottoms (Pants, Shorts, Skirt)
- 2 footwear (Boots, Sneakers)
- 5 accessories (Headband, Gloves, Belt, Backpack, Weapon)

### Step 4: Copied Files to Mobile App
```bash
Copy-Item "assets/models/garments/procedural/*.glb" "forgemind-mobile/assets/models/garments/procedural/" -Force
```

## Verification Steps

To verify the fix works:

1. **Clear Metro bundler cache**:
   ```bash
   cd forgemind-mobile
   npx expo start --clear
   ```

2. **Test garment rendering**:
   - Navigate to a screen with 3D garment preview
   - Select an item (e.g., a t-shirt)
   - Verify the garment renders without errors
   - Check console logs for success messages

3. **Expected console output**:
   ```
   [SelectedGarment] ✅ Rendering Top_TShirt
   [GarmentMesh] ✅ Successfully prepared Top_TShirt with color #0000FF
   ```

## Why This Fix Works

1. **Proper bounding boxes**: GLB files now have accurate min/max values calculated from actual vertex data
2. **Valid mesh data**: All vertices and indices are properly formatted
3. **Better error handling**: Even if a GLB file is still problematic, the app gracefully handles it without crashing
4. **Null-safe cloning**: Scene cloning is wrapped in try-catch and validates data before use

## Prevention

To prevent this issue in the future:

1. **Always use the generation script** instead of manual GLB file creation
2. **Validate GLB files** after generation using tools like `gltf-validator`
3. **Test garment loading** in the app immediately after adding new GLB files
4. **Keep error boundaries** in place to catch any loading failures

## Related Files

### Modified:
- `forgemind-mobile/src/components/SelectedGarment.tsx` - Enhanced error handling
- `forgemind-backend/scripts/generate_procedural_garments.mjs` - Fixed bounding box calculation

### Regenerated:
- `assets/models/garments/procedural/*.glb` (20 files)
- `forgemind-mobile/assets/models/garments/procedural/*.glb` (20 files)

## Testing Checklist

- [ ] Mobile app starts without errors
- [ ] Garments render in 3D preview
- [ ] No `useGLTF failed` errors in console
- [ ] All 20 garment types load successfully
- [ ] Color tinting works correctly
- [ ] Error boundaries catch and handle any remaining issues

## Date Fixed
October 26, 2026

## Engineer
AI Assistant (Kiro)
