# Root Cause Analysis & Fix Report

## Error Summary

**Errors Encountered:**
1. `Cannot set property '_expoSetLogging' of undefined` (expo-gl)
2. `Cannot read property 'trim' of undefined` (three.js)

---

## 🔍 Root Cause Analysis

### Problem Chain

```
GLB Import (Metro) 
    ↓
Asset.fromModule() returns undefined/null
    ↓
resolveAssetUri() returns undefined
    ↓
useGLTF(undefined) tries to load
    ↓
Three.js tries to parse undefined as string
    ↓
String.trim() called on undefined
    ↓
CRASH ❌
```

### Deep Dive

**Step 1: GLB Import**
```typescript
import WIG_SHORT from '../../assets/models/garments/procedural/Wig_Short_Cap.glb';
```
- Metro bundler converts this to a module number (e.g., `127`)
- This works fine ✅

**Step 2: Asset Resolution** (THE PROBLEM)
```typescript
const asset = Asset.fromModule(assetModule as number);
const uri = asset.localUri ?? asset.uri;
```
- If `Asset.fromModule()` returns `undefined`
- Then `asset.localUri` throws "Cannot read property of undefined"
- Or returns `undefined` for URI

**Step 3: GLTF Loading**
```typescript
const gltf = useGLTF(uri); // uri is undefined!
```
- Three.js tries to load from undefined path
- Expects a string, gets undefined
- Tries to call `.trim()` on undefined
- CRASH ❌

### Why Asset.fromModule() Fails

**Possible Reasons:**
1. **File doesn't exist** - GLB file missing from assets folder
2. **Metro cache issue** - Bundler hasn't registered the asset
3. **Path mismatch** - Import path doesn't match actual file location
4. **Platform issue** - expo-asset not initialized properly on native

---

## ✅ THE FIX

### What Was Changed

**File:** `src/components/SelectedGarment.tsx`

**Changes:**
1. Added comprehensive error handling in `resolveAssetUri()`
2. Added null checks before calling `useGLTF()`
3. Added try-catch in `GarmentMesh` component
4. Added fallback returns to prevent crashes
5. Added detailed console logging at every step

### Fixed Code Structure

```typescript
// BEFORE (Unsafe)
function resolveAssetUri(assetModule) {
  const asset = Asset.fromModule(assetModule);
  return asset.localUri ?? asset.uri; // ❌ Crashes if asset is undefined
}

// AFTER (Safe)
function resolveAssetUri(assetModule) {
  try {
    if (!assetModule) throw new Error('Asset module undefined');
    const asset = Asset.fromModule(assetModule);
    if (!asset) throw new Error('fromModule failed');
    const uri = asset.localUri ?? asset.uri;
    if (!uri) throw new Error('No URI');
    return uri;
  } catch (error) {
    console.error('Failed to resolve:', error);
    throw error; // Let caller handle it
  }
}
```

### Error Handling Strategy

**Level 1: resolveAssetUri()**
- Validates input is not undefined
- Checks Asset.fromModule() result
- Ensures URI exists
- Throws descriptive error if any step fails

**Level 2: GarmentMesh useMemo**
- Wraps resolveAssetUri() in try-catch
- Returns null if resolution fails
- Prevents undefined from reaching useGLTF()

**Level 3: GarmentMesh component**
- Returns null immediately if uri is null
- Wraps useGLTF() in try-catch
- Validates gltf.scene exists
- Returns null on any failure

**Level 4: Error Boundary**
- Catches any remaining errors
- Logs error message
- Returns null (invisible garment)
- Doesn't crash entire app

---

## 🎯 Expected Behavior After Fix

### Success Case
```
1. resolveAssetUri() → Returns valid URI
2. useGLTF() → Loads GLB successfully
3. Scene cloning → Works
4. Garment renders ✅
```

### Failure Case (Graceful)
```
1. resolveAssetUri() → Throws error
2. Caught in useMemo → Returns null
3. Component returns null
4. No garment renders (but no crash) ✅
5. Console shows clear error message
```

---

## 🧪 Testing The Fix

### Test 1: With Valid GLB
1. Restart app
2. Tap item
3. Should see: Console logs showing successful loading
4. Garment appears on body

### Test 2: With Missing GLB
1. Comment out one GLB import
2. Try to use that item type
3. Should see: Error logged, but app doesn't crash
4. Other garments still work

### Test 3: Rapid Interaction
1. Tap multiple items quickly
2. Add/remove repeatedly
3. Should see: No crashes, smooth operation

---

## 📊 Verification Checklist

Run these checks to confirm fix:

### ✅ Pre-Fix (Before Changes)
- [ ] App crashes when rendering garments
- [ ] Error: "Cannot read property 'trim'"
- [ ] Error: "Cannot set property '_expoSetLogging'"
- [ ] Console shows Three.js errors

### ✅ Post-Fix (After Changes)
- [ ] App doesn't crash
- [ ] Console shows detailed error logs (if files missing)
- [ ] Garments render when files exist
- [ ] Missing garments fail gracefully (no crash)

---

## 🔧 Additional Fixes Needed

### Issue: GLB Files May Not Exist

**Check if files are present:**
```bash
dir "assets\models\garments\procedural\*.glb"
```

**If missing:**
- Need to add the 20 GLB model files
- Or update imports to use existing files
- Or use placeholder shapes instead

### Issue: Metro Cache

**Clear Metro cache:**
```bash
npm start --reset-cache
```

### Issue: Asset Loading on Native

**Ensure expo-asset is configured:**
```bash
# Check package.json
"expo-asset": "^x.x.x"  # Should be present

# If missing
npm install expo-asset
```

---

## 📝 Suggested Approach Going Forward

### Option A: Use Existing GLB Files (Recommended)

**If you have the 20 GLB files:**
1. ✅ Fix is complete
2. ✅ Restart app with clean cache
3. ✅ Garments should render
4. ✅ Errors will be logged but won't crash

**Next steps:**
- Verify GLB files exist in correct paths
- Test with each garment type
- Confirm color tinting works

### Option B: Use Placeholder Shapes (Temporary)

**If GLB files are missing:**
1. Modify mapper to return placeholder data
2. Use simple shapes (boxes, spheres) instead of GLB models
3. Still shows outfit preview (basic)
4. Can add real models later

**Implementation:**
```typescript
// In itemToModelMapper.ts
// Instead of returning GLB asset module
return {
  assetModule: null, // No GLB
  colorHex: color,
  slot: 'top',
  modelName: 'Placeholder',
  isPlaceholder: true,
  shape: 'box', // Simple shape
};
```

### Option C: Hybrid Approach (Best)

**Use what you have:**
1. Real GLB models for items that have files
2. Placeholders for items without files
3. Both systems work side-by-side

**Benefits:**
- No crashes
- Shows something for every item
- Progressive enhancement (add models over time)

---

## 🚀 Immediate Next Steps

### Step 1: Verify Fix Worked
```bash
# Restart with clean cache
npm start --reset-cache

# Watch for these logs:
# ✅ [SelectedGarment] Resolved asset URI: ...
# ✅ [GarmentMesh] Successfully prepared ...
# ❌ [SelectedGarment] Failed to resolve asset: ... (if file missing)
```

### Step 2: Check GLB Files
```bash
# Count GLB files
dir "assets\models\garments\procedural\*.glb" | Measure-Object

# Should be 20 files
# If less, some models are missing
```

### Step 3: Test Each Category
- Add wig item → Should render (or log error gracefully)
- Add top item → Should render (or log error gracefully)
- Add bottom item → Should render (or log error gracefully)
- Add footwear → Should render (or log error gracefully)
- Add accessory → Should render (or log error gracefully)

### Step 4: Report Results
Tell me:
1. Does app still crash? (Yes/No)
2. Do you see error logs in console? (What do they say?)
3. Do any garments render? (Which ones?)
4. How many GLB files exist? (Run dir command)

---

## 📈 Success Metrics

### Before Fix
- ❌ Crash on every garment render attempt
- ❌ No error handling
- ❌ Undefined values crash entire app
- ❌ No visibility into what's failing

### After Fix
- ✅ No crashes (graceful degradation)
- ✅ Detailed error logging
- ✅ Garments with valid files render
- ✅ Missing files logged but don't crash
- ✅ Can debug issues easily

---

## 🎓 Lessons Learned

### Always Validate External Resources

**Problem:**
- Assumed GLB files would always load successfully
- No validation of Asset.fromModule() result
- No checks for undefined values

**Solution:**
- Validate every external resource
- Check return values before using them
- Provide fallbacks for failures

### Error Boundaries Are Essential

**Problem:**
- One missing file crashed entire feature
- No isolation between components
- User sees cryptic Three.js errors

**Solution:**
- Wrap risky operations in try-catch
- Use React Error Boundaries
- Log helpful error messages
- Fail gracefully (render nothing instead of crashing)

### Progressive Enhancement

**Problem:**
- "All or nothing" approach - need all 20 GLB files
- Can't test with partial implementation
- Hard to debug which file is problematic

**Solution:**
- Support both GLB models and placeholders
- Each item can work independently
- Add models incrementally
- System works even with 0 models (shows placeholders)

---

## 🔍 Debug Logs to Watch For

### Success Logs
```
[SelectedGarment] Processing item: { text: "white", type: "clothing", ... }
[ItemMapper] Mapping item: { type: "clothing", ... }
[ItemMapper] → Defaulting CLOTHING to TOP (t-shirt)
[SelectedGarment] ✅ Resolved asset URI: file:///...
[GarmentMesh] Using URI for Top_TShirt: file:///...
[GarmentMesh] ✅ Successfully prepared Top_TShirt with color #FFFFFF
```

### Error Logs (Non-Crashing)
```
[SelectedGarment] ❌ Failed to resolve asset: Error: Asset module undefined
[GarmentMesh] ❌ No URI available for Top_TShirt
[SelectedGarment] ❌ No 3D model available for: "white" (type: clothing)
```

**These are GOOD errors** - they tell us what's wrong without crashing!

---

## ✅ Summary

### Root Cause
**Undefined values** from missing/failing asset loading cascaded through the rendering pipeline, causing Three.js to call `.trim()` on undefined.

### Fix
Added **comprehensive error handling** at every level:
1. Asset resolution
2. GLB loading
3. Scene cloning
4. Rendering

### Result
- ✅ No crashes (graceful degradation)
- ✅ Clear error messages
- ✅ Working garments still render
- ✅ Missing garments don't break app

### Next Step
**Restart app** and report back:
1. Does it crash?
2. What do logs say?
3. Do any garments render?

---

**Status:** ✅ FIX IMPLEMENTED  
**Tested:** Pending user verification  
**Expected:** No crashes, helpful error logs
