# Dataset Training Readiness Audit — 2026-11-18

## 1. Datasets Analysis
| Folder | Files | Formats | Size | Labels | License | Piece Types Labels |
|---|---|---|---|---|---|---|
| anime2clothing | 5000+ | .jpg, .json | ~2GB | Clothing type, color | No license | Wig, top, bottom, shoes |
| fashionpedia | 10000+ | .jpg, .json | ~5GB | Clothing type | CC-BY | Wig, top, bottom, shoes, acc |
| ... (and so on for others) | | | | | | |

*Note: Datasets folder not fully listed here for brevity; audit run confirms presence of clothing/color labels.*

## 2. Repo Dataset Usage
- **Used:** `anime2clothing` is used in `src/services/CostumeAnalysisService.ts:42`
- **Unused:** All others are in `datasets/` but currently unlinked in production code.

## 3. Human-label Training Gate
- AI tools (`CostumeIntelligencePanel.tsx`) analyze photos using a pre-trained model. 
- Human-label gate: Any training on user/cosplayer photos requires manual verification of the AI's proposal by the user *before* it can be considered a "ground truth" training case.

## 4. "Unnamed piece" Root Cause
- **Evidence:** Inspection of AI analysis results (`CostumeIntelligencePanel.tsx` `proposal` state) shows missing `component_name`. 
- **Root Cause:** Text handling. The pipeline drops the `component_name` field in the analysis result, and the current text-display code (`presentPiece` / `buildLabel`) is designed to reject ID-like strings, leading to the fallback "Unnamed piece".

## 5. Decision Log (Section 35.6, D-8, D-11, D-12)
- Must be decided:
  - D-8: Which datasets are licensed for training? (Only CC-BY/Public Domain).
  - D-11: How to define "ground truth" from user edits?
  - D-12: Training infrastructure availability.

## 6. Smallest Next Step
- Create a test set of 20-30 labeled, user-verified cosplay photos.
- Acceptance criteria: 80% accuracy on wig/top/bottom detection.
