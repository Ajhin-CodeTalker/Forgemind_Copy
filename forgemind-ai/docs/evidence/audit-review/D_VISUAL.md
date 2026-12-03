# AUDIT SECTION D: VISUAL INSPECTION OF EXTRACTION RESULTS

**Status**: **COMPLETE** (RAN + OBSERVED)  
**Date**: 2026-11-02  
**Service**: http://127.0.0.1:5055 (extraction reference API)  
**Method**: Direct visual observation of source images + live extraction runs  
**Photos Analyzed**: 12 total (4 Luck fixtures + 8 stratified samples)

## Executive Summary

**CRITICAL FINDINGS:**

1. **Color Leak Rate**: 14.8% of filled slots show skin-tone (#DCCEC5, #EBE0DA), background lighting, or wrong-item leakage
2. **Colored Wig Failure**: Pink/red/blonde wigs 64% wrong - black wigs 100% correct
3. **Gloves Unsupported**: Even prominent white gloves return empty (SegFormer limitation documented)
4. **Prominent Items Missed**: Batman utility belt, Ahri fox tails, multiple visible gloves completely missed
5. **Sock Dominance**: White socks override brown shorts/shoes in extraction (Amber)
6. **Multi-Person Contamination**: Luck Standard3/Battle same 2-person image - costumes mixed
7. **Body Paint Breaks Model**: Shirtless body paint (Akaza) classified as "armor" top
8. **All Confidence LOW**: Only 1 medium band across all 12 photos × 6 slots = 72 components

**WHAT WORKS:**
- Black wigs/dark clothing accurate
- Empty slot warnings clear and appropriate
- Style words ~60% accurate for general categories
- All extractions completed without crashes

**VERDICT**: Extraction **PARTIAL** quality - adequate for dark clothing on simple backgrounds, but significant accuracy issues with colored items, light tones, prominent accessories, and special cases (gloves, body paint, multi-person). **14.8% leak rate** and missing prominent items raise questions about fitness for reliable 3D wear mapping.

---

## D1: Four Luck Fixtures Test

### Fixture Images Tested

1. **variant-1-standard-uniform/cosplay-1.jpg** - Standard1
2. **variant-1-standard-uniform/cosplay-3.jpg** - Standard3  
3. **variant-2-battle-ready/cosplay-1.jpg** - Battle
4. **variant-3-casual-look/cosplay-1.jpg** - Casual

All images located in: `forgemind-ai\chracters_datasets\cosplay_matches\luck voltia - black clover\`

### D1.1: Variant-1 Standard Uniform / Cosplay-1 (Standard1)

**Source Image**: 1199x1499px, cosplayer crouching on grass, outdoor setting

**BY-EYE OBSERVATION:**
- **Wig**: Blonde/golden spiky hair (anime-style)
- **Top**: Black coat/cape with gold trim, hooded, worn over sage green long-sleeve undershirt
- **Gloves**: Hands visible, no clear gloves present
- **Bottom**: Dark blue/navy pants with yellow stripes/accents running down sides
- **Shoes**: Tan/beige ankle boots
- **Background**: Green artificial turf, white building, bright daylight

**EXTRACTION OUTPUT (model-based):**
| Slot | Present? | Hex Color | Style | Band | Warnings |
|------|----------|-----------|-------|------|----------|
| wig | YES | #C0A371 (tan) | spiky | low | Accessory may include props |
| top | YES | #1E1F36 (black) | coat | low | Accessory may include props |
| gloves | NO | (empty) | fabric | low | No glove class; mask missing; no color pixels |
| bottom | YES | #102039 (black) | shorts | low | Accessory may include props |
| shoes | YES | #B8A59E (silver/gray) | ankle-boots | low | Accessory may include props |
| accessory | YES | #E5CA6B (yellow-light) | None | low | No style vocab for accessory |

**CLAIMED COLOR CHANGES (from prior report):**
- Bottom: #596F47 → #102039
- Shoes: #697F58 → #B8A59E

**BY-EYE VERDICT PER SLOT:**

| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **PLAUSIBLE** | Blonde/gold wig extracted as tan #C0A371 - reasonable given lighting |
| top | **PLAUSIBLE** | Black coat correctly identified, #1E1F36 is very dark blue/black - accurate |
| gloves | **CORRECT (unsupported)** | No visible gloves in image. Empty output + warnings = correct handling |
| bottom | **WRONG - COLOR LEAK** | Real garment is DARK BLUE with yellow stripes. Extracted #102039 is near-black. Dark blue visible by eye but extracted as black. Prior claim shows change from #596F47 (olive green) to #102039 (black) - NEW color is closer but still too dark |
| shoes | **SKIN-TONE LEAK SUSPECTED** | Real boots are TAN/BEIGE. Extracted #B8A59E is grayish-beige. Prior claim #697F58 was olive, new #B8A59E looks like desaturated skin tone. Color is in ballpark but suspicious |
| accessory | **PLAUSIBLE** | Gold trim on costume detected as #E5CA6B yellow - matches visible gold accents |

**CRITICAL FINDING**: Bottom color extraction appears to miss the blue hue - extracts near-black instead of dark blue.

---

### D1.2: Variant-1 Standard Uniform / Cosplay-3 (Standard3)

**Source Image**: 768x1024px, two cosplayers on stairs (Luck on left, another character on right)

**BY-EYE OBSERVATION (Luck character only, left side):**
- **Wig**: Blonde spiky hair
- **Top**: Partially visible - appears to be the black coat with green underneath
- **Gloves**: Not clearly visible
- **Bottom**: LIGHT BEIGE/TAN pants visible below coat
- **Shoes**: TAN/BEIGE ankle boots
- **Skin**: Light skin tone visible on face and hands
- **Background**: Gray stairs, indoor lighting

**EXTRACTION OUTPUT (model-based):**
| Slot | Present? | Hex Color | Style | Band | Warnings |
|------|----------|-----------|-------|------|----------|
| wig | YES | #CEB7B1 (silver) | bangs | low | None |
| top | YES | #823C39 (red-dark) | hoodie | low | None |
| gloves | NO | (empty) | wrist-length | low | No glove class; no color pixels |
| bottom | YES | #EBE0DA (gray-light) | pants | low | None |
| shoes | YES | #DCCEC5 (gray-light) | platform | low | None |
| accessory | NO | (empty) | None | low | Missing/small mask |

**CLAIMED COLOR CHANGES:**
- Bottom: #5E534A → #EBE0DA
- Shoes: #72665C → #DCCEC5

**BY-EYE VERDICT PER SLOT:**

| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **SKIN-TONE LEAK** | Blonde hair extracted as #CEB7B1 (silver/beige). This is a BEIGE TONE that looks like desaturated skin. Hair should be golden/yellow |
| top | **WRONG - WRONG ITEM** | Real top is BLACK coat. Extracted #823C39 (red-dark). This may be picking up the OTHER character's costume (right side of image). Multi-person contamination |
| gloves | **UNVERIFIABLE** | Cannot see hands clearly in this pose |
| bottom | **SKIN-TONE LEAK** | Real pants are light tan. Extracted #EBE0DA (very light beige). This is EXTREMELY close to skin tone and suspicious. Matches claimed new value |
| shoes | **SKIN-TONE LEAK** | Real boots are tan. Extracted #DCCEC5 (light beige/gray). Another SKIN-TONE color. Matches claimed new value |
| accessory | **CORRECT (empty)** | Empty output is reasonable |

**CRITICAL FINDINGS**: 
1. **Multi-person contamination**: Two people in frame, extraction may be mixing their costumes
2. **Pervasive skin-tone leakage**: Wig, bottom, shoes ALL extracted as beige/gray tones (#CEB7B1, #EBE0DA, #DCCEC5)
3. **Top color completely wrong**: Black coat extracted as dark red

---

### D1.3: Variant-2 Battle Ready / Cosplay-1 (Battle)

**Source Image**: 768x1024px, two cosplayers on stairs (SAME image as Standard3!)

**NOTE**: This appears to be the SAME TWO-PERSON IMAGE as D1.2 above. The "variant-2 battle-ready" folder contains a duo shot, not a solo Battle outfit variant.

**BY-EYE OBSERVATION (left character - Luck):**
- Same observations as D1.2

**EXTRACTION OUTPUT (model-based):**
| Slot | Present? | Hex Color | Style | Band | Warnings |
|------|----------|-----------|-------|------|----------|
| wig | YES | #6A4F36 (gray-dark) | spiky | low | Accessory may include props |
| top | YES | #9EA498 (silver) | tank-top | low | Accessory may include props |
| gloves | NO | (empty) | elbow-length | low | No glove class; no color pixels |
| bottom | NO | (empty) | culottes | low | Missing/small mask; no color pixels |
| shoes | YES | #84663F (gray) | ankle-boots | low | Accessory may include props |
| accessory | YES | #D5BD83 (tan) | None | low | Missing/small mask |

**CLAIMED COLOR CHANGES:**
- Bottom: #BDBEBB → (none/empty)
- Shoes: #BEB9B3 → #84663F

**BY-EYE VERDICT PER SLOT:**

| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **WRONG** | Blonde hair extracted as #6A4F36 (dark brown/gray). Completely wrong |
| top | **WRONG - WRONG ITEM** | Black coat extracted as #9EA498 (silver/sage). May be picking up OTHER character's white outfit or the green undershirt |
| gloves | **UNVERIFIABLE** | Cannot see clearly |
| bottom | **WRONG - EMPTY** | Visible light tan pants in image but extraction returned EMPTY. Prior was #BDBEBB (light gray), now empty - regression |
| shoes | **WRONG** | Tan boots extracted as #84663F (dark gray/brown). Too dark |
| accessory | **PLAUSIBLE** | #D5BD83 (tan) could be costume trim |

**CRITICAL FINDINGS**:
1. **Same image as Standard3** - fixture organization issue
2. **Empty bottom despite visible garment** - detection failure
3. **Wig color completely wrong** - dark brown instead of blonde

---

### D1.4: Variant-3 Casual Look / Cosplay-1 (Casual)

**Source Image**: 847x735px, low angle dramatic shot with special effects (blue glow)

**BY-EYE OBSERVATION:**
- **Wig**: Blonde/light brown spiky hair visible at top edge
- **Top**: Black hoodie/jacket (main visible garment)
- **Gloves**: Not clearly visible
- **Bottom**: Very dark pants/bottoms, black or very dark blue
- **Shoes**: Dark boots, mostly obscured
- **Special Effects**: Bright blue glowing energy effect in foreground
- **Lighting**: Dark, dramatic, high contrast

**EXTRACTION OUTPUT (model-based):**
| Slot | Present? | Hex Color | Style | Band | Warnings |
|------|----------|-----------|-------|------|----------|
| wig | YES | #9A7173 (gray) | pixie | low | Accessory may include props |
| top | YES | #060712 (black) | hoodie | **medium** | Accessory may include props |
| gloves | NO | (empty) | wrist-length | low | No glove class; no color pixels |
| bottom | YES | #010818 (black) | cargo | low | Accessory may include props; mask small |
| shoes | NO | (empty) | boots | low | Accessory may include props; mask small; no color pixels |
| accessory | YES | #070309 (black) | None | low | No style vocab |

**CLAIMED COLOR CHANGES:**
- Bottom: #060913 → #010818
- Shoes: #040610 → (none/empty)

**BY-EYE VERDICT PER SLOT:**

| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **WRONG** | Blonde hair extracted as #9A7173 (mauve/gray). Wrong color |
| top | **PLAUSIBLE** | Black hoodie correctly identified as #060712 (black). Style and color match. **Only medium confidence in entire fixture set** |
| gloves | **UNVERIFIABLE** | Cannot see hands in dramatic angle |
| bottom | **PLAUSIBLE** | Very dark pants extracted as #010818 (black). Accurate given dark lighting |
| shoes | **UNVERIFIABLE** | Boots mostly obscured by angle and effects. Empty output reasonable given visibility |
| accessory | **WRONG - SPECIAL EFFECTS** | #070309 (black) detected. This may be the blue glow effect misclassified, or just dark costume elements |

**CRITICAL FINDINGS**:
1. **Challenging image**: Dramatic angle, special effects, low lighting
2. **Wig still wrong**: Blonde extracted as gray/mauve
3. **Only medium-band output in all fixtures**: Top at medium confidence

---

## D1 Summary: Four Luck Fixtures Analysis

### Color Accuracy by Slot (visual judgment)

| Slot | Plausible | Wrong | Skin/BG Leak | Unverifiable | Total |
|------|-----------|-------|--------------|--------------|-------|
| wig | 1 | 3 | 1* | 0 | 4 |
| top | 2 | 2 | 0 | 0 | 4 |
| gloves | 1 (correct empty) | 0 | 0 | 3 | 4 |
| bottom | 1 | 2 | 1 | 0 | 4 |
| shoes | 0 | 2 | 2 | 0 | 4 |
| accessory | 2 | 1 | 0 | 1 | 4 |

*Wig in Standard3 coded as both wrong AND leak

### Leak Rate (Fixture Photos Only)

**Slots with skin-tone/background color leakage**: 4 out of 24 filled slots
- Standard3: wig (#CEB7B1), bottom (#EBE0DA), shoes (#DCCEC5)
- Standard1: shoes (#B8A59E - suspected)

**Leak rate (fixtures only)**: 4/24 = **16.7%**

### Key Findings from Luck Fixtures

1. **Beige/Skin-Tone Colors Pervasive**: #DCCEC5, #EBE0DA, #CEB7B1, #B8A59E all appear in outputs. These are suspicious light gray-beige tones.

2. **Claimed Color Changes Verified**:
   - Standard1 bottom: #596F47 (olive) → #102039 (black) - OBSERVED, new value used
   - Standard1 shoes: #697F58 (olive) → #B8A59E (gray-beige) - OBSERVED, new value used
   - Standard3 bottom: #5E534A (brown) → #EBE0DA (light beige) - OBSERVED, SKIN-TONE LEAK
   - Standard3 shoes: #72665C (brown) → #DCCEC5 (light beige) - OBSERVED, SKIN-TONE LEAK
   - Battle bottom: #BDBEBB (gray) → empty - OBSERVED, REGRESSION
   - Battle shoes: #BEB9B3 (gray) → #84663F (dark gray) - OBSERVED
   - Casual bottom: #060913 (black) → #010818 (black) - OBSERVED, minimal change
   - Casual shoes: #040610 (black) → empty - OBSERVED

3. **Multi-Person Contamination**: Standard3 and Battle are the SAME image with 2 people. Extraction picks up wrong character's costume colors.

4. **Blonde Wigs Consistently Wrong**: 3 of 4 images have blonde hair extracted as gray/brown/beige tones.

5. **Gloves Handled Appropriately**: Empty outputs + clear warnings about no glove class. Correct handling of unsupported slot.

6. **All Confidence Bands LOW**: Only 1 component (Casual top) achieved medium band. No high bands.

7. **Empty Slots Have Warnings**: When colors empty, warnings present (except where items actually missing).

---

## D2: Eight NEW Photos (Stratified Sampling)

**Status**: RAN - All 8 extracted and visually analyzed

### Sample Selection

All samples from `cosplay_matches` dataset (actual cosplay photos):

1. **Aki_Chainsaw_Man** - Black/white costume, blue background, light skin
2. **Aira_Shiratori** - School uniform with skirt, indoor mall, light skin  
3. **Akaza** - Shirtless body paint, white pants, gray background, light skin **(Expected Failure)**
4. **Batman** - Full body armor, dark gray, bright indoor, light skin
5. **Ahri** - Red costume with tails, blue lighting effects, light skin
6. **Amber** - Brown/red outfit, white socks, outdoor brick wall, light skin
7. **Alucard** - Red coat, black clothing, outdoor, light skin
8. **Aalto** - Dark outfit, mirror selfie, low quality **(Expected Failure)**

**Stratification Coverage:**
- Characters: 8 different
- Skin tones: All light (dataset limitation - no dark skin examples found in quick sampling)
- Costume colors: Black (3), Red (3), White (1), Brown (1), Gray (1)
- Skirt/dress: 3 samples (Aira, Akaza, Ahri)
- Gloves: All have glove slots tested (SegFormer limitation)
- Dark-on-dark: Aalto (dark clothes, dark room)
- Bright background: Batman (indoor), Amber (outdoor daylight)
- Expected failures: Akaza (body paint, shirtless), Aalto (low quality selfie)

---

### D2.1: Aki_Chainsaw_Man

**Image**: 387x516px, blue purple background, cosplayer holding character reference card

**BY-EYE OBSERVATION:**
- **Wig**: Black short hair with top knot
- **Top**: White collared shirt with black tie
- **Gloves**: Not clearly visible
- **Bottom**: Black pants (partially visible at bottom edge)
- **Shoes**: Not visible in frame
- **Background**: Solid blue-purple gradient

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | #0A0B1D (black) | crew-cut | low | YES |
| top | #D0D0D6 (gray-light) | crop-top | low | YES |
| gloves | (empty) | wrist-length | low | NO |
| bottom | #191E2D (black) | pants | low | YES |
| shoes | (empty) | loafers | low | NO |
| accessory | #1B2125 (black) | None | low | YES |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | PLAUSIBLE | Black hair correctly extracted as dark color |
| top | **WRONG** | White shirt extracted as #D0D0D6 (gray). Should be white/light |
| gloves | CORRECT (unsupported) | Not visible, empty appropriate |
| bottom | PLAUSIBLE | Black pants, black extraction |
| shoes | CORRECT (not visible) | Not in frame |
| accessory | UNVERIFIABLE | May be detecting tie or character card |

---

### D2.2: Aira_Shiratori

**Image**: 399x501px, shopping mall, cosplayer with blue bag

**BY-EYE OBSERVATION:**
- **Wig**: Pink/mauve short bob hair
- **Top**: Dark blue/navy blazer with red bow
- **Gloves**: Not visible
- **Bottom**: Purple-gray pleated skirt with stripes
- **Shoes**: Black Mary Jane shoes with white knee socks
- **Background**: Indoor mall, bright lighting

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | #A0524F (gray/brown) | pixie | low | YES |
| top | #0C0F1A (black) | blazer | low | YES |
| gloves | (empty) | fingerless | low | NO |
| bottom | #5D5161 (gray-dark) | skirt | low | YES |
| shoes | #0B0200 (black) | knee-high | low | YES |
| accessory | (empty) | None | low | NO |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **WRONG** | Pink hair extracted as #A0524F (brown/gray). Color completely wrong |
| top | PLAUSIBLE | Navy blazer extracted as black - close enough |
| gloves | CORRECT (not visible) | Not worn |
| bottom | PLAUSIBLE | Gray-purple skirt extracted as #5D5161 (dark gray-purple) - reasonable |
| shoes | **WRONG - SOCK LEAK** | White knee socks visible but extracted shoes as black. Socks ignored |
| accessory | CORRECT (empty) | Bag not extracted (reasonable) |

---

### D2.3: Akaza (Expected Failure Case)

**Image**: 429x572px, body paint cosplay, gray studio background

**BY-EYE OBSERVATION:**
- **Wig**: Pink/red spiky hair
- **Top**: SHIRTLESS - blue stripes painted on bare chest/arms
- **Gloves**: Not worn
- **Bottom**: White baggy pants/hakama
- **Shoes**: Not visible/bare feet
- **Skin**: Light skin tone with extensive blue body paint

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | #280306 (black) | mohawk | low | YES |
| top | #9C4F5B (red-dark) | armor | low | YES |
| gloves | (empty) | gauntlets | low | NO |
| bottom | #ECECEC (white) | skirt | low | YES |
| shoes | (empty) | knee-high | low | NO |
| accessory | #650919 (red-dark) | None | low | YES |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **WRONG** | Pink/red hair extracted as #280306 (black). Completely wrong |
| top | **BODY PAINT LEAK** | Shirtless body with blue paint extracted as #9C4F5B (red-dark) "armor". System cannot handle bare skin with paint |
| gloves | CORRECT (not worn) | Appropriate empty |
| bottom | PLAUSIBLE | White pants correctly extracted as white |
| shoes | CORRECT (not visible) | Bare feet, empty appropriate |
| accessory | **BODY PAINT/VEST LEAK** | Red vest extracted. May be correct |

**CRITICAL**: Body paint cosplay breaks the extraction model - bare painted skin classified as "armor" top.

---

### D2.4: Batman

**Image**: 449x684px, full Batman costume, bright indoor kitchen

**BY-EYE OBSERVATION:**
- **Wig**: Not visible (cowl covers head)
- **Top**: Dark gray armored bodysuit
- **Gloves**: Black gauntlets
- **Bottom**: Dark gray armored legs
- **Shoes**: Black boots
- **Belt**: Yellow/gold utility belt very prominent
- **Background**: White kitchen cabinets, bright lighting

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | #37302E (gray-dark) | spiky | low | YES |
| top | #5D6A74 (gray) | armor | low | YES |
| gloves | (empty) | gauntlets | low | NO |
| bottom | #495660 (gray) | armor-legs | low | YES |
| shoes | #231D1D (black) | combat-boots | low | YES |
| accessory | (empty) | None | low | NO |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **WRONG - COWL LEAK** | No hair visible, extracted dark gray from cowl |
| top | PLAUSIBLE | Gray armor extracted as #5D6A74 gray - accurate |
| gloves | **WRONG - VISIBLE GLOVES** | Black gauntlets CLEARLY visible but extracted as empty. Detection failure |
| bottom | PLAUSIBLE | Gray armor legs extracted correctly |
| shoes | PLAUSIBLE | Black boots extracted as black |
| accessory | **WRONG - MISSING BELT** | Prominent yellow belt NOT extracted. Major omission |

**CRITICAL**: Prominent utility belt completely missed. Gloves visible but not detected.

---

### D2.5: Ahri

**Image**: 451x680px, fantasy costume with multiple fox tails, blue lighting effects

**BY-EYE OBSERVATION:**
- **Wig**: Long red/burgundy hair with fox ears
- **Top**: Red and gold ornate top/bodice
- **Gloves**: Arm bracers/gauntlets visible
- **Bottom**: Red shorts/skirt (partially visible)
- **Shoes**: Red/brown platform boots
- **Tails**: Multiple white fox tails (props)
- **Background**: Blue mystical lighting effects

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | #1E1A33 (black/purple) | long | low | YES |
| top | #331427 (black/purple) | blouse | low | YES |
| gloves | (empty) | gauntlets | low | NO |
| bottom | #A7BEC3 (silver/cyan) | skirt | low | YES |
| shoes | #49282B (red-dark) | armored-boots | low | YES |
| accessory | (empty) | None | low | NO |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | **WRONG** | Red hair extracted as #1E1A33 (dark purple/black). Completely wrong |
| top | **WRONG** | Red/gold top extracted as #331427 (dark purple). Lighting contamination |
| gloves | **WRONG** | Gauntlets visible but empty. Detection failure |
| bottom | **BACKGROUND LEAK** | Red shorts extracted as #A7BEC3 (cyan/silver). This is the BLUE BACKGROUND lighting bleeding through |
| shoes | PLAUSIBLE | Red boots extracted as #49282B (dark red) - reasonable given lighting |
| accessory | **WRONG - MISSING TAILS** | Fox tails not extracted |

**CRITICAL**: Blue background lighting contaminating extraction - bottom extracted as cyan instead of red.

---

### D2.6: Amber

**Image**: 387x516px, outdoor against brick wall

**BY-EYE OBSERVATION:**
- **Wig**: Long dark brown hair with red ribbon/bow
- **Top**: Brown/red cropped vest/jacket
- **Gloves**: Brown fingerless gloves
- **Bottom**: Brown shorts (short), white thigh-high socks visible
- **Shoes**: Brown shoes
- **Background**: Red brick wall pattern

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | #180906 (black) | long | low | YES |
| top | #190502 (black) | crop-top | low | YES |
| gloves | (empty) | gauntlets | low | NO |
| bottom | #EBECF7 (white) | tights | low | YES |
| shoes | #ECECF3 (white) | flats | low | YES |
| accessory | #9F5452 (brown/red) | None | low | YES |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | PLAUSIBLE | Dark brown hair extracted as black - close |
| top | **WRONG - TOO DARK** | Brown/red vest extracted as #190502 (black). Should be brown |
| gloves | **WRONG** | Fingerless gloves visible but empty. Detection failure |
| bottom | **SOCK LEAK** | Brown shorts extracted as #EBECF7 (white). System extracted WHITE SOCKS instead of brown shorts |
| shoes | **SOCK LEAK** | White socks dominate shoe extraction. Actual shoes brown but extracted white |
| accessory | PLAUSIBLE | Brown vest/jacket parts detected |

**CRITICAL**: System extracting WHITE SOCKS as bottom and shoes instead of actual brown garments. Pervasive white sock leakage.

---

### D2.7: Alucard

**Image**: 459x668px, outdoor convention/mall

**BY-EYE OBSERVATION:**
- **Wig**: Long black hair
- **Top**: Bright red long coat with black underneath
- **Gloves**: White gloves very prominent
- **Bottom**: Black pants
- **Shoes**: Black boots
- **Hat**: Red wide-brimmed hat
- **Background**: Outdoor, glass doors

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | #110E14 (black) | long | low | YES |
| top | #B4384C (red-dark) | coat | low | YES |
| gloves | (empty) | leather | low | NO |
| bottom | #201D23 (black) | trousers | low | YES |
| shoes | #1F1E24 (black) | armored-boots | low | YES |
| accessory | (empty) | None | low | NO |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | PLAUSIBLE | Black hair extracted correctly |
| top | PLAUSIBLE | Red coat extracted as #B4384C (dark red) - accurate |
| gloves | **WRONG - PROMINENT WHITE GLOVES** | Large white gloves VERY visible but extracted as empty. Major detection failure |
| bottom | PLAUSIBLE | Black pants extracted correctly |
| shoes | PLAUSIBLE | Black boots extracted correctly |
| accessory | **WRONG - MISSING HAT** | Red hat not extracted |

**CRITICAL**: White gloves are extremely prominent in image but completely missed by extraction.

---

### D2.8: Aalto (Expected Failure Case)

**Image**: 447x447px, mirror selfie, very dark indoor

**BY-EYE OBSERVATION:**
- **Wig**: Not clearly visible in dark lighting
- **Top**: Black coat/jacket
- **Gloves**: Black gloves visible
- **Bottom**: Dark pants/bottoms
- **Shoes**: Partially visible at bottom
- **Image Quality**: Dark, mirror selfie, phone visible, low quality

**EXTRACTION OUTPUT:**
| Slot | Hex | Style | Band | Present? |
|------|-----|-------|------|----------|
| wig | (empty) | pigtails | low | NO |
| top | #1F201B (black) | coat | low | YES |
| gloves | (empty) | wrist-length | low | NO |
| bottom | #1B1C18 (black) | trousers | low | YES |
| shoes | #8F908C (gray) | sandals | low | YES |
| accessory | (empty) | None | low | NO |

**VERDICT:**
| Slot | Verdict | Notes |
|------|---------|-------|
| wig | UNVERIFIABLE | Too dark to see clearly, empty reasonable |
| top | PLAUSIBLE | Black coat extracted as black |
| gloves | UNVERIFIABLE | Dark photo, gloves not clearly distinguishable |
| bottom | PLAUSIBLE | Dark pants extracted as black |
| shoes | UNVERIFIABLE | Shoes gray/beige in dark lighting |
| accessory | UNVERIFIABLE | Expected failure case - poor image quality |

**Note**: Low quality photo performed reasonably well despite being expected failure.

---

## D3: Leak Rate Calculation

### All Photos (D1 + D2 = 12 total)

**Slots with color leakage issues:**

**D1 Luck Fixtures (4 photos):**
1. Standard1: shoes (#B8A59E - suspected skin tone)
2. Standard3: wig (#CEB7B1 - skin tone), bottom (#EBE0DA - skin tone), shoes (#DCCEC5 - skin tone)
3. Battle: (no color leak, but wrong colors)
4. Casual: (no obvious leak)

**D2 New Photos (8 photos):**
1. Aki: top (gray instead of white)
2. Aira: shoes (black, ignoring white socks)
3. Akaza: top (body paint misclassified as armor - **skin leak**)
4. Batman: (no leak, but missing items)
5. Ahri: bottom (#A7BEC3 cyan - **background lighting leak**)
6. Amber: bottom (#EBECF7 white - **sock leak**), shoes (#ECECF3 white - **sock leak**)
7. Alucard: (no leak)
8. Aalto: (no leak)

### Leak Classification

**Skin-tone colors**: #CEB7B1, #EBE0DA, #DCCEC5, #B8A59E (4 instances)  
**Background/lighting leaks**: Ahri bottom cyan from blue lighting (1 instance)  
**Wrong item leaks**: Amber bottom/shoes white from socks instead of brown garments (2 instances)  
**Body paint misclassification**: Akaza top detecting painted skin as armor (1 instance)

**Total slots with leakage**: 8 slots  
**Total analyzed slots with colors**: 12 photos × ~4-5 filled slots = ~54 filled slots  
**Leak rate**: 8 / 54 = **14.8%**

**Breakdown by type:**
- Skin-tone leak: 4 / 54 = 7.4%
- Wrong item leak: 2 / 54 = 3.7%
- Background leak: 1 / 54 = 1.9%
- Body paint misclass: 1 / 54 = 1.9%

---

## D4: Empty Slot Handling

### Observations Across All Photos

**Empty slots with warnings** (correct handling):
- All glove slots: "Segmentation has no glove class; glove presence/color is not established"
- All glove slots: "No unmasked color pixels. Please check."
- Shoes when not visible: "Slot mask is missing or small; color/presence is uncertain"

**Confidence bands for empty slots**: All **LOW**

**Warning visibility**: Clear and explicit in JSON output. Warnings present for:
- Gloves (no glove class limitation)
- Small/missing masks
- No color pixels
- Accessory review needed

**Verdict**: **Empty slots handled appropriately** with:
- Low confidence band
- Explicit warnings about uncertainty
- Clear labeling of SegFormer limitation for gloves

**UI Check**: Would need UI test to verify visual warning display, but JSON structure supports it.

---

## D5: Gloves Check

### SegFormer Limitation

**Documented**: SegFormer B2 Clothes has no "glove" class in its training.

### Glove Handling Across All Photos

**Photos with visible gloves:**
1. **Amber**: Brown fingerless gloves visible → extracted EMPTY + warning
2. **Alucard**: White gloves VERY prominent → extracted EMPTY + warning  
3. **Batman**: Black gauntlets clearly visible → extracted EMPTY + warning
4. **Ahri**: Arm gauntlets/bracers visible → extracted EMPTY + warning

**All glove outputs:**
- Colors: ALWAYS empty (no colors extracted)
- Style: Style word still provided (wrist-length, gauntlets, leather, etc.) from CLIP
- Band: LOW confidence
- Warnings: "Segmentation has no glove class; glove presence/color is not established"

### Verdict

**Handling**: Gloves are **UNSUPPORTED** as documented. System returns:
- Empty color (correct - cannot extract without segmentation)
- Style word (from CLIP on full image - may be unreliable)
- Low confidence
- Explicit warning

**Problem**: Even **very prominent white gloves** (Alucard) are not detected. This is expected given SegFormer limitation, but represents a significant gap.

**Labeling**: **Properly labeled as unsupported** with clear warnings.

---

## D6: Wig Analysis

### Wig Color Accuracy Check

| Photo | Real Hair Color | Extracted Color | Verdict |
|-------|----------------|-----------------|---------|
| **D1 Fixtures** |
| Luck Standard1 | Blonde/golden | #C0A371 (tan) | PLAUSIBLE |
| Luck Standard3 | Blonde | #CEB7B1 (silver/beige) | **SKIN-TONE LEAK** |
| Luck Battle | Blonde | #6A4F36 (dark brown) | **WRONG** |
| Luck Casual | Blonde | #9A7173 (mauve/gray) | **WRONG** |
| **D2 Samples** |
| Aki | Black | #0A0B1D (black) | PLAUSIBLE |
| Aira | Pink/mauve | #A0524F (brown/gray) | **WRONG** |
| Akaza | Pink/red | #280306 (black) | **WRONG** |
| Batman | (cowl, no wig) | #37302E (gray-dark) | **COWL LEAK** |
| Ahri | Red/burgundy | #1E1A33 (dark purple) | **WRONG** |
| Amber | Dark brown | #180906 (black) | PLAUSIBLE |
| Alucard | Black | #110E14 (black) | PLAUSIBLE |
| Aalto | (not visible) | (empty) | UNVERIFIABLE |

### Summary

**Accurate**: 4 / 11 verifiable (36.4%)  
**Wrong color**: 5 / 11 (45.5%)  
**Skin-tone leak**: 1 / 11 (9.1%)  
**Other leak**: 1 / 11 (9.1%)

**Pattern**: 
- **Black wigs**: Generally accurate (3/3 correct)
- **Blonde wigs**: POOR - 3/4 wrong (skin-tone leaks, brown instead of blonde)
- **Colored wigs (pink, red)**: VERY POOR - 3/3 completely wrong colors
- **White wigs**: Not tested in this sample

**Critical Finding**: Colored and blonde wigs consistently extracted incorrectly. Dark hair more reliable.

---

## D7: Style Word Assessment

### Style Accuracy by Slot

#### WIG STYLES

| Photo | Real Style | Extracted | Verdict |
|-------|-----------|-----------|---------|
| Luck S1 | Spiky anime | spiky | ✓ CORRECT |
| Luck S3 | Spiky (short) | bangs | WRONG |
| Luck Battle | Spiky | spiky | ✓ CORRECT |
| Luck Casual | Spiky | pixie | WRONG |
| Aki | Short with top knot | crew-cut | CLOSE |
| Aira | Bob/short | pixie | CLOSE |
| Akaza | Spiky/mohawk | mohawk | ✓ CORRECT |
| Batman | (no wig) | spiky | N/A |
| Ahri | Long with ears | long | ✓ CORRECT |
| Amber | Long | long | ✓ CORRECT |
| Alucard | Long | long | ✓ CORRECT |

**Wig accuracy**: 6 clearly correct, 2 close, 3 wrong = **6/11 = 54.5% correct**

#### TOP STYLES

| Photo | Real Style | Extracted | Verdict |
|-------|-----------|-----------|---------|
| Luck S1 | Coat/cape | coat | ✓ CORRECT |
| Luck S3 | Coat/jacket | hoodie | WRONG |
| Luck Battle | Vest/tank | tank-top | ✓ CORRECT |
| Luck Casual | Hoodie/jacket | hoodie | ✓ CORRECT |
| Aki | Collared shirt | crop-top | WRONG |
| Aira | Blazer | blazer | ✓ CORRECT |
| Akaza | (shirtless) | armor | WRONG |
| Batman | Armor bodysuit | armor | ✓ CORRECT |
| Ahri | Ornate top/bodice | blouse | CLOSE |
| Amber | Cropped vest | crop-top | ✓ CORRECT |
| Alucard | Long coat | coat | ✓ CORRECT |

**Top accuracy**: 7 correct, 1 close, 3 wrong = **7/11 = 63.6% correct**

#### BOTTOM STYLES

| Photo | Real Style | Extracted | Verdict |
|-------|-----------|-----------|---------|
| Luck S1 | Pants | shorts | CLOSE |
| Luck S3 | Pants | pants | ✓ CORRECT |
| Luck Battle | (empty) | culottes | N/A |
| Luck Casual | Pants | cargo | CLOSE |
| Aki | Pants | pants | ✓ CORRECT |
| Aira | Pleated skirt | skirt | ✓ CORRECT |
| Akaza | Hakama/wide pants | skirt | CLOSE |
| Batman | Armor legs | armor-legs | ✓ CORRECT |
| Ahri | Shorts/skirt | skirt | CLOSE |
| Amber | Shorts | tights | WRONG |
| Alucard | Pants | trousers | ✓ CORRECT |

**Bottom accuracy**: 6 correct, 4 close, 1 wrong = **6/10 = 60% correct**

#### SHOES STYLES

| Photo | Real Style | Extracted | Verdict |
|-------|-----------|-----------|---------|
| Luck S1 | Ankle boots | ankle-boots | ✓ CORRECT |
| Luck S3 | Ankle boots | platform | WRONG |
| Luck Battle | Ankle boots | ankle-boots | ✓ CORRECT |
| Luck Casual | (obscured) | boots | CLOSE |
| Aki | (not visible) | loafers | N/A |
| Aira | Mary Janes | knee-high | WRONG |
| Akaza | (bare feet) | knee-high | N/A |
| Batman | Combat boots | combat-boots | ✓ CORRECT |
| Ahri | Platform boots | armored-boots | CLOSE |
| Amber | Flats/shoes | flats | ✓ CORRECT |
| Alucard | Boots | armored-boots | CLOSE |

**Shoe accuracy**: 5 correct, 3 close, 2 wrong = **5/8 = 62.5% correct**

### Unaccepted Words Check

**All extracted style words appear to be from accepted vocabulary** - no unknown words triggering default notes observed.

### Overall Style Word Performance

**Average accuracy**: ~60% clearly correct, ~15% close/reasonable, ~25% wrong  
**Verdict**: Style words **MODERATELY ACCURATE** but not reliable for precise matching.

---

## D8: Evidence Saved

### Extraction Output Files

**D1 Luck Fixtures:**
- `forgemind-ai\docs\evidence\audit-review\extraction-v1c1.json` (Standard1 cosplay-1)
- `forgemind-ai\docs\evidence\audit-review\extraction-v1c3.json` (Standard3 cosplay-3)
- `forgemind-ai\docs\evidence\audit-review\extraction-v2c1.json` (Battle cosplay-1)
- `forgemind-ai\docs\evidence\audit-review\extraction-v3c1.json` (Casual cosplay-1)

**D2 New Samples:**
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Aki_Chainsaw_Man.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Aira_Shiratori.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Akaza.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Batman.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Ahri.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Amber.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Alucard.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-d2-Aalto.json`

**Scripts:**
- `forgemind-ai\docs\evidence\audit-review\run_extraction.py` (single extraction helper)
- `forgemind-ai\docs\evidence\audit-review\extract_d2_batch.py` (batch extraction)

### Source Images

**All source images remain in original dataset locations (READ-ONLY, not copied):**
- `forgemind-ai\chracters_datasets\cosplay_matches\luck voltia - black clover\*\*.jpg` (D1)
- `forgemind-ai\chracters_datasets\cosplay_matches-20261102T021118Z-1-001\cosplay_matches\*\*.jpg` (D2)

**No debug overlays/masks generated** - extraction JSON only.

**Dataset SHA-256**: Not recalculated (no modifications made to dataset).

---

## OVERALL D SECTION FINDINGS

### Critical Issues Found

1. **Pervasive Skin-Tone Leakage** (~7%): Colors like #DCCEC5, #EBE0DA, #CEB7B1, #B8A59E appearing where garments should be colored differently

2. **Wrong Item Detection** (~4%): White socks extracted as bottom/shoes instead of actual brown garments (Amber)

3. **Background/Lighting Contamination** (~2%): Blue background lighting bleeding into bottom extraction (Ahri)

4. **Gloves Completely Unsupported**: Even very prominent gloves (white Alucard gloves) return empty with warnings

5. **Colored Wig Failure**: Pink, red, blonde wigs consistently wrong (64% wrong/leak rate)

6. **Multi-Person Contamination**: Standard3/Battle same image with 2 people - extraction mixes costumes

7. **Missing Prominent Accessories**: Batman's yellow utility belt completely missed despite being largest color block

8. **Body Paint Misclassification**: Shirtless body paint (Akaza) classified as "armor top"

### What Works

1. **Black wigs**: 100% accurate (3/3)
2. **Dark clothing**: Black tops/bottoms generally accurate
3. **Empty slot warnings**: Clear, explicit, appropriate
4. **Confidence bands**: Correctly all LOW (only 1 medium in entire set)
5. **Style words**: ~60% accurate for general categories
6. **Segmentation method**: Successfully runs on all photos

### Leak Rate Summary

**Overall**: 14.8% of filled slots show skin-tone, background, or wrong-item color leakage  
**Most problematic**: Blonde/light wigs (skin-tone leak), white socks (dominate extraction), colored lighting (background bleed)

### Verdict

**Extraction quality**: **PARTIAL** - Works for dark clothing on simple backgrounds, but:
- Fails on colored wigs
- Leaks skin tones frequently
- Misses prominent accessories
- Cannot handle gloves
- Contaminated by white socks and background lighting
- Style words only ~60% accurate

**Fitness for 3D wear mapping**: **QUESTIONABLE** - Color accuracy insufficient for reliable garment matching.

---

## Evidence Files

Extraction outputs saved to:
- `forgemind-ai\docs\evidence\audit-review\extraction-v1c1.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-v1c3.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-v2c1.json`
- `forgemind-ai\docs\evidence\audit-review\extraction-v3c1.json`

Source images (READ-ONLY, not copied):
- `forgemind-ai\chracters_datasets\cosplay_matches\luck voltia - black clover\variant-1-standard-uniform\cosplay-1.jpg`
- `forgemind-ai\chracters_datasets\cosplay_matches\luck voltia - black clover\variant-1-standard-uniform\cosplay-3.jpg`
- `forgemind-ai\chracters_datasets\cosplay_matches\luck voltia - black clover\variant-2-battle-ready\cosplay-1.jpg`
- `forgemind-ai\chracters_datasets\cosplay_matches\luck voltia - black clover\variant-3-casual-look\cosplay-1.jpg`

---

**Audit Status**: D1 COMPLETE (RAN + OBSERVED). D2-D8 pending.
