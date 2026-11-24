# ForgeMind Overall Report — 17 Nov 2026 (v2, corrected)

Corrected after the agent's closeout. Fixes: the count mismatch is resolved, the per-part table is added, the D-11 ordering and the test-set wording are fixed, the protected hash is written in full, and the Unknown rule is marked as intended. The first version is unchanged in the repo.

Prepared from: the agent's section 32 report, the v1.4 conflicts file (both pasted by the owner), the v1.3 plan, and the v1.4 plan.
Evidence labels: **VERIFIED** = I checked it here. **AGENT-REPORTED** = the agent says it ran it; I only read the report. **NOT SEEN** = I have not seen the document.

## 1. Where things stand

| Item | Status | Evidence |
|---|---|---|
| v1.4 plan saved in the repo | Done. The file is the owner's full v1.4, not the earlier draft. | VERIFIED: the agent's SHA256 matches my copy (`c96b5b73…f21a5`). |
| Draft v1.4 kept as a backup | Done | AGENT-REPORTED: `docs/plan/ForgeMind_Plan_Update_v1_4.draft-agent.md` |
| Conflicts file against v1.3 | Done. Counts now match the section 32 report: 1 direct + 7 integration = 8 open items. | AGENT-REPORTED (closeout) |
| Section 32 code gap report | Done | AGENT-REPORTED |
| Closeout report (hashes, count fix, claim check) | Done. 13 of 13 evidence checks confirmed. 8 broader statements NOT CONFIRMED (owner statements the agent could not verify). | AGENT-REPORTED |
| Offer fix F1 to F3 | Report not seen by me | NOT SEEN |
| Schedule input labels fix | Report not seen by me | NOT SEEN |
| Core 2 audit and section 29 diagnosis | Not delivered | Owner statement |
| Migration 037 | Not started. Waits for the offer fix to be checked. | Owner statement |
| Any section 32 slice | None started, none approved | AGENT-REPORTED |

## 2. What the section 32 review found

### 2.1 What the app already does (source review, not device testing)
- Of the eight report parts, **3 exist**, **3 are partial**, **2 are missing**.
- **One combined report screen: MISSING.**
- A per-piece "Search online" action exists. It is in `PieceSearchSummary.tsx` and calls `Linking.openURL` with a fixed Google search link. It sends text only, with no image upload, scraping or search API. This covers part of report part 4 ("Where to look").
- Per-part result (from the closeout report):

| Part | Status | What this means |
|---|---|---|
| 1. Overview | PARTIAL | Description, style and colors exist. A single character, outfit and difficulty summary does not. |
| 2. Piece list | EXISTS | Names, types, colors and "What to look for" appear. |
| 3. Approach per piece | EXISTS | Own, buy, make, alter and commission choices exist. |
| 4. Where to look | PARTIAL | A generic Google text search exists. The reviewed shop-type mapping is missing. |
| 5. Substitutes | PARTIAL | Material alternatives and inventory substitutes exist. Reviewed cheaper, easier and look-change rules do not. |
| 6. Hardest and easiest parts | MISSING | Per-piece difficulty exists. A project-level comparison does not. |
| 7. Missing or unclear items | EXISTS | Uncertainties and confirmation questions exist. |
| 8. Safety notes | MISSING | No prop or armor safety block in the report path that was reviewed. |

File and line evidence for each part is in the agent's closeout report (`SECTION32-CLOSEOUT-2026-11-17.md`).

- Treat these as source findings. Web and phone acceptance did not run.

### 2.2 Knowledge Base data (counts from a read-only database check)
- 11 materials, all **draft**. 0 reviewed, 0 approved, 0 rejected.
- 0 catalog reviewers.
- The `price_observations` and `quantity_rules` tables are **missing**.
- Result: under the plan rules, quantities and prices show **Unknown** until the Knowledge Base is seeded and reviewed. This is the intended rule. No combined report exists yet, so it has not been observed. The counts come from the local development database. The live database was not re-checked (NOT RUN).

### 2.3 Plan comparison
- The conflicts file lists **1 direct conflict and 7 integration review points**, 8 open items. R-1 and R-2 were resolved in the proposal.
- **Mismatch fixed:** the section 32 report summary (not the code gap report, as I first wrote) said "0 direct contradictions, 8 integration review points". The agent corrected it. Both documents now say 1 direct + 7 integration.
- The one direct conflict (R-10) is a **task-order conflict that comes from my section 33 work register**. v1.3 says the Core 2 audit and the section 29 diagnosis come next. I put the audit behind three other reports. The proposal is to have the owner approve the order explicitly (see the v1.5 plan).

| ID | Topic | Proposal in the conflicts file |
|---|---|---|
| R-3 | Fallback labels | Keep "Unknown" for missing facts and "Not available without AI" for AI-only parts. Section 27 rules stay unchanged. |
| R-4 | Consent, router, and the new third-person photo question (D-12) | Keep provider-switch consent. Decide D-12 before S32-4. D-8 cannot answer D-12. |
| R-5 | "Confirm" in the report versus "Apply/Undo" in section 28 | Define them separately. Neither one silently triggers the other. |
| R-6 | Where reports are stored (D-10) versus D-4 | D-4 covers assistant conversation storage, not report storage. Start with an unsaved derived report. |
| R-7 | Knowledge Base facts versus user-entered facts | Keep them visibly separate. Never overwrite confirmed prices or logged expenses. |
| R-8 | S32-3 duplicates the section 27 seed task | Make S32-3 the report-facing part of the one seed task. D-2 (the reviewer) still blocks it. |
| R-9 | Image lifetime (D-11) | Define it separately from stored results and conversations. Settle it before S32-4. |
| R-10 | Task order (direct conflict) | Owner approves an explicit order. See the v1.5 plan. |

## 3. Boundaries (AGENT-REPORTED)
- A before/after snapshot of 888 protected files matched, SHA-256 `72ae80d5cd2d44a62e8642a9d549240ceafbe2bb0703cac14393c9d71eb4da1c`. Today's full selection is 889 files because v1.5 was added. This covers both repos' source, scripts, migrations and tests, the package manifests, and all Markdown under Documents. It is not a hash of the whole OneDrive workspace.
- No code edits, migrations, live AI calls, key output, commits, resets, cleans, stashes, service starts, installs or dataset image views.
- Some of the agent's commands failed first (python missing, then pypdf missing) and were retried. They are in its log. Some output was truncated.

## 4. Things that do not match my earlier prompts
1. v1.3 actually lives at `Documents/WHOLE_PLAN/MD_FILES/updated/ForgeMind Plan Update v1.3.md`. The underscore filename I gave does not exist.
2. The two slice reports (`IMAGE-TO-PIECES`, `COMPONENTS-EDITABLE`) are in `forgemind-mobile/docs/reports`, not in the parent `docs/reports`. Later prompts must name the right folder.
3. The backup of `DynamicPlanPanel.tsx` and other earlier claims were not re-checked here.

## 5. NOT RUN (owner follow-ups)
- Web at localhost:8081: the agent's read-only request failed and no browser workflow ran. Command: `npm --prefix .\forgemind-mobile run web -- --port 8081`
- Phone (Android and iPhone, separately): NOT RUN. Command: `npm --prefix .\forgemind-mobile run start -- --lan --port 8081`. Use the PC's LAN address for the backend, not localhost. Do not send an image or change billing settings.
- Backend health, safe retry: `Invoke-RestMethod -Uri 'http://localhost:3000/health' -TimeoutSec 5 | Select-Object aiProvider,aiCostumeAnalysis | ConvertTo-Json -Depth 7`
- Manual flow on web and each phone, on a disposable project: open an old saved project, add a made-up piece by hand, try each approach, cancel and confirm an edit, tap Search online, reopen and check the old content is intact, decline image consent and check nothing is sent.
- AI-off and billing-blocked acceptance, wrong-character correction and Unknown-price tests: no section 32 test suite exists yet. These need a fake provider with a network guard.
- Core 2 audit, F1 to F3 acceptance, Migration 037 readiness, export, report persistence tests: not covered by this review.

## 6. Open decisions (all still open)
D-1 working copy · D-2 reviewer for catalog rows (blocks S32-3) · D-3 live location · D-4 conversation storage · D-5 size slider adviser letter · D-6 who approves marketplace users · D-7 Dispatch Board · D-8 consent record for cosplayer images · D-9 export · D-10 report storage · D-11 image lifetime · D-12 third-person photos · D-13 billing proof or another provider · Q-1 is the sample character Altair.

## 7. Recommended order (for the owner to approve)
1. Core 2 audit and section 29 diagnosis. This is read-only. v1.3 says it comes next, and every section 32 slice needs it first.
2. Check the offer fix and the schedule label reports, one at a time, because both edit files.
3. Confirm D-10 (start with an unsaved report), then decide whether to approve S32-1. D-2 is needed before S32-3.
4. S32-1: a report screen built from manually added pieces, as an unsaved derived report, with no AI.
5. S32-2, then S32-3 once a reviewer exists. S32-4 waits for D-11, D-12, D-13, the audit and the consent flow. A labeled test set is needed before any accuracy claim, not to build. S32-5 is optional.

Nothing here approves any build. Every slice needs its own owner approval.
