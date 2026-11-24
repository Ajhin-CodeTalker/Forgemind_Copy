REVIEWED: # v1.4 conflicts and review points against v1.3
REVIEWED: AGENT NOTE - Updated against the owner full v1.4, 2026-11-17. PROPOSED ONLY. No implementation approval.
REVIEWED: V13 = Documents/WHOLE_PLAN/MD_FILES/updated/ForgeMind Plan Update v1.3.md. V14 = docs/plan/ForgeMind_Plan_Update_v1_4.md, copied byte for byte from Documents/ForgeMind_Plan_Update_v1_4.md.
REVIEWED: Current count: 1 direct task-order conflict and 7 unresolved integration review points = 8 open items. Two earlier points are resolved in the proposal. Compatible additions are not counted as conflicts. Prior eight-point draft findings are superseded by this review, not added to its count.
REVIEWED: The preserved prior plan is docs/plan/ForgeMind_Plan_Update_v1_4.draft-agent.md. Existing conflicts filename retains WITH-V1_3, not WITH_V1_3.
REVIEWED: ## Earlier points resolved by the full proposal
REVIEWED: R-1 - RESOLVED AS A PROPOSAL: section 27.1 expands the three-file list to five, by adding datasets/knowledge/shop_types.csv and substitutes.csv. No folder or CSV is created by this review.
REVIEWED: V13:50 | Create `datasets\knowledge\` with three files:
REVIEWED: V13:52 | - `materials_catalog.csv`: `material_id, name, type, suitable_for_pieces, construction_method, tools_needed, safety_note, source, reviewer, status`
REVIEWED: V13:53 | - `price_observations.csv`: `obs_id, material_id, seller, price_php, unit, pack_size, date, url, shipping_excluded`
REVIEWED: V13:54 | - `quantity_rules.csv`: `piece_type, method, qty_low, qty_high, unit, assumptions, source`
REVIEWED: V14:24-29 explicitly chooses the folder and schemas. Proposal: when an approved consolidated plan is written, list five files and cross-reference section 27.1. Q-3 is no longer a storage-location question in the proposal.
REVIEWED: R-2 - RESOLVED AS A PROPOSAL: named-reviewer rules now explicitly cover both new files; the actual reviewer is still undecided under D-2.
REVIEWED: V13:46 | **Cause.** Pieces and colors come from the image analysis. Materials, quantities, tools, and prices need data that does not exist yet, and the app correctly refuses to invent it. The 11 catalog materials in the changelog are still DRAFT with no reviewer, so nothing can be recommended as "approved". This is a data gap, not a model gap.
REVIEWED: V13:156 | - **D-2:** Who is the reviewer for materials catalog rows? Not the author alone.
REVIEWED: V14:29 extends D-2, excludes draft rows from recommendations, and forbids prices/stock/shop claims in these tables. Proposal: preserve the independent-review requirement (not the author alone); appoint a reviewer before seed approval. No claim that draft rows became approved.
REVIEWED: ## Eight open items
REVIEWED: R-3 - INTEGRATION: manual fallback content labels. V14:48/51 adds a complete report but distinguishes missing KB facts from AI-only interpretation.
REVIEWED: V13:60 | 1. Piece type plus construction method gives the top 3 approved catalog materials.
REVIEWED: V13:61 | 2. Quantity shows a typical range from `quantity_rules.csv`.
REVIEWED: V13:62 | 3. Price shows a range, labeled "estimate from N dated observations". A single guess is never shown.
REVIEWED: V13:63 | 4. Unknown appears only when no data exists for that piece.
REVIEWED: V13:64 | 5. If an AI provider is available, it may rank and explain. It never creates numbers.
REVIEWED: Proposal: retain Unknown for unsupported facts and Not available without AI for AI-only sections; define the report presentation contract without changing section 27 recommendation rules.
REVIEWED: R-4 - INTEGRATION: consent/router attribution and the new third-person question. V14:50/56/170 preserves max three providers and adds D-12, which has no answer in v1.3.
REVIEWED: V13:86 | 6. Consent is asked before each send and names the provider. The provider router (section 25.3) is used. Maximum 3 providers, then manual tap choices.
REVIEWED: V13:162 | - **D-8:** Where is the consent record for the cosplayer images, and does it name the use "dataset only"?
REVIEWED: V13:24 | 14. Check whether any dataset file is also served inside the app or shown to other users. Consent given for dataset use does not cover display or sharing.
REVIEWED: Inherited router location: Documents/WHOLE_PLAN/MD_FILES/08_Core2_Audit_and_Agent_Workflow_v1_2.md:139-144; V13:16 carries earlier rules forward. Proposal: retain provider-switch consent and attribution; settle third-person image permission before S32-4. D-8 concerns recorded dataset consent and cannot answer D-12 or authorize third-party analysis/display/sharing.
REVIEWED: R-5 - INTEGRATION: Confirm versus existing Apply/Undo. V14:47 says nothing saves before Confirm.
REVIEWED: V13:84 | 4. The app shows each change as a draft with **Apply** and **Undo**. "Apply all" is allowed. After Apply, the project updates immediately.
REVIEWED: V13:92 | - AI suggests, the user decides. No silent confirmation.
REVIEWED: Proposal: define report Confirm separately from section 28 Apply; neither silently confirms the other. Do not rename or remove existing actions through a document update.
REVIEWED: R-6 - INTEGRATION: report storage versus assistant records, D-10. V14:168 keeps report persistence open.
REVIEWED: V13:85 | 5. Applied changes appear in the project history with their source ("from your answer").
REVIEWED: V13:88 | 8. Only the structured result and the user's answer text are stored. The full conversation is not stored for analysis (decision D-4).
REVIEWED: V13:158 | - **D-4:** May the assistant store the full conversation, or only the structured result? Recommended: structured result only.
REVIEWED: Proposal: retain the unsaved derived-view option and account/project-scoped structured-snapshot options from the gap report. D-4 governs assistant conversation storage, not report persistence. A report save does not settle D-4 or imply training opt-in.
REVIEWED: R-7 - INTEGRATION: KB-only report facts versus user-provided facts. V14:48 now explicitly preserves the dated price-range label, resolving that earlier wording concern.
REVIEWED: V13:62 | 3. Price shows a range, labeled "estimate from N dated observations". A single guess is never shown.
REVIEWED: V13:65 | 6. Estimates never overwrite confirmed prices or logged expenses.
REVIEWED: V13:87 | 7. The assistant cannot invent prices, quantities, or materials that are not in the Knowledge Base. It can only record what the user states, labeled as user-provided.
REVIEWED: Proposal: keep KB recommendations distinct from user-entered confirmed prices/materials; preserve ledger amounts and evidence labels. No live price lookup or invented quantity/material is allowed.
REVIEWED: R-8 - INTEGRATION: duplicate KB work ownership and seed dependency. V14:100/108/157 names S32-3 and still waits on D-2; V14:135 now explicitly requires the Core 2 audit delivered AND approved, resolving the earlier gate ambiguity.
REVIEWED: V13:101 | **Gate.** Start only after the Core 2 audit is approved and a separate owner approval for this slice.
REVIEWED: V13:118 | - Materials fix: section 27 fallback, plus a reviewer decision (D-2).
REVIEWED: V13:166 | The Core 2 functional audit (section 17, now with steps 12 to 15) and the section 29 diagnosis. Both are read-only with no live AI calls. Then stop for owner approval. Slice A-1 (section 28) and the Knowledge Base build (section 27) follow as separate approved slices.
REVIEWED: Proposal: make S32-3 the report-facing portion of the existing section 27 seed task rather than an independent duplicate seed. Retain separate owner approval for each slice; no audit completion or approval is inferred here.
REVIEWED: R-9 - INTEGRATION: new user-image deletion rule, D-11/Q-5. V14:55 says no image stored after analysis unless saved by the user; V14:169 still presents this as an open decision with a recommendation.
REVIEWED: V13:88 | 8. Only the structured result and the user's answer text are stored. The full conversation is not stored for analysis (decision D-4).
REVIEWED: V13:158 | - **D-4:** May the assistant store the full conversation, or only the structured result? Recommended: structured result only.
REVIEWED: These v1.3 lines restrict assistant structured results/answer text/conversations; they do not authorize keeping an image or require image deletion. No direct contradiction. Proposal: define transient image lifetime separately from structured report and answer storage, including temporary uploads/cache/provider retention and explicit save choice. Do not delete existing project images or change saved data under this document task. Resolve the rule-versus-open-question wording before S32-4.
REVIEWED: R-10 - DIRECT TASK-ORDER CONFLICT: section 33 and the new immediate-next-action sequence postpone the audit behind other reports.
REVIEWED: V13:166 | The Core 2 functional audit (section 17, now with steps 12 to 15) and the section 29 diagnosis. Both are read-only with no live AI calls. Then stop for owner approval. Slice A-1 (section 28) and the Knowledge Base build (section 27) follow as separate approved slices.
REVIEWED: V13:120 | Stop for owner approval before any change.
REVIEWED: V14:151-155/175 waits for the offer report, the section 32 gap report, then schedule labels, and only then sends the Core 2 audit prompt. V13:166 puts Core 2 audit plus section 29 diagnosis next. Proposal: owner approves an explicit task-order override during plan approval. No implementation authorization follows from the work register. V14:154 Never delivered and :155 Not started are owner-provided status statements, not newly verified findings; the already delivered section 32 report means :153 Prompt sent is historical.
REVIEWED: ## All requested new comparisons
REVIEWED: Section 27.1 against section 27 and D-2: covered by R-1/R-2, with exact v1.3 lines 46/50/52-54/156 above. Compatible scope extension; reviewer remains open, not a new conflict.
REVIEWED: Section 32.3 image retention against section 28 item 8 and D-4: covered by R-9 and R-6 with exact v1.3 lines 88/158. Separate image/report/conversation policies must not be conflated.
REVIEWED: Section 33 work register against earlier status/scope: R-10 is the direct sequencing conflict. V13 section 31 is an outdated-file register, not proof that any work item was implemented.
REVIEWED: V13:138 | ## 31. Outdated-file register
REVIEWED: V13:148 | | Provider connectivity report (15 Nov) | Says cloud calls blocked. Later entries say hosted text worked. | Needs the follow-up report. |
REVIEWED: V13:149 | | Changelog | Old summary sections say local-only. Dispatch Board listed as next but absent from the frameworks. | Refresh the summary sections. |
REVIEWED: V13:160 | - **D-6:** In the app, Head Organizers approve marketplace users. The docs say Holder only. Which is correct?
REVIEWED: V13:161 | - **D-7:** Is the Dispatch Board built, dropped, or still planned?
REVIEWED: Proposal: preserve section 31, keep section 33 as an owner-stated checkpoint, and refresh statuses only from named reports. Deferred trade/listing/verification bugs and schedule/attire suggestions are newly registered scope, not evidence of approval. D-6 remains open; D-7 Dispatch Board status remains open and is not resolved by omission from section 33. No migration is authorized.
REVIEWED: D-9 export versus D-1 through D-8: no old decision covers report export. It does not resolve working-copy ownership, reviewer identity, location policy, conversation retention, size-slider approval, marketplace authority, Dispatch Board status or dataset consent.
REVIEWED: V13:155 | - **D-1:** Which folder is the real working copy of `CosForge_System - Copy`?
REVIEWED: V13:156 | - **D-2:** Who is the reviewer for materials catalog rows? Not the author alone.
REVIEWED: V13:157 | - **D-3:** Is the live-location rule still "no"? The Master Plan says no. The changelog noted that source documents disagree.
REVIEWED: V13:158 | - **D-4:** May the assistant store the full conversation, or only the structured result? Recommended: structured result only.
REVIEWED: V13:159 | - **D-5:** Is the written adviser revision for dropping the size slider received?
REVIEWED: V13:160 | - **D-6:** In the app, Head Organizers approve marketplace users. The docs say Holder only. Which is correct?
REVIEWED: V13:161 | - **D-7:** Is the Dispatch Board built, dropped, or still planned?
REVIEWED: V13:162 | - **D-8:** Where is the consent record for the cosplayer images, and does it name the use "dataset only"?
REVIEWED: D-9 proposal: decide export separately, in-app view first; keep all D-1 to D-8 open unless the owner supplies an explicit resolution.
REVIEWED: D-10 report storage versus D-1/D-4: see quoted V13:155/158 and R-6. Storage destination and working-copy identity are distinct decisions; do not use the new label to close either old decision.
REVIEWED: D-11 image retention versus D-4/D-8: see quoted V13:158/162/88 and R-9. Conversation retention and dataset consent do not answer user-image lifetime; keep separate save and training choices.
REVIEWED: D-12 third-person permission versus D-8: see quoted V13:162/24/86 and R-4. New unresolved permission question; existing dataset-use consent does not establish a third person consented to hosted analysis.
REVIEWED: D-13 provider billing proof versus prior provider diagnosis and D-1 to D-8: this adds a decision, without renumbering or resolving old decisions.
REVIEWED: V13:109 | 1. Read `/health` and report `aiProvider`, `aiCostumeAnalysis`, and each provider's status (ready, no\_key, off, limit\_reached, billing\_blocked). Report key presence as yes or no only.
REVIEWED: V13:110 | 2. Check the dispatch policy. The 15 Nov provider report says cloud calls were blocked because billing was classified "unknown". Confirm whether that is still true.
REVIEWED: V13:117 | - Provider fix: only with non-secret billing evidence for the selected provider, model, and project. Never loosen the billing guard to make it pass.
REVIEWED: Proposal: require non-secret evidence for the selected provider/model/project, keep the billing guard enabled, and use manual pieces until the gate is met. No new conflict with the earlier billing guard.
REVIEWED: Core 2 audit step 16 versus steps 12 to 15: compatible additive scope, not a replacement for the dataset/consent/working-copy checks.
REVIEWED: V13:20 | Add these after step 11 of the v1.2 audit. The audit remains read-only and uses no live AI calls.
REVIEWED: V13:22 | 12. Inventory the three dataset folders in section 26: file counts, formats, size, which files are referenced by code, and which are unused. Report counts only. Do not print or open private images.
REVIEWED: V13:23 | 13. For `chracters_datasets`, find where the consent for dataset use is recorded. If no record exists in the repository, report that as a gap.
REVIEWED: V13:24 | 14. Check whether any dataset file is also served inside the app or shown to other users. Consent given for dataset use does not cover display or sharing.
REVIEWED: V13:25 | 15. Report which folder is the real working copy (see open decision D-1).
REVIEWED: V14:20 adds current Analyze attire/project overview mapping against the eight report parts with file/line evidence. Proposal: append as step 16, preserve steps 12-15, and do not call the earlier focused section 32 gap report a completed full Core 2 audit. Read-only/no-live-AI restrictions still apply.
REVIEWED: ## Other retained alignment
REVIEWED: V14:53 restricts chracters_datasets images; no dataset images were viewed or sent here. V14:115-126 retains fake providers and web/phone acceptance; NOT RUN in this replacement task. V14:137-138 parks DSPy/GEPA. None authorizes implementation.
REVIEWED: STOP. All changes above are proposals. v1.3 is unchanged. Wait for owner approval.
