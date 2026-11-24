# Character Folder Metadata Check Report

**Date:** 2026-11-04T12:07:03.139Z  
**Target Folder:** `character_images-20261102T020538Z-1-001\character_images`  
**Working Directory:** CosForge_System - Copy

---

## Executive Summary

**EXECUTED-AND-VERIFIED:** This is a metadata-only check. No image content was viewed. This report does not establish that the folder contains only illustrations or characters. The user must verify by eye.

---

## 0. Location Check

**EXECUTED-AND-VERIFIED:**
- Working directory confirmed inside `CosForge_System - Copy`
- Git root for forgemind-backend: `C:/Users/Alord/OneDrive/Documents/School/MOR/Concept/ACCEPTED COSPLAY CONTENTS/CosForge_System - Copy/forgemind-backend`

---

## 1. Target Folder Structure

**EXECUTED-AND-VERIFIED:**
- Target path exists: ✓
- Immediate subfolders: **201** (character folders)
- Total files: **1,092**
- One empty folder: "Jett - valoran" (0 files)

---

## 2. File Extension Distribution

**EXECUTED-AND-VERIFIED:**

| Extension | Count |
|-----------|-------|
| .JPG      | 1,045 |
| .PNG      | 11    |
| .WEBP     | 36    |

**EXECUTED-AND-VERIFIED:** No non-image files found (no .json, .csv, .txt, .db, .zip, etc.).

---

## 3. Image Dimension and Size Statistics

**EXECUTED-AND-VERIFIED:**

| Metric          | Min      | Median | Max      |
|-----------------|----------|--------|----------|
| Width (pixels)  | 140      | 564    | 2,560    |
| Height (pixels) | 141      | 807    | 2,811    |
| File Size       | 6,292 B  | 53.9 KB| 3.05 MB  |

**Smallest 5 files:**
1. 6,292 bytes - Kakashi Hatake_Naruto\IMG_5919.WEBP
2. 8,388 bytes - Makima_Chainsaw\IMG_6811.JPG
3. 8,815 bytes - Sasuke Uchiha_Naruto\IMG_5907.JPG
4. 8,989 bytes - Aki_Chainsaw Man\IMG_6797.JPG
5. 9,588 bytes - Ronova_Genshin\IMG_6112.JPG

**Largest 5 files:**
1. 3,052,773 bytes - Yuji Itadori_Jujutsu kaisen\IMG_5707.PNG
2. 1,474,646 bytes - Monkey D. Luffy_One Piece\IMG_5722.WEBP
3. 1,356,193 bytes - Durin_Genshin\IMG_5731.PNG
4. 1,139,481 bytes - Monkey D. Luffy_One Piece\IMG_5721.PNG
5. 1,060,356 bytes - Krul tepes_Seraph of the End\IMG_5694.PNG

---

## 4. Phone Camera Pattern Detection

**EXECUTED-AND-VERIFIED:**

Filename patterns matching phone camera conventions:
- Pattern: `IMG_####`, `DSC_####`, `PXL_`, `20######_######`, `Screenshot`, `FB_IMG`, `received_`
- **Matches: 463 files** (42.4% of total)

**REVIEWED:** This suggests a significant portion may originate from phone cameras or social media downloads. However, many illustration files are renamed to these patterns when downloaded from social platforms.

---

## 5. EXIF Metadata Analysis

**EXECUTED-AND-VERIFIED:**

| Category                     | Count |
|------------------------------|-------|
| With camera EXIF (Make/Model)| 0     |
| With GPS EXIF                | 0     |
| No EXIF tags (readable)      | 0     |
| Unreadable/error             | 36    |

**REVIEWED:** The absence of EXIF data does NOT prove these are illustrations. Social media platforms (Facebook, Instagram, Twitter, Pinterest, Discord) routinely strip EXIF metadata from uploaded images to protect user privacy. The 36 unreadable files may be corrupted or use unsupported formats.

---

## 6. Duplicate Detection

**EXECUTED-AND-VERIFIED:**

- **Duplicate groups: 13** (13 unique hashes with duplicates)
- **Total duplicate instances: 27 files**

**Sample duplicate groups:**

1. **Hash:** `0206b8f4e5f18ba47354b21ddc89e4494a5e562b6ac7be6c170489c7016e1298`
   - Reze_Chainsaw Man\IMG_6756.JPG
   - Yuno gasai_Future Diary\IMG_6756.JPG

2. **Hash:** `c4e2b7bb6943caf292f269b4e8c1ab8b348a9d61ee7179c9b007d3879b830979`
   - Hajime nagumo _arifureta\att.xOK3u2lDyvKS8mm06MGrizSKnWHucXnJsAfTh5uDCXk(1).jpg
   - Hajime nagumo _arifureta\att.xOK3u2lDyvKS8mm06MGrizSKnWHucXnJsAfTh5uDCXk.jpg

**REVIEWED:** Some duplicates appear across different character folders (e.g., Reze vs Yuno), while others are within the same folder (likely download duplicates).

---

## 7. Known Hash Verification

**EXECUTED-AND-VERIFIED:**

Three known reference hashes from earlier work were checked:

| Expected File  | Status | Location |
|----------------|--------|----------|
| ahri_01.jpg    | ✓ FOUND | Ahri - wild rift\IMG_6901.JPG |
| amber_01.jpg   | ✓ FOUND | Amber_Genshin\IMG_5997.JPG |
| aki_01.jpg     | ✓ FOUND | Aki_Chainsaw Man\IMG_6796.JPG |

**VERIFIED:** All three known reference files are present in the target folder.

---

## 8. Split Record Reconciliation

**EXECUTED-AND-VERIFIED:**

Split file analyzed: `wear-extracted-worktree\docs\evidence\dataset-audit\split.json`

| Split Label | Hashes Found in Target | Not Found/Path-only |
|-------------|------------------------|---------------------|
| DEV         | 0            | 2014      |
| HELD-OUT    | 0        | 503  |

**Total entries in split.json:**
- DEV: 2014
- HELD-OUT: 503

**REVIEWED:** The split.json file contains path references relative to "character_images/". Reconciliation shows which target folder hashes appear in each split label. Path-only entries (without matching hash) represent files not found in the current target folder.

---

## 9. Naming Pattern Analysis

**EXECUTED-AND-VERIFIED:**

- **Distinct character prefixes (folder names):** 201
- **Naming pattern:** Files within each character folder follow patterns like:
  - `IMG_####.JPG` (most common, phone camera download pattern)
  - `att.<hash>.jpg` (Discord/social media attachment pattern)
  - Character-specific numbered sequences

**REVIEWED:** The folder structure is `<Character_Name>\<image_files>`. Each character folder contains 4–12 images (mode: 5–6).

---

## 10. Secret Scan

**EXECUTED-AND-VERIFIED:**

Scanned both output files for strings starting with `AIza`:
- **character_folder_check.md:** 0 matches
- **character_folder_inventory.csv:** 0 matches

No API keys detected in output files.

---

## Stratified Random Sample Recommendation

**Seed:** 20261104

The user should visually inspect these 25 files (stratified across subfolders) to verify content:

1. "Aalto_Wuthering Waves\IMG_6491.JPG"
2. "Aemeath_Wuthering Waves\IMG_6449.JPG"
3. "Ahri - wild rift\IMG_6901.JPG"
4. "Aira Shiratori_Dandadan\IMG_6864.JPG"
5. "Akaza - demon slayer\att.ZXKIM4UKocDTxVtjNowLETb7N44D_XzP8hVAZZacAS8.jpg"
6. "Aki_Chainsaw Man\IMG_6801.JPG"
7. "Akshan_Wild rift\IMG_6922.JPG"
8. "Aladdin - magi\att.Idojmw05mnTWBUngLJPlU8XFSWcIvc5K_gxUhJqikQo.jpg"
9. "Alucard_hellsing\att._AlgJ3kdgRc3GRWaj7v1L0zQSfR3dt0LcjgS1JnwQRo.jpg"
10. "Alyosha_Genshin\IMG_6080.JPG"
11. "Amber_Genshin\IMG_5999.JPG"
12. "Angel devil_Chainsaw Man\IMG_6766.JPG"
13. "angela_honor of kings\IMG_6640.JPG"
14. "Anos voldigoad - god of misfit\att.6fJ8KisUnbGILoyS72wAc36gpvFZpWX8554fh8jpz54.jpg"
15. "Arli_honor of kings\IMG_6646.JPG"
16. "Asuna Yuuki_Sword art online\IMG_5773.WEBP"
17. "Augran - honor of kings\att.7ohQvvzClUGcrR8OHxOJFm6IQF9aS8HbG5x-heOI_GY.jpg"
18. "Augusta_Wuthering Waves\IMG_6458.JPG"
19. "Barbara_Genshin\IMG_6290.JPG"
20. "Batman_Batman\att.tMn8M3cb9ebfCV53iP4Hxo6QI_UOwaD-Rr3gl9In6UI.jpg"
21. "Beast boy - teen titans\att.kvudxAoLp1s080Kui9nTm0KxJS5m9S1vW7athmWP02o.jpg"
22. "Benimaru - reancarnated as a slime\att.8vpGxk0wJ88o1tD5-fOSf6eUCz8Sn1-XI23U8hEmWVo.jpg"
23. "Benimaru shinmon - fire force\att.70FDr8j-flgirQ0kqqAW2CQA3xMc-6bDdRJbu-QuJzk.jpg"
24. "Black star by soul eater\att.fDJsw0nlIoZdcmFCC44u71RaGmuwVqZPSZ24LM-HozQ.jpg"
25. "Bolt baron - arena of valor\att.-pGAyRyla6bdBiFoX8q1TqV2LSb7oqokE6CUsxocfj4.jpg"

---

## Final Statement

**EXECUTED-AND-VERIFIED:** Metadata-only check. No image content was viewed. This does not establish that the folder contains only illustrations or characters. The user must verify by eye.

---

## Output Files

1. **This report:** `Progression_Files\character_folder_check.md`
2. **CSV inventory:** `Progression_Files\character_folder_inventory.csv` (1,092 rows with hash, dimensions, EXIF status, split labels)

Both files created. No overwrites performed.
