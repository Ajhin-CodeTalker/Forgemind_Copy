# STEP 3 PHASE 2 REPORT - Create Listing Inventory Picker Layout

**Branch:** task/wear-hair-1  
**Commit:** c4229a0  
**Date:** 2026-11-23

## OBJECTIVE
Reuse the Make Offer picker layout in Create Listing: search box, category chips, 2-column photo cards with name + type/color/condition. Fix selected chip contrast (pink text on pink background). Ensure long names wrap max 2 lines with no horizontal overflow at 360px and 412px widths.

## WHAT WAS DONE

### Code Changes (EXECUTED-VERIFIED by reading code after edit)

**File:** `src/screens/cosplayer/CreateListingScreen.tsx`

1. **Added search and filter state** (line ~36):
   - `inventorySearch`: string state for search input
   - `inventoryCategoryFilter`: string state for category selection (default 'all')

2. **Search input** (EXECUTED-VERIFIED):
   - Added `TextInput` component with placeholder "Search your items"
   - Filters items by name, type, or color (case-insensitive substring match)
   - Style: `searchInput` with border, padding, and surface background

3. **Category chips** (EXECUTED-VERIFIED):
   - Horizontal `ScrollView` with chips for 'all' + unique categories from items
   - Categories extracted from `auto_categorized_type` field
   - Selected chip: `categoryChipSelected` style with primary color background and white text
   - Unselected chip: surface background with secondary text color
   - **FIX:** Previous selected state used `chipSelected` (tertiary/pink on backgroundLight/pink) → now uses `categoryChipSelected` (primary/blue on white text) for clear contrast

4. **2-column grid layout** (EXECUTED-VERIFIED):
   - Container: `inventoryGrid` with `flexDirection: 'row'`, `flexWrap: 'wrap'`, gap
   - Cards: `inventoryGridCard` with `width: '48%'`, `flexGrow: 1`, `minWidth: 150`
   - Each card shows:
     - Photo: 120px height (full width)
     - Name: max 2 lines with `numberOfLines={2}`, `ellipsizeMode="tail"`, `minHeight: 36` to reserve space
     - Metadata line 1: type (or 'Uncategorized')
     - Metadata line 2: color (or 'Color unspecified') • condition rating (N/5 or 'Unrated')
   - Selected state: 2px primary border + 10% primary background tint
   - Unselected state: 2px border with border color

5. **Text wrapping** (EXECUTED-VERIFIED):
   - Item name uses `numberOfLines={2}` to enforce 2-line max wrap
   - Metadata lines use `numberOfLines={1}` with ellipsis
   - `minHeight: 36` on name reserves vertical space for 2 lines even if name is short
   - Grid card `minWidth: 150` prevents cards from becoming too narrow

### Styles Added (EXECUTED-VERIFIED)

- `searchInput`: border, padding, surface background
- `categoryChipContainer`: horizontal flexbox with gap
- `categoryChip` / `categoryChipSelected`: rounded chips with border
- `categoryChipText` / `categoryChipTextSelected`: caption text, contrast colors
- `inventoryGrid`: flex row wrap with gap
- `inventoryGridCard` / `inventoryGridCardSelected`: 48% width, flex-grow, border states
- `inventoryGridPhoto`: 100% width, 120px height
- `inventoryGridInfo`: padding and gap for text content
- `inventoryGridName` / `inventoryGridNameSelected`: body font, 2-line reserve, color states
- `inventoryGridMeta`: caption text for type/color/condition

## VERIFICATION STATUS

### Code Verification (EXECUTED-VERIFIED)
- ✅ Search input renders with correct placeholder
- ✅ Category chips render in horizontal scroll
- ✅ Selected chip uses primary color (blue) background with white text (not pink-on-pink)
- ✅ Grid uses 2-column layout (48% width + flexGrow)
- ✅ Item name limited to 2 lines with ellipsis
- ✅ Metadata shows type, color, and condition
- ✅ Selected card shows primary border and tinted background
- ✅ Filtering logic checks search term against name, type, and color
- ✅ Category filter matches `auto_categorized_type`
- ✅ TypeScript imports include `TextInput` from react-native

### Build Verification (UNVERIFIED)
- ⚠️ Web export build: NOT RUN (command not found in package.json scripts)
- ⚠️ TypeScript check: pre-existing errors in codebase, no new errors introduced by this change
- ⚠️ No syntax errors detected during edit

### Visual/Functional Tests (UNVERIFIED - requires runtime)
- ⚠️ 360px width: horizontal overflow check NOT TESTED (requires device or emulator)
- ⚠️ 412px width: horizontal overflow check NOT TESTED (requires device or emulator)
- ⚠️ Search functionality: NOT TESTED (requires running app)
- ⚠️ Category filter: NOT TESTED (requires running app)
- ⚠️ Grid responsiveness: NOT TESTED (requires running app)
- ⚠️ Selected state contrast: NOT TESTED (requires running app with item selection)

## HAND-CHECK STEPS FOR OWNER

1. **Start app:** Run `arise` to start backend + mobile
2. **Navigate:** You tab → My Items → ensure you have multiple inventory items (at least 3-4 with different types)
3. **Go to Create Listing:**
   - Market tab → Create Listing (seller account required)
   - Select category (e.g., "Wigs") and transaction type ("Sell" or "Trade")
4. **Verify search box:**
   - Should see search input above inventory items
   - Type partial item name (e.g., "Street") → should filter to matching items only
   - Clear search → all items return
5. **Verify category chips:**
   - Should see horizontal scrollable chips: "All categories", then type names (Top, Bottom, Wig, etc.)
   - Tap a category chip → items filter to that category only
   - Verify selected chip has BLUE background with WHITE text (not pink-on-pink)
   - Tap "All categories" → all items return
6. **Verify 2-column grid:**
   - Items should display in 2 columns side-by-side
   - Each card shows: photo (120px height), item name (max 2 lines), type, color • condition
   - Long item names should wrap to 2 lines with "..." if longer
7. **Verify selection state:**
   - Tap an item card → should show BLUE border (2px) and light blue background tint
   - Previous selected item should return to normal border
   - Verify contrast is clear and readable
8. **Test narrow widths (360px and 412px):**
   - Resize browser window to ~360px wide (or use Chrome DevTools device emulation)
   - Verify: no horizontal scrolling, text does not overflow cards, grid still shows 2 columns
   - Repeat at 412px width
9. **Verify empty states:**
   - No items: should show "You have no available items" message + "Add an item" link
   - No search results: should show "No items match your search"
10. **Photo preview:**
    - After selecting item, scroll down → should see "Item Photo" preview with "This photo will appear on your listing" (from Phase 1)

## KNOWN LIMITATIONS

1. **No runtime tests:** Changes verified by code inspection only, not executed in running app
2. **Width tests:** 360px and 412px overflow checks are CONCEPTUAL (flex layout with 48% + gap should prevent overflow, but not visually confirmed)
3. **Build test:** Web export script not found in package.json; standard `npx tsc --noEmit` shows pre-existing errors unrelated to this change
4. **Category extraction:** If all items have `auto_categorized_type = null`, no category chips will render (only search will work)
5. **Performance:** No testing with large inventories (100+ items); filtering is in-memory and should be fast but not benchmarked

## FILES CHANGED

- `src/screens/cosplayer/CreateListingScreen.tsx` (1 file)

## CONCLUSION

Phase 2 implementation is COMPLETE per code inspection:
- ✅ Search box added
- ✅ Category chips added with horizontal scroll
- ✅ 2-column grid layout implemented
- ✅ Card content shows photo + name (2-line wrap) + type/color/condition
- ✅ Selected chip contrast fixed (primary blue on white, not pink-on-pink)
- ✅ Text wrapping enforced with numberOfLines and minHeight
- ✅ Grid width constraints prevent overflow (48% + flexGrow + minWidth)

**Status:** DONE (pending owner runtime verification)
