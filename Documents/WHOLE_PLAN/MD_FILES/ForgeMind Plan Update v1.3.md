# ForgeMind Plan Update v1.3

**Version 1.3 | 17 Nov 2026 | Replaces 08\_Core2\_Audit\_and\_Agent\_Workflow v1.2 and v1.2.1**

Official title (preserve exactly): FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

## What changed in v1.3

1. Added the **dataset map** with the three real folder paths (new section 26).
2. Added the **Knowledge Base** the AI must read so Budget and Materials stop returning Unknown (section 27).
3. Added the **Guided Confirmation Assistant**, the "talk to the assistant" button (section 28).
4. Added a **Budget AI outage and Materials empty result** diagnosis task (section 29).
5. Added **dataset download links with license cautions** (section 30).
6. Added the **outdated-file register** and the files still needed (section 31).
7. Updated the Core 2 audit to inspect the dataset folders and consent records (section 17 steps 12 to 14).
8. Everything in v1.2 stays unless replaced here. The v1.2.1 upload still says "Version 1.2" in its header and looks identical to v1.2, so I treat it as the same content.

## 17 (addition). Core 2 audit extra steps

Add these after step 11 of the v1.2 audit. The audit remains read-only and uses no live AI calls.

12. Inventory the three dataset folders in section 26: file counts, formats, size, which files are referenced by code, and which are unused. Report counts only. Do not print or open private images.
13. For `chracters_datasets`, find where the consent for dataset use is recorded. If no record exists in the repository, report that as a gap.
14. Check whether any dataset file is also served inside the app or shown to other users. Consent given for dataset use does not cover display or sharing.
15. Report which folder is the real working copy (see open decision D-1).

## 26. Dataset map

Root: `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-ai\`

| Folder | Purpose (owner statement) | Rules |
| --- | --- | --- |
| `datasets\` | All datasets used by the AI | Every file needs a source and license record (section 30). |
| `chracters_datasets\` | Sample characters the AI can use, plus images of cosplayers. Consent exists for dataset use only. | The folder name is spelled "chracters". Do not rename it. Code refers to it. Do not show these images in the app, share them, or send them to a hosted AI provider without a new consent check. |
| `marketplace_datasets\` | Marketplace data | Contents not yet reviewed by me. Never include private chat or transaction records. |

Notes:

- The repository is inside OneDrive. OneDrive can sync large dataset folders and the backend `.env` to the cloud. Keep real keys out of any synced folder, or exclude `.env` from sync.
- The folder name `CosForge_System - Copy` suggests a copy. Decide which copy is the single source of truth (D-1).
- A dataset record is eligible for the AI only when its source, license, consent scope, and reviewer are recorded.
- I have not seen the contents of these folders. The audit must report real counts. No accuracy or coverage claim is allowed until it does.

## 27. Knowledge Base: why the AI says Unknown, and how to fix it

**Cause.** Pieces and colors come from the image analysis. Materials, quantities, tools, and prices need data that does not exist yet, and the app correctly refuses to invent it. The 11 catalog materials in the changelog are still DRAFT with no reviewer, so nothing can be recommended as "approved". This is a data gap, not a model gap.

**No public dataset covers cosplay materials, quantities, or Philippine prices.** The team builds these tables.

Create `datasets\knowledge\` with three files:

- `materials_catalog.csv`: `material_id, name, type, suitable_for_pieces, construction_method, tools_needed, safety_note, source, reviewer, status`
- `price_observations.csv`: `obs_id, material_id, seller, price_php, unit, pack_size, date, url, shipping_excluded`
- `quantity_rules.csv`: `piece_type, method, qty_low, qty_high, unit, assumptions, source`

Starter targets (from the Dataset Plan): 50 to 100 price rows, 30 to 60 material compatibility rules, 50 to 100 materials with specs. Do not collect rows only to hit a number.

**Rule-based fallback (must work without any AI credits).**

1. Piece type plus construction method gives the top 3 approved catalog materials.
2. Quantity shows a typical range from `quantity_rules.csv`.
3. Price shows a range, labeled "estimate from N dated observations". A single guess is never shown.
4. Unknown appears only when no data exists for that piece.
5. If an AI provider is available, it may rank and explain. It never creates numbers.
6. Estimates never overwrite confirmed prices or logged expenses.

**Accuracy targets (proposed, need adviser approval).** Measure each output separately on a fixed labeled test set (20 to 30 cases per core):

- Piece and color detection: percent correct.
- Material suggestion: right material in the top 3.
- Price: observed price falls inside the shown range.

The earlier 75% to 85% figure was for recognition only and is still unverified.

## 28. Guided Confirmation Assistant (new slice A-1)

A **Talk to assistant** button inside the "What needs your confirmation" card in Planning.

**Behavior**

1. The backend builds the questions from missing fields using rules, with no AI. Example: "Is the wig synthetic or real hair?" with tap choices.
2. The user answers by tapping, typing, or voice (English or Taglish). A voice transcript is shown for editing before use.
3. An AI call is used only to turn a free-text answer into a structured field. The result is checked against a schema.
4. The app shows each change as a draft with **Apply** and **Undo**. "Apply all" is allowed. After Apply, the project updates immediately.
5. Applied changes appear in the project history with their source ("from your answer").
6. Consent is asked before each send and names the provider. The provider router (section 25.3) is used. Maximum 3 providers, then manual tap choices.
7. The assistant cannot invent prices, quantities, or materials that are not in the Knowledge Base. It can only record what the user states, labeled as user-provided.
8. Only the structured result and the user's answer text are stored. The full conversation is not stored for analysis (decision D-4).

**Guardrails (from the framework)**

- AI suggests, the user decides. No silent confirmation.
- Confirmed budget amounts never change without the user's action.
- The manual path stays fully usable when the AI is off.

**Tests**

- TEST NOW: question generator, schema validation, Apply and Undo, consent guard, fake providers. Run on web and phone.
- RESERVE: one live call per provider for final acceptance.

**Gate.** Start only after the Core 2 audit is approved and a separate owner approval for this slice.

## 29. Budget AI outage and empty Materials: diagnosis task (read-only first)

Observed in testing (Planning screens, 17 Nov): the budget math works (total, planned, remaining, 7 ceilings), but the AI budget buttons show "AI explanation is unavailable (unavailable)", and "Recommend approved catalog materials" returns nothing.

Step 1, diagnose with no live AI calls:

1. Read `/health` and report `aiProvider`, `aiCostumeAnalysis`, and each provider's status (ready, no\_key, off, limit\_reached, billing\_blocked). Report key presence as yes or no only.
2. Check the dispatch policy. The 15 Nov provider report says cloud calls were blocked because billing was classified "unknown". Confirm whether that is still true.
3. Check the materials catalog status counts (draft, approved) and whether any reviewer exists.
4. Find where the text "(unavailable)" comes from. The reason code should become a plain message.

Step 2, propose the smallest fix:

- Message fix: replace the repeated word with a clear reason and the next step.
- Provider fix: only with non-secret billing evidence for the selected provider, model, and project. Never loosen the billing guard to make it pass.
- Materials fix: section 27 fallback, plus a reviewer decision (D-2).

Stop for owner approval before any change.

## 30. Dataset links and license cautions

Verified by search on 17 Nov 2026. Re-check each license before use. Record every dataset in a license registry (`dataset_sources.csv`: name, url, license, date accessed, used\_for, restrictions).

| Dataset | Link | Use in ForgeMind | Caution |
| --- | --- | --- | --- |
| Fashionpedia | https://fashionpedia.github.io/home/index.html and https://github.com/cvdfoundation/fashionpedia | Piece and attribute detection | Dataset card states CC BY 4.0. Individual image terms not verified. |
| Fashionpedia (Hugging Face) | https://huggingface.co/datasets/detection-datasets/fashionpedia | Same data in parquet | Same as above |
| Fashionpedia API | https://github.com/KMnP/fashionpedia-api | Reading and evaluating annotations | Tool, not data |
| DeepFashion2 | https://github.com/switchablenorms/DeepFashion2 | Clothing detection and segmentation | Needs a request form for the password. A GitHub issue reports its license restricts sharing outside your organization. |
| Describable Textures (DTD) | https://www.robots.ox.ac.uk/\~vgg/data/dtd/ | Texture words only | Describes textures, not materials. A repackaged copy lists CC BY-NC. Check before use. |

No downloadable dataset was found for cosplay materials, Philippine prices, or construction quantities. Those come from section 27.

Existing local data to register: Fashionpedia parquet (downloaded with hashes per the 16 Nov changelog), the 1,406-photo set and SegFormer checkpoint (source and license still undecided in TARGET-SYSTEM open decisions).

## 31. Outdated-file register

| File | Outdated part | Action |
| --- | --- | --- |
| Master Plan v1.1 (PDF) | Core 2 size slider and plus-size text, sections 17 to 19, 23, 24, and the 14 Nov checkpoint table | Replace with v1.3 content. Needs updated sections 1 to 16 and 20 to 22. |
| Dataset Acquisition Plan v1.0 | Principle 9 treats the size slider as approved. No providers, router, or image-to-3D. | Patch principle 9 and add sections 26 and 27. |
| Agent Framework v2 | "Gemini free tier is in use" | Update to the provider list in section 25. |
| Master System Framework v2 | Likely older than v4 Title Aligned | Needs v4. |
| Flowcharts v2 | No image-to-3D, wardrobe, per-provider consent, or assistant | Patch slides 1, 2, 4, 5. |
| Thesis Framework (.md) | No version or date. Holder modeled as a listing participant. All items Proposed. | Needs a current version or Holder correction. |
| Provider connectivity report (15 Nov) | Says cloud calls blocked. Later entries say hosted text worked. | Needs the follow-up report. |
| Changelog | Old summary sections say local-only. Dispatch Board listed as next but absent from the frameworks. | Refresh the summary sections. |

**Files named in the docs but not yet provided:** Master System Framework v4, Title Alignment Report v2, Marketplace Implementation Specification v1, AI Dataset and Provider Plan v1.1, the PASTE\_3 router and 3D prompt, and numbered plan files 01 to 07 and 09 onward.

## Open decisions for the owner and adviser

- **D-1:** Which folder is the real working copy of `CosForge_System - Copy`?
- **D-2:** Who is the reviewer for materials catalog rows? Not the author alone.
- **D-3:** Is the live-location rule still "no"? The Master Plan says no. The changelog noted that source documents disagree.
- **D-4:** May the assistant store the full conversation, or only the structured result? Recommended: structured result only.
- **D-5:** Is the written adviser revision for dropping the size slider received?
- **D-6:** In the app, Head Organizers approve marketplace users. The docs say Holder only. Which is correct?
- **D-7:** Is the Dispatch Board built, dropped, or still planned?
- **D-8:** Where is the consent record for the cosplayer images, and does it name the use "dataset only"?

## Immediate next action

The Core 2 functional audit (section 17, now with steps 12 to 15) and the section 29 diagnosis. Both are read-only with no live AI calls. Then stop for owner approval. Slice A-1 (section 28) and the Knowledge Base build (section 27) follow as separate approved slices.
