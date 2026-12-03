# Dataset Image Collection Guide

**Purpose:** This guide tells you EXACTLY what images to search for and download to train/feed the AI matching system.

---

## 📂 Folder 1: Character Reference Images

**Location:** `forgemind-ai/datasets/character_images/`

**Purpose:** Reference images showing what each character variant looks like (for AI to understand what outfit to match)

### What to Search For

**Search Terms Per Character:**
```
"{Character Name} {Variant Name} full body"
"{Character Name} {Variant Name} cosplay reference"
"{Character Name} official art full body"
"{Character Name} character design sheet"
```

### Image Requirements

✅ **GOOD Images:**
- Full body shot (head to toe visible)
- Clear view of outfit details
- High resolution (at least 800x800px)
- Shows colors accurately
- Front view or 3/4 view
- Minimal background distractions
- Official art, anime screenshots, or high-quality cosplay photos

❌ **BAD Images:**
- Cropped (missing body parts)
- Blurry or low resolution
- Outfit partially hidden
- Dark/poor lighting
- Fan art with wrong colors
- Action poses where outfit is unclear

### Naming Convention

**Format:** `{character-slug}_{variant-slug}.jpg`

**Examples:**
```
gojo-satoru_season-2-uniform.jpg
gojo-satoru_casual-outfit.jpg
nezuko-kamado_demon-form.jpg
spider-man_homecoming-suit.jpg
naruto-uzumaki_sage-mode.jpg
sailor-moon_classic-outfit.jpg
```

**Slug Rules:**
- All lowercase
- Replace spaces with hyphens
- Remove special characters
- Use descriptive variant names

### Example Search Queries

**For Gojo Satoru (Season 2 Uniform):**
```
"gojo satoru season 2 uniform full body"
"gojo satoru teacher outfit reference"
"gojo satoru jujutsu kaisen official art"
"gojo jjk uniform cosplay reference"
```

**For Nezuko Kamado (Demon Form):**
```
"nezuko kamado full body official art"
"nezuko demon slayer character design"
"nezuko pink kimono full body"
"nezuko cosplay reference front view"
```

**For Spider-Man (Homecoming):**
```
"spider-man homecoming suit full body"
"mcu spider-man homecoming reference"
"tom holland spider-man suit details"
"homecoming suit cosplay reference"
```

### How Many Images Per Character?

**Phase 1 (Testing):** 1 image per variant (minimum)
**Phase 2 (Better AI):** 3-5 images per variant (front, side, back, detail shots)
**Phase 3 (Production):** 5-10 images per variant (multiple angles, lighting conditions)

### Recommended Characters to Start With

**Anime:**
1. Gojo Satoru (Season 2 Uniform) - Jujutsu Kaisen
2. Nezuko Kamado (Demon Form) - Demon Slayer
3. Naruto Uzumaki (Sage Mode) - Naruto
4. Sailor Moon (Classic Outfit) - Sailor Moon
5. Tanjiro Kamado (Demon Slayer Uniform) - Demon Slayer

**Marvel:**
6. Spider-Man (Homecoming Suit)
7. Iron Man (Mark 50)
8. Black Widow (Avengers)
9. Doctor Strange (Classic)
10. Scarlet Witch (WandaVision)

**DC:**
11. Wonder Woman (Classic)
12. Batman (Dark Knight)
13. Harley Quinn (Suicide Squad)
14. Flash (Justice League)
15. Superman (Man of Steel)

**Video Games:**
16. Link (Breath of the Wild)
17. Zelda (Breath of the Wild)
18. Cloud Strife (Final Fantasy VII)
19. Geralt (Witcher 3)
20. Aloy (Horizon Zero Dawn)

### Where to Find These Images

**Best Sources:**
1. **Official Art:**
   - Character wiki pages (Fandom wikis)
   - Official anime/game websites
   - Art books (digital scans)

2. **High-Quality Screenshots:**
   - Anime episodes (HD screenshots)
   - Game screenshots (photo mode)
   - Official trailers

3. **Cosplay References:**
   - Pinterest boards (search "{character} cosplay reference")
   - r/cosplay subreddit
   - Cosplay.com galleries
   - WorldCosplay.net

4. **Google Images:**
   - Use "Tools" → "Size" → "Large"
   - Use "Tools" → "Type" → "Photo" or "Clip art"
   - Add "high resolution" to search query

**WARNING:** Avoid fan art unless it's extremely accurate to original design.

---

## 📂 Folder 2: Attire Item Images

**Location:** `forgemind-ai/datasets/attire_images/`

**Purpose:** Photos of individual attire items (wigs, tops, bottoms, shoes, accessories) for visual similarity matching (Phase 2)

### ⚠️ Important Note

**This folder is AUTO-POPULATED from the mobile app!**

When users log their owned items in the app (via photo upload), those images are stored here with metadata.

**You DON'T need to manually collect these images.**

### If You Want Test Data (Optional)

**Search Terms:**
```
"cosplay wig {color} {style}"
"cosplay jacket {color} {style}"
"cosplay pants {color}"
"cosplay shoes {color} {type}"
"cosplay accessory {item}"
```

**Examples:**
```
"white spiky cosplay wig"
"black high collar jacket cosplay"
"black dress pants formal"
"white blindfold cosplay accessory"
```

**Requirements:**
- Clear product photos
- Plain background (white/gray preferred)
- Item centered in frame
- Good lighting
- High resolution
- No watermarks if possible

**Naming:** Not important (app will handle this)

---

## 📂 Folder 3: Cosplay Match Rules (JSON Files)

**Location:** `forgemind-ai/datasets/cosplay_matches/`

**Purpose:** JSON files defining what items each character variant requires

### ⚠️ This is NOT images - it's JSON data

**You don't search for images here.** Instead, you create JSON files based on the character reference images you collected.

**Example:** See `gojo-satoru_season-2-uniform.json` for the template.

### How to Create Match Rules

**For each character reference image you collected:**

1. Look at the image
2. Identify required attire items:
   - Wig (color, style, length)
   - Top (type, color, style)
   - Bottom (type, color)
   - Shoes (type, color)
   - Accessories (type, color)

3. Create JSON file with requirements

**Template:** (see existing file for full example)
```json
{
  "character_id": "character-name",
  "variant_id": "variant-name",
  "required_items": {
    "wig": {
      "required": true,
      "attributes": {"color": "#FFFFFF", "style": "spiky"},
      "keywords": ["white", "spiky", "short"]
    },
    "top": {...},
    "bottom": {...}
  }
}
```

---

## 🎯 Quick Start: What to Collect First

### Phase 1: Testing (Collect These First)

**Goal:** Get AI working with 5 characters

**What to collect:**
1. ✅ Gojo Satoru (Season 2 Uniform) - ALREADY DONE
2. 📷 Nezuko Kamado (Demon Form) - 1 full body image
3. 📷 Spider-Man (Homecoming) - 1 full body image
4. 📷 Naruto (Sage Mode) - 1 full body image
5. 📷 Sailor Moon (Classic) - 1 full body image

**Time estimate:** 30-60 minutes to find and download 4 more images

### Phase 2: Expansion (After Testing Works)

**Goal:** Add 10-15 more popular characters

**Categories:**
- 5 more anime characters
- 5 more Marvel characters
- 5 more from games/DC

**Time estimate:** 2-3 hours

### Phase 3: Full Dataset (Production Ready)

**Goal:** 50-100 character variants with multiple angles

**Time estimate:** Several days, but done gradually

---

## 📝 Image Collection Checklist Template

Use this checklist when collecting images:

```
Character: _________________________
Variant: ___________________________

□ Found full-body reference image
□ Image is high resolution (800x800+)
□ Outfit details are clear
□ Colors are accurate
□ Saved with correct filename: {character}_{variant}.jpg
□ Copied to: forgemind-ai/datasets/character_images/
□ Created JSON match rules file
□ Copied to: forgemind-ai/datasets/cosplay_matches/
□ Tested AI matching with this character
```

---

## 🔍 Specific Search Examples

### Anime Character: Nezuko Kamado (Demon Form)

**Search queries:**
```
"nezuko kamado full body official art"
"nezuko demon slayer pink kimono"
"nezuko character design reference"
"nezuko cosplay reference front"
```

**What to look for:**
- Pink and black checkered kimono
- Orange obi (sash)
- Bamboo muzzle
- Long black hair with orange tips
- Pink eyes
- Full body visible

**Save as:** `nezuko-kamado_demon-form.jpg`

**Required items for JSON:**
- Wig: Long black with orange ombre, straight
- Top: Pink and black checkered kimono with orange obi
- Accessory: Bamboo muzzle
- Color palette: #FFB3D9 (pink), #000000 (black), #FF6B35 (orange)

---

### Marvel Character: Spider-Man (Homecoming)

**Search queries:**
```
"spider-man homecoming suit full body"
"mcu spider-man tom holland suit"
"homecoming suit reference photo"
"spider-man stark suit details"
```

**What to look for:**
- Red and blue suit
- Black web pattern
- Spider logo on chest
- Tony Stark tech details
- Full body in classic Spider-Man pose

**Save as:** `spider-man_homecoming-suit.jpg`

**Required items for JSON:**
- Top: Red and blue bodysuit with web pattern
- Bottom: (integrated into top)
- Accessory: Web shooters, mask
- Color palette: #DC143C (red), #00008B (dark blue), #000000 (black)

---

### Video Game Character: Link (Breath of the Wild)

**Search queries:**
```
"link breath of the wild full body"
"botw link character design"
"link blue tunic reference"
"zelda botw link official art"
```

**What to look for:**
- Blue Champion's Tunic
- Brown leather straps and belt
- Sheikah Slate on hip
- Blonde hair
- Pointed ears
- Master Sword and Hylian Shield (optional)

**Save as:** `link_breath-of-the-wild.jpg`

**Required items for JSON:**
- Wig: Blonde, medium length, slightly messy
- Top: Blue tunic with gold details
- Bottom: White/cream pants
- Shoes: Brown leather boots
- Accessories: Brown leather straps, pointed ear tips (prosthetics)
- Color palette: #4A90E2 (blue), #8B4513 (brown), #F5DEB3 (cream)

---

## 💾 File Size Guidelines

**Character Reference Images:**
- Minimum: 500KB
- Recommended: 1-3MB
- Maximum: 10MB (no need for larger)
- Format: JPG or PNG
- Dimensions: At least 800x800px, ideally 1200x1200px+

**Compression:**
- Use moderate compression
- Quality: 85-95%
- Avoid over-compressed images (artifacts, blurriness)

---

## 🚀 Quick Collection Workflow

1. **Open spreadsheet or text file** - Track what you've collected
2. **Pick 5 characters** from recommended list
3. **For each character:**
   - Open Google Images
   - Search: "{character} {variant} full body"
   - Filter: Tools → Size → Large
   - Find best image (full body, clear, high-res)
   - Save as: `{character-slug}_{variant-slug}.jpg`
   - Copy to: `forgemind-ai/datasets/character_images/`
4. **Create JSON files** for each (use Gojo example as template)
5. **Test AI matching** with new characters

**Time per character:** 5-10 minutes
**Total for 5 characters:** 30-50 minutes

---

## ✅ Summary

### What Images You Need

**Folder 1: character_images/** (YOU COLLECT THESE)
- Character reference images
- Full body shots
- Clear outfit details
- 1+ image per character variant
- Start with 5, expand to 50+

**Folder 2: attire_images/** (AUTO-POPULATED)
- User-uploaded attire photos
- App handles this automatically
- You don't need to collect these

**Folder 3: cosplay_matches/** (YOU CREATE JSON)
- Not images - JSON files
- Define required items per character
- Based on reference images
- Use template provided

### Immediate Action Items

1. ✅ Gojo Satoru - Already done
2. 📷 Collect 4 more character reference images
3. 📝 Create 4 more JSON match files
4. 🧪 Test AI with new characters
5. 🎯 Expand dataset gradually

**Ready to start collecting!** Use the search queries above and save images to `forgemind-ai/datasets/character_images/`.

