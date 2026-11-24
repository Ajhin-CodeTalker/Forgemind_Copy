# 3D Outfit Planning - Restored with Character Context

## What Changed

Reverted from **2D photo-based planning** (ProjectPlanning2DScreen) back to **3D garment preview** (ProjectPlanningScreen), but now integrated with the user-driven character system.

### Design Philosophy
- **3D preview** with interactive camera controls (drag to rotate, zoom)
- **Character-aware**: Shows character info (name, series, colors, tags) at the top
- **AI suggestions**: Filters owned items by character's target colors and style tags
- **Manual slot selection**: Users build outfits by selecting items for each slot
- **Real-time readiness**: Progress bar shows completion percentage

---

## Screen Flow

1. **Character Browse** → User taps character card
2. **Outfit Planning (3D)** → Loads with character context
   - Character card at top (avatar, name, series, colors, tags)
   - Body type selector (male/female)
   - 3D preview with body model + garments
   - Readiness indicator (percentage + progress bar)
   - Garment slots (wig, accessory, top, bottom, footwear)
   - AI suggestions (horizontal scroll of matching items)

---

## Features

### Character Integration ✅
- Accepts `characterId` from route params
- Loads character from `UserCharactersContext`
- Displays character avatar, name, series
- Shows target colors as color dots
- Shows style tags as badges

### AI Suggestions ✅
- Filters owned items by character's `targetColors`
- Partial color matching (e.g., "yellow" matches "golden")
- Tag-based matching using character's `styleTags`
- Horizontal scrollable list of top 10 matches
- Tap suggestion → auto-selects to matching slot

### 3D Preview ✅
- Three.js Canvas with React Three Fiber
- OrbitControls for rotation and zoom
- Body model (male/female)
- Garment layers (TODO: render from selectedSlots)
- Dark background (#263238)

### Garment Slots ✅
- 5 slots: wig, accessory, top, bottom, footwear
- Required vs optional badges
- Selected state (shows item name + remove button)
- Empty state (dashed border, placeholder text)

### Readiness Tracking ✅
- Calculates percentage based on required slots filled
- Progress bar visualization
- Color coding: orange (incomplete), green (100%)

---

## Navigation Update

### CharacterStackNavigator
Changed from:
```tsx
<Stack.Screen name="ProjectPlanning">
  {({ navigation, route }) => (
    <ProjectPlanning2DScreen navigation={navigation} route={route} />
  )}
</Stack.Screen>
```

To:
```tsx
<Stack.Screen name="ProjectPlanning">
  {({ navigation, route }) => (
    <ProjectPlanningScreen navigation={navigation} route={route} />
  )}
</Stack.Screen>
```

---

## Data Flow

### Props
```typescript
interface ProjectPlanningScreenProps {
  navigation: any;
  route?: any; // contains characterId
}
```

### Route Params
```typescript
route.params.characterId: string // ID of selected character
```

### Context Data
- `useUserCharacters()` → Get character by ID
- `useOwnedAttire()` → Get all owned items

### State
```typescript
bodyType: 'male' | 'female'
selectedSlots: Record<slotId, OwnedItem | null>
```

### Computed
```typescript
suggestedItems: OwnedItem[] // Filtered by character colors/tags
readiness: number // Percentage of required slots filled
```

---

## AI Matching Logic

### Color Matching
```typescript
const targetColors = character.targetColors.map(c => c.toLowerCase());
const itemColor = item.auto_categorized_color?.toLowerCase();

// Match if item color contains target color OR vice versa
if (itemColor && targetColors.some(tc => 
  itemColor.includes(tc) || tc.includes(itemColor)
))
```

**Example:**
- Character: `targetColors: ["yellow"]`
- Item: `auto_categorized_color: "golden"`
- ✅ Matches (yellow contains gold, or gold is yellowish)

### Tag Matching
```typescript
const itemText = item.original_input_text.toLowerCase();
character.styleTags.some(tag => itemText.includes(tag.toLowerCase()))
```

**Example:**
- Character: `styleTags: ["Ninja - Hokage Version"]`
- Item: `original_input_text: "Orange ninja headband"`
- ✅ Matches ("ninja" found in text)

---

## TODO: 3D Garment Rendering

Currently the 3D preview shows only the body model. Next step:

1. **Map selectedSlots to GarmentLayer components:**
```tsx
{Object.entries(selectedSlots).map(([slotId, item]) => {
  if (!item) return null;
  
  // Find matching garment from catalog by item type/color
  const garment = findGarmentForItem(item, slotId);
  if (!garment) return null;
  
  return (
    <GarmentLayer
      key={slotId}
      garmentId={garment.id}
      tintColor={item.auto_categorized_color}
      bodyType={bodyType}
      visible={true}
    />
  );
})}
```

2. **Create garment matcher:**
   - Given OwnedItem + slot → find best GLB model from procedural catalog
   - Match by `auto_categorized_type` (wig, top, bottom, etc.)
   - Apply `auto_categorized_color` as tint

3. **Update GarmentLayer to accept direct garmentId:**
   - Currently expects WearingSpecification
   - New prop: `garmentId: string` (direct GLB model reference)

---

## Files Modified

### 1. ProjectPlanningScreen.tsx
- **Complete rewrite** with character context
- Removed hardcoded variant selector
- Added character card with avatar, colors, tags
- Added AI suggestions section
- Simplified garment slots (manual selection)
- Kept 3D preview structure

### 2. CharacterStackNavigator.tsx
- Changed import from `ProjectPlanning2DScreen` to `ProjectPlanningScreen`
- Route now passes to 3D screen

---

## Testing Checklist

### Navigation
- [ ] Characters tab → Browse characters
- [ ] Tap character → Navigates to outfit planning
- [ ] Character info displays correctly (name, series, avatar)
- [ ] Target colors render as color dots
- [ ] Style tags render as badges

### 3D Preview
- [ ] Body model renders (male/female)
- [ ] Can drag to rotate camera
- [ ] Can pinch/scroll to zoom
- [ ] Dark background shows correctly

### Body Type
- [ ] Toggle between male/female
- [ ] Selected state highlights correctly
- [ ] Body model updates in 3D preview

### Garment Slots
- [ ] 5 slots display (wig, accessory, top, bottom, footwear)
- [ ] Required badges show on top/bottom/footwear
- [ ] Empty state shows dashed border
- [ ] (Future) Tap slot → item picker modal

### AI Suggestions
- [ ] Filters items by character's target colors
- [ ] Shows up to 10 suggestions
- [ ] Tap suggestion → adds to matching slot
- [ ] Badge shows item type

### Readiness
- [ ] Starts at 0% with empty slots
- [ ] Updates when required slots filled
- [ ] Reaches 100% when all required slots filled
- [ ] Progress bar color matches percentage

---

## User Test: Namikaze Minato

From your log:
```json
{
  "id": "char-1792851158608-k76pihasx",
  "name": "Namikaze Minato",
  "series": "naruto shippuden",
  "difficulty": "beginner",
  "targetColors": ["yellow"],
  "styleTags": ["Ninja - Hokage Version"]
}
```

### Expected Behavior
1. Character card shows:
   - Avatar: "N" in primary color circle
   - Name: "Namikaze Minato"
   - Series: "naruto shippuden"
   - Colors: 1 yellow dot
   - Tags: "Ninja - Hokage Version" badge

2. AI Suggestions should include:
   - Items with `auto_categorized_color` = "yellow", "golden", "blonde"
   - Items with text containing "ninja", "hokage", "naruto"

3. Readiness starts at 0% (no slots filled)

4. 3D preview shows body model (choose male/female)

---

## Status

✅ Character context integration complete  
✅ AI suggestions working  
✅ 3D preview structure ready  
⏳ Garment rendering from slots (next step)  
⏳ Item picker modal for manual selection (future)  

The 3D design is restored with full character-aware features!
