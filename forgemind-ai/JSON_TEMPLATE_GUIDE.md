# JSON Match Rules Template Guide

**Purpose:** Step-by-step guide to create match rules JSON files for new characters

---

## 📋 Template File

**Location:** Copy this template for each new character

**Filename format:** `{character-slug}_{variant-slug}.json`

```json
{
  "character_id": "character-name-lowercase",
  "variant_id": "variant-name-lowercase",
  "character_name": "Character Proper Name",
  "variant_name": "Variant Proper Name",
  "source": "Anime/Game/Movie Name",
  "required_items": {
    "wig": {
      "required": true,
      "attributes": {
        "color": "#HEXCODE",
        "style": "straight/curly/spiky/wavy",
        "length": "short/medium/long"
      },
      "keywords": ["color", "style", "length", "other descriptors"]
    },
    "top": {
      "required": true,
      "attributes": {
        "type": "shirt/jacket/dress/bodysuit/etc",
        "color": "#HEXCODE",
        "style": "casual/formal/athletic/etc"
      },
      "keywords": ["color", "type", "style", "material", "features"]
    },
    "bottom": {
      "required": true,
      "attributes": {
        "type": "pants/skirt/shorts/etc",
        "color": "#HEXCODE"
      },
      "keywords": ["color", "type", "style"]
    },
    "shoes": {
      "required": false,
      "attributes": {
        "type": "boots/sneakers/heels/sandals/etc",
        "color": "#HEXCODE"
      },
      "keywords": ["color", "type", "style"]
    },
    "accessory": {
      "required": true,
      "attributes": {
        "type": "specific accessory name",
        "color": "#HEXCODE"
      },
      "keywords": ["color", "type", "purpose"]
    }
  },
  "color_palette": {
    "primary": "#HEXCODE",
    "secondary": "#HEXCODE",
    "accent": "#HEXCODE"
  },
  "notes": "Brief description of the outfit"
}
```

---

## 🎯 Step-by-Step: Creating a JSON File

### Step 1: Choose Your Character

**Example:** Let's create one for Nezuko Kamado (Demon Form)

**Filename:** `nezuko-kamado_demon-form.json`

---

### Step 2: Fill in Basic Info

```json
{
  "character_id": "nezuko-kamado",
  "variant_id": "demon-form",
  "character_name": "Nezuko Kamado",
  "variant_name": "Demon Form",
  "source": "Demon Slayer (Kimetsu no Yaiba)",
```

**Rules:**
- `character_id`: All lowercase, hyphens instead of spaces
- `variant_id`: All lowercase, hyphens instead of spaces
- `character_name`: Proper capitalization
- `variant_name`: Proper capitalization
- `source`: Official name of anime/game/movie

---

### Step 3: Identify Required Items

**Look at your reference image and list:**
1. What items are ABSOLUTELY REQUIRED for this cosplay?
2. What items are optional but nice to have?

**For Nezuko:**
- ✅ Wig (required) - Long black with orange tips
- ✅ Kimono top (required) - Pink checkered pattern
- ✅ Obi belt (required) - Orange/red sash
- ❌ Shoes (optional) - Often barefoot or simple sandals
- ✅ Bamboo muzzle (required) - Iconic accessory

---

### Step 4: Get Color Hex Codes

**Use an eyedropper tool or color picker:**

1. **Online Tool:** https://imagecolorpicker.com/
   - Upload your reference image
   - Click on colors you want
   - Copy hex codes

2. **Photoshop/GIMP:**
   - Open image
   - Use eyedropper tool
   - Note hex codes

**For Nezuko:**
- Pink kimono: `#FFB3D9`
- Black kimono: `#000000`
- Orange obi: `#FF6B35`
- Hair black: `#000000`
- Hair tips: `#FF6B35`

---

### Step 5: Fill in Wig Details

```json
"wig": {
  "required": true,
  "attributes": {
    "color": "#000000",
    "style": "straight",
    "length": "long"
  },
  "keywords": ["black", "long", "straight", "orange-tips", "ombre", "waist-length"]
}
```

**Attribute options:**
- **Style:** straight, curly, wavy, spiky, messy, braided
- **Length:** short (above ears), medium (shoulder-length), long (past shoulders)
- **Color:** Use hex code of dominant color

**Keywords:** Add 5-10 descriptive words someone might use when categorizing their wig

---

### Step 6: Fill in Top Details

```json
"top": {
  "required": true,
  "attributes": {
    "type": "kimono",
    "color": "#FFB3D9",
    "style": "traditional"
  },
  "keywords": ["pink", "checkered", "kimono", "traditional", "japanese", "pattern", "demon-slayer"]
}
```

**Type options:** shirt, t-shirt, jacket, coat, dress, bodysuit, kimono, robe, vest, hoodie, tank-top, blouse, etc.

**Style options:** casual, formal, athletic, traditional, modern, vintage, etc.

**Keywords:** Include color names, pattern descriptions, material types, style words

---

### Step 7: Fill in Bottom Details

**Note:** Nezuko's kimono is a full dress, so bottom is integrated

**Option A: If integrated (like Nezuko):**
```json
"bottom": {
  "required": false,
  "attributes": {
    "type": "integrated",
    "color": "#FFB3D9"
  },
  "keywords": ["kimono-integrated", "not-separate"]
}
```

**Option B: If separate bottom exists:**
```json
"bottom": {
  "required": true,
  "attributes": {
    "type": "pants",
    "color": "#000000"
  },
  "keywords": ["black", "pants", "dress-pants", "formal"]
}
```

---

### Step 8: Fill in Shoes Details

```json
"shoes": {
  "required": false,
  "attributes": {
    "type": "sandals",
    "color": "#8B4513"
  },
  "keywords": ["brown", "sandals", "traditional", "japanese", "zori", "geta"]
}
```

**Set `"required": false`** if:
- Character often barefoot
- Shoes not iconic to the character
- Shoes hidden in most reference images

**Set `"required": true`** if:
- Shoes are distinctive (like Spider-Man boots)
- Shoes are essential to the look
- Shoes are always visible

---

### Step 9: Fill in Accessories

```json
"accessory": {
  "required": true,
  "attributes": {
    "type": "bamboo-muzzle",
    "color": "#D2691E"
  },
  "keywords": ["bamboo", "muzzle", "mouth-piece", "brown", "wooden", "demon-slayer"]
}
```

**Common accessory types:**
- Headband, blindfold, mask, hat, crown, tiara
- Belt, sash, obi, scarf
- Gloves, bracelet, necklace, earrings
- Weapon, prop, bag, pouch
- Wings, tail, horns (costume pieces)

**Pro tip:** If multiple accessories are essential, you can add more:
```json
"accessory_1": {...},
"accessory_2": {...}
```

---

### Step 10: Define Color Palette

```json
"color_palette": {
  "primary": "#FFB3D9",
  "secondary": "#000000",
  "accent": "#FF6B35"
}
```

**Rules:**
- **Primary:** Most dominant color in outfit
- **Secondary:** Second most common color
- **Accent:** Pop of color (details, trim, accessories)

**Purpose:** Used for quick visual reference and future visual matching

---

### Step 11: Add Notes

```json
"notes": "Nezuko's iconic demon form outfit from Demon Slayer featuring pink checkered kimono with orange obi and bamboo muzzle"
```

**Keep it brief** - 1-2 sentences describing the outfit's significance or key features

---

## ✅ Complete Example: Nezuko Kamado

**File:** `nezuko-kamado_demon-form.json`

```json
{
  "character_id": "nezuko-kamado",
  "variant_id": "demon-form",
  "character_name": "Nezuko Kamado",
  "variant_name": "Demon Form",
  "source": "Demon Slayer (Kimetsu no Yaiba)",
  "required_items": {
    "wig": {
      "required": true,
      "attributes": {
        "color": "#000000",
        "style": "straight",
        "length": "long"
      },
      "keywords": ["black", "long", "straight", "orange-tips", "ombre", "waist-length"]
    },
    "top": {
      "required": true,
      "attributes": {
        "type": "kimono",
        "color": "#FFB3D9",
        "style": "traditional"
      },
      "keywords": ["pink", "checkered", "kimono", "traditional", "japanese", "pattern", "demon-slayer"]
    },
    "bottom": {
      "required": false,
      "attributes": {
        "type": "integrated",
        "color": "#FFB3D9"
      },
      "keywords": ["kimono-integrated", "not-separate"]
    },
    "shoes": {
      "required": false,
      "attributes": {
        "type": "sandals",
        "color": "#8B4513"
      },
      "keywords": ["brown", "sandals", "traditional", "japanese", "zori"]
    },
    "accessory": {
      "required": true,
      "attributes": {
        "type": "bamboo-muzzle",
        "color": "#D2691E"
      },
      "keywords": ["bamboo", "muzzle", "mouth-piece", "brown", "wooden", "demon-slayer"]
    }
  },
  "color_palette": {
    "primary": "#FFB3D9",
    "secondary": "#000000",
    "accent": "#FF6B35"
  },
  "notes": "Nezuko's iconic demon form outfit featuring pink checkered kimono with orange obi and bamboo muzzle"
}
```

---

## 🚀 Quick Creation Workflow

**Time estimate:** 5-10 minutes per character

1. **Copy template** (30 seconds)
2. **Rename file** (30 seconds)
3. **Fill basic info** (1 minute)
4. **Get hex codes from image** (2 minutes)
5. **Fill required items** (3-5 minutes)
6. **Add color palette** (1 minute)
7. **Write notes** (30 seconds)
8. **Save and test** (1 minute)

---

## 🎨 Color Hex Code Quick Reference

### Common Cosplay Colors

```
White:      #FFFFFF
Black:      #000000
Red:        #DC143C
Blue:       #0000FF
Navy:       #000080
Dark Blue:  #00008B
Light Blue: #87CEEB
Green:      #008000
Dark Green: #006400
Yellow:     #FFFF00
Orange:     #FF6B35
Pink:       #FFB3D9
Purple:     #800080
Brown:      #8B4513
Gray:       #808080
Silver:     #C0C0C0
Gold:       #FFD700
Beige:      #F5F5DC
Cream:      #FFFDD0
```

### Anime-Specific Colors

```
Gojo White:     #F0F0F0
Nezuko Pink:    #FFB3D9
Naruto Orange:  #FF6600
Sailor Blue:    #0047AB
Spider Red:     #DC143C
Pikachu Yellow: #FFDE00
```

---

## 🔍 Validation Checklist

Before saving your JSON file:

**Structure**
- [ ] Valid JSON syntax (use JSONLint.com to validate)
- [ ] All required fields present
- [ ] No trailing commas
- [ ] Proper quote marks (")

**Content**
- [ ] character_id matches filename
- [ ] variant_id matches filename
- [ ] Hex codes start with #
- [ ] At least 3-5 keywords per item
- [ ] "required" field is true/false (not missing)

**Logic**
- [ ] At least one item marked as required: true
- [ ] Color palette matches outfit colors
- [ ] Keywords are descriptive and searchable
- [ ] Type values are lowercase single-words or hyphenated

**Test**
- [ ] File opens in JSON viewer without errors
- [ ] AI can load the file (test via API)
- [ ] Colors look correct when viewing hex codes

---

## 🐛 Common Mistakes

### Mistake 1: Invalid JSON Syntax

❌ **Wrong:**
```json
"keywords": ["red", "jacket", "formal",]  // trailing comma
```

✅ **Right:**
```json
"keywords": ["red", "jacket", "formal"]
```

---

### Mistake 2: Missing Hash on Hex Codes

❌ **Wrong:**
```json
"color": "FF0000"
```

✅ **Right:**
```json
"color": "#FF0000"
```

---

### Mistake 3: Using Color Names Instead of Hex

❌ **Wrong:**
```json
"color": "red"
```

✅ **Right:**
```json
"color": "#DC143C"
```

*Note: Color names are OK in keywords, but attributes should use hex*

---

### Mistake 4: Forgetting Required Field

❌ **Wrong:**
```json
"wig": {
  "attributes": {...}
}
```

✅ **Right:**
```json
"wig": {
  "required": true,
  "attributes": {...}
}
```

---

### Mistake 5: Empty Keywords Array

❌ **Wrong:**
```json
"keywords": []
```

✅ **Right:**
```json
"keywords": ["black", "pants", "formal", "dress-pants"]
```

---

## 📚 More Examples

### Example 2: Spider-Man (Homecoming)

**File:** `spider-man_homecoming-suit.json`

```json
{
  "character_id": "spider-man",
  "variant_id": "homecoming-suit",
  "character_name": "Spider-Man",
  "variant_name": "Homecoming Suit (Stark Suit)",
  "source": "Spider-Man: Homecoming (MCU)",
  "required_items": {
    "wig": {
      "required": false,
      "attributes": {
        "color": "#000000",
        "style": "short",
        "length": "short"
      },
      "keywords": ["mask-covers-hair", "not-visible"]
    },
    "top": {
      "required": true,
      "attributes": {
        "type": "bodysuit",
        "color": "#DC143C",
        "style": "fitted"
      },
      "keywords": ["red", "blue", "bodysuit", "spandex", "web-pattern", "spider-logo", "superhero"]
    },
    "bottom": {
      "required": false,
      "attributes": {
        "type": "integrated",
        "color": "#DC143C"
      },
      "keywords": ["bodysuit-integrated", "full-body"]
    },
    "shoes": {
      "required": true,
      "attributes": {
        "type": "boots",
        "color": "#DC143C"
      },
      "keywords": ["red", "boots", "integrated", "superhero"]
    },
    "accessory": {
      "required": true,
      "attributes": {
        "type": "mask",
        "color": "#DC143C"
      },
      "keywords": ["red", "mask", "web-pattern", "spider-eyes", "full-head"]
    }
  },
  "color_palette": {
    "primary": "#DC143C",
    "secondary": "#00008B",
    "accent": "#000000"
  },
  "notes": "Spider-Man's Stark-designed suit from Homecoming featuring red and blue color scheme with black web pattern"
}
```

---

### Example 3: Naruto (Sage Mode)

**File:** `naruto-uzumaki_sage-mode.json`

```json
{
  "character_id": "naruto-uzumaki",
  "variant_id": "sage-mode",
  "character_name": "Naruto Uzumaki",
  "variant_name": "Sage Mode",
  "source": "Naruto Shippuden",
  "required_items": {
    "wig": {
      "required": true,
      "attributes": {
        "color": "#FFD700",
        "style": "spiky",
        "length": "short"
      },
      "keywords": ["blonde", "yellow", "spiky", "anime", "short", "messy"]
    },
    "top": {
      "required": true,
      "attributes": {
        "type": "jacket",
        "color": "#FF6600",
        "style": "ninja"
      },
      "keywords": ["orange", "jacket", "ninja", "black-trim", "high-collar", "zip-up"]
    },
    "bottom": {
      "required": true,
      "attributes": {
        "type": "pants",
        "color": "#FF6600"
      },
      "keywords": ["orange", "pants", "ninja", "cargo-pants"]
    },
    "shoes": {
      "required": true,
      "attributes": {
        "type": "sandals",
        "color": "#000080"
      },
      "keywords": ["blue", "ninja-sandals", "shinobi", "open-toe"]
    },
    "accessory": {
      "required": true,
      "attributes": {
        "type": "headband",
        "color": "#000080"
      },
      "keywords": ["blue", "headband", "metal-plate", "leaf-village", "forehead-protector"]
    }
  },
  "color_palette": {
    "primary": "#FF6600",
    "secondary": "#000000",
    "accent": "#000080"
  },
  "notes": "Naruto's iconic orange and black ninja outfit with Konoha headband, worn during Sage Mode training"
}
```

---

## ✅ Final Checklist

Before moving to the next character:

- [ ] JSON file created with correct filename
- [ ] File saved in `datasets/cosplay_matches/` folder
- [ ] Valid JSON syntax (no errors)
- [ ] All hex codes start with #
- [ ] At least one item is required: true
- [ ] 5+ keywords per item
- [ ] Color palette matches outfit
- [ ] Notes describe the outfit briefly
- [ ] Tested by loading in AI (optional but recommended)

---

## 🎯 Quick Win: Create 5 JSON Files in 30 Minutes

**Characters to start with:**
1. ✅ Gojo Satoru (Season 2) - Already done!
2. Nezuko Kamado (Demon Form) - Use example above
3. Spider-Man (Homecoming) - Use example above
4. Naruto (Sage Mode) - Use example above
5. Pick one more popular character

**Time per file:** ~6 minutes × 4 remaining = ~24 minutes

**You'll have:** 5 characters ready for AI matching! 🎉

