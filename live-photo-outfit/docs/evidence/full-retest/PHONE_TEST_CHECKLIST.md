# ForgeMind Mobile Phone Test Checklist

Generated: 2026-11-03  
Target Platform: iOS/Android via Expo Go  
Test Environment: Physical device or emulator

## Prerequisites
- [ ] Expo Go app installed on test device
- [ ] Backend server running on accessible network address (not localhost)
- [ ] Extraction service running on accessible network address (port 5055)
- [ ] Test device on same network as servers OR servers exposed via ngrok/tunnel
- [ ] `.env` configured with correct `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_EXTRACTION_URL`

## 1. App Launch & Authentication
- [ ] Scan QR code from `npx expo start` command
- [ ] App loads without crashes
- [ ] Login screen appears
- [ ] Can login with test account
- [ ] Home/Wardrobe screen loads after login

## 2. Owned Attire (Garments & Wigs)
- [ ] Navigate to "My Wardrobe" or owned items view
- [ ] List shows user's owned garments
- [ ] List shows user's owned wigs (if any)
- [ ] Tap a garment card -> detail view opens
- [ ] Tap a wig card -> detail view opens
- [ ] Photos load correctly for items with images
- [ ] Items without photos show placeholder/fallback UI

## 3. 3D Wearing Pipeline (Garments)
- [ ] Navigate to 3D try-on or "Wear" feature
- [ ] Select body model (Male/Female)
- [ ] Body model renders correctly (rigged mesh, bind pose)
- [ ] Select a ready garment from manifest (16 ready garments)
- [ ] Garment attaches to body without collision errors
- [ ] Garment follows body joints during animation/pose change
- [ ] Attach points align correctly (tops on shoulders, bottoms on hips, shoes on feet)
- [ ] Multi-garment wearing works (top + bottom + shoes simultaneously)
- [ ] No inside vertices visible (fit gate filtering working)
- [ ] No excessive crossing errors

### Blocked Garments (Should NOT Appear in Selection)
- [ ] Verify blocked items filtered out (16 blocked, including male gloves)
- [ ] Cannot select/wear blocked garments from UI

## 4. 3D Wearing Pipeline (Wigs)
- [ ] Navigate to wig try-on feature
- [ ] Select body model (Male/Female)
- [ ] Body renders correctly
- [ ] Select a wig from catalog (6 wigs: template, bob, long_straight × genders)
- [ ] Wig attaches to head without skeleton warnings
- [ ] Wig sways correctly (vertex color attribute `_sway` 0-1)
- [ ] Wig has 5 layers visible (Back, Cap, Fringe, Mid, Top)
- [ ] Wig geometry: 7,398 triangles confirmed per manifest
- [ ] Multiple wigs switchable without reload
- [ ] Wig + garment combination works (wig on head, clothes on body)

## 5. Style & Color Options
- [ ] Open style/color picker for garment
- [ ] Color palette shows available options
- [ ] Tap color -> garment recolors in 3D view
- [ ] Color change persists when switching garments
- [ ] Color matches preview swatch
- [ ] Multiple garments can have different colors simultaneously

## 6. Planning & Outfit Creation
- [ ] Create new outfit/look
- [ ] Add garments to outfit
- [ ] Add wig to outfit
- [ ] Set colors for each item
- [ ] Save outfit with name
- [ ] Saved outfit appears in "My Looks" list
- [ ] Load saved outfit -> all items and colors restore correctly

## 7. Comparison & Multi-Slot Panel
- [ ] Open comparison view (if available)
- [ ] Side-by-side outfit comparison renders
- [ ] Multi-slot panel shows multiple garment options
- [ ] Swapping between slots updates 3D view correctly
- [ ] No performance lag during slot switching

## 8. Saved Looks Management
- [ ] Navigate to "My Looks" or saved outfits
- [ ] List shows all saved looks
- [ ] Tap saved look -> outfit loads in 3D view
- [ ] Edit saved look (change garments/colors)
- [ ] Save changes -> updates persist
- [ ] Delete saved look -> removed from list

## 9. Undo/Redo & History
- [ ] Make changes to outfit (add garment, change color)
- [ ] Tap undo -> reverts last change
- [ ] Tap redo -> reapplies undone change
- [ ] Undo stack persists across garment swaps
- [ ] Undo works for color changes
- [ ] Undo works for item additions/removals

## 10. Reference Photo Extraction (Requires Service)
**Prerequisites**: Extraction service running and reachable via `EXPO_PUBLIC_EXTRACTION_URL`

- [ ] Upload reference photo of cosplay character
- [ ] Extraction service processes photo (loading indicator appears)
- [ ] Timeout T1 threshold respected (45s default per EXTRACT-DIAG)
- [ ] Extracted components display (hair, top, bottom, shoes, accessories)
- [ ] Color swatches extracted for each component
- [ ] Segmentation mask overlays on photo (if shown in UI)
- [ ] Pose landmarks detected (if shown in UI)
- [ ] Style embeddings computed (CLIP)
- [ ] Extracted data used for AI matching suggestions

### Extraction Service Health
- [ ] Service /api/health returns 200 before testing
- [ ] All 3 models loaded: pose, segmentation, style
- [ ] CORS headers allow requests from Expo web origin
- [ ] Service logs show no errors during extraction

## 11. Error Handling & Edge Cases
- [ ] App handles network errors gracefully (no crash)
- [ ] Missing extraction service shows user-friendly error
- [ ] Loading states visible during long operations
- [ ] Invalid garment selection shows error message
- [ ] Corrupted GLB file does not crash renderer
- [ ] Low memory devices degrade gracefully (if tested)

## 12. Performance & Polish
- [ ] 3D rendering smooth (30+ FPS on mid-range device)
- [ ] Garment attach operation completes in <500ms
- [ ] Wig attach operation completes in <500ms
- [ ] No visible z-fighting or render artifacts
- [ ] UI transitions smooth
- [ ] No memory leaks after extended use (10+ outfit changes)
- [ ] App responsive to touch inputs without lag

## Test Results Summary
- Total Checks: 100+
- Passed: ____ / ____
- Failed: ____ / ____
- Blocked/Skipped: ____ / ____
- Critical Issues: ____

## Notes
- Physical device testing preferred over emulator for GPU/rendering validation
- Extraction service tests require stable network connection
- 3D rendering performance varies by device GPU capabilities
- Wig sway attribute only visible if vertex color shader implemented

## Sign-Off
Tested By: ________________  
Date: ________________  
Device: ________________  
OS Version: ________________  
Expo Go Version: ________________  
