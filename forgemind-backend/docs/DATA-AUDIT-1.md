# DATA-AUDIT-1 — existing price and material-cost data

Audit date: 2026-11-07 (Asia/Manila). Evidence status: EXECUTED-AND-VERIFIED for the local inventory, text searches, CSV parsing and JSON inspection described here. Recommendations are PROPOSED.

## Finding

**No usable price observations were found in the readable contents: class (a) = 0 rows; class (c) = 0 identifiable marketplace listing-price rows.** There is partial qualitative outfit information, but no verified dated, sourced material-cost table. This conclusion excludes UNREAD binary contents; it is not proof that those files contain no prices. Incidental monetary amounts in character biographies or moderation examples are unrelated narrative, not observations of cosplay material costs.

## Scope and method

Only the three specified roots under `forgemind-ai` were inventoried and searched for dataset evidence, separately labeled below. Recursive file discovery used `rg --files --hidden --no-ignore`; sizes came from local filesystem metadata. The inventory displays at most two directory levels, with deeper descendants rolled into the second-level bucket. One-level buckets count only files directly in that directory; two-level buckets include all deeper descendants. Total: 204,802 files, 12,312,439,568 bytes; 105 files successfully decoded/searched. All readable UTF-8 text was searched case-insensitively for: price, cost, PHP, peso, ₱, Shopee, Lazada, Facebook Marketplace, fabric, wig, foam, EVA, worbla, thermoplastic, yardage, per meter, per yard, per piece, shipping, budget, materials. EVA and PHP used word boundaries. Substring matches such as cost in costume were retained and classified rather than silently discarded. Text/code/HTML/YAML/notebooks/licenses were included as well as CSV/JSON/Markdown. CSV records were parsed with quote/newline handling; counts are records, not physical lines. JSON root objects/arrays were inspected. No network, AI inference, installs, dataset writes, or raw-data copies into this repository. Temporary analysis scripts/results were outside the repository.

Git: initial backend `status --short` was empty on `task/plan-2-ledger`; created `task/data-audit-1` from that current branch, as explicitly requested. Git used a command-local `safe.directory` override for the sandbox ownership mismatch; no global Git settings changed. Local AGENTS branch/framework instructions were superseded by the explicit task branch and search scope. Only this report and CHANGELOG are deliverables.

## Inventory

| Root | Files | Bytes | All extensions (case folded) |
| --- | --- | --- | --- |
| datasets | 138,435 | 8,891,162,222 | (none): 3; .csv: 6; .html: 2; .ipynb: 2; .jpg: 138,392; .md: 2; .parquet: 5; .png: 1; .pth: 1; .py: 19; .yaml: 2 |
| marketplace_datasets | 63,537 | 3,070,070,293 | (none): 17; .bmp: 4; .csv: 11; .ds_store: 7; .jpeg: 6; .jpg: 63,492 |
| chracters_datasets | 2,830 | 351,207,053 | (none): 3; .blend: 54; .blend1: 9; .glb: 30; .jpg: 2,457; .json: 51; .md: 2; .pdf: 1; .png: 166; .py: 1; .txt: 1; .webp: 55 |

Dotfiles without a path suffix are counted as `(none)` by the scanner (including `.gitignore`, `.gitkeep`, and some macOS sidecars); uppercase image extensions are folded into their lowercase extension. Git LFS: **0 pointers found**; the completed scanner checked the beginning of binary files and whole readable text for the standard `version https://git-lfs.github.com/spec/v1` signature.

### datasets

| Directory bucket (maximum two levels) | Files | Bytes | Types |
| --- | --- | --- | --- |
| Anime Character Database (July 2025) | 1 | 99,468,295 | .csv: 1 |
| Anime Character Traits Dataset | 1 | 16,479,654 | .csv: 1 |
| Anime-Planet Character Recommendation | 2 | 231,270,676 | .csv: 2 |
| Anime-Planet Character Recommendation/html_Anime-Planet_Characters | 2 | 116,695 | .html: 2 |
| MyAnimeList Character Dataset | 1 | 43,120,968 | .csv: 1 |
| MyAnimeList Character Dataset/images | 92,766 | 3,070,946,307 | .jpg: 92,766 |
| Yet-Another-Anime-Segmenter-main/Yet-Another-Anime-Segmenter-main | 8 | 1,550,697 | (none): 1; .ipynb: 1; .jpg: 3; .md: 1; .yaml: 2 |
| anime2clothing-master/anime2clothing-master | 25 | 12,594,054 | (none): 2; .ipynb: 1; .md: 1; .png: 1; .pth: 1; .py: 19 |
| fashionpedia | 5 | 2,014,567,328 | .parquet: 5 |
| labels | 1 | 34,038 | .csv: 1 |
| train2020/train | 45,623 | 3,401,013,510 | .jpg: 45,623 |

### marketplace_datasets

| Directory bucket (maximum two levels) | Files | Bytes | Types |
| --- | --- | --- | --- |
| (root) | 6 | 70,181,128 | .csv: 6 |
| Explicit_Datasets/Adult content dataset | 35,526 | 1,019,776,875 | (none): 17; .bmp: 4; .ds_store: 7; .jpeg: 6; .jpg: 35,492 |
| Explicit_Datasets/nsfw_dataset_v1 | 28,000 | 1,812,598,234 | .jpg: 28,000 |
| Tagalog_Datasets | 2 | 761,137 | .csv: 2 |
| processed | 3 | 166,752,919 | .csv: 3 |

### chracters_datasets

| Directory bucket (maximum two levels) | Files | Bytes | Types |
| --- | --- | --- | --- |
| (root) | 1 | 7,273 | .md: 1 |
| Both_Model/forge_outfit_out | 20 | 14,782,751 | .blend: 6; .blend1: 2; .glb: 1; .json: 3; .png: 8 |
| Female_3D_Model | 25 | 45,041,828 | .blend: 6; .blend1: 3; .glb: 5; .json: 3; .pdf: 1; .png: 6; .txt: 1 |
| Female_3D_Model/Copy_Working_Body_Parts | 5 | 14,003,550 | .blend: 3; .blend1: 1; .glb: 1 |
| Female_3D_Model/Wig_Templates | 88 | 36,647,274 | .blend: 17; .glb: 9; .png: 62 |
| Female_3D_Model/garment_tests | 2 | 1,809,278 | .png: 2 |
| Male_3D_Model | 19 | 44,266,785 | .blend: 2; .blend1: 3; .glb: 5; .json: 3; .png: 6 |
| Male_3D_Model/Wig_Templates | 88 | 36,992,548 | .blend: 17; .glb: 9; .png: 62 |
| Male_3D_Model/Working_Models_Updated | 3 | 7,973,212 | .blend: 3 |
| Wigs_V2_Shared | 25 | 74,400 | .json: 24; .py: 1 |
| character_images | 2 | 4,137 | (none): 1; .md: 1 |
| character_images-20261102T020538Z-1-001/character_images | 1,092 | 77,951,821 | .jpg: 1,045; .png: 11; .webp: 36 |
| character_images/luck voltia - black clover | 6 | 357,539 | .jpg: 6 |
| cosplay_matches | 1 | 0 | (none): 1 |
| cosplay_matches-20261102T021118Z-1-001/cosplay_matches | 1,425 | 70,273,052 | .jpg: 1,397; .png: 9; .webp: 19 |
| cosplay_matches/asta - black clover | 1 | 2,469 | .json: 1 |
| cosplay_matches/gojo satoru - jujutsu kaisen | 4 | 9,922 | .json: 4 |
| cosplay_matches/luck voltia - black clover | 10 | 978,283 | .jpg: 9; .json: 1 |
| cosplay_matches/makima - chainsaw man | 3 | 7,413 | .json: 3 |
| cosplay_matches/original character | 1 | 2,799 | .json: 1 |
| cosplay_matches/raiden shogun - genshin impact | 1 | 2,630 | .json: 1 |
| cosplay_matches/spider-man - marvel | 1 | 2,684 | .json: 1 |
| cosplay_matches/veira - original character | 2 | 4,989 | .json: 2 |
| cosplay_matches/zelda - breath of the wild | 3 | 7,680 | .json: 3 |
| custom_variant_refs/gojo satoru - jujutsu kaisen | 1 | 2,641 | .json: 1 |
| owned_attire | 1 | 95 | (none): 1 |

## Classification and provenance coverage

| Class | Observed size | With observation date | With price source | With both |
| --- | --- | --- | --- | --- |
| (a) Usable price observations | 0 rows | N/A (0/0) | N/A (0/0) | N/A (0/0) |
| (b) Qualitative material/outfit information | See per-file table; records are not price observations | No price dates | No price sources | N/A |
| (c) Listing prices with unknown provenance | 0 identifiable rows | N/A (0/0) | N/A (0/0) | N/A (0/0) |
| (d) Unrelated | Character metadata, moderation corpora, code, schemas, geometry reports | Narrative dates are not observation dates | Corpus/character links are not price sources | N/A |

Class (a) requires an actual material/product price value, a currency or sale unit, and a source or observation date. Class (c) would include identifiable sale listings even without known provenance; none were identified. A currency amount embedded in a quote or story is not automatically a listing. A filename date, character birthday, asset backup timestamp, source-material label, and dataset split label do not establish a price observation date/source. No date/source coverage percentage is fabricated for an empty class.

### All CSV files (including files without keyword hits)

| Path relative to forgemind-ai | Records | Fields / content | Count notes |
| --- | --- | --- | --- |
| datasets/Anime-Planet Character Recommendation/user_characters.csv | 12,123,053 | user_id, character_id, loved | No price schema |
| datasets/labels/pairs_to_label.csv | 300 | variant_slug, variant_name, component, item_id, item_name, color_similarity, keyword_overlap, category_match, slot_match, estimated_score, label, labeler_id | No price schema |
| datasets/Anime Character Database (July 2025)/anime_characters.csv | 202,983 | mal_id, url, name, name_kanji, nicknames, favorites, about, image_jpg_url, image_webp_url, image_webp_small_url | No price schema |
| datasets/Anime-Planet Character Recommendation/characters_metadata.csv | 132,028 | ID, Name, Alias, Gender, Hair Color, Love Rank, Hate Rank, Eye color, Birthday, Blood Type, Tags, Love Count, Hate Count, Description, url | No price schema |
| datasets/MyAnimeList Character Dataset/anime_characters.csv | 106,299 | eng_name, kanji_name, bio, mal_link, img_link, img_index | No price schema |
| datasets/Anime Character Traits Dataset/Anime_Triats.csv | 119,825 | Id, Names, Hair_Color, Gender, Tags, Anime, Manga | No price schema |
| marketplace_datasets/val.csv | 2,778 | , label, , , , ,  | No price schema |
| marketplace_datasets/train.csv | 159,571 | id, comment_text, toxic, severe_toxic, obscene, threat, insult, identity_hate | No price schema |
| marketplace_datasets/Tagalog_Datasets/val.csv | 2,778 | text, label | No price schema |
| marketplace_datasets/Tagalog_Datasets/train.csv | 11,110 | text, label | No price schema |
| marketplace_datasets/processed/val.csv | 136,089 | id, text, field, source, clean, vulgar, hate, adult, prohibited, unrelated | No price schema |
| marketplace_datasets/processed/train.csv | 399,295 | id, text, field, source, clean, vulgar, hate, adult, prohibited, unrelated | No price schema |
| marketplace_datasets/processed/test.csv | 166,729 | id, text, field, source, clean, vulgar, hate, adult, prohibited, unrelated | No price schema |
| marketplace_datasets/martket_place_datasets_8574d8ce_part3.csv | 15 | puta ka | headerless blocklist; first parsed record counted as data |
| marketplace_datasets/market_place_datasets_12b05540_Part2.csv | 404 | 2g1c | headerless blocklist; first parsed record counted as data |
| marketplace_datasets/Block_Words_Part1_0a5e31bd.csv | 5,987 | outer single-column CSV containing quoted CSV-like moderation records | 5,987 outer data records; two versions not deduplicated |
| marketplace_datasets/Block_Words_Part1_0a5e31bd (1).csv | 5,987 | outer single-column CSV containing quoted CSV-like moderation records | 5,987 outer data records; two versions not deduplicated |

The processed source distributions were separately counted with Python csv.DictReader: train 399,295 = jigsaw 111,262 + jigsaw_title_slice 147,683 + jigsaw_slice 140,174 + synthetic_clean 160 + hard_negative 16; val 136,089 = 37,968 + 50,406 + 47,693 + 22 + 0; test 166,729 = 46,449 + 61,607 + 58,651 + 18 + 4 (same order). Thus 100% have a corpus-source label, but that is **not** 100% price-source coverage. No structured observation-date column exists. Split/duplicate counts are not unique observations.

### Per-hit file evidence

70 files matched the full text search. In this table V means a material/product **price value**, U means currency or purchase unit attached to that value, S means price provenance, and D means observation date. 'No' concerns price observations, not arbitrary numeric or source fields. JSON object counts count the root record, with nested components noted separately.

| Path relative to forgemind-ai | Class | Rows / entries | Observed content | V / U / S / D | Matched terms |
| --- | --- | --- | --- | --- | --- |
| chracters_datasets/Both_Model/forge_outfit_out/garments_out/outfit_report_Male.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_contract.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_contract_backup_20261103T075924Z.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Female_3D_Model/body_report_female.txt | (d) | 81 text lines | 3D body report; materials: [] means Blender materials, not material purchase costs | No / No / No / No | materials, wig |
| chracters_datasets/Female_3D_Model/slot_template_female.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2_contract.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2_contract_backup_20261103T075924Z.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/README.md | (d) | 232 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | cost, wig |
| chracters_datasets/Wigs_V2_Shared/bob.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/bob_attempt1.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/bob_attempt2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/bob_v2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/long_straight.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/long_straight_attempt1.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/long_straight_attempt2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/long_straight_v2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/ponytail.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/ponytail_attempt1.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/ponytail_attempt2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/ponytail_v2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/preset_template.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/preset_template_attempt1.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/preset_template_attempt2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/spiky_short.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/spiky_short_attempt1.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/spiky_short_attempt2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/spiky_short_v2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/wig_config.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/wig_config_attempt2.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/wig_manifest.json | (d) | 10 root entries | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/wig_schema.json | (d) | 1 root object | 3D asset configuration/schema/manifest/report; numeric dimensions, mesh counts, color or shader settings, not purchase units | No / No / No / No | wig |
| chracters_datasets/Wigs_V2_Shared/wig_template.py | (d) | 318 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | wig, materials, budget |
| chracters_datasets/character_images/README.md | (d) | 146 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | cost |
| chracters_datasets/cosplay_matches/asta - black clover/asta_black-bulls-uniform.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/gojo satoru - jujutsu kaisen/gojo-satoru_casual-streetwear.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/gojo satoru - jujutsu kaisen/gojo-satoru_season-2-uniform.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig, fabric |
| chracters_datasets/cosplay_matches/gojo satoru - jujutsu kaisen/gojo-satoru_unsealed-past.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/gojo satoru - jujutsu kaisen/gojo-satoru_vol0-outfit.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/luck voltia - black clover/luck-voltia_black-bulls.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/makima - chainsaw man/makima_casual-business.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/makima - chainsaw man/makima_halloween.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/makima - chainsaw man/makima_public-safety-suit.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/original character/oc_cyberpunk-street.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/raiden shogun - genshin impact/raiden_default-outfit.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/spider-man - marvel/spiderman_classic-suit.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/veira - original character/veira_emerald-armor.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/veira - original character/veira_scholar-robes.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/zelda - breath of the wild/zelda_royal-gown.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/cosplay_matches/zelda - breath of the wild/zelda_totk-gown.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | fabric, cost, wig |
| chracters_datasets/cosplay_matches/zelda - breath of the wild/zelda_traveling-dress.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| chracters_datasets/custom_variant_refs/gojo satoru - jujutsu kaisen/gojo-satoru_streetwear.json | (b) | 1 root object | Outfit requirements: 5 nested slots; style/color/required/weight, reference image and origin, no monetary amount | No / No / No / No | cost, wig |
| datasets/Anime Character Database (July 2025)/anime_characters.csv | (d) | 202,983 CSV records | Character metadata / biographies; IDs, rankings, birthdays and character links are not price records | No / No / No / No | cost, price, wig, materials, fabric, eva, shipping, budget, per yard, foam, peso |
| datasets/Anime Character Traits Dataset/Anime_Triats.csv | (d) | 119,825 CSV records | Character metadata / biographies; IDs, rankings, birthdays and character links are not price records | No / No / No / No | eva, wig, fabric, cost, price, foam |
| datasets/Anime-Planet Character Recommendation/characters_metadata.csv | (d) | 132,028 CSV records | Character metadata / biographies; IDs, rankings, birthdays and character links are not price records | No / No / No / No | cost, eva, wig, budget, price, shipping, per yard, fabric, peso, foam |
| datasets/Anime-Planet Character Recommendation/html_Anime-Planet_Characters/0.html | (d) | 1,377 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | php |
| datasets/Anime-Planet Character Recommendation/html_Anime-Planet_Characters/1.html | (d) | 1,332 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | php, materials |
| datasets/MyAnimeList Character Dataset/anime_characters.csv | (d) | 106,299 CSV records | Character metadata / biographies; IDs, rankings, birthdays and character links are not price records | No / No / No / No | cost, price, materials, fabric, wig, eva, budget, php, shipping, foam, peso |
| datasets/anime2clothing-master/anime2clothing-master/Anime2Clothing_DEMO.ipynb | (d) | 299 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | cost, foam, wig |
| datasets/anime2clothing-master/anime2clothing-master/LICENSE | (d) | 71 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | materials |
| datasets/anime2clothing-master/anime2clothing-master/README.md | (d) | 59 text lines | Project documentation/code/license/notebook/HTML; incidental keyword match, no price table | No / No / No / No | cost |
| datasets/labels/pairs_to_label.csv | (b) | 300 CSV records | 300 outfit/item matching-label pairs; similarity scores, no money | No / No / No / No | wig |
| marketplace_datasets/Block_Words_Part1_0a5e31bd (1).csv | (d) | 5,987 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | wig, peso, price, cost, eva, foam |
| marketplace_datasets/Block_Words_Part1_0a5e31bd.csv | (d) | 5,987 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | wig, peso, price, cost, eva, foam |
| marketplace_datasets/Tagalog_Datasets/train.csv | (d) | 11,110 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | peso, price, shopee, cost, wig, lazada, shipping, budget, eva |
| marketplace_datasets/Tagalog_Datasets/val.csv | (d) | 2,778 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | price, cost, shopee, wig, budget, shipping |
| marketplace_datasets/processed/test.csv | (d) | 166,729 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | cost, materials, price, php, fabric, budget, shipping, wig, foam, eva, thermoplastic, peso, per meter, per piece |
| marketplace_datasets/processed/train.csv | (d) | 399,295 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | cost, materials, php, price, budget, fabric, wig, eva, shipping, foam, peso, thermoplastic, yardage, per piece, per meter |
| marketplace_datasets/processed/val.csv | (d) | 136,089 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | php, price, cost, materials, wig, fabric, shipping, budget, foam, peso, eva, yardage, per piece, thermoplastic |
| marketplace_datasets/train.csv | (d) | 159,571 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | cost, materials, php, price, budget, fabric, wig, shipping, foam, peso, eva, thermoplastic, yardage, per piece, per meter |
| marketplace_datasets/val.csv | (d) | 2,778 CSV records | Moderation text / labels; incidental price/shop terms, not sale listings | No / No / No / No | price, cost, shopee, wig, budget, shipping |

Short evidence examples (not imported data): `pairs_to_label.csv` has `color_similarity` and `estimated_score`; these are scores, not costs. `wig_manifest.json` has `minGap: 0.005999747663736343` and `material: true`; these are geometry/shader properties. `zelda_totk-gown.json` describes a “brown fabric belt accent”; this is qualitative. A moderation example mentions `$24.99` for lessons, which does not establish a material or product sale listing. PHP matches also occur in `.php` URLs.

## Five most useful supporting files for a future hand-curated table

**There are no five price-source files to recommend.** These are the five most useful supporting references only; none supplies a verified price row.

| Rank | File relative to forgemind-ai | Possible use / limitation |
| --- | --- | --- |
| 1 | datasets/labels/pairs_to_label.csv | Existing item/component IDs may support mapping; 300 matching pairs, no prices |
| 2 | chracters_datasets/cosplay_matches/zelda - breath of the wild/zelda_totk-gown.json | Outfit slots and fabric belt description; no fabric specification, quantity or price |
| 3 | chracters_datasets/cosplay_matches/gojo satoru - jujutsu kaisen/gojo-satoru_season-2-uniform.json | Blindfold/fabric accessory requirement; no purchase unit or price |
| 4 | chracters_datasets/Wigs_V2_Shared/wig_manifest.json | 10 wig asset entries for style mapping; mesh validation, not commercial wig observations |
| 5 | chracters_datasets/Wigs_V2_Shared/wig_schema.json | Wig attribute vocabulary for manual mapping; design schema, no commercial source |

## Gaps and proposed minimal schema

Missing: verified per-material purchase prices (fabric, EVA/foam thickness and sheet size, thermoplastic, wig fiber/style), normalized sale units and pack conversion, material quantities/yield/yardage, PHP or explicitly recorded currency, observation dates, seller/page/receipt provenance, collection method and human reviewer. Shipping amounts and whether shipping/tax/discounts are included are not recorded as cost observations. No verified min/max ranges can be calculated from the readable sources. Geometry units such as meters do not supply price-per-meter. A future table needs human collection and review before use by the cost engine.

| Proposed field | Meaning / validation |
| --- | --- |
| material_id | Stable identifier; map qualitative names separately |
| unit | Explicit normalized purchase unit, including dimensions/pack quantity where relevant |
| min | Nonnegative observed low price; unknown stays null, never invented zero |
| max | Nonnegative observed high price, >= min; same unit/currency |
| currency | Explicit ISO currency, e.g. PHP; never infer from shop name |
| date | ISO observation date YYYY-MM-DD; distinguish historical publication date if needed |
| source | Exact seller URL, receipt or other reviewable evidence identifier |
| method | How collected (manual listing/receipt/quote); state shipping/tax/discount treatment |
| reviewer | Human reviewer identifier; retain review status before engine ingestion |

Recommended optional extensions: source product/variant ID, material specification, quantity, shipping_min/shipping_max and inclusion flags, availability/location, captured_at and reviewed_at. Keep different sellers/dates as separate observations; derive a range only after unit normalization. PROPOSED only: no price table or data file was created.

## UNREAD and limitations

**204,697 files are UNREAD for semantic contents.** Their filesystem metadata was inventoried; binary prefix inspection for LFS is not content extraction. No image OCR, model loading, Blender parsing or network fetching was performed. Binary images are grouped by exhaustive root/directory-bucket/extension selectors below; every file in each selector is UNREAD. A one-level bucket selects direct children only; a two-level bucket also selects deeper descendants. All remaining binary/encoding failures are individually listed with exact sizes afterward. This limits the negative finding to readable text.

| Root | Directory bucket (same exact grouping as inventory) | Extension (case insensitive) | UNREAD files | Bytes |
| --- | --- | --- | --- | --- |
| chracters_datasets | Both_Model/forge_outfit_out | .png | 8 | 3,913,550 |
| chracters_datasets | Female_3D_Model | .png | 6 | 3,793,201 |
| chracters_datasets | Female_3D_Model/Wig_Templates | .png | 62 | 20,741,192 |
| chracters_datasets | Female_3D_Model/garment_tests | .png | 2 | 1,809,278 |
| chracters_datasets | Male_3D_Model | .png | 6 | 5,346,409 |
| chracters_datasets | Male_3D_Model/Wig_Templates | .png | 62 | 21,013,558 |
| chracters_datasets | character_images-20261102T020538Z-1-001/character_images | .jpg | 1,045 | 63,385,615 |
| chracters_datasets | character_images-20261102T020538Z-1-001/character_images | .png | 11 | 8,367,084 |
| chracters_datasets | character_images-20261102T020538Z-1-001/character_images | .webp | 36 | 6,199,122 |
| chracters_datasets | character_images/luck voltia - black clover | .jpg | 6 | 357,539 |
| chracters_datasets | cosplay_matches-20261102T021118Z-1-001/cosplay_matches | .jpg | 1,397 | 60,981,809 |
| chracters_datasets | cosplay_matches-20261102T021118Z-1-001/cosplay_matches | .png | 9 | 5,950,535 |
| chracters_datasets | cosplay_matches-20261102T021118Z-1-001/cosplay_matches | .webp | 19 | 3,340,708 |
| chracters_datasets | cosplay_matches/luck voltia - black clover | .jpg | 9 | 975,560 |
| datasets | MyAnimeList Character Dataset/images | .jpg | 92,766 | 3,070,946,307 |
| datasets | Yet-Another-Anime-Segmenter-main/Yet-Another-Anime-Segmenter-main | .jpg | 3 | 1,524,766 |
| datasets | anime2clothing-master/anime2clothing-master | .png | 1 | 127,072 |
| datasets | train2020/train | .jpg | 45,623 | 3,401,013,510 |
| marketplace_datasets | Explicit_Datasets/Adult content dataset | .bmp | 4 | 1,800,464 |
| marketplace_datasets | Explicit_Datasets/Adult content dataset | .jpeg | 6 | 340,107 |
| marketplace_datasets | Explicit_Datasets/Adult content dataset | .jpg | 35,492 | 1,017,011,064 |
| marketplace_datasets | Explicit_Datasets/nsfw_dataset_v1 | .jpg | 28,000 | 1,812,598,234 |

| UNREAD path relative to forgemind-ai | Bytes | Reason |
| --- | --- | --- |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Female.blend | 1,229,707 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Female_v2.blend | 1,509,198 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Female_v3.blend | 1,280,480 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Female_v3.blend1 | 1,285,968 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Female_v4.blend | 1,219,112 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Male.blend | 1,802,621 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Male.blend1 | 775,779 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/Forge_Outfit_Setup_Male_v2.blend | 1,557,124 | binary; no content extraction |
| chracters_datasets/Both_Model/forge_outfit_out/garments_out/Outfit_Male.glb | 177,884 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female.blend | 6,065,182 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female.blend1 | 5,881,447 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female.glb | 4,266,368 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V1_backup.glb | 575,140 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2.blend | 2,917,446 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2.glb | 4,266,368 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_Bind.blend | 2,189,440 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_Garments.blend1 | 5,351,460 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_Measure.blend | 1,487,632 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_Skeleton.blend | 1,533,484 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_Verify_Tested_Working.blend | 2,776,636 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_Verify_Tested_Working.blend1 | 2,774,908 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_rigged.glb | 568,196 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/3D_Model_Female_V2_rigged_backup_20261103T075924Z.glb | 568,196 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Body_Size_Testing_Guide_Female.pdf | 12,231 | PDF: no preinstalled text extractor found |
| chracters_datasets/Female_3D_Model/Copy_Working_Body_Parts/3D_Model_Female_V2_Garments.blend | 5,325,001 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Copy_Working_Body_Parts/3D_Model_Female_V2_Garments.blend1 | 5,324,997 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Copy_Working_Body_Parts/3D_Model_Female_V2_rigged.glb | 568,196 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Copy_Working_Body_Parts/New_Garments_V2_Female_attempt1.blend | 1,391,656 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Copy_Working_Body_Parts/New_Garments_V2_Female_attempt2.blend | 1,393,700 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/Wigs_V2_Female.blend | 835,912 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/Wigs_V2_Female_Final.blend | 1,009,610 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/Wigs_V2_Female_Reviewed.blend | 1,009,500 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/bob-female-attempt-0.blend | 835,727 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/bob-female-attempt-1.blend | 835,953 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/bob-female-attempt-2.blend | 835,990 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/bob-female-attempt-0.glb | 144,848 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/bob-female-attempt-2.glb | 144,844 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/long_straight-female-attempt-0.glb | 144,844 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/long_straight-female-attempt-2.glb | 144,844 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/ponytail-female-attempt-0.glb | 155,736 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/ponytail-female-attempt-2.glb | 155,728 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/spiky_short-female-attempt-0.glb | 144,844 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/spiky_short-female-attempt-2.glb | 155,728 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/export/template-female-attempt-2.glb | 144,844 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/long_straight-female-attempt-0.blend | 835,932 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/long_straight-female-attempt-1.blend | 836,943 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/long_straight-female-attempt-2.blend | 837,016 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/ponytail-female-attempt-0.blend | 835,827 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/ponytail-female-attempt-1.blend | 837,191 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/ponytail-female-attempt-2.blend | 836,820 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/spiky_short-female-attempt-0.blend | 844,466 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/spiky_short-female-attempt-1.blend | 836,224 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/spiky_short-female-attempt-2.blend | 835,144 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/template-female-attempt-1.blend | 836,507 | binary; no content extraction |
| chracters_datasets/Female_3D_Model/Wig_Templates/Wigs_V2/template-female-attempt-2.blend | 835,060 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male.blend | 6,271,972 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male.blend1 | 6,271,972 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male.glb | 4,621,160 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V1_backup.glb | 560,972 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2.blend | 5,140,135 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2.blend1 | 5,137,035 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2.glb | 4,621,160 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2_Garment.blend1 | 5,146,918 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2_rigged.glb | 568,448 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/3D_Model_Male_V2_rigged_backup_20261103T075924Z.glb | 568,448 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/Wigs_V2_Male.blend | 842,332 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/Wigs_V2_Male_Final.blend | 1,015,611 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/Wigs_V2_Male_Reviewed.blend | 1,015,461 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/bob-male-attempt-0.blend | 841,107 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/bob-male-attempt-1.blend | 840,090 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/bob-male-attempt-2.blend | 840,163 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/bob-male-attempt-0.glb | 144,848 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/bob-male-attempt-2.glb | 144,848 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/long_straight-male-attempt-0.glb | 155,732 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/long_straight-male-attempt-2.glb | 144,848 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/ponytail-male-attempt-0.glb | 144,852 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/ponytail-male-attempt-2.glb | 155,736 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/spiky_short-male-attempt-0.glb | 144,848 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/spiky_short-male-attempt-2.glb | 144,848 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/export/template-male-attempt-2.glb | 144,848 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/long_straight-male-attempt-0.blend | 840,585 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/long_straight-male-attempt-1.blend | 844,548 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/long_straight-male-attempt-2.blend | 844,573 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/ponytail-male-attempt-0.blend | 841,950 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/ponytail-male-attempt-1.blend | 841,462 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/ponytail-male-attempt-2.blend | 842,011 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/spiky_short-male-attempt-0.blend | 840,090 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/spiky_short-male-attempt-1.blend | 841,529 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/spiky_short-male-attempt-2.blend | 840,556 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/template-male-attempt-1.blend | 841,498 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Wig_Templates/Wigs_V2/template-male-attempt-2.blend | 840,016 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Working_Models_Updated/3D_Model_Male_V2_Garment.blend | 5,146,918 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Working_Models_Updated/New_Garments_V2_Male_attempt1.blend | 1,411,389 | binary; no content extraction |
| chracters_datasets/Male_3D_Model/Working_Models_Updated/New_Garments_V2_Male_attempt2.blend | 1,414,905 | binary; no content extraction |
| datasets/anime2clothing-master/anime2clothing-master/models/pretrained_unet_20200122.pth | 11,886,084 | binary; no content extraction |
| datasets/fashionpedia/train-00000-of-00007-fe108070118553c3.parquet | 481,667,449 | binary; no content extraction |
| datasets/fashionpedia/train-00001-of-00007-f41a5a9c38c9005b.parquet | 480,159,159 | binary; no content extraction |
| datasets/fashionpedia/train-00002-of-00007-40bc8456894bcbcd.parquet | 480,166,798 | binary; no content extraction |
| datasets/fashionpedia/train-00004-of-00007-f4e6f12cd2cedfea.parquet | 487,726,084 | binary; no content extraction |
| datasets/fashionpedia/val-00000-of-00001-0b29e85429788213.parquet | 84,847,838 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/P2datasetFull/.DS_Store | 10,244 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/P2datasetFull/test1/.DS_Store | 6,148 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/P2datasetFull/train/.DS_Store | 8,196 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/P2datasetFull/train/1/.DS_Store | 178,180 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/P2datasetFull/train/2/.DS_Store | 206,852 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/P2datasetFull/val1/.DS_Store | 10,244 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/P2datasetFull/val1/2/.DS_Store | 202,756 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/._P2datasetFull | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/._.DS_Store | 120 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/._test1 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/._train | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/._val1 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/test1/._.DS_Store | 120 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/test1/._1 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/test1/._2 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/train/._.DS_Store | 120 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/train/._1 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/train/._2 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/train/1/._.DS_Store | 120 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/train/2/._.DS_Store | 120 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/val1/._.DS_Store | 120 | binary; no content extraction |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/val1/._1 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/val1/._2 | 178 | NUL/binary encoding |
| marketplace_datasets/Explicit_Datasets/Adult content dataset/__MACOSX/P2datasetFull/val1/2/._.DS_Store | 120 | binary; no content extraction |

Tool limitations: default `python` launcher was inaccessible; the existing forgemind-ai/.venv Python worked with bytecode writes disabled. Existing .venv and venv had no pypdf, PyPDF2, fitz, pyarrow or python-docx; venv also lacked fastparquet. No pdftotext command was found. There were no DOCX files in the enumerated roots. The sole PDF and five Parquet files remain UNREAD. An optimized duplicate Node scan failed with a heap-memory error; the original complete Node scan succeeded and supplied this report. A streaming Python recheck completed the datasets and marketplace roots, then failed on Unicode path decoding in the character root. An explicitly UTF-8 character-only rerun completed: all 2,830 files, the 51 hit paths and 2,772 UNREAD paths agree with the original completed scan. Process-command-line inspection via Get-CimInstance was denied and was unnecessary to the dataset finding. No installs or escalation were used.

## Verification

EXECUTED-AND-VERIFIED: recursive discovery and extension/size counts in all three roots; complete original Node content scan; CSV schema and record counts; 70 per-hit paths; JSON structures; processed corpus-source counts; no LFS pointer detected. No application tests are needed for this documentation-only audit. UNREAD files are not classified as unrelated based on their names. The independent UTF-8 character recheck matched original inventory, hit paths and UNREAD paths. Git diff --check passed. Only this report and CHANGELOG were selected for the audit commit; post-commit status/hash verification follows. A first report-rendering attempt needed explicit UTF-8 and a second renderer replaced an inefficient membership check; neither changed datasets.
