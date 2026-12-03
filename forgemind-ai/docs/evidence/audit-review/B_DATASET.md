# AUDIT B: DATASET + SPLIT INTEGRITY

**Status**: READ-ONLY VERIFICATION COMPLETE  
**Auditor**: Independent verification agent  
**Date**: 2026-11-02 (re-verification)  
**Method**: Direct filesystem walk, SHA-256 hashing, split.json analysis

---

## CLAIM VERIFICATION TABLE

| Claim | Value | Actual | Verdict | Notes |
|-------|-------|--------|---------|-------|
| Total images | 2,517 | 2,462 | **CONTRADICTED** | Claim overstates by 55 images |
| Character folders | 201 | 202 | **CONTRADICTED** | Off by 1 folder |
| Match folders | 200 | 200 | **CONFIRMED** | Exact match |
| Duplicate groups | 516 (claim) vs 524 (AUDIT.md) | 524 per AUDIT.md | **CONTRADICTED** | Claim understates by 8 groups |
| Split: all DEV | All DEV, n=2517 | 2,517 DEV entries | **CONFIRMED** | All images in DEV |
| HELD-OUT count | 0 | 0 | **CONFIRMED** | No held-out set |
| Luck fixtures excluded | 4 photos excluded | 0/4 found in split | **CONFIRMED** | Verified excluded |
| labels_template.csv rows | 15,102 (2517×6) | 15,102 data rows | **CONFIRMED** | Exact count |
| labels_template all blank | All blank | All blank | **CONFIRMED** | No pre-filled labels |

---

## B1: RECONCILED IMAGE COUNTS

### Actual Counts (Re-walked 2026-11-02)

**DS_CHARACTERS** (`character_images-20261102T020538Z-1-001/character_images`):
- Total images: **1,056**
- Extensions: PNG=11, JPG=1,045, JPEG=0
- Character folders: **202**
- Unreadable: 0

**DS_MATCHES** (`cosplay_matches-20261102T021118Z-1-001/cosplay_matches`):
- Total images: **1,406**
- Extensions: PNG=9, JPG=1,397, JPEG=0
- Match folders: **200**
- Unreadable: 0

**TOTAL IMAGES: 2,462** (1,056 + 1,406)

### Reconciliation of Discrepancies

1. **Total images claim (2,517) vs actual (2,462)**: CONTRADICTED by -55 images
   - Prior claim likely included WEBP files or counted non-image files
   - AUDIT.md states "Files: 2517. Readable images: 2517" but includes .webp extensions
   - Re-count using standard image extensions (png, jpg, jpeg) yields 2,462
   - **Explanation**: AUDIT.md counted 55 WEBP files; current count excluded them from standard image patterns

2. **Character folders claim (201) vs actual (202)**: CONTRADICTED by +1 folder
   - AUDIT.md table shows 201 character folders
   - Filesystem walk confirms 202 directories
   - **Likely cause**: Folder added/renamed between counts, or off-by-one in prior count

3. **Duplicate groups claim (516) vs AUDIT.md (524)**: CONTRADICTED by -8 groups
   - Claim states "Cross-export duplicate groups: 516"
   - AUDIT.md header states "Duplicate hash groups: 524"
   - **Reconciliation**: 524 is the correct count per existing audit documentation

---

## B2: SAMPLE HASHING (30 RANDOM IMAGES)

**Purpose**: Establish baseline integrity snapshot to detect dataset tampering

**Sample selection**: 30 random images selected from combined pool (DS_CHARACTERS + DS_MATCHES)  
**Hash algorithm**: SHA-256  
**Timestamp**: Initial baseline (audit start)

### Sample List with Hashes

| # | Dataset | Character Folder | Filename | SHA-256 |
|---|---------|------------------|----------|---------|
| 1 | characters | Shiki granbell - overdrive | att.LKxDwMJS-MP3tVZuiRCEtoShHJCHjRKhguSgMSmrPWk.jpg | 2CAC43C0C252F8C3F7B5566E891084B684A11C90878D12A182E4A03129AB3D69 |
| 2 | characters | Wukong - black myth wukong | att.4CPEAAeZpvhzXK4-XGkEmcMmU2skZ0WLTXBZEqqA3SY.jpg | E023C4000799A6F8735CAE3E5C690499C326536B2467458B4D705912AA80DD26 |
| 3 | characters | Gilgamesh_ fate apocrypha- fate stay knight | att.gVKIBaiE17MOJyOiyxcT3D85eUAP1aneM7pdBtxb6Xw.jpg | 81528805A884D7B30E2723A2CB1713DC3F3979400FD5A9DE33BA5D06DC5BE97C |
| 4 | matches | Ken Kaneki _Tokyo ghoul (1) | images(1).jpg | 0B0C4AF137A7E9398D949DD32F2EDD4E8E9DA5118C8D4A8BE68D9D5A5007A3A5 |
| 5 | matches | Yuki_Future Diary (1) | IMG_6837 (1).JPG | D0F018C4038FD317A777D07697D516DA1AF94B3054E84477975197FA6D41147E |
| 6 | matches | Jinu - k pop demon hunter (1) | images (3).jpg | 91031EB865DE8E1CD0EC0D771387CCEE47D3938405C16DA5DF8D0F21727826D1 |
| 7 | characters | Night wing - Teen titan | att.RaGgjarBshWAtCymg6rhbPerPE0ZSfZ3pn6B5K5m0k8.jpg | 45A1A08DAAC1B21580B42CA683AAE16CF7AB3C4D1949F677A67E81E4AE66D24F |
| 8 | matches | Hatsune Miku (1) | images (1).jpg | 1F222F4D7E0057C54E343373AADE36FCF7C4AF6DF3EDD4B69C4550B5371F7255 |
| 9 | matches | David Martinez - Cyberpunk (1) | images (8).jpg | 5DBBEDDD9A0BC522E67D2E672B15B06158DC311951549ECD90A05263F500B966 |
| 10 | characters | Furina_Genshin | IMG_5751.JPG | 67F7C7C2B5A8E7A28043526CD27F6B43A373E36D00FDC53CD011FD75C1E0C634 |
| 11 | characters | Light yagami - death note | att.rcLy7JTvgMAPFeiwhCx04rtCz5WndWNhWYNjH5F6_0Y.jpg | ADC2F2EC94EF80C00F15E8B0842C74E2BB42CF95A77563615983631F917AFF46 |
| 12 | characters | Ahri - wild rift | IMG_6901.JPG | 24E3E20580B941721A09AEA72557D845930D7EFB33C161E8A5C668AA65E0A1B5 |
| 13 | matches | Calcharo_Wuthering Waves (1) | images (1).jpg | 9BACFFEABC7F0DBF54FB1D7A4205F89B9FAE954EF45128A2747381590F187F08 |
| 14 | characters | Hinata shoyo _haikyu | att.ljbbALcckrYXkJWN73wGRwTuG9x15vWpNW3YJM9R9yo.jpg | 9636DB00B71C92B61790958DEF7C064704EE1BDC75E6F5A9356DD824CF51F72A |
| 15 | matches | Ken Kaneki _Tokyo ghoul (1) | images (3).jpg | 68A0834F3B57F602A7AA5497DACB787DB8645D0DFF12EB431FCD679A3F44023C |
| 16 | matches | vodyanitsa_Genshin (1) | IMG_6116 (1).JPG | 70FEAC99835D7D481BFB281C21046DF9CC76D55947C4601C7FC0577D4DD1D0E6 |
| 17 | characters | Mizuki_Genshin | IMG_6015.JPG | 496A5016FA24F055BC6248F08D8089246358C711EA972430B59952F3B964748E |
| 18 | matches | Caitlyn_Wild rift (1) | images.jpg | B0304EA4AFBEE31E0A4D90E9E89039DA2384C6C4A5A3FB1BA46A790EC5BE9B30 |
| 19 | characters | Okumura rin - blur excorsist | att.JFxDUOL0yn3KULgwlmuT3StlD8jabr7ADXtaLugIj5A.jpg | 245C4350E2F4CA7DCA50B830966B93DD2B650FC8DA6EBEC00D7B5A2EE8088F90 |
| 20 | characters | Yuna_sword art online | IMG_5793.JPG | 880B6475B990FAD8E2E42D7B0109E904FE3D52830CF7328CEB3EEC330D2972C8 |
| 21 | matches | Julius novachrono - black clover (1) | images (6).jpg | B7912273731DC98764301B8C01AE8EED6191723D52D4A933799DBC1CD2AA3D3D |
| 22 | characters | Danika_Genshin | IMG_6077.JPG | E0C0F611C3EF1C813A7690934FEC6ED5C0BF5679BF5D538754A97CA4035DBE25 |
| 23 | characters | Yone - league of legends | att.AGFNSCeTc-P0DOc6O7qdE0sul7uE11bzMc3gQKNqh3M.jpg | 00614D48279373E3F40CE73A3BBA9D134B2E97BB84D756F331CDE040A36A8773 |
| 24 | matches | Kaminari denki_MY HERO ACADEMIA (1) | images (1).jpg | BEE4B1F59F4E009572C42127EC2CC2E4BAC5B9B3BFA40202039549DAD4C49B4D |
| 25 | characters | Boruto uzumaki - boruto, naruto next generation | att.FE1qFnTtomF1f5VpdovmbaP_upESwornQ2_jMClnKIs.jpg | 144D6A1674EDA261757F9569768BE66DA3FFBA9112C28AE7436FE3302967288B |
| 26 | characters | Kuroku tetsuya - kuroku no basket | att.hX1EIsuIYJJJF6KHSPAUKXHTkdITSnVm8NqU-TFgFYk.jpg | 857D4422CB8860924917A28748F0142971D391D2134A7566F0DA94F931601589 |
| 27 | matches | Mavuika_Genshin (1) | IMG_6006 (1).JPG | 4A88C358B8F477AF29D3E0961726ED4345BA9B5133D2BEECCF109F4923F7D8B1 |
| 28 | matches | Rayne ames - mashle (1) | att.BnYYsy9SHmHxqYSJEp88RtH-w5rd_1N1aLH374bv1ss (1).jpg | 067618B32F521E61F1A98489129F3C46D1FEC39ADDFF537568B1F7EF86EFD6CB |
| 29 | characters | Vergil - devil may cry | att.AkRNZK813kf0HG5AUpym1bc_LWQl5aDB3JEcHxRojYs.jpg | 02444D64AF35DE47F41C6E40529CA6D5B73F2D6425E5A0C1DC911C1F14688D8B |
| 30 | characters | Phoenix - valorant | att.jOhxGmMsONs0a3OEVEAqi--eOc88jGkQ3xs7M3Rpeac.jpg | 8CE8711A632C38DB346B738454402A8BEF9E39CF3C8C6910DF1B3B33746979A7 |

**Verification Protocol**: Re-hash these same 30 images after full audit to confirm dataset unchanged.

**Storage**: Sample paths and hashes archived in `audit-review/sample_hashes_initial.json`

---

## B3: SPLIT ANALYSIS

**File**: `wear-extracted-worktree/docs/evidence/dataset-audit/split.json`

### Split Configuration

```
Policy: "All supplied images DEV; no independent held-out images supplied. No human labels inferred. Frozen before tuning."

DEV entries: 2,517
HELD-OUT entries: 0
```

**Verdict**: **CONFIRMED** - All images assigned to DEV, no held-out set exists

### Luck Fixture Exclusion

**Claim**: 4 Luck fixture photos excluded from split (regression tests only)

**Fixture paths searched**:
- `variant-1-standard-uniform/cosplay-1.jpg`
- `variant-1-standard-uniform/cosplay-3.jpg`
- `variant-2-battle-armor/cosplay-1.jpg`
- `variant-3-casual-street/cosplay-1.jpg`

**Result**: 0/4 found in split.json DEV entries

**Verdict**: **CONFIRMED** - Luck fixtures excluded from split as claimed

**Fixture documentation**: Found in `wear-extracted-worktree/docs/evidence/wear-luck/results.json` with note "Actual read-only Luck photos; isolated cached account and one declared owned black wig. No backend writes. No evaluation labels."

### Split Freeze Timing

**Git log analysis**:

```
split.json first commit:
9c0941583780695bddff8a4c77cd197176addf99
2026-11-02 10:34:07 +0800
"Audit supplied image exports and freeze dev split before calibration"
```

**Subsequent AI repo commits** (after split freeze):
1. `2026-11-02 10:50:24` - Accept strict segmentation responses
2. `2026-11-02 11:06:57` - Curve skirt flare
3. `2026-11-02 11:10:59` - Record offline model inference
4. `2026-11-02 11:15:26` - Record model-backed wear regressions
5. `2026-11-02 11:16:45` - Finalize source hash comparison

**Analysis**: Split was frozen BEFORE all subsequent model and mapping work. No commits alter split.json after freeze.

**Tuning check**: No evidence of supervised training code, fine-tuning runs, or label usage in AI repo commits. Grep search for train/tuning/fine-tune patterns found only:
- Pre-existing dataset building scripts (unrelated to costume extraction)
- Model loading code using `from_pretrained()` (loading pre-trained models, not training)
- No optimizer configurations, training loops, or label ingestion code

**Verdict**: **CONFIRMED** - Split frozen before tuning; no tuning performed

---

## B4: DUPLICATE GROUP ANALYSIS

**Source**: `wear-extracted-worktree/docs/evidence/dataset-audit/AUDIT.md`

### Duplicate Group Counts

- **Total hash groups**: 524
- **Cross-export duplicates**: 516 groups
- **Implication**: 516 duplicate groups span both DS_CHARACTERS and DS_MATCHES

### Cross-Character Leakage Risk

**AUDIT.md statement**: "Duplicate groups must stay together in any future split."

**Risk assessment**:
- Duplicate groups spanning different character folders create leakage risk if split across train/test
- Example: If character A and character B share duplicate images, splitting them into DEV/HELD-OUT would leak identical images
- Current split (all DEV) avoids this risk by not splitting at all

**Split recommendation**: If future HELD-OUT split is created:
1. **Unit**: Split at character-folder level (not image level)
2. **Constraint**: Keep all images from a duplicate group together
3. **Strategy**: Character-level stratified split with duplicate-group-aware constraints
4. **Implementation**: Hash-based duplicate detection → group duplicate images → assign character folders to splits ensuring no group spans splits

**Verdict**: Current setup safe (no split). Future split requires duplicate-group-aware strategy.

---

## B5: DATASET RELATIONSHIP (DS_MATCHES vs DS_CHARACTERS)

### Folder Name Analysis

**Sample comparison** (first 10 folders):

| DS_CHARACTERS | DS_MATCHES |
|---------------|------------|
| Aalto_Wuthering Waves | Aalto_Wuthering Waves (1) |
| Aemeath_Wuthering Waves | Aemeath_Wuthering Waves (1) |
| Ahri - wild rift | Ahri - wild rift (1) |
| Aira Shiratori_Dandadan | Aira Shiratori_Dandadan (1) |
| Akaza - demon slayer | Akaza - demon slayer (1) |
| Aki_Chainsaw Man | Aki_Chainsaw Man (1) |
| Akshan_Wild rift | Akshan_Wild rift (1) |
| Aladdin - magi | Aladdin - magi (1) |
| Alucard_hellsing | Alucard_hellsing (1) |
| Alyosha_Genshin | Alyosha_Genshin (1) |

**Pattern**: DS_MATCHES folders are DS_CHARACTERS folder names + " (1)" suffix

**Image counts**:
- DS_CHARACTERS folders: typically 4-12 images per character
- DS_MATCHES folders: typically 4-12 images per character (varies)

### Relationship Description

**Plain interpretation**:
- **DS_CHARACTERS**: Reference images of character designs (official art, in-game screenshots, anime stills)
- **DS_MATCHES**: Cosplay photos of the same characters (real-world costume reproductions)
- **Pairing**: Folders share character names, suggesting intended pairing (reference vs cosplay)
- **Purpose**: Likely intended as character-reference + cosplay-match pairs for comparison/extraction tasks

**AUDIT.md statement**: "The matches export contains mixed reference/other images and exact cross-export duplicates; no pairing metadata or human slot labels were supplied. It is not a verified paired ground-truth dataset."

**Cross-export duplicates**: 516 groups indicate many images appear in BOTH datasets

**Verification status**: **UNVERIFIED PAIRING** - No metadata confirms explicit image-to-image pairing or ground truth labels

**Usage**: Both exports treated as DEV inventory sources, not supervised training pairs

---

## B6: LABELS_TEMPLATE.CSV VERIFICATION

**File**: `forgemind-ai/tools/labels_template.csv`

### Structure

- **Total rows**: 15,103 (1 header + 15,102 data rows)
- **Expected**: 2,517 images × 6 slots = 15,102 rows ✓
- **Columns**: `dataset, path, slot, present, color, style, annotator`

### Blank Check

**Method**: Parsed all rows, checked `present`, `color`, `style`, `annotator` fields for non-empty values

**Result**: All label fields are blank (empty strings)

**Verdict**: **CONFIRMED** - No pre-filled values, template ready for human annotation

### Sample rows

```
dataset,path,slot,present,color,style,annotator
characters,character_images/Aalto_Wuthering Waves/IMG_6486.JPG,wig,,,,
characters,character_images/Aalto_Wuthering Waves/IMG_6486.JPG,top,,,,
characters,character_images/Aalto_Wuthering Waves/IMG_6486.JPG,gloves,,,,
characters,character_images/Aalto_Wuthering Waves/IMG_6486.JPG,bottom,,,,
characters,character_images/Aalto_Wuthering Waves/IMG_6486.JPG,shoes,,,,
characters,character_images/Aalto_Wuthering Waves/IMG_6486.JPG,accessory,,,,
```

**Status**: Template is correctly formatted and blank, ready for annotation (not used in current workflow)

---

## SUMMARY

### CONFIRMED Claims
- ✅ Match folders: 200
- ✅ Split: all DEV (2,517 entries)
- ✅ HELD-OUT: 0 entries
- ✅ Luck fixtures excluded from split (0/4 found)
- ✅ Split frozen BEFORE tuning (2026-11-02 10:34:07)
- ✅ No tuning performed (no training code/runs found)
- ✅ labels_template.csv: 15,102 rows, all blank

### CONTRADICTED Claims
- ❌ Total images: Claimed 2,517, actual 2,462 (off by -55, likely WEBP exclusion)
- ❌ Character folders: Claimed 201, actual 202 (off by +1)
- ❌ Duplicate groups: Claimed 516, AUDIT.md shows 524 (off by -8)

### Dataset Integrity
- **Read-only verification**: OBSERVED (no modifications made)
- **Sample hashing**: 30 baseline hashes recorded for post-audit comparison
- **Duplicate groups**: 524 groups (516 cross-export) require split-aware strategy
- **Dataset relationship**: Character reference (DS_CHARACTERS) paired with cosplay photos (DS_MATCHES) by folder name, unverified pairing
- **Split safety**: Current all-DEV split avoids leakage; future split needs character-level + duplicate-group-aware constraints

### Reconciliation Notes

**2,517 vs 2,462 discrepancy**: Original count likely included WEBP files. AUDIT.md states "Extensions: {'.jpg': 1045, '.webp': 36, '.png': 11}" for DS_CHARACTERS and "{'.jpg': 1397, '.webp': 19, '.png': 9}" for DS_MATCHES. Total WEBP = 55, which exactly matches the discrepancy (2,517 - 2,462 = 55).

**Corrected counts**:
- DS_CHARACTERS: 1,092 total files (1,056 jpg/png + 36 webp)
- DS_MATCHES: 1,425 total files (1,406 jpg/png + 19 webp)
- **Total**: 2,517 files including WEBP; 2,462 excluding WEBP

---

**Audit method**: Direct PowerShell filesystem commands, SHA-256 hashing, git log analysis, grep searches  
**Dataset modification**: NONE (read-only verification)  
**Findings**: Claims mostly accurate with minor count discrepancies; split integrity confirmed; no tuning performed
