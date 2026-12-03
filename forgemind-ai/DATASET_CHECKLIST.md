# Dataset Collection Master Checklist

**Purpose:** Track your progress collecting character datasets for AI training

---

## 📊 Progress Tracker

**Phase 1 Target:** 5 characters  
**Phase 2 Target:** 15 characters  
**Phase 3 Target:** 50+ characters

**Current Status:** 1/5 complete (Gojo Satoru ✅)

---

## ✅ Character Collection Checklist

### Character 1: Gojo Satoru (Season 2 Uniform) ✅ COMPLETE

- [x] Reference image collected
- [x] Image saved: `gojo-satoru_season-2-uniform.jpg`
- [x] Image in folder: `datasets/character_images/`
- [x] JSON file created: `gojo-satoru_season-2-uniform.json`
- [x] JSON in folder: `datasets/cosplay_matches/`
- [x] AI tested successfully
- [x] Match results: 87% quality (excellent)

**Status:** ✅ READY TO USE

---

### Character 2: ______________________ ⏳ IN PROGRESS

**Character Name:** _______________________________  
**Variant:** _______________________________  
**Source:** _______________________________

**Tasks:**
- [ ] Found reference image
- [ ] Image quality checked (see IMAGE_EXAMPLES_GUIDE.md)
- [ ] Image saved with correct filename
- [ ] Copied to `datasets/character_images/`
- [ ] Hex color codes extracted
- [ ] JSON file created from template
- [ ] JSON validated (no syntax errors)
- [ ] JSON saved to `datasets/cosplay_matches/`
- [ ] Tested via API `/api/test` endpoint

**Notes:**
_____________________________________________
_____________________________________________

---

### Character 3: ______________________ ⏳ TODO

**Character Name:** _______________________________  
**Variant:** _______________________________  
**Source:** _______________________________

**Tasks:**
- [ ] Found reference image
- [ ] Image quality checked
- [ ] Image saved with correct filename
- [ ] Copied to `datasets/character_images/`
- [ ] Hex color codes extracted
- [ ] JSON file created from template
- [ ] JSON validated
- [ ] JSON saved to `datasets/cosplay_matches/`
- [ ] Tested via API

**Notes:**
_____________________________________________

---

### Character 4: ______________________ ⏳ TODO

**Character Name:** _______________________________  
**Variant:** _______________________________  
**Source:** _______________________________

**Tasks:**
- [ ] Found reference image
- [ ] Image quality checked
- [ ] Image saved with correct filename
- [ ] Copied to `datasets/character_images/`
- [ ] Hex color codes extracted
- [ ] JSON file created from template
- [ ] JSON validated
- [ ] JSON saved to `datasets/cosplay_matches/`
- [ ] Tested via API

**Notes:**
_____________________________________________

---

### Character 5: ______________________ ⏳ TODO

**Character Name:** _______________________________  
**Variant:** _______________________________  
**Source:** _______________________________

**Tasks:**
- [ ] Found reference image
- [ ] Image quality checked
- [ ] Image saved with correct filename
- [ ] Copied to `datasets/character_images/`
- [ ] Hex color codes extracted
- [ ] JSON file created from template
- [ ] JSON validated
- [ ] JSON saved to `datasets/cosplay_matches/`
- [ ] Tested via API

**Notes:**
_____________________________________________

---

## 🎯 Recommended Characters (Priority Order)

### Tier 1: Most Popular/Easiest (Start Here)

**Anime:**
- [ ] Nezuko Kamado (Demon Form) - Demon Slayer
- [ ] Tanjiro Kamado (Demon Slayer Uniform) - Demon Slayer
- [ ] Naruto Uzumaki (Sage Mode) - Naruto
- [ ] Sailor Moon (Classic) - Sailor Moon
- [ ] Pikachu (Classic) - Pokémon

**Marvel:**
- [ ] Spider-Man (Homecoming)
- [ ] Iron Man (Mark 50)
- [ ] Black Widow (Avengers)
- [ ] Captain America (Endgame)
- [ ] Thor (Ragnarok)

### Tier 2: Popular Characters

**Anime:**
- [ ] Deku/Izuku Midoriya (Hero Costume) - My Hero Academia
- [ ] Luffy (Post-Timeskip) - One Piece
- [ ] Eren Yeager (Survey Corps) - Attack on Titan
- [ ] Levi Ackerman (Survey Corps) - Attack on Titan
- [ ] Kakashi Hatake (Jonin) - Naruto

**DC:**
- [ ] Wonder Woman (Classic)
- [ ] Batman (Dark Knight)
- [ ] Harley Quinn (Suicide Squad)
- [ ] Superman (Man of Steel)
- [ ] Flash (Justice League)

### Tier 3: Video Game Characters

- [ ] Link (Breath of the Wild)
- [ ] Zelda (Breath of the Wild)
- [ ] Cloud Strife (Final Fantasy VII)
- [ ] Sephiroth (Final Fantasy VII)
- [ ] Mario (Classic)
- [ ] Luigi (Classic)
- [ ] Geralt (Witcher 3)
- [ ] Aloy (Horizon Zero Dawn)
- [ ] Kratos (God of War)
- [ ] Master Chief (Halo)

---

## 📁 Folder Status Check

### Character Images Folder

**Location:** `forgemind-ai/datasets/character_images/`

**Files collected:**
- [x] gojo-satoru_season-2-uniform.jpg (1.2MB, 1920x1080)
- [ ] _____________________________ (___MB, ___x___)
- [ ] _____________________________ (___MB, ___x___)
- [ ] _____________________________ (___MB, ___x___)
- [ ] _____________________________ (___MB, ___x___)

**Total:** 1/5 files

---

### Cosplay Matches Folder

**Location:** `forgemind-ai/datasets/cosplay_matches/`

**Files created:**
- [x] gojo-satoru_season-2-uniform.json (validated ✅)
- [ ] _____________________________.json (validated ___)
- [ ] _____________________________.json (validated ___)
- [ ] _____________________________.json (validated ___)
- [ ] _____________________________.json (validated ___)

**Total:** 1/5 files

---

### Attire Images Folder

**Location:** `forgemind-ai/datasets/attire_images/`

**Status:** Auto-populated from app (no action needed)

**Test images (optional):**
- [ ] Added test wig images (_____ files)
- [ ] Added test top images (_____ files)
- [ ] Added test bottom images (_____ files)
- [ ] Added test accessory images (_____ files)

---

## ⏱️ Time Tracking

**Phase 1 Goal:** Collect 5 characters in 2 hours

**Time spent:**
- Character 1 (Gojo): ✅ Complete (included with setup)
- Character 2: _____ minutes
- Character 3: _____ minutes
- Character 4: _____ minutes
- Character 5: _____ minutes

**Total time:** _____/120 minutes

**Average per character:** _____ minutes

---

## 🧪 Testing Checklist

After adding each character, verify it works:

### Test 1: File Validation

- [ ] Image opens correctly (no corruption)
- [ ] JSON opens in text editor (no errors)
- [ ] JSON validates at JSONLint.com
- [ ] Filename matches convention

### Test 2: API Loading

- [ ] Start AI server: `.\start_api.ps1`
- [ ] Call: `curl http://localhost:5000/api/characters`
- [ ] New character appears in list
- [ ] No error messages in server logs

### Test 3: Matching Test

- [ ] Call: `curl http://localhost:5000/api/match` with character_variant_id
- [ ] Returns match results (not "character not found")
- [ ] Suggested outfit contains items
- [ ] Match quality score makes sense

### Test 4: Mobile App Integration (After all 5 done)

- [ ] Start AI server
- [ ] Start mobile app
- [ ] Create project with new character
- [ ] AI matches are returned
- [ ] 3D preview shows match info

---

## 📊 Quality Metrics

Track the quality of your dataset:

### Image Quality

**Target:** 90%+ images are high quality

- Good images (800x800+, clear, full-body): ___/___
- Acceptable images (passable but not ideal): ___/___
- Poor images (need replacement): ___/___

**Quality score:** ___%

### JSON Completeness

**Target:** 100% JSON files have all required fields

- Complete JSON files (all fields filled): ___/___
- Incomplete JSON files (missing optional data): ___/___
- Invalid JSON files (syntax errors): ___/___

**Completeness score:** ___%

### Color Accuracy

**Target:** 90%+ hex codes accurately represent outfit colors

- Accurate colors (checked against reference): ___/___
- Approximate colors (close enough): ___/___
- Inaccurate colors (need correction): ___/___

**Accuracy score:** ___%

---

## 🎯 Milestones

### Milestone 1: First 5 Characters ⏳

**Goal:** Prove AI works with multiple characters

**Completion criteria:**
- [ ] 5 character images collected
- [ ] 5 JSON files created
- [ ] All 5 tested via API
- [ ] No errors or failures

**Reward:** 🎉 AI matching system is production-ready!

**Estimated time:** 2 hours

---

### Milestone 2: 15 Characters

**Goal:** Diverse dataset for better testing

**Completion criteria:**
- [ ] 15 character images (3x Milestone 1)
- [ ] Mix of anime/Marvel/DC/games
- [ ] All tested successfully
- [ ] Mobile app integration working

**Reward:** 🚀 Ready for thesis demo!

**Estimated time:** 4-6 hours (spread over multiple sessions)

---

### Milestone 3: 50+ Characters

**Goal:** Production-ready dataset

**Completion criteria:**
- [ ] 50+ character images
- [ ] Covers all major fandoms
- [ ] Multiple variants per popular character
- [ ] Visual similarity Phase 2 implemented

**Reward:** 🏆 Complete AI matching system!

**Estimated time:** 10-15 hours (gradual expansion)

---

## 🐛 Common Issues & Solutions

### Issue 1: Can't find good reference image

**Solution:**
- Try different search terms (see DATASET_IMAGE_GUIDE.md)
- Check character wikis for official art
- Use cosplay reference boards (Pinterest)
- Search "[character] character design sheet"

### Issue 2: Unsure about hex color codes

**Solution:**
- Use online color picker: imagecolorpicker.com
- Compare multiple reference images
- Check character wiki for official colors
- Use eyedropper in Photoshop/GIMP

### Issue 3: JSON syntax errors

**Solution:**
- Validate at JSONLint.com
- Check for trailing commas
- Ensure all quotes are double quotes (")
- Check all brackets {} [] are closed

### Issue 4: Character not showing in API

**Solution:**
- Check filename matches character_id + variant_id
- Ensure JSON is in correct folder
- Restart API server
- Check server logs for errors

---

## 📝 Notes & Observations

**What's working well:**
_____________________________________________
_____________________________________________

**What's challenging:**
_____________________________________________
_____________________________________________

**Ideas for improvement:**
_____________________________________________
_____________________________________________

**Characters users requested:**
_____________________________________________
_____________________________________________

---

## 🎉 Completion Certificate

**When you complete Phase 1 (5 characters):**

```
╔══════════════════════════════════════════╗
║                                          ║
║     DATASET COLLECTION COMPLETE!         ║
║                                          ║
║     Characters Collected: 5              ║
║     Quality Score: ___%                  ║
║     Time Invested: ___ hours             ║
║                                          ║
║     AI Matching System: READY! ✅        ║
║                                          ║
║     Great work! Your AI is now ready     ║
║     to match outfits for 5 different     ║
║     character variants!                  ║
║                                          ║
╚══════════════════════════════════════════╝
```

---

## 🚀 Next Steps After Phase 1

Once you have 5 characters ready:

1. **Test end-to-end workflow**
   - Create projects for all 5 characters
   - Verify AI matches for each
   - Check match quality scores

2. **Integrate with mobile app**
   - Add API call to ProjectDashboardScreen
   - Display AI matches in Preview3D
   - Test on real device

3. **Gather feedback**
   - Show to friends/testers
   - Note which matches are good/bad
   - Refine JSON rules based on feedback

4. **Expand dataset (Phase 2)**
   - Add 10 more characters
   - Focus on diverse outfits
   - Include user-requested characters

---

## ✅ Daily Progress Log

**Week 1:**
- Day 1: ✅ Gojo Satoru complete
- Day 2: ___ Character ___ added
- Day 3: ___ Character ___ added
- Day 4: ___ Characters ___ and ___ added
- Day 5: Testing and refinement

**Week 2:**
- Expanding to 15 characters...

---

**Keep this file updated as you progress! 📈**

