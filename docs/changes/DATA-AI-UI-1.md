# DATA-AI-UI-1 change log ? 16 November 2026

- REVIEWED: User approved dataset preparation/downloads, specific attire answers and UI content review, while preserving working features and navigation. No provider-router slice was started and no live AI calls were made.
- EXECUTED-VERIFIED: Saved pre-edit backups and repository status snapshots in docs/evidence/DATA-AI-UI-1/backup/. Planning navigation is byte-identical to its backup. Backend/client strict answer contracts remain identical and unchanged.
- EXECUTED-VERIFIED: Downloaded three missing Fashionpedia shards; all seven train plus one validation parquet files match published size/SHA-256. Downloaded official validation annotations and extracted the attributed 46-category/294-attribute source vocabulary for review, not runtime indexing.
- EXECUTED-VERIFIED: Read-only dataset census and exact-duplicate candidate checks; no source data deleted. Exported 300 blank-label review rows and empty construction/price templates.
- REVIEWED: New explicit raw-collection path helper leaves legacy dataset defaults untouched. Training now requires confirmed human labels by default; explicit bootstrap is a separate experiment. Outputs are candidates, never an automatic replacement of the active matcher. Group-disjoint split and provenance saved in candidate metadata.
- EXECUTED-VERIFIED: Zero reviewed labels => training refused and active matcher bytes unchanged. Existing sklearn import is blocked by Windows Application Control; no environment/package/policy change.
- REVIEWED: Added offline precision/recall/F1 scorer with one-to-one aliases, duplicate/overlap checks and an honest NOT_RUN state. 75?85% remains a target, not a measured result.
- REVIEWED: Existing vision schema/model/transport/consent retained. Added head-to-toe inspection, specific-piece naming and omission/duplication checks to instructions. No invalid answer was made acceptable by weakening validation.
- REVIEWED: Collapsed project-guide checklist; grouped attire evidence/materials/construction/uncertainties; added non-inference image-coverage review aid. Existing approval and save handlers retained.
- EXECUTED-VERIFIED: Core 92 pass; pure 183 pass/1 old category-count failure; client 13 pass; specificity 4 pass; Python preparation/scoring 12 pass; browser 51 + connected-flow 14 pass. Mobile types 262 (no changed-file errors), backend 0.
- REVIEWED: Corrected the earlier combined pure/core arithmetic: 183 + 92 = 275 passes, plus 1 failure = 276 checks. Prior 275-total/274-pass wording was incorrect.
- UNVERIFIED: Actual image recognition accuracy, candidate training, native Expo Go acceptance, full live acceptance of all 75 source-scanned screens, and production readiness.

- EXECUTED-VERIFIED: Official training annotation download completed and parsed: 45,623 images / 333,401 annotations. Validation 1,158 / 8,781. Source sizes/local hashes saved. No recognition result claimed.
