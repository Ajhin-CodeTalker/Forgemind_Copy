# ForgeMind Plan Update v1.5.1

**Version 1.5.1 | 17 Nov 2026 | Status: PROPOSED, WAITING FOR OWNER APPROVAL**
Corrects v1.5 after the agent's closeout report. v1.5 stays unchanged in the repo (SHA256 03348696C4C6299F141459FD847908C7EB674DE05A41C885A8670320303F0D89). Builds on v1.4, which builds on v1.3. Anything not listed here stays as in v1.4.

Official title (preserve exactly): FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

## What changed in v1.5

1. Section 33 (work register) is refreshed from the reports received.
2. The task order is corrected (resolves R-10): the Core 2 audit comes first again.
3. The conflicts file results R-1 to R-10 are folded in as proposed rules (34).
4. The section 32 gap findings are recorded (35).
5. Path corrections for agent prompts (36).
6. Open decisions are restated with what each one blocks (37).
7. **v1.5.1 corrections:** the 0/8 count was in the section 32 report, not the code gap report, and is now fixed (35.3); the per-part table is included (35.1); the offer fix and label fix are no longer called "approved" (34.1); D-11 blocks S32-4 only, not S32-1 (37, 38); a labeled test set is needed for accuracy claims, not to build S32-4 (35.6); the Unknown rule is marked as intended, not observed (35.6).

## 33 (replaces the v1.4 work register). Work register, 17 Nov 2026

| Item | Status | Evidence | Waiting on |
|---|---|---|---|
| v1.4 plan saved in repo (full text) | Done | SHA256 matches the owner's file | None |
| v1.4 conflicts file | Done. Counts aligned: 1 direct + 7 integration = 8 open items | Agent closeout | None |
| Section 32 code gap report | Done | Agent report | Owner approval |
| Offer fix F1 to F3 | Report not yet reviewed | None seen | Report, then approval |
| Schedule input labels fix | Report not yet reviewed | None seen | Run after the offer fix |
| Core 2 audit and section 29 diagnosis | Not delivered | Owner statement | Owner sends the prompt |
| Migration 037 | Not started | Owner statement | Offer fix verified |
| Phone tests (Android and iPhone, separately) | NOT RUN | Agent report | Owner |
| Knowledge Base seed | Blocked | 11 draft materials, 0 approved, no reviewer | D-2, Core 2 audit |

Deferred bugs (listed, not fixed, each its own slice): two-way trade swap, closing a listing after a sale, verified-user checks on Accept, Decline and Confirm, and D-6.
Suggestion items from the schedule screen: S-1, S-2, N-1 to N-4. All PROPOSED, NOT DONE.

## 34. Proposed rules from the conflicts review (all PROPOSED)

- **34.1 (R-10, task order).** The Core 2 audit and the section 29 diagnosis run before any section 32 slice, as v1.3 says. The offer fix and the label fix are separate tasks, and each needs its own owner approval. They do not replace the audit. This replaces the v1.4 "Immediate next action". The owner approves this order, or states a different one.
- **34.2 (R-3, labels).** Missing Knowledge Base facts show "Unknown". AI-only parts show "Not available without AI". Section 27 recommendation rules do not change.
- **34.3 (R-4, consent).** The report keeps provider-switch consent with provider attribution (max 3). Dataset consent (D-8) never authorizes analysis, display or sharing of a third person's photo. D-12 is decided before S32-4.
- **34.4 (R-5, Confirm versus Apply).** The report's **Confirm** and section 28's **Apply/Undo** are different actions. Neither one triggers the other. No existing action is renamed or removed.
- **34.5 (R-6, storage).** Start with an unsaved derived report. Any saved version is a structured snapshot scoped to the project, and needs D-10. D-4 covers assistant conversation storage only. Saving a report does not imply training opt-in.
- **34.6 (R-7, user-entered facts).** Knowledge Base suggestions stay visibly separate from user-entered confirmed prices and materials. Confirmed prices and logged expenses are never overwritten. No live price lookup, no invented quantities.
- **34.7 (R-8, one seed task).** S32-3 is the report-facing part of the existing section 27 seed task, not a second seed. D-2 (a reviewer other than the author) blocks it.
- **34.8 (R-9, image lifetime).** The image lifetime rule is separate from the stored-results and conversation rules. It covers temporary uploads, caches, provider retention, and an explicit "save to project" choice. Existing project images are not deleted by a plan change. This must be settled (D-11) before S32-4.

## 35. Section 32 gap findings (source review, not device tests)

35.1 Of the eight report parts: 3 exist, 3 are partial, 2 are missing. One combined report screen is MISSING.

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
35.2 Knowledge Base: 11 draft materials, 0 reviewed, 0 approved, 0 reviewers. The `price_observations` and `quantity_rules` tables were not found. These counts come from the local development database. The live database was not re-checked (NOT RUN).
35.3 Alignment (fixed): the section 32 report (not the code gap report, as v1.5 said) had said 0 direct and 8 integration items. The agent corrected it. Both it and the conflicts file now say 1 direct task-order conflict and 7 integration items, 8 open in all.
35.4 Per-piece "Search online" exists (`PieceSearchSummary.tsx`, fixed Google search link, text only). It covers part of report part 4.
35.5 Recommendation: S32-1 first, as an unsaved derived report (storage option A). Not approved yet.
35.6 Two clarifications. (a) "Unknown" for quantities and prices is the intended Knowledge Base rule. No combined report exists yet, so it has not been observed. It does not mean user-entered confirmed prices disappear. (b) A labeled test set (20 to 30 cases) is needed before any accuracy claim for image reading. v1.4 gates the S32-4 build on billing proof, the consent flow, the Core 2 audit and owner approval. A test set as a build prerequisite would be a new proposal and is not proposed here.
35.7 Protected-set check: 888 files matched before and after. Today's full selection is 889 because v1.5 was added.

## 36. Path corrections for future agent prompts

- v1.3: `Documents/WHOLE_PLAN/MD_FILES/updated/ForgeMind Plan Update v1.3.md`.
- Slice reports live in `forgemind-mobile/docs/reports`, not the parent `docs/reports`. Each prompt names the exact folder.
- The parent folder is not a git repo. The repos are `forgemind-mobile` and `forgemind-backend`.

## 37. Open decisions and what each blocks

| ID | Question | Blocks |
|---|---|---|
| Q-1 | Is the sample character Altair? | Only the wording of the worked example |
| D-1 | Which folder is the real working copy? | Core 2 audit step 15 |
| D-2 | Who reviews catalog rows (not the author alone)? | S32-3, Knowledge Base seed |
| D-4 | May the assistant store full conversations? Recommended: structured result only | Section 28 |
| D-6 | Who approves marketplace users: Holder only, or Head Organizers too? | Marketplace slice |
| D-8 | Where is the consent record for cosplayer images? | Dataset use |
| D-9 | Is export wanted? Recommended: in-app view first | S32-5 |
| D-10 | Where is a report stored? Recommended: unsaved at first | S32-1 storage choice, and any saved report |
| D-11 | Is the user's image discarded after analysis? Recommended: yes, unless saved | S32-4 only |
| D-12 | May a user send a third person's photo? | S32-4 |
| D-13 | Billing proof for the Groq project, or another provider | S32-4 |
| D-3, D-5, D-7 | Live location, adviser letter, Dispatch Board | Unchanged from v1.3 |

## 38. Immediate next action
1. Owner approves or changes the order in 34.1.
2. Send the Core 2 audit and section 29 diagnosis prompt in a new session (read-only, no live AI).
3. Review the offer-fix and schedule-label reports when they arrive.
4. Ask the agent to align the conflict counts (35.3).
5. Confirm D-10 (start with an unsaved report), then decide whether to approve S32-1. D-2 is needed before S32-3. D-11, D-12 and D-13 are needed before S32-4.

No slice starts without owner approval.
