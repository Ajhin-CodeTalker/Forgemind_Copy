# 3D Garment Rendering - Debug Guide

## Current Status: DEBUGGING

The garment rendering code is in place but not working yet. Let's debug step by step.

---

## Step 1: Restart App with Logging

```bash
# Stop Metro (Ctrl+C)
# Start with clean cache
npm start --reset-cache
```

**Watch your terminal carefully** for console logs!

---

## Step 2: Navigate & Select Item

1. Open app
2. Go to **Characters** → Tap character
3. **Outfit Planning** screen opens
4. Scroll down to **"Your Items"**
5. **Tap any item** (like your "white" item)

---

## Step 3: Check Console Logs

You should see logs like this in your Metro terminal:

```
[ProjectPlanning] Rendering slot top: {
  text: "white",
  type: "clothing"
}

[SelectedGarment] Processing item: {
  text: "white",
  type: "clothing",
  color: "white",
  attire_id: "..."
}

[ItemMapper] Mapping item: {
  type: "clothing",
  text: "white",
  color: "white"
}

[ItemMapper] → Defaulting CLOTHING to TOP (t-shirt)

[SelectedGarment] Mapping result: {
  modelName: "Top_TShirt",
  colorHex: "#FFFFFF",
  slot: "top"
}

[SelectedGarment] ✅ Rendering Top_TShirt
```

---

## What Each Log Means

### ✅ Good Logs

**`[ProjectPlanning] Rendering slot top`**
- Means: Item was added to selectedSlots
- Item data is being passed to SelectedGarment

**`[ItemMapper] → Detected as TOP`**
- Means: Mapper recognized the item type
- Will try to find a matching 3D model

**`[SelectedGarment] ✅ Rendering Top_TShirt`**
- Means: 3D model found and rendering started
- Should appear on body in ~1 second

### ❌ Bad Logs

**`[ItemMapper] ❌ No 3D model for type "..."`**
- Means: Item type not recognized
- Need to add mapping for this type

**`[SelectedGarment] ❌ No 3D model available`**
- Means: Mapper returned null
- Item type or category not supported

**`[SelectedGarment] Failed to load garment`**
- Means: GLB file missing or import error
- Check file exists in assets/models/garments/procedural/

---

## Step 4: What to Report

Please copy and send me:

1. **All console logs** from when you tap the item
2. **Screenshot** of the item in "Your Items" (we can already see this)
3. **Item details:**
   - What's the `original_input_text`? ("white", "white wig", etc.?)
   - What's the `auto_categorized_type`? ("clothing", "wig", "top"?)
   - What's the `auto_categorized_color`? ("white"?)

---

## Common Issues & Fixes

### Issue 1: No Logs Appear

**Problem:** Code not running at all

**Fixes:**
1. Restart Metro: `npm start --reset-cache`
2. Reload app: Shake device → Reload
3. Check for TypeScript errors in terminal

### Issue 2: Logs Show "No 3D model"

**Problem:** Item type not recognized

**Example Log:**
```
[ItemMapper] ❌ No 3D model for type "clothing": white
```

**Fix:** Item type "clothing" is too generic. We need to know:
- Is it a wig? → Add "wig" keyword to item name
- Is it a top? → Add "shirt" keyword to item name
- Is it bottom? → Add "pants" keyword to item name

**Or:** Update your item's `auto_categorized_type` from "clothing" to specific type

### Issue 3: Logs Show "Rendering" but Nothing Appears

**Problem:** GLB file issue

**Fixes:**
1. Check file exists:
   ```bash
   dir "assets\models\garments\procedural\Top_TShirt.glb"
   ```

2. Check file size (should be > 10KB):
   ```bash
   Get-ChildItem "assets\models\garments\procedural\*.glb"
   ```

3. Try different item to see if any work

### Issue 4: App Crashes

**Problem:** Import error or syntax error

**Check terminal for:**
- `Cannot find module`
- `Unexpected token`
- TypeScript errors

---

## Quick Test Script

Add this to test if mapper works:

```typescript
// In ProjectPlanningScreen, add after useOwnedAttire:

useEffect(() => {
  if (ownedItems.length > 0) {
    const testItem = ownedItems[0];
    console.log('=== MAPPER TEST ===');
    console.log('Testing item:', testItem.original_input_text);
    console.log('Type:', testItem.auto_categorized_type);
    console.log('Color:', testItem.auto_categorized_color);
    
    // Test mapper directly
    const model = mapItemToGarmentModel(testItem, bodyType);
    console.log('Mapper result:', model);
    console.log('=== END TEST ===');
  }
}, [ownedItems, bodyType]);
```

**Note:** Need to import mapItemToGarmentModel first:
```typescript
import { mapItemToGarmentModel } from '../../utils/itemToModelMapper';
```

---

## Expected Item Data Structure

Your items should have:

```typescript
{
  attire_id: "item-xxx",
  original_input_text: "white wig",  // ← Description
  auto_categorized_type: "wig",      // ← TYPE (important!)
  auto_categorized_color: "white",   // ← Color name
  photo_urls: ["data:image/..."],
  // ... other fields
}
```

**Problem:** If `auto_categorized_type` is "clothing" (too generic), mapper doesn't know what to render.

**Solution:** Either:
1. Update item type to be specific ("wig", "top", "bottom", etc.)
2. Add keywords to `original_input_text` ("white wig", "red shirt", etc.)
3. Update mapper to handle "clothing" better (we just did this)

---

## Next Steps

1. **Restart app** with logging
2. **Tap item** and watch console
3. **Copy all logs** and send to me
4. I'll diagnose and fix the exact issue

---

## Files to Check

If you want to verify files are correct:

### 1. Check GLB files exist:
```bash
dir "assets\models\garments\procedural\"
```

Should show 20 files:
- 5 wigs (Wig_*.glb)
- 5 tops (Top_*.glb)
- 3 bottoms (Bottom_*.glb)
- 2 footwear (Footwear_*.glb)
- 5 accessories (Accessory_*.glb)

### 2. Check imports in mapper:
```bash
# First few lines should import GLB files
type "src\utils\itemToModelMapper.ts" | Select-String -Pattern "import.*glb"
```

### 3. Check SelectedGarment exists:
```bash
dir "src\components\SelectedGarment.tsx"
```

---

## Debug Mode ON

With the changes I just made, you'll now see **detailed logs** showing:
- What item was tapped
- What type it has
- What model was chosen
- Whether rendering started

**Ready to test again!** Restart app and watch the logs carefully.
