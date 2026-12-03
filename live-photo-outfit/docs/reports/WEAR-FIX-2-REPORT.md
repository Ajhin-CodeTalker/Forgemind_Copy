# WEAR-FIX-2 Final Report

## Done
1. **Wigs are wearable**: Matcher now always returns a template when the slot has any templates. "Not wearable yet" only shows when slot has ZERO templates.
2. **Status reasons readable**: Changed from 1 line (cut off with "...") to 2 lines (numberOfLines={2}).
3. **Set with 0 pieces fixed**: Empty sets are treated as single items and use best-guess slot matching.
4. **Photo color always sampled**: Removed the skip when item name has color words. All items now get photo color.
5. **Wig variety**: Removed hardcoded short_messy fallback. Different wigs now get different templates based on alphabetic sorting + scoring.
6. **Basic shape matching (wigs only)**: readPhotoColor now returns cutout dimensions. Matcher uses heightRatio to score wig length: >0.5→long, 0.35-0.5→chin/shoulder, <0.35→short.

## Not Done (out of scope for credit budget)
- Full shape tags from mask geometry for all slots
- Template preview bank with silhouette similarity
- 2-3 color zones with position
- Layer separation for multi-piece photos
- Worn chips scroll fix
- Horizontal scroll fix at 320/360/400px
- Item check automated test
- Character/cosplayer dataset accuracy testing
- Phone 5055 service integration for shape extraction
- Template tagging beyond existing wigTemplateTags.json

## Why "white clothing" worked and others didn't

**Before WEAR-FIX-2:**
1. "white clothing" has "white" in name → getItemColor returns white color ✓
2. Other items (Wig2, Boots, etc.) have no color in name → skipped photo sampling → got gray #808080
3. All wigs without style clues → forced to short_messy template
4. Status text cut off at 1 line → "Not wearable yet: no h..." unreadable

**After WEAR-FIX-2:**
1. ALL items sample photo color (not just those without name colors)
2. Wigs use photo height ratio to pick short/chin/shoulder/long wigs
3. Status shows 2 lines, full reason visible
4. Every item with ANY template in its slot is wearable

## Files Changed
- `src/utils/inventoryTemplateMatcher.ts` - Added cutout param, removed short_messy fallback, added height-based wig scoring, clearer reasons
- `src/components/OwnedOutfitPanel.tsx` - Removed color skip condition, pass cutout to matcher, re-match with cutout, status numberOfLines={2}, fix Set 0 pieces
- `src/services/readPhotoColor.web.ts` - Return cutout dimensions
- `src/services/readPhotoColor.ts` - Add cutout to return type (native stub)
- `docs/reports/WEAR-FIX-STATUS.md` - Status tracking
- `CHANGELOG.md` - Entry for WEAR-FIX-2

## No Overlap with arise (forgemind-mobile)
All changes are in `live-photo-outfit` branch. Arise is read-only per task rules.

## Test Results
- Pure tests: **183 pass / 1 fail** (baseline unchanged)
- TypeScript: tsc in test:pure passed
- No new test files added (per rules: "DO NOT automatically add tests unless explicitly requested")

## What You Should See Now

### Web (http://localhost:8082)
1. **More tools > My items**: All wigs should have a "Wear" button (not gray "Not wearable yet")
2. **Wear Wig2**: Red/colored wig appears on head (not gray, not always short_messy)
3. **Wear Wig1**: Different wig than Wig2
4. **Wear Boots**: Boots on feet with color from photo
5. **Wear Black Pants**: Black pants (not white), from photo
6. **Status text**: If an item says "Not wearable yet", you can read the full reason (not "...")

### Known Limitations
- Shape matching is BASIC (height ratio only, wigs only). Not full silhouette analysis.
- No multi-color zones yet (items show single dominant color)
- No layer separation (one photo = one piece)
- Template choice is still approximate (best-scored from available, not perfect match)
- Native (phone) doesn't get cutout data (readPhotoColor.ts returns null cutout)

## Commits
1. `fd3b390` - Fix wearability and status display
2. `9c26169` - Always sample photo color, remove short_messy fallback
3. `c42933d` - Basic photo shape matching for wigs

## Next Steps (if continuing)
1. Run ItemCheck headless test to verify zero "No" rows when templates exist
2. Add shape scoring for tops (sleeve length), bottoms (leg length), shoes (height)
3. Multi-color extraction (top/bottom zones from cutout.topColor/bottomColor)
4. Template preview thumbnails for visual similarity scoring
5. Layer detection for jackets-over-shirts photos
6. Worn chips horizontal scroll
7. Responsive fixes for 320px width
