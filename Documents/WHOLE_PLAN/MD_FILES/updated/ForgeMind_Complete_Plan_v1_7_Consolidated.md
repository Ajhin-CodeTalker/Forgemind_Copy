# FORGEMIND COMPLETE PLAN v1.7 (CONSOLIDATED)

**Version 1.7 consolidated | 19 Nov 2026 | Status: PROPOSED, WAITING FOR OWNER APPROVAL where marked**

Official title (preserve exactly): FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

Cavite State University - Bacoor City Campus | Department of Computer Studies

**What this file is.** One file that holds the whole plan: the Master Plan v1.1, the Core 2 audit and agent rules (v1.2), the v1.3 additions, the v1.6.1 updates, the new v1.7 trade and purchase rule, the two UI plans, and the progress tracker. Text copied from older files is kept word for word. Only the places marked **[v1.7 patch]** or **[v1.7 note]** were changed.

**Evidence rule.** This is a plan, not proof that anything works. A feature is Verified only after a test passed and the evidence is recorded.

---

## Contents

- **PART 0 - READ FIRST**
  - R1. How to read this file
  - R2. Version map: where each older file went
  - R3. Where each topic lives
  - R4. Current status snapshot (19 Nov 2026)
  - R5. Decision register (all open decisions in one table)
  - R6. Order of work and next action
  - R7. Honest limits of this consolidation
- **PART A - MASTER PLAN v1.1 (with v1.7 patches)**
  - 0. How to use this handoff
  - 1. Official product identity and research scope
  - 2. Governing documents and precedence
  - 3. Baseline facts currently available — verify before relying
  - 4. Product principles — apply to every module
  - 5. Four AI cores — functional baseline and UI plan
  - 6. Cross-domain functional plan
  - 7. Global UI/UX redesign specification — every function
  - 8. Technical architecture and implementation rules
  - 9. Security, privacy, and governance
  - 10. Testing, acceptance, and release strategy
  - 11. Marketplace operations and resilience decisions
  - 12. Implementation roadmap — build in controlled phases
  - 13. Required UI inventory and deliverables
  - 14. Requirements traceability and progress reporting
  - 15. Research and thesis alignment
  - 16. Definition of Done — feature-level
  - 17 to 19. Replaced
  - 20. Version 1.1 development policy — functionality first, polish later
  - 21. AI-credit preservation and testing policy
  - 22. Feature completion and progress tracking — revised status model
  - 23 and 24. Replaced
- **PART B - CORE 2 AUDIT, AGENT RULES, SLICE WORKFLOW, AI PROVIDERS (v1.2 plus v1.3 additions)**
  - What changed in v1.2
  - 17. First task for the next coding-agent session — Core 2 functional audit
  - 18. New-session instruction to ChatGPT and coding agent
  - 19. Source files consolidated into this handoff
  - 23. Mandatory coding-agent workflow for every implementation slice
  - 24. Immediate next action and authorization boundary
  - 25. AI providers, keys, and image-to-3D (NEW)
- **PART C - DATASETS, KNOWLEDGE BASE, ASSISTANT, DIAGNOSIS (from v1.3)**
  - 26. Dataset map
  - 27. Knowledge Base: why the AI says Unknown, and how to fix it
  - 28. Guided Confirmation Assistant (new slice A-1)
  - 29. Budget AI outage and empty Materials: diagnosis task (read-only first)
  - 30. Dataset links and license cautions
  - 31. Outdated-file register
- **PART D - WORK REGISTER, RULES, GAPS, FREELLMAPI, MATERIALS, AUDIT PROMPT (from v1.6.1)**
  - What changed in v1.6
  - 33 (replaces the v1.4 work register). Work register, 17 Nov 2026
  - 34. Proposed rules from the conflicts review (all PROPOSED)
  - 35. Section 32 gap findings (source review, not device tests)
  - 36. Path corrections for future agent prompts
  - 37. Open decisions and what each blocks
  - 38. Immediate next action (v1.6, replaces the v1.5.1 list)
  - 39. FreeLLMAPI (new in v1.6)
  - 40. Material suggestion style (new in v1.6, PROPOSED)
  - 41. Worked example: Altair reference image (not reviewed, from the image and general knowledge)
  - 42. Core 2 audit and section 29 diagnosis: current prompt content (NOT SENT)
  - 43. Changelog entry and screenshots recorded in this session
  - 44. Overall report additions (for `ForgeMind_Overall_Report`, next version)
  - 45. Boundaries for this plan update
- **PART E - TRADE AND PURCHASE: THE ITEM GOES TO THE OTHER PERSON'S INVENTORY (new in v1.7)**
  - 46. Owner requirement (recorded 19 Nov 2026)
  - 47. Rules for the item transfer (all PROPOSED, except 46)
  - 48. Screens and wording
  - 49. Acceptance tests (all TEST NOW: local, synthetic data, no live AI)
  - 50. Slices (each needs its own owner approval)
  - 51. Patches to earlier plan text
  - 52. Prompt for the coding agent: M-T0 audit (READ-ONLY, ready to paste)
- **APPENDIX A - UI REDESIGN SPEC (UI ONLY, 18 Nov 2026)**
  - FORGEMIND UI REDESIGN SPEC (UI ONLY)
- **APPENDIX B - UI PLAN: WHERE AI ANSWERS GO (UI ONLY, 18 Nov 2026)**
  - FORGEMIND UI PLAN: WHERE AI ANSWERS GO (UI ONLY)
- **APPENDIX C - DEVELOPMENT PROGRESS TRACKER v1.1 (14 Nov 2026 snapshot)**
  - FORGEMIND — DEVELOPMENT PROGRESS TRACKER

---

# PART 0 - READ FIRST

## R1. How to read this file

1. If two parts disagree, the **later version wins**. The Master Plan section 2 order of documents (concept checklist first, then title framework, and so on) still decides conflicts about scope.
2. Master Plan section 20 (functionality first, polish later) is the current development-priority policy. It beats the older phase order in section 12.
3. The size slider is **dropped** (Part B, section 18). Older lines that mention it are kept but marked.
4. Nothing here starts a build. Every slice needs its own owner approval.

## R2. Version map: where each older file went

| Older file | Date | Where it is in this file | Status |
|---|---|---|---|
| Master Plan v1.0 | 13 Nov | Replaced by v1.1 | Superseded |
| Master Plan v1.1 | 14 Nov | Part A (sections 0 to 16, 20 to 22) with v1.7 patches | Base |
| Master Plan v1.1 sections 17 to 19, 23, 24 | 14 Nov | Replaced by Part B | Superseded |
| Core2 Audit and Agent Workflow v1.2 (and the identical "v1.2.1") | 16 Nov | Part B (17 to 19, 23 to 25) | Current |
| Plan Update v1.3 | 17 Nov | Part C (26 to 31) and the audit extra steps in Part B | Current |
| Plan Update v1.4 | 17 Nov | **Not provided.** Only referenced by v1.5 and v1.6 | Gap |
| Plan Update v1.5 | 17 Nov | Replaced by v1.6.1, which carries 33 to 38 in full | Superseded |
| Plan Update v1.5.1 | 17 Nov | **Not provided.** Carried by v1.6.1 | Gap |
| Plan Update v1.6 and v1.6.1 | 17 Nov | Part D (33 to 45). The two files are identical (checked) | Current |
| Plan Update v1.7 | 19 Nov | Part E (46 to 52) and this Part 0 | New |
| UI Redesign Spec (UI only) | 18 Nov | Appendix A | Agent-facing, UI only |
| UI AI Answers Plan (UI only) | 18 Nov | Appendix B | Agent-facing, UI only |
| Development Progress Tracker v1.1 | 14 Nov | Appendix C. Its checkpoint table is a 14 Nov snapshot; use R4 | Snapshot |

## R3. Where each topic lives

| Topic | Section |
|---|---|
| Product identity, roles, document order | Part A, 1 and 2 |
| Four AI cores | Part A, 5 |
| Resource Management, Event Coordination | Part A, 6B and 6D |
| Marketplace design and gates | Part A, 6C, 11, and 20.4 |
| Trade and purchase: item goes to the other person's inventory | **Part E, 46 to 52** |
| UI rules for every screen | Part A, 7; Appendix A and B for the Planning > Attire screens |
| Engineering, security, testing, release | Part A, 8 to 10 |
| Core 2 audit and agent workflow | Part B |
| AI providers, keys, router, image-to-3D | Part B, 25 |
| Datasets, Knowledge Base, assistant, diagnosis, licenses | Part C, 26 to 31 |
| Work register, rules R-3 to R-10, gap findings, FreeLLMAPI, materials style, audit prompt | Part D, 33 to 45 |
| AI-credit policy | Part A, 21 |
| Progress logs, live AI ledger | Appendix C |

## R4. Current status snapshot (19 Nov 2026)

"Per changelog" means the owner-provided changelog. I did not re-check code. Nothing below is verified by me.

| Item | Status | Evidence | Waiting on |
|---|---|---|---|
| Core 1 / C1-A (reference-image isolation, budget recovery) | Implemented per owner report | 44 focused, 19 browser, backend 188, mobile 198 with 7 baseline failures, 62 tables unchanged (owner-reported) | Native and original-owner acceptance |
| Core 1 / C1-B (budget UI redesign) | Deferred | Agreed sequence | Usability blocker or UI milestone |
| Analyze attire reliability fix (18 Nov) | Reviewed per changelog | Backend build pass, health tests 36/36. Live Analyze test not run | Owner approval for one live test |
| v1.4 plan and conflicts file | Saved per v1.5 | Not provided here | Agent to align counts (35.3) |
| Section 32 code gap report | Done | Agent report | Owner approval |
| Offer fix F1 to F3 | Report not yet reviewed | None seen | Report, then approval |
| Schedule input labels fix | Report not yet reviewed | None seen | Run after the offer fix |
| Core 2 audit and section 29 diagnosis | **Not sent** | Prompt kept in 42 | Owner sends it |
| 8 new test:cores failures | Unexplained | Agent summary, not verified | Audit item 2 |
| "AI is off" on one project, saved result on another | Unexplained | Owner screenshots | Audit item 9 |
| Migration 037 | Not started | Owner statement | Offer fix verified |
| Phone tests (Android and iPhone, separately) | NOT RUN | Agent report | Owner |
| Knowledge Base seed | Blocked | 11 draft materials, 0 approved, no reviewer | D-2, Core 2 audit |
| FreeLLMAPI | Recorded, NOT approved for any use inside the app | Owner message, 17 Nov | D-14 |
| Material suggestion style (40) | PROPOSED, not built | Section 40 | D-15, D-2 |
| UI redesign (Appendix A and B) | Written 18 Nov, UI only. No report seen | Spec files | Owner starts the phases |
| **Trade and purchase inventory transfer (46 to 52)** | **Required by owner, mechanics PROPOSED** | Owner statement, 19 Nov | Owner approval of 47 |
| M-T0 audit (prompt in 52) | Not sent | Section 52 | Owner sends it |
| Purchase transfer | Blocked | No scope approval | D-17 |
| Ownership-history migration | Not started | None | Offer fix (037), M-T0 |
| Deferred bugs (each its own slice) | Listed, not fixed | Section 33 | Two-way trade swap = M-T3, listing close after sale = M-T4, verified-user checks = R-M24, D-6 |

## R5. Decision register (all open decisions in one table)

| ID | Question | Recommended | Blocks |
|---|---|---|---|
| Q-1 | Is the sample character Altair? | - | Wording of the worked example only |
| D-1 | Which folder is the real working copy of `CosForge_System - Copy`? | Owner decides | Core 2 audit step 15; UI plan repo check |
| D-2 | Who reviews materials catalog rows (not the author alone)? | A named reviewer | S32-3, Knowledge Base seed |
| D-3 | Is the live-location rule still "no"? | Owner decides | Event/meetup live layer |
| D-4 | May the assistant store full conversations? | Structured result only | Section 28 |
| D-5 | Is the written adviser revision for dropping the size slider received? | Obtain it | Thesis wording |
| D-6 | Who approves marketplace users: Holder only, or Head Organizers too? | Owner decides | Marketplace slice, R-M24 |
| D-7 | Is the Dispatch Board built, dropped or still planned? | Owner decides | Organizer slice |
| D-8 | Where is the consent record for cosplayer images, and does it say "dataset only"? | Find it | Dataset use |
| D-9 | Is export of the report wanted? | In-app view first | S32-5 |
| D-10 | Where is a report stored? | Unsaved at first | S32-1 storage, saved reports |
| D-11 | Is the user's image discarded after analysis? | Yes, unless saved | S32-4 |
| D-12 | May a user send a third person's photo? | Owner decides | S32-4 |
| D-13 | Billing proof for the Groq project, or another provider | Get the proof | S32-4 |
| D-14 | FreeLLMAPI only as a developer tool, or also inside the app? | Developer tool only for now | Any app use, consent text |
| D-15 | Does the material suggestion replace the current output, or sit beside it? | Beside it first | S32-1 design |
| D-16 | Do material suggestions depend on skill and budget, or show all three every time? | Owner decides | Material block layout |
| D-17 | Does the adviser approve a purchase transfer when ForgeMind does not process payment? | Approve, with two-sided handover confirmation | M-T4 |
| D-18 | Same record changes owner, or a new copy for the receiver? | Same record, owner changes, history kept | M-T1, M-T3 |
| D-19 | Do the item's photos and old condition history travel to the receiver? | Listing photos travel, history kept and labelled | M-T3 |
| D-20 | What if one person never confirms the handover? | No automatic transfer; reminder; either side may cancel | M-T2 |
| D-21 | Does the receiver's cost start as Unknown or as the agreed price? | Unknown; receiver may enter it | M-T3 |
| D-22 | After a trade, may the receiver relist the item at once? | Yes, it is a normal free item | M-T3 |
| UI-1 | Chat button: header icon (preferred) or floating with padding? | Header icon | UI phase P1 |

## R6. Order of work and next action

1. Owner approves or changes the order in 34.1 and reads sections 46 and 47 (trade and purchase transfer).
2. Send the **Core 2 audit and section 29 diagnosis** prompt (section 42) in a new session. Read-only, no live AI call.
3. Do NOT run `setup-claude` or `setup-codex` before or during that audit (39.3).
4. Review the offer-fix and schedule-label reports when they arrive.
5. Ask the agent to align the conflict counts (35.3).
6. Decide D-2, D-10, D-11, D-14, D-15, D-16, then decide whether to approve S32-1. D-11, D-12, D-13 are needed before S32-4.
7. Decide D-17 to D-22 (or accept the recommended answers), then send the M-T0 audit prompt (section 52).
8. UI redesign phases (Appendix A and B) are UI only and must not change logic. The owner has not set their order yet.

**No slice starts without owner approval.**

## R7. Honest limits of this consolidation

- Plan Update v1.4 and v1.5.1 were not provided. Their content is only known through v1.5 and v1.6.1.
- The numbered plan files 01 to 07 and 09 onward, the AI Dataset and Provider Plan v1.1, the PASTE_3 router prompt, the Marketplace Implementation Specification and the framework documents were not provided. Sections that refer to them rely on the references only.
- "What changed" notes of v1.2, v1.3 and v1.6 are not copied, because the version map above covers them.
- Where the Master Plan v1.1 says a size slider is approved, v1.2 overrides it.

---

# PART A - MASTER PLAN v1.1 (with v1.7 patches)

## 0. How to use this handoff

> **[v1.7 note]** Written for a new session. Part 0 of this file replaces the old start-up steps where they differ.

1. Start a new ChatGPT session and upload this Markdown file first.
2. Upload the PDF companion if visual reading is useful.
3. Upload the source documents and current project files/repository when available.
4. Tell the coding agent: **Read this entire file first. Do not edit code until you complete the Baseline Audit and report findings.**
5. The agent must inspect the existing workspace, code, database, APIs, state management, real-time infrastructure, and current UI before proposing modifications.
6. Work in small, reviewable vertical slices. After each slice: run tests, show changed files, report actual results, and wait for approval before destructive or broad changes.

### Status vocabulary

- **Specified** — requirement or design decision exists.
- **Proposed** — intended design, not confirmed in code.
- **Implemented** — code exists.
- **Verified** — test was executed and passed with recorded evidence.
- **Blocked** — dependency, decision, or defect prevents progress.
- **Needs approval** — conflicts with the approved concept, policy, or thesis scope.

Never use “working,” “complete,” “secure,” or “production-ready” based only on a screen, mock response, design document, or code inspection.

---

## 1. Official product identity and research scope

ForgeMind is an **AI-assisted mobile application** and an educational research prototype. Its objective is traceable, human-governed decision support, not autonomous decision-making.

The four equally prominent title domains are:

1. **Cosplay Project Planning** — character/variant selection, attire visualization, component planning, build approach, task scheduling, and project progress.
2. **Resource Management** — owned and missing items, inventory, materials, tools, budget allocation, expenses, and resource utilization.
3. **Marketplace Trading** — cosplay-related listings, permitted-category screening, Holder verification, structured offers, trading, and approved Marketplace workflows.
4. **Event Coordination** — event logistics tracking, commitment coordination, and contest classification.

The four AI cores are internal capabilities supporting the domains. They do not replace the four title domains and do not mean that every domain must be AI-powered.

### Official user roles — exactly three primary roles

| Role | Main responsibility |
|---|---|
| **Cosplayer** | Manage cosplay projects, attire/reference inputs, resources, budget, tasks, and Marketplace participation. |
| **Event Organizer** | Manage event logistics, commitments, and contest classification. |
| **Holder** | ForgeMind's sole platform-level administrative role; manually verifies Marketplace participant identity and handles defined listing governance/appeals. |

Do not create a separate platform Admin role. If community-specific roles are required by Marketplace, they are scoped to their own community and do not grant platform-level Holder authority.

---

## 2. Governing documents and precedence

Use this precedence when documents conflict:

1. **Approved CvSU Concept Checklist / adviser- or panel-approved scope** — governing academic scope and limitations.
2. **Official title and title-aligned Master System Framework v4** — governs the four-domain thesis structure.
3. **ForgeMind Agent Framework v2 and Master System Framework v2** — detailed user flow and four-core behavior, subject to the approved concept.
4. **ForgeMind Flowcharts v2** — exact workflow labels and visual behavior where still consistent with approved scope.
5. **Marketplace Implementation Specification v1.0 and later user selections** — Marketplace requirements baseline; not proof of implementation and not automatic permission to override concept limitations.
6. **Current source code, schema, API contracts, runtime behavior, and test evidence** — authoritative for what is actually implemented.

### Mandatory conflicts to resolve before affected implementation

| Conflict | Earlier/approved boundary | Later design direction | Required treatment |
|---|---|---|---|
| Existing vs greenfield system | Some early handoff text described a greenfield build; later choices say reuse existing ForgeMind infrastructure. | Reuse existing state and real-time infrastructure. | Inspect repository and runtime. Reuse only what exists and passes audit. Do not invent infrastructure. |
| Marketplace scope | Concept limitations exclude payment processing, shipping arrangements, and dispute mediation. | Marketplace specification and later choices include shipping/fulfillment, cancellation/refund workflows, reconciliation, and extensive operations. | Obtain formal adviser/research-scope approval before enabling expanded commercial workflows. Until then, isolate them behind feature flags and label them out-of-scope/pending approval. |
| Holder authority vs community hierarchy | Holder is sole platform admin. | Communities have Owner/Admin/Moderator/Member/Restricted Member roles. | Community roles are community-scoped only; no platform privilege escalation. |
| Transaction chat and AI | Transaction-scoped private Marketplace chat is not analyzed by AI. | AI assistant and AI support are selected. | AI may use approved public/catalog/policy/project data; do not analyze private transaction chat without separately approved purpose, consent, access policy, and scope revision. |
| “Four AI cores are the system” phrasing | Official title has four equal system domains. | Older Agent Framework calls four cores “the system.” | Thesis and architecture must show four title domains first; cores are supporting internal services. |
| Web/mobile description | Official title says mobile application; current test screenshots show browser-based localhost UI and mobile viewport. | Web platform testing was discussed. | Preserve mobile-first thesis identity. Record actual client implementation (web, responsive web, native wrapper, or Expo app) only after repository audit. Web can be a test surface, not a silent title change. |

**No silent scope reconciliation.** Record the conflict, its source, affected requirements, decision owner, approval date, and implementation consequence.

---

## 3. Baseline facts currently available — verify before relying

### 3.1 Technical direction in Agent Framework v2
The supplied Agent Framework describes:
- React Native + Expo with TypeScript client.
- Node.js backend.
- PostgreSQL database.
- Python AI service.
- Existing application extension and reuse of working code.

These are **documented intended/claimed technologies**, not independently verified current workspace facts. Confirm package files, source structure, running processes, database engine/schema, API routes, and service configuration.

### 3.2 Current observed test context
The user previously reported ForgeMind Core 1 running in a web browser and supplied desktop/mobile screenshots of the Planning/Budget experience.

Observed UI facts from those screenshots:
- Planning workspace includes Budget, Character match, Attire & materials, Build & tasks, 3D preview, and Project information.
- Project example shown: “Kod igo” / “Kodigo” (verify actual project record and exact display).
- Budget screen displayed PHP 5,000 stated budget, PHP 0 planned items, PHP 0 spent, PHP 5,000 remaining.
- The UI displayed: **“A saved reference image could not be read.”**
- The Project Overview displayed a warning that guidance could not be read and that values shown were legacy local entries only.
- Guidance text said allocations were suggestions, not market-price quotes; owned means no new purchase, not verified inventory assignment.
- Planning showed Save to my project disabled in the screenshot and Reload guidance available.
- The mobile screenshot showed large typography, crowded content, floating settings gear overlapping module cards, long scrolling, and repeated guidance text.

These are observed screenshot findings, not a complete Core 1 test report. The subsequent C1-A implementation addressed the reference-image isolation defect; see the current implementation status below.

### 3.3 Current implementation status — C1-A (14 November 2026)

The owner reports that C1-A, **Reference Image Isolation and Independent Budget Recovery**, has been implemented and stopped for review. C1-B has not started.

Reported outcomes:
- Damaged reference records no longer block unrelated projects.
- Manual recovery requires explicit component review and confirmation.
- Existing financial data remains accessible without readable images.
- Existing financial infrastructure and pre-existing edits were preserved.

Reported verification:
- Focused tests: 44 passed.
- Authenticated browser checks: 19 passed.
- Backend tests: 188 passed; backend typecheck clean.
- Mobile suite: 198 passed, with the same 7 baseline failures.
- Mobile TypeScript: same 262 diagnostics; none reported as new.
- Database preservation: 62 public tables unchanged.
- Authenticated creation, expense saving, reload, duplicate prevention, and stale-version rejection passed against isolated PostgreSQL temporary tables.

Limitations:
- Native-device acceptance remains unverified.
- Original-owner account acceptance remains unverified.
- Temporary-table verification is not equivalent to durable acceptance against the owner's actual account and production-like records.
- These are owner-reported results from the C1-A implementation report; this master plan does not independently rerun those tests.

**Status:** C1-A is recorded as implemented with reported isolated verification. Do not describe Core 1 as fully accepted or production-ready. C1-B (Budget UI redesign) is deferred until the functionality-first roadmap reaches the UI/UX completion milestone or a usability blocker requires earlier action.

### 3.4 Development strategy and next target

The owner has approved a **functionality-first, polish-later** approach. The immediate next action is a focused Core 2 functional audit—not live AI testing and not immediate implementation. The audit must inspect existing code, data, API contracts, UI, and test coverage, then recommend the smallest safe implementation slice. No live AI credits should be consumed during this audit.

### 3.3 Marketplace design milestone
Marketplace Specification v1 reports **160/160 design decisions completed**, while explicitly stating implementation status is **Not verified**. The exact option-by-option wording for Questions 1–52 is missing from the retrievable decision record. Do not fabricate those rows. Recover the original decision log if exact 160-row traceability is required.

---

## 4. Product principles — apply to every module

1. **AI suggests; the user decides.** Except the specifically defined automatic listing-block action, outputs are suggestions and must be reviewable/overridable.
2. Preserve existing ForgeMind records and working functionality.
3. Inspect before modifying. No speculative rewrite or unnecessary framework replacement.
4. Mobile-first, accessible, responsive UI. Design for small screens first, then tablet/desktop.
5. Every screen has loading, empty, error, success, disabled, and permission-denied states where applicable.
6. Explain AI suggestions with a concise reason, input context, confidence/uncertainty where available, and a way to correct the result.
7. Never silently change confirmed budget amounts, ownership, listing status, accepted terms, tasks, or event commitments.
8. Use backend/domain logic for calculations and state transitions. AI-generated prose must not be the source of truth for money, inventory, permissions, or transaction states.
9. Use audit records for sensitive actions and preserve change history.
10. Do not expose private identity evidence, addresses, transaction records, or support data to unauthorized users.
11. Avoid fake buttons, mock success, hardcoded demo values, and UI-only persistence.
12. Keep proposed, implemented, and verified functionality visibly distinct in development reports.

---

## 5. Four AI cores — functional baseline and UI plan

### Core 1 — Budget Guidance and Adaptive Re-planning
**Purpose:** suggest spending ceilings per confirmed project component; when the user logs a cost above a ceiling, recalculate the plan and present four user choices:
- Rebalance.
- Raise total budget.
- Choose a cheaper option.
- Accept overspend.

**Rules**
- Backend code performs currency arithmetic.
- AI text never silently changes confirmed amounts.
- Keep estimated, confirmed, actual, and remaining values distinct.
- Unknown price must display **Unknown**, not zero.
- Budget changes update only affected allocations and recommendations.
- Save only after the user reviews and confirms.
- “Owned” means no new purchase is required; it is not proof of verified inventory assignment.

**UI redesign**
- Summary strip/cards: Total budget, Planned, Spent, Remaining.
- Clear progress bar with accessible text equivalent.
- Allocation list by component with ceiling, confirmed estimate, actual spend, and status.
- Add expense form: component, amount, date, vendor/note optional, evidence optional if approved.
- Over-ceiling alert with a comparison of the four alternatives; show impact on remaining funds and affected tasks.
- AI rationale panel: why the option is suggested, what changes, what remains unchanged.
- Review changes screen before Save.
- Persistent save state: Saving / Saved / Failed / Retry.
- Remove duplicated guidance paragraphs and prevent overlapping floating controls.
- Use a compact mobile layout, expandable component details, sticky primary action, and readable number formatting.

**Acceptance tests**
- Correct totals and rounding; unknown values remain unknown.
- Expense below/at/above ceiling handled correctly.
- Each of four choices changes only intended records.
- Cancel/reject causes no unintended persistence.
- Reload after save shows persisted values.
- Failed API/save does not display false success.
- Legacy local entries are identified and migrated/isolated safely.
- Reference image unavailable does not prevent manual budget use.

### Core 2 — Character Suggestion and Resource-Based Customization
**Purpose:** rank characters and named variants using confirmed owned items, budget, skill, deadline, and project context; provide a reason for each result.

**Rules**
- Support Canon, Fan-art-inspired, and User-original variants.
- Match ratings: Exact, Close, Loose.
- User can search by owned item, target character, or variant.
- User can select a known character directly.
- User-uploaded reference may produce proposed colors/tags, but user confirms them.
- 3D model displays owned pieces as worn and missing pieces as translucent targets.
- The approved concept calls for a continuous user-selected size slider across the full body-size range, including plus-size; do not use body scanning, measurements, or photographic likeness.
  - **[v1.7 note] SUPERSEDED by v1.2 (Part B, section 18):** the size slider is dropped. Use the fixed base bodies Type A and Type B only. No body scan, no measurements. The written adviser revision is still pending (D-5).

**UI redesign**
- Search/briefing screen with filters for variant type and owned-item matching.
- Recommendation cards with match tier, reason, missing/owned summary, and “View details.”
- Character detail with variant selector and reference/source labels.
- 3D preview with accessible size slider and clear approximation disclaimer.
  - **[v1.7 note] SUPERSEDED by v1.2 (Part B, section 18):** the size slider is dropped. Use the fixed base bodies Type A and Type B only. No body scan, no measurements. The written adviser revision is still pending (D-5).
- Toggle/legend for Owned / Missing / Approximated.
- User customization controls: wear owned, recolor, accept/reject approximated piece.
- Upload flow with consent, preview, processing, confirmation of proposed tags, and manual-entry fallback.
- Save-to-project confirmation.

**Acceptance tests**
- Matching tiers are consistent with defined rules and explainable.
- User-confirmed tags/variants persist.
- No image is sent without consent.
- No body scan/measurement/likeness feature exists.
- Size slider supports continuous values and extremes without UI clipping.
  - **[v1.7 note] SUPERSEDED by v1.2 (Part B, section 18):** the size slider is dropped. Use the fixed base bodies Type A and Type B only. No body scan, no measurements. The written adviser revision is still pending (D-5).
- Owned/missing visualization reflects actual project inventory state.

### Core 3 — Attire Analysis and Materials Recommendation
**Purpose:** analyze a user-provided reference image to identify costume pieces, plain-language colors, and confidence; user confirms each result; recommend materials from the maintained catalog.

**Rules**
- Photo, typed text, and English/Taglish voice input paths are supported where specified.
- Display transcription for confirmation before saving.
- Image analysis requires consent. If declined, offer manual entry and do not send the image.
- Detected pieces are suggestions, not authoritative facts.
- Material suggestions must come from the approved catalog.
- Unknown costs display Unknown.
- Do not invent suppliers, brands, or market prices.

**UI redesign**
- Input choice: Upload image / Describe manually / Voice input.
- Consent disclosure before external AI image processing.
- Image preview and processing status.
- Detected component cards: item, color, confidence, edit/confirm/remove.
- Exact match / Approximated / No match states.
- Materials per component with purpose, catalog source, estimated cost only when supported.
- “Save confirmed pieces” review step.
- Manual entry path remains fully usable.

**Acceptance tests**
- Consent accepted/declined paths.
- Voice transcript is editable and confirmed before save.
- Image failure does not lose manual work.
- Every saved component has user confirmation.
- Material recommendations reference catalog entries.
- Unknown price is not converted to zero.

### Core 4 — Build Approach and Dynamic Task Planning
**Purpose:** for each confirmed piece, propose Make / Buy / Alter / Commission with a one-line reason; after user confirmation, generate a phased plan working backward from the deadline.

**Required phases/contents**
- Research.
- Materials.
- Mock-up.
- Build.
- Finish.
- Test, including a test-wear task.
- Buffer time.

**Rules**
- Plan is generated per project, not a fixed template.
- User can confirm/change each approach.
- User can edit, reorder, add, reject tasks.
- AI regenerates only affected tasks, costs, dependencies, and readiness.
- Budget, inventory, deadline, or completed trade **or confirmed purchase** changes trigger targeted re-planning (only after the user confirms). **[v1.7 patch, R-M22]**
- Buy/Commission can link to Marketplace listings only when the relevant Marketplace scope is approved.
- Make links to catalog materials and safety notes.

**UI redesign**
- Per-piece approach cards with Make/Buy/Alter/Commission, reason, cost/time impact.
- “Confirm all” only when each choice is visible; allow per-piece confirmation.
- Timeline/calendar and grouped task list.
- Task details: due date, dependency, status, materials, estimate, notes.
- Drag/reorder with accessible alternative controls.
- Change-impact preview showing affected tasks only.
- Regeneration confirmation and undo/history.
- Project readiness summary with transparent calculation.

**Acceptance tests**
- Deadline-based plan generation includes mock-up and test-wear.
- Reordering/dependency validation.
- One component change does not rebuild unrelated tasks.
- Completed tasks remain completed after re-plan unless user explicitly changes them.
- Budget/inventory/deadline/trade triggers update affected pieces only.
- AI failure leaves existing plan intact.

---

## 6. Cross-domain functional plan

### A. Cosplay Project Planning
- Project creation and briefing.
- Character/reference selection.
- Variant selection and matching.
- Attire component analysis and confirmation.
- 3D preview and customization.
- Build approach selection.
- Dynamic tasks and progress.
- Project dashboard and change history.

### B. Resource Management
- Inventory of owned items, materials, and tools.
- Owned/missing status and quantities.
- Project-resource assignment.
- Budget and expense tracking.
- Materials catalog and recommendations.
- Resource updates after approved trades **and confirmed purchases** (the item goes into the other person's inventory). **[v1.7 patch, see section 47]**
- Inventory history and ownership integrity.

### C. Marketplace Trading
Marketplace is a large, separately gated subsystem. Its specification includes listings, bundles, quantities, offers/counteroffers, reservations, sales/trades, shipping/meetups, evidence/timelines/receipts, search, profiles, communities, competitions, sponsors/partners, quotations/orders, production tracking, cancellations/refunds, support, analytics, Holder controls, and operations.

**Important:** these later design choices do not automatically override the concept checklist limitations. Keep any payment, shipping, refund, dispute-resolution, or other scope-expanding feature disabled/pending until formal thesis/adviser approval is recorded.

#### Marketplace feature groups and UI redesign
1. **Marketplace home/discovery:** search bar, category filters, sort, saved searches, alerts, clear empty/loading/error states.
2. **Listing creation:** inventory-linked item selection (**required** for any listing that can be traded or sold, **[v1.7 patch]** R-M4), photos, category, quantity, condition/details as approved, listing type, preview, duplicate prevention.
3. **Permitted-category screening:** clear result, reason, blocked state, Holder appeal route; do not imply authenticity/ownership/safety verification.
4. **Holder verification:** private evidence upload, status tracker, manual Holder review; protect documents and restrict access.
5. **Listing details:** image gallery, item facts, seller identity status, availability, structured offer entry.
6. **Offers/counteroffers:** itemized structured terms, expiration, review, accept/counter/decline, status timeline; idempotent acceptance.
7. **Trading and inventory swap:** both parties confirm; atomic all-or-nothing inventory transfer; rollback on failure; update affected project inventory. **[v1.7 patch]** A confirmed purchase moves the item to the buyer's inventory by the same all-or-nothing rule. See section 47.
8. **Bundles/quantity:** component checklist, quantity, duplicate prevention, pricing rules only after scope approval.
9. **Transaction workspace:** accepted terms, participants, structured events, allowed transaction-scoped chat, evidence and receipts only within approved scope.
10. **Profiles/showcases/social:** privacy controls, theme customization, portfolio showcase, interactions with visibility controls.
11. **Communities:** public/private/invite-only; community-scoped Owner/Admin/Moderator/Member/Restricted Member permissions; never grant platform Holder privileges.
12. **Community events/polls/competitions:** event creation, poll/voting, contest submissions, published judging/community-voting weights, rewards; anti-duplicate vote checks.
13. **Sponsorship/partners:** sponsor application, manual verification, verified directory, inquiry, proposals/quotations and commitments.
14. **Quotations/orders/production:** versioned quotation, accept/reject/revise, idempotent order creation, progress tracking, approved modification workflow.
15. **Cancellation/refund/reconciliation:** keep gated pending formal scope/policy approval; distinguish external payment evidence from payment processing by ForgeMind.
16. **Help/support:** in-app Help Center, multilingual Knowledge Base, live chat and tickets, AI first-line support with human escalation, labeled/editable ticket summaries, priority/SLA, satisfaction surveys, feedback and feature requests.
17. **Roadmap/updates/onboarding:** public roadmap, changelog, personalized notifications, What's New center, interactive walkthroughs, personalized onboarding, guided profile completion.
18. **Holder operations:** dashboards, moderation, reports, configuration, feature toggles, monitoring, incident handling, backups, audit archive, readiness gates.

#### Marketplace selections already captured from later user decisions
The available record confirms the user selected Option A for:
- Reuse existing ForgeMind state management.
- Reuse existing real-time infrastructure.
- Safe recovery and retry system.
- Automated backup and disaster recovery.
- Comprehensive automated testing.
- Full real-browser acceptance testing.
- Staged release.
- Granular feature toggles.
- Complete system health monitoring.
- Controlled automated incident response.
- Centralized Marketplace configuration.
- Full configuration versioning and rollback.
- Approval required for sensitive configuration changes.
- Complete centralized audit trail.
- Indefinite audit retention with controlled archival.
- Complete multilingual Knowledge Base.
- Complete in-app Help and Support Center.
- Live chat and support tickets.
- AI first-line support with human escalation.
- Automatic AI ticket summaries.
- Priority-based support with SLA management.
- Complete support satisfaction surveys.
- Complete feedback and feature-request portal.
- Public development roadmap.
- Complete release notes and changelog.
- Personalized update notifications.
- In-app What's New center.
- Interactive feature walkthroughs.
- Personalized onboarding.
- Guided profile completion.
- Customizable profile themes.
- Complete profile showcase system and social interactions.
- Complete Marketplace community system.
- Public, Private, and Invite-Only communities.
- Hierarchical community role system.
- Community event management, polls/voting, competitions.
- Combined judges' scores and community voting for competition winners.
- Complete competition rewards system.
- Sponsorship management and sponsor verification/approval.
- Verified partner directory and partner inquiry system.
- Complete quotation/proposal management.
- Automatic order creation from accepted quotations.
- Complete order/production tracking.
- Formal order modification and approval.
- Complete cancellation/refund management.
- Evidence-based refund verification.
- Financial/order reconciliation dashboard.
- Complete implementation readiness and acceptance system.

The user also recorded a partner quotation/proposal selection as “A. Complete quotation and proposal management” (Question 153 in the conversation context), followed by the above downstream decisions. The exact original Q1–Q52 selections are not fully present in the retrievable record. Do not invent the missing wording.

### D. Event Coordination — required title domain
Must be treated as a first-class module, not an optional future add-on.

**Approved functional scope**
- Event logistics tracking.
- Commitment coordination.
- Contest classification.

**UI redesign**
- Event Organizer dashboard: upcoming/current events, logistics status, outstanding commitments, contest classifications.
- Event workspace with event overview and tabs: Logistics / Commitments / Contests.
- Logistics list/board: item, owner, due date, status, notes, change history.
- Commitment tracker: commitment, responsible person, due date, response/confirmation, status.
- Contest classification form: category, criteria/reference, organizer review, status.
- Notifications for assignments, due dates, changes, and unresolved commitments within approved scope.
- Cosplayer-facing view only for relevant shared information and permitted responses.
- Permission-aware empty, loading, error, and restricted states.

**Do not add** general event discovery, live location tracking, or automated attendee-behavior judging. Confirm detailed fields and organizer workflows with the researcher/adviser before schema finalization.

**Acceptance tests**
- Organizer can create/update logistics records and see persisted status.
- Commitment assignments and responses are correctly scoped.
- Contest classification is recorded and visible to authorized roles.
- Cosplayer cannot access organizer-only controls.
- Notifications go only to intended recipients.
- No unsupported event discovery or live tracking appears.

---

## 7. Global UI/UX redesign specification — every function

Apply the following to every module, screen, dialog, form, and mobile workflow.

### 7.1 Navigation and information architecture
- Mobile-first bottom navigation should expose only the primary destinations needed by the signed-in role.
- Use consistent labels/icons and active states.
- Keep role-specific navigation and permissions explicit.
- Avoid duplicate navigation paths and hidden critical actions.
- Provide a clear back path and preserve draft state when navigating away.

### 7.2 Screen anatomy
Each functional screen should contain:
1. Clear title and one-sentence purpose.
2. Context indicator (project, event, listing, or transaction).
3. Primary action.
4. Relevant summary/status.
5. Main content in scannable cards/lists.
6. Secondary actions in menus or detail views.
7. Help/explanation where domain rules are complex.

### 7.3 Responsive behavior
- Design for a narrow mobile viewport first.
- Avoid desktop-width cards squeezed into a phone.
- Use single-column forms on phones; progressive disclosure for advanced options.
- Avoid floating buttons covering content.
- Use sticky bottom actions only when they do not obscure scrollable content.
- Test keyboard, safe areas, status bar, bottom navigation, and scrolling.
- Tablet/desktop may use two-column layouts when there is room.

### 7.4 Forms and interaction
- Label every input; do not rely on placeholder-only labels.
- Validate inline and explain how to fix errors.
- Mark required vs optional fields.
- Preserve user-entered values after recoverable errors.
- Confirm destructive actions and show consequences.
- Disable actions only with an explanation.
- Prevent duplicate submissions; use loading and idempotency safeguards.

### 7.5 State design
Every data-driven screen must have:
- Initial loading.
- Refreshing.
- Empty state with next action.
- Error state with retry and retained user input.
- Success state only after server confirmation.
- Offline/connection-lost state if applicable.
- Permission-denied state.
- Partial-data state where one service fails.
- Stale-data indication where appropriate.

### 7.6 Visual system
Use a consistent ForgeMind design system:
- Brand direction: deep navy, violet, teal, white/soft neutral surfaces.
- Semantic colors: success, warning, error, information; do not use color alone to communicate meaning.
- Consistent spacing, typography scale, card radius, button height, icon style, shadows, and border treatment.
- Accessible contrast, scalable text, large touch targets, clear focus/pressed/disabled states.
- Avoid over-decoration, excessive gradients, dense paragraphs, and oversized controls.

### 7.7 Required UI deliverables for each function
For every feature, the agent must deliver:
- Screen inventory and user flow.
- Wireframe or screen layout.
- Final UI implementation.
- Loading/empty/error/success/disabled/permission states.
- Responsive/mobile behavior.
- Form validation and accessibility notes.
- API/state/data integration.
- Automated test and browser acceptance evidence.
- Before/after screenshots for material redesigns.

---

## 8. Technical architecture and implementation rules

### 8.1 Target architecture (verify against repo)
The documented target is:
- Client: React Native + Expo + TypeScript.
- Backend: Node.js API.
- Database: PostgreSQL.
- AI service: Python.
- Shared ForgeMind state and real-time infrastructure: reuse only after audit.

Do not migrate frameworks or replace the database just because the agent prefers another stack. Record actual detected versions and dependencies.

### 8.2 Architecture layers
1. **Presentation:** role-aware mobile screens, components, navigation, design system.
2. **Application/domain modules:** Project Planning, Resource Management, Marketplace Trading, Event Coordination.
3. **AI orchestration:** Core 1–4, consent-aware inputs, bounded context, structured outputs.
4. **Business logic:** validation, calculations, state machines, authorization, idempotency, domain events.
5. **API/integration:** authenticated endpoints, schema validation, rate limits, error contracts.
6. **Persistence:** relational records, migrations, indexes, constraints, media references.
7. **Operations:** logging, metrics, feature flags, configuration, backup/restore, audit.

### 8.3 Non-negotiable engineering rules
- Inspect and reuse existing code before adding dependencies.
- No broad rewrite without explicit approval and migration plan.
- Keep secrets in environment configuration; never commit credentials.
- Use migrations; never manually mutate production schema.
- Validate inputs on both client and server.
- Enforce resource-level authorization server-side; hiding a button is not security.
- Use transactions for inventory swaps, accepted offers, order creation, and other multi-record changes.
- Use idempotency keys for retryable create/accept actions.
- Use optimistic concurrency/version checks where records can be edited by multiple users.
- Do not log passwords, tokens, identity documents, private addresses, or sensitive chat content.
- Keep AI outputs structured and schema-validated.
- AI cannot directly mutate money, inventory ownership, permissions, or accepted terms without a user-confirmed domain action.
- Use safe error contracts; no stack traces or secrets in user-visible messages.
- Maintain backward compatibility and regression coverage.
- Add feature flags for staged/limited rollout; disabling a flag must not corrupt in-progress records.

### 8.4 State and real-time
The selected direction is to reuse existing state management and real-time infrastructure. First identify:
- State library and store boundaries.
- Server-state/cache strategy.
- Event transport (if any).
- Existing subscription authorization.
- Reconnect, retry, ordering, deduplication, and stale-data behavior.

Do not introduce a second competing state store or real-time stack unless audit demonstrates the existing one is unsuitable and the owner approves.

---

## 9. Security, privacy, and governance

- Authentication and server-side role/resource authorization.
- Holder remains sole platform admin.
- Community permissions are community-scoped.
- Explicit consent before sending photos or voice to external AI services.
- Voice transcript is shown for user confirmation before saving.
- Private verification evidence and transaction addresses require restricted storage and access.
- Rate-limit login, listing, offer, upload, and support abuse paths.
- Audit sensitive changes with actor, action, resource, timestamp, outcome, and reason where appropriate.
- Protect against IDOR/BOLA, privilege escalation, CSRF/XSS where relevant, SQL injection, unsafe uploads, replay, duplicate submission, and unauthorized exports.
- Define retention/deletion policies for personal data and evidence; indefinite audit retention must be reviewed against applicable law and institutional policy.
- Do not treat a selected design choice as legal approval. Obtain privacy, consumer, e-commerce, tax, payment, and data-retention review where relevant.

---

## 10. Testing, acceptance, and release strategy

### 10.1 Test layers
1. Unit tests: calculations, validators, permissions, matching rules, state transitions.
2. Integration tests: API/database, migrations, AI service contracts, real-time events, storage.
3. Contract tests: request/response schemas, errors, authorization, idempotency.
4. UI tests: forms, navigation, role visibility, loading/error/empty states, responsive behavior.
5. Real-browser/device acceptance: actual interaction and persisted data verification.
6. Security tests: IDOR, unauthorized media access, role escalation, upload abuse, audit integrity.
7. Regression tests: all previously working cores and workflows.

### 10.2 Core acceptance gates
- Core 1: budget math, four re-plan options, persistence, legacy/reference-image error resolution.
- Core 2: variant matching, owned/missing states, slider range, user confirmation.
  - **[v1.7 note] SUPERSEDED by v1.2 (Part B, section 18):** the size slider is dropped. Use the fixed base bodies Type A and Type B only. No body scan, no measurements. The written adviser revision is still pending (D-5).
- Core 3: consent, image/manual/voice paths, transcript confirmation, catalog-only material suggestions.
- Core 4: per-piece approach, dynamic task plan, selective re-planning, task preservation.
- Resource Management: ownership/quantity accuracy, expense persistence, project-resource relationships.
- Marketplace: listing governance, Holder verification, offers, trade atomicity, privacy, and only approved commercial workflows. **[v1.7 patch]** Also: item transfer, reservation, handover confirmation and ownership history (section 47).
- Event Coordination: logistics, commitments, contest classification, organizer permissions.
- Cross-domain: notifications, audit, recovery, authorization, responsive UI.

### 10.3 Browser acceptance protocol
- Use disposable test accounts and synthetic data.
- Test desktop browser and real mobile viewport/device.
- Verify the visible UI and actual persisted database state.
- Capture test ID, browser/device, steps, expected/actual result, screenshot, logs, and linked defect.
- Never run destructive tests against production or original user records.
- A screenshot alone does not prove backend persistence.

### 10.4 Release strategy
The user selected staged release:
1. Internal testing.
2. Controlled beta with selected users and explicit beta labeling.
3. General availability only after gates, monitoring, rollback, support, and owner approval.

No release with unresolved critical defects. High-severity issues block release unless formally risk-accepted with a safe workaround and owner approval.

---

## 11. Marketplace operations and resilience decisions

Selected Marketplace direction, subject to scope/policy gates:
- Granular feature toggles.
- Complete system health monitoring.
- Controlled automated incident response.
- Centralized configuration.
- Full configuration versioning and rollback.
- Sensitive changes require approval; proposer must not approve their own sensitive change.
- Complete centralized audit trail with controlled archival.
- Indefinite audit retention was selected, but legal/privacy compliance must be checked before implementation.
- Automated backups and disaster recovery.
- Safe recovery/retry; never retry non-idempotent operations without protection.
- Comprehensive automated tests and full real-browser acceptance.
- Staged release.

### Operational dashboard should show
- API and database health.
- AI service availability/latency/error rate.
- Real-time event delivery/reconnect status.
- Queue/job health.
- Storage/media failures.
- Notification provider status.
- Backup freshness and last restore drill.
- Error rates by module.
- Feature-flag state and configuration version.
- Incident status and audit events.

Automated incident response may restart eligible workers, retry safe idempotent jobs, switch to approved fallbacks, and alert/escalate. It must not automatically alter ownership, accepted transactions, refunds, user permissions, or sensitive configuration.

---

## 12. Implementation roadmap — build in controlled phases

### Phase 0 — Baseline audit and scope freeze
**Do not skip.**
- Inspect repository and branch status.
- Identify app entry points, routes/screens, components, styles, API client, backend services, AI service, DB schema/migrations, state store, real-time layer, tests, environment setup.
- Run the app and record exact commands/versions.
- Reproduce current Core 1 screens and errors.
- Map every existing feature to Implemented / Partially implemented / Proposed / Broken / Not found.
- Identify existing tests and run them before edits.
- Resolve or log scope conflicts; identify Marketplace features needing adviser approval.
- Deliver: Baseline Audit Report, architecture diagram as found, feature inventory, defect list, risk register, proposed work sequence.

**Exit gate:** owner reviews baseline findings and approves the first implementation slice.

### Phase 1 — Foundation and design system
- Establish shared tokens, typography, spacing, buttons, cards, forms, navigation, alerts, modal/sheet patterns.
- Create reusable loading/empty/error/success/permission states.
- Audit responsive layouts and bottom navigation.
- Confirm authentication, role guards, API error handling, logging, feature flags, and test setup.
- No visual-only fake functionality.

**Exit gate:** design-system components and role-aware shell pass component/UI tests.

### Phase 2 — Stabilize and complete the four AI cores
Recommended sequence:
1. Core 1 current defects and persistence.
2. Core 2 character matching/customization.
3. Core 3 attire analysis/material catalog/consent.
4. Core 4 dynamic approach and task planning.
5. Cross-core shared project context and selective re-planning.

Each core is delivered as a vertical slice: UI → API → domain logic → database → AI contract → tests → browser acceptance → evidence.

**Exit gate:** each core passes its own acceptance suite and cross-core regression.

### Phase 3 — Complete Resource Management
- Inventory and owned/missing state.
- Materials/tools catalog.
- Project resource assignments.
- Expense and budget history.
- Inventory change propagation.
- Ensure Core 1–4 use the same confirmed resource/project data.

**Exit gate:** data integrity and cross-core resource tests pass.

### Phase 4 — Event Coordination
- Event Organizer dashboard.
- Logistics tracking.
- Commitment coordination.
- Contest classification.
- Role-specific views, status changes, notifications, audit/history.
- Confirm detailed fields and workflows before database migration.

**Exit gate:** organizer and relevant Cosplayer workflows pass acceptance; no unsupported event discovery/tracking.

### Phase 5 — Marketplace foundation and core trading
**Proceed only after scope gate.**
- Marketplace route/navigation and feature flags.
- Holder verification and private evidence.
- Permitted-category listing screen and appeal.
- Inventory-linked listings and snapshots.
- Search and listing detail.
- Structured offers/counteroffers.
- Atomic trade and inventory swap.
- Transaction workspace within approved boundaries.

**Exit gate:** security, ownership integrity, offer state transitions, and real-browser acceptance pass.

### Phase 6 — Marketplace extended ecosystem
Subject to formal scope approval and policy review:
- Bundles/quantity.
- Profiles, themes, showcases, social interactions.
- Communities and scoped roles.
- Community events, polls, competitions, rewards.
- Sponsors, verification, partners, inquiries.
- Quotations, orders, production tracking, modifications.
- Cancellations/refunds/reconciliation only after commercial/payment/legal boundaries are approved.
- Help Center, multilingual Knowledge Base, live chat/tickets, AI support, SLA, surveys, feedback.
- Roadmap, changelog, What's New, onboarding, walkthroughs.

Build in vertical slices; do not activate every module at once.

### Phase 7 — Operations, hardening, and release
- Health monitoring and operational dashboards.
- Audit archive and retention policy.
- Backup/restore drills.
- Incident playbooks and safe automation.
- Central configuration and approval workflow.
- Automated and browser regression suites.
- Security/privacy review.
- Controlled beta, feedback, rollback, final acceptance.

---

## 13. Required UI inventory and deliverables

The agent must create and maintain a screen inventory table with at least:

| Domain | Screens / functional areas |
|---|---|
| Shared | Sign in, registration if in scope, role-aware home, profile, notifications, settings, help, privacy/consent, error handling. |
| Project Planning | Project brief, image/text/voice input, consent, character search, variant details, match results, attire components, 3D preview, build approach, task timeline, project dashboard. |
| Resource Management | Inventory, item detail, materials/tools catalog, owned/missing list, project assignment, budget overview, expense form/history, resource recommendations. |
| Marketplace | Home/search, listing create/edit/detail, category screening, verification, appeals, offers, counteroffers, trade confirmation, inventory transfer result, awaiting handover (v1.7), transaction workspace, bundles, profile/showcase, communities, events, polls, competitions, sponsor/partner, quotes/orders, support, Holder console. |
| Event Coordination | Organizer dashboard, event overview, logistics board/list, logistics detail, commitment tracker, commitment detail/response, contest classification, status/history, notifications. |
| Holder / Operations | Verification queue, listing review/appeals, moderation, users/roles, configuration, feature flags, audit, health, incidents, backup status, reports, readiness. |

For every screen, record:
- Screen ID and route.
- User role(s).
- Purpose.
- Inputs and outputs.
- Data/API dependencies.
- Primary/secondary actions.
- Permission rules.
- Loading/empty/error/success states.
- Mobile layout.
- Accessibility requirements.
- Tests and evidence links.
- Status.

---

## 14. Requirements traceability and progress reporting

Maintain one living register:

| Field | Required value |
|---|---|
| Requirement ID | Stable ID (FR/NFR/UI/API/SEC/OPS). |
| Source | Concept checklist, framework, flowchart, Marketplace decision, owner approval. |
| Domain | One of the four title domains or shared platform. |
| Role | Cosplayer / Event Organizer / Holder / community-scoped role. |
| Screen | Screen ID(s). |
| API/data | Endpoint, service, table/entity, migration. |
| Acceptance criteria | Observable pass/fail conditions. |
| Implementation status | Not started / In progress / Blocked / Implemented / Verified. |
| Evidence | Test ID, screenshot, log, query, run ID, reviewer. |
| Scope approval | Approved / Pending / Out of scope. |
| Notes | Conflict, dependency, defect, decision. |

### Weekly / milestone report format
1. What was inspected.
2. What was changed (files and reason).
3. What now works — only with test evidence.
4. Tests run and exact pass/fail counts.
5. Screenshots or recordings.
6. Known defects and blockers.
7. Database/API changes and migration status.
8. UI/UX changes by screen.
9. Scope or architecture decisions needed.
10. Next smallest safe step.

---

## 15. Research and thesis alignment

Use the five-chapter structure:
1. Chapter 1 — The Problem and Its Background.
2. Chapter 2 — Review of Related Literature and Studies.
3. Chapter 3 — Research Methodology.
4. Chapter 4 — Results and Discussion.
5. Chapter 5 — Summary, Conclusions, and Recommendations.

Maintain a traceability spine:
**Official title domain → approved research objective/SOP → functional requirement → module/screen → architecture/data flow → test case → measured result → conclusion/recommendation.**

Do not invent or silently rewrite the approved Statement of the Problem, objectives, methodology, respondents, instruments, statistical results, citations, or findings. The uploaded framework is a documentation scaffold; reconcile it with the approved proposal and adviser instructions.

Distinguish:
- Research methodology (how the study collects/analyzes evidence).
- Software development methodology/SDLC (how the application is engineered).

Chapter 4 and Chapter 5 results must be based on actual tests and evaluation data, not design decisions or planned features.

---

## 16. Definition of Done — feature-level

A feature is **Verified** only when:
- Requirements and scope approval are recorded.
- UI is implemented and responsive.
- All required states exist.
- Server-side authorization is enforced.
- API and database behavior are real, not mocked in the production path.
- Validation and error recovery work.
- Unit/integration/UI tests pass.
- Browser/device acceptance passes.
- Persisted data is checked.
- Security/privacy implications are reviewed.
- Regression tests pass.
- Documentation and screenshots are attached.
- Owner/reviewer accepts the result.

A Marketplace release additionally requires the relevant scope/policy approvals, transaction integrity tests, privacy review, audit evidence, backup/restore readiness, and staged-release sign-off.

---

## 17 to 19. Replaced
**[v1.7 note]** Master Plan v1.1 sections 17, 18 and 19 are replaced by Part B (version 1.2 plus the v1.3 audit extra steps). The old text said the size slider was approved and did not cover providers or image-to-3D.

## 20. Version 1.1 development policy — functionality first, polish later

This section is the current development-priority policy and takes precedence over any earlier sequencing in this document that implies comprehensive UI redesign before functional completion. It does not delete or weaken the UI requirements; it changes when the full redesign is performed.

### 20.1 Primary objective

**Make every approved, in-scope ForgeMind function genuinely usable and connected before spending time on comprehensive visual polish.**

A function may remain visually basic during the functionality phase, but it must not be fake, inert, UI-only, or misleading. Its inputs, processing, business rules, permissions, persistence, retrieval, and error handling must work.

### 20.2 Two separate completion milestones

| Milestone | Meaning | Required evidence |
|---|---|---|
| **Milestone 1 — Functional System Completion** | Approved in-scope workflows operate end-to-end, data persists, permissions are enforced, modules exchange the correct data, and automated/isolated verification passes. Basic but usable UI is acceptable. | Feature acceptance tests, API/database evidence, regression results, error-state checks, and workflow demonstrations using synthetic data where possible. |
| **Milestone 2 — UI/UX and Thesis Readiness** | Comprehensive visual redesign, responsive behavior, accessibility, consistent design system, live AI acceptance, native-device acceptance, and final thesis demonstration readiness. | Screen-by-screen UI evidence, accessibility/responsive checks, planned live AI test results, owner acceptance, and final demo script/data. |

Do not label the entire system “complete” after Milestone 1 if Milestone 2 or required academic evaluation remains outstanding.

### 20.3 Eight-phase functionality-first roadmap

The sequence is a planning order. The agent must still verify dependencies and actual implementation status before coding.

| Phase | Focus | Functional exit condition |
|---|---|---|
| 1 | Core 1 stabilization | Preserve C1-A; close only remaining functional gaps. Do not start comprehensive C1-B redesign now. |
| 2 | Core 2 — Character Suggestion and Resource-Based Customization | Character/variant selection, matching, owned/missing context, user confirmation, preview controls, and project persistence work within approved scope. |
| 3 | Core 3 — Attire Analysis and Materials Recommendation | Consent-aware image/manual/voice inputs, editable transcript, confirmed components, catalog-grounded material suggestions, and persistence work. |
| 4 | Core 4 — Build Approach and Dynamic Task Planning | Per-component Make/Buy/Alter/Commission decisions, deadline-based tasks, edits, dependencies, progress, and selective replanning work. |
| 5 | Resource Management | Inventory, owned/missing quantities, project assignment, materials/tools catalog, budget, expenses, and history use consistent persisted records. |
| 6 | Event Coordination | Event logistics, commitments, contest classification, Organizer permissions, and notifications use authorized backend persistence. |
| 7 | Marketplace Trading | Implement approved Marketplace releases in small slices, with scope gates, transaction integrity, Holder controls, and privacy safeguards. |
| 8 | Cross-domain integration and release verification | End-to-end domain connections, authorization, recovery, regression, backup/restore, staged release, and acceptance evidence are complete. |

### 20.4 Marketplace implementation remains scope-gated

The 160 Marketplace design decisions remain a specified design baseline, not proof of implementation and not automatic academic approval. Payment processing, shipping arrangements, refund handling, dispute mediation, and other features that conflict with the approved concept remain disabled or pending formal approval. Implement only the approved, in-scope Marketplace workflows. Preserve the existing Marketplace release strategy: staged release, granular feature toggles, controlled incident response, centralized configuration, versioning/rollback, approvals for sensitive changes, and centralized auditability.

**[v1.7 patch]** The item transfer records a handover that both people confirm. It does not process payment or shipping. The purchase transfer stays gated by D-17.

### 20.5 UI/UX approach during functionality development

- Build a basic, consistent, mobile-usable interface for each workflow.
- Fix UI defects that prevent task completion, hide controls, lose user input, or misrepresent save/error state.
- Do not spend time on decorative polish, complex animations, elaborate theming, or broad screen redesign while core workflows are missing or broken.
- Keep labels, validation, loading/empty/error/success/disabled states, responsive behavior, accessibility basics, and permission messaging.
- Track UI polish separately from functional status.
- After Milestone 1, perform a comprehensive UI/UX pass across every function and role using the design system in Section 7.

---

## 21. AI-credit preservation and testing policy

The owner has limited AI/task credits and explicitly needs to reserve them for final acceptance, demonstration, and final output. This policy is mandatory for all development recommendations and coding-agent instructions.

### 21.1 Classify every proposed test

| Classification | Meaning | Default treatment |
|---|---|---|
| **TEST NOW** | Necessary verification that can be performed locally, automatically, with synthetic data, or with a safely mocked AI dependency. | Prefer during development. State why it is needed and confirm that no live AI request is made. |
| **DEFER** | Useful manual or acceptance check that is not needed to unblock the current development slice. | Schedule for the appropriate acceptance phase; do not repeat prematurely. |
| **RESERVE** | Live AI/API request, full AI integration journey, or final demonstration rehearsal likely to consume limited credits. | Save for a planned, minimal, high-value acceptance pass. |
| **DO NOT TEST YET** | Dependencies are incomplete, test data is unsafe, or the test would be misleading or wasteful. | Explain the blocker and the condition that must be met first. |

### 21.2 Distinguish test cost accurately

- Unit tests, deterministic business-logic tests, static checks, and local database tests do not consume ForgeMind AI credits when they do not call an AI provider.
- API tests may be token-free if they target ordinary backend endpoints or mocked AI services. Verify the test configuration rather than assuming.
- UI/browser tests are token-free only when AI-dependent calls are stubbed or intercepted and cannot reach a live provider.
- A real AI inference, transcription, image-analysis, or generation request may consume credits or incur provider cost.
- A test can consume credits even if the UI reports an error, if the request reached the provider.
- Do not equate all application usage with AI-token usage. Explain which provider/service call, if any, is expected to incur cost.

### 21.3 Required test discipline

Before recommending any test, report:
1. What exact behavior is being verified.
2. Whether it is local/automated, mocked, or live.
3. Whether it can consume ForgeMind AI/API credits.
4. Whether the test is necessary now.
5. Whether existing evidence already covers it.
6. The smallest test that gives reliable evidence.
7. What should be deferred to final acceptance.

Prefer one carefully designed live test per distinct AI capability during final acceptance, rather than repeated exploratory prompts. Maintain a live-AI test ledger recording date, feature, provider/operation, purpose, expected cost/credit impact if known, result, and whether a retest is justified. Never invent a token balance or provider pricing.

### 21.4 Current testing recommendation

- C1-A: do not repeat its full test suite without a new defect or a specific uncovered acceptance requirement. Native-device and original-owner acceptance remain pending and should be scheduled later.
- C1-B: defer comprehensive redesign until the UI/UX milestone, unless a usability blocker prevents a functional workflow.
- Core 2: perform a no-live-AI functional audit now. Use code inspection, local tests, synthetic records, and mocked inference.
- Core 3/Core 4: use the same automated-first approach when their audits begin.
- Final live AI testing: reserve for the integrated acceptance plan after all relevant dependencies are stable.

---

## 22. Feature completion and progress tracking — revised status model

Maintain separate status fields. Do not compress implementation, testing, and UI polish into one status.

### 22.1 Required status dimensions

| Dimension | Allowed statuses |
|---|---|
| Functional implementation | Not audited / Not started / In progress / Implemented / Blocked |
| Functional verification | Not tested / Automated passed / Isolated integration passed / Owner acceptance pending / Verified |
| UI/UX | Not audited / Basic usable / Usability blocker / Polish pending / Polished |
| AI-credit exposure | None identified / Mocked only / Live call required / Reserved for final acceptance |
| Scope approval | Approved / Pending adviser-owner approval / Out of scope |
| Data safety | Not assessed / Preserved in tests / Migration required / Blocked |

“Verified” requires evidence and the relevant acceptance scope. Isolated tests do not automatically equal original-owner or native-device acceptance.

### 22.2 Current project checkpoint — 14 November 2026

> **[v1.7 note]** This table is the 14 Nov snapshot. The current register is in Part 0, section R4.

| Area | Functional status | Verification status | UI/UX status | Next action |
|---|---|---|---|---|
| Core 1 / C1-A | Implemented per owner report | 44 focused tests and 19 authenticated browser checks reported passed; backend 188 passed; mobile 198 passed with 7 baseline failures; 62 public tables reported unchanged | C1-B not started; redesign deferred | Preserve; no broad retest. Schedule original-owner/native acceptance later. |
| Core 1 / C1-B | Not started | Not applicable | Polish pending | Defer unless usability blocker. |
| Core 2 | Not yet audited under this strategy | No new verification claim | Needs focused UI review during audit | Perform no-live-AI functional audit. |
| Core 3 | Not yet audited under this strategy | Not established | Not established | Audit after Core 2 progression. |
| Core 4 | Not yet audited under this strategy | Not established | Not established | Audit after Core 3 progression. |
| Resource Management | Existing scope specified; implementation status not established here | Not established | Not established | Audit against actual code/data after core dependencies. |
| Event Coordination | Backend persistence gaps were reported in baseline audit | Not fully verified | Not fully audited | Prioritize real authenticated persistence in Phase 6. |
| Marketplace | 160 design decisions specified; implementation not verified | Not established | Screen inventory exists; polish not assessed | Audit and implement in approved, staged releases. |
| Cross-domain integration | Not established | Not established | Not established | Phase 8. |

This checkpoint records known information only. The coding agent must refresh it from the current repository and reports before each implementation slice.

### 22.3 Required progress tracker fields

For each feature, record:
- Stable requirement ID and source.
- Official title domain and module/core.
- User role(s).
- Current functional status.
- Verification status and test evidence.
- UI/UX status and screenshot/evidence.
- API, service, database entities, and migration dependency.
- AI-credit exposure and test classification.
- Scope approval.
- Data-preservation/rollback plan.
- Defects, blockers, and next smallest safe action.

---

## 23 and 24. Replaced
**[v1.7 note]** Master Plan v1.1 sections 23 and 24 are replaced by Part B (sections 23 to 25).

---

# PART B - CORE 2 AUDIT, AGENT RULES, SLICE WORKFLOW, AI PROVIDERS (v1.2 plus v1.3 additions)

## What changed in v1.2
1. **Size slider fully removed** (§17 step 7, §18, §24). Only fixed base bodies Type A and Type B.
2. **Free-tier AI providers and `.env` keys added** (new §25).
3. **Image-to-3D dress-up added** to the Core 2 inventory (§17 step 7, §25.4).
4. **Audit now also covers** the provider code, key names (never values), consent texts, and the 3D fit checker (§17 steps 3, 10).
5. **All tests and test steps must cover web AND phone** (§23).
6. Everything else is kept as it was.

Companion files: `ForgeMind_AI_Dataset_and_Provider_Plan_v1_1.md` (full provider list, router rules, `.env` block) and `PASTE_3_PROVIDER_ROUTER_AND_3D_PROMPT.md` (agent prompt).

---

## 17. First task for the next coding-agent session — Core 2 functional audit

Do **not** begin by coding, redesigning screens, or making live AI requests. C1-A is implemented per the owner's report; C1-B has not started. The next authorized activity is a focused, token-preserving Core 2 audit.

Sequence:
1. Read this entire master plan, the Dataset and Provider Plan v1.1, and the governing concept/framework documents.
2. Inspect Git status in every relevant repository. Preserve all pre-existing modifications and untracked files.
3. Identify the actual frontend/mobile framework, backend, AI service, database, migrations, state management, real-time infrastructure, **and the current AI provider code (Gemini, Groq, provider factory/config, `/health`) and the backend `.env` variable NAMES only (never values)**.
4. Map existing Core 2 routes, screens, components, APIs, tables, services, and tests.
5. Run only existing local/automated tests that do not call paid or free-tier AI services.
6. Use mocks/stubs for AI-dependent paths. Confirm mocks cannot accidentally reach live endpoints. Confirm no key can reach the mobile app or logs.
7. Inventory Core 2 capabilities against approved requirements: character/variant search, Canon/Fan-art-inspired/User-original variants, Exact/Close/Loose matching, owned-resource matching, user confirmation, **3D preview on fixed Type A/B base bodies (no size slider, no body scan)**, **image-to-3D piece generation and wardrobe dress-up (status: exists / partial / missing)**, project persistence.
8. Identify implemented, incomplete, broken, missing, blocked, and scope-conflicting functions separately. **Any slider code found is reported as out of scope and left in place; removal is a separate decision.**
9. Inspect mobile UI usability on **both web (localhost:8081) and phone (Expo Go)** and identify only blockers to completing workflows; no comprehensive visual redesign.
10. Produce a **Core 2 Functional Audit Report** containing:
    - confirmed stack and relevant files;
    - feature-by-feature status and evidence;
    - API/database dependencies;
    - permissions and consent requirements (one consent text per receiving provider);
    - AI-credit exposure map (which provider, which call, which daily limit);
    - provider status table: name, key present (yes/no only), enabled, health;
    - automated test coverage and baseline failures;
    - UI blockers on web and phone;
    - risks and unresolved scope questions;
    - smallest safe implementation slice and acceptance criteria.
11. **Stop and request owner approval before implementation.**

**[v1.3 addition to section 17]**


Add these after step 11 of the v1.2 audit. The audit remains read-only and uses no live AI calls.

12. Inventory the three dataset folders in section 26: file counts, formats, size, which files are referenced by code, and which are unused. Report counts only. Do not print or open private images.
13. For `chracters_datasets`, find where the consent for dataset use is recorded. If no record exists in the repository, report that as a gap.
14. Check whether any dataset file is also served inside the app or shown to other users. Consent given for dataset use does not cover display or sharing.
15. Report which folder is the real working copy (see open decision D-1).

### After the Core 2 audit
Implement one small vertical slice at a time, only after approval. Each slice connects real UI, domain logic, API, and persistence; uses synthetic data and mocked AI for automated testing; preserves existing records; and reports changed files, test counts, known limitations, and rollback instructions.

Do not proceed to Core 3 until Core 2's approved workflows meet acceptance criteria. Do not consume live AI credits for routine development verification.

## 18. New-session instruction to ChatGPT and coding agent

You are the user's software engineer, technical supervisor, teacher, and thesis-alignment partner for ForgeMind.

- Explain complex work in beginner-friendly steps without sacrificing technical accuracy.
- Be direct and honest; challenge incorrect assumptions.
- Never claim code was run, a test passed, a file was changed, or a feature works unless you actually performed and verified that action.
- Maintain continuity using this handoff and the uploaded source documents.
- Preserve the exact official thesis title and four-domain structure.
- Treat the approved concept checklist as governing scope until a formal revision is approved. (The checklist still mentions a size slider; the owner dropped it. A written adviser revision is pending.)
- **The size slider is dropped. Use fixed base bodies Type A and Type B only. No body scan, no body measurements.**
- Inspect existing infrastructure before making changes.
- Include UI/UX updates for every implemented function, not only backend functionality.
- No destructive changes without explicit approval and a backup.
- Work one testable vertical slice at a time.
- Report implementation status separately from design status.
- Ask only for information that cannot be discovered from the repository or supplied documents.
- **Never print, log, commit, or paste an API key. Keys live only in the backend `.env`. Never use an `EXPO_PUBLIC_` name for a key.**
- **Image-to-3D is for costume pieces and props only. No 3D likeness of a person's face or body.**
- **Every test and every test step must cover both web and phone, never only one.**

**Core principle:** Build the real system, improve every user-facing workflow, verify every function, and keep every implementation decision traceable to the approved thesis.

## 19. Source files consolidated into this handoff

- ForgeMind Thesis Framework (1).pdf — 37-page visual thesis/framework deck.
- ForgeMind_Master_System_Framework_v4_Title_Aligned.pdf/.docx — title-aligned master framework.
- ForgeMind_Title_Alignment_and_Development_Report_v2.pdf/.docx — scope, testing, and title-alignment report.
- ForgeMind thesis framework.pdf and ForgeMind_Thesis_Framework.md — expanded thesis framework and traceability.
- FORGEMIND_AGENT_FRAMEWORK_v2.pdf/.md — engineering role, four-core flows, technical direction, constraints.
- ForgeMind_Master_System_Framework_v2.pdf/.md — detailed master flow and project behavior.
- ForgeMind Flowcharts.pdf and ForgeMind_Flowcharts_v2.md — ten workflow slide specifications.
- ForgeMind_Marketplace_Implementation_Specification_v1.docx — 160-decision Marketplace implementation baseline.
- **ForgeMind_AI_Dataset_and_Provider_Plan_v1_1.md — datasets, free-tier providers, router, image-to-3D, `.env`.**
- **PASTE_3_PROVIDER_ROUTER_AND_3D_PROMPT.md — agent prompt for the router and 3D slices.**

**Known source limitation:** Marketplace Specification v1 says exact option-by-option text for Questions 1–52 is not available in the retrievable decision record. This handoff preserves later confirmed selections and does not fabricate missing decisions.

## 23. Mandatory coding-agent workflow for every implementation slice

1. **Audit** — inspect existing code, Git status, route, API, schema, permissions, UI, tests, dependencies. Do not overwrite pre-existing edits.
2. **Classify** — what exists, what is broken, what is missing, what is out of scope, what is only proposed.
3. **Plan** — smallest vertical slice with explicit acceptance criteria and rollback approach.
4. **Credit check** — identify live AI/provider calls and which provider's daily limit each one uses; classify tests using file 02 §21 (TEST NOW / DEFER / RESERVE / DO NOT TEST YET).
5. **Approval** — wait for owner approval before modifying code, schema, permissions, sensitive records, or scope-expanding workflows.
6. **Implement** — connect real UI, domain logic, backend/API, and persistence. Mocks only in test paths, never as false production success.
7. **Verify** — targeted automated tests, relevant regression tests, safe integration checks. Record exact pass/fail counts and baseline comparisons. **Run and report on both web and phone.**
8. **Review UI** — usable on mobile **and web**; validation, loading, empty, error, success, disabled, permission states as applicable. Full polish can wait.
9. **Report** — changed files, actual behavior, test evidence, data impact, screenshots when relevant, remaining limitations, rollback instructions.
10. **Stop** — do not begin the next slice until the owner reviews and approves continuation.

### Required implementation report
Slice ID and approved objective · baseline inspected and Git status · files changed and reason · database/API changes and migration details · functional behavior implemented · tests run, exact results, mocked vs live AI · **provider used and its health** · new failures vs known baseline failures · data preservation evidence · UI changes and screenshots (web and phone) · known limitations and outstanding acceptance checks · test recommendation (TEST NOW / DEFER / RESERVE / DO NOT TEST YET) · recommended next smallest slice · rollback procedure.

## 24. Immediate next action and authorization boundary

**Next action: Core 2 Functional Audit only.**

The owner approved the functionality-first strategy. This authorizes the coding agent to inspect and report on Core 2, **not** to make unreviewed code changes.

The audit must:
- use no live AI inference, image-analysis, transcription, or generation calls;
- preserve current source changes and user data;
- use synthetic test data and mocked AI service responses;
- distinguish code existence from verified behavior;
- **report any size-slider code as out of scope without deleting it;**
- recommend the smallest safe implementation slice;
- stop for owner approval before implementation.

**Router and image-to-3D slices (§25):** these are new implementation slices. They start only after the audit report is reviewed and the owner approves each slice. The owner's request to build them is the approval for those slices only; C1-B remains deferred.

After the report is reviewed, the owner can approve its first implementation slice. The remaining cores, Resource Management, Event Coordination, and Marketplace proceed per the phased roadmap, actual dependencies, and scope approvals.

## 25. AI providers, keys, and image-to-3D (NEW)

Full details are in the Dataset and Provider Plan v1.1. This section is the short rule set for the agent.

### 25.1 Free-tier providers (verified 16 Nov 2026; re-check each provider's own docs)
- **Reading images and planning:** Google Gemini (about 1,500 requests/day; free tier may be used for training), Groq (about 1,000/day, already wired), Cloudflare Workers AI (10,000 neurons/day), Mistral (Pixtral vision), OpenRouter, NVIDIA NIM, Cerebras, Cohere (embeddings), ModelScope, Hugging Face (tiny credit).
- **Image to 3D:** Tripo free plan (300 credits/month, non-commercial, public models; API terms must be checked), a Hugging Face Space running Hunyuan3D or TRELLIS (best effort), and offline Colab or local TripoSR, Hunyuan3D-2.1, TRELLIS.2 for a pre-made demo library. Meshy's free plan has no API.
- No free 3D API is guaranteed. A "3D not available, use template garment" fallback is required.

### 25.2 Keys and `.env`
- Keys are read from the **backend `.env` only**. The mobile app holds no keys, only the backend address (PC LAN address for the phone).
- `.env.example` lists names with empty values and is committed. The real `.env` is never committed.
- A provider is ON only when its key is filled and its `_ENABLED` is `true`. A missing key means skipped, never a crash.
- The owner pastes the real keys. The agent never asks for them in chat and never prints them.

### 25.3 Provider Router
- No route calls a provider directly.
- Ordered fallback per job (vision, text, 3D), maximum 3 providers per request, then `fallback_to_manual`.
- Daily counters; skip a provider at the set percent of its limit.
- Same answer-shape check for every provider; a bad answer counts as a failure and moves on.
- Consent first: no call without consent naming the provider that will receive the image. If the router must change provider, it asks again.
- `/health` shows ready / no_key / off / limit_reached. Never a key.
- The app shows which provider answered.

### 25.4 Image-to-3D dress-up
1. User accepts the consent popup for the vision provider; AI lists pieces; user confirms each piece.
2. "Make 3D piece" on a confirmed piece opens a second consent popup naming the 3D provider (and saying results may be public if true).
3. Only a cropped single piece is sent, with background removed. Full-person or face crops are refused.
4. The returned GLB goes to quarantine and must pass the fit gate (triangle count, body penetration limit, correct slot, loads on web and phone) on Type A or Type B.
5. Passed pieces are labelled "Approximated (AI-made)"; the user chooses Use anyway or Skip.
6. Used pieces join the wardrobe. Each can be turned on or off and recolored. "Wear full costume" stays a shortcut only.
7. Limits to state in the thesis: rigid meshes (no skin weights), uneven quality, shows how a piece looks and not how it fits a body.

### 25.5 Test classes for this section
- **TEST NOW:** router with fake providers, `.env` loading, schema check, fit gate on saved sample GLBs, consent guard.
- **DEFER:** live check of lower-priority providers.
- **RESERVE:** one live call per provider and one live 3D piece, for final acceptance.
- **DO NOT TEST YET:** any adapter whose docs could not be read (keep it OFF).

---

# PART C - DATASETS, KNOWLEDGE BASE, ASSISTANT, DIAGNOSIS (from v1.3)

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

**[v1.7 note]** The v1.3 open decisions and next action are merged into Part 0 (R5 and R6). The outdated-file register above is resolved here for the Master Plan v1.1 items: its slider text is now marked, and its sections 17 to 19, 23 and 24 are replaced by Part B.

---

# PART D - WORK REGISTER, RULES, GAPS, FREELLMAPI, MATERIALS, AUDIT PROMPT (from v1.6.1)

**[v1.7 note]** Sections 33, 37 and 38 below are as of 17 Nov. The current register, decisions and next action are in Part 0 (R4 to R6).

## What changed in v1.6

1. **FreeLLMAPI** (the owner's local gateway at `http://127.0.0.1:31415`) is recorded, with its two setup commands, what it can and cannot be used for, and the rules that apply (39).
2. **Material suggestion style.** The report suggests materials per piece (best match, budget option, easiest option, watch-out), replacing the current per-piece output as the main way the system suggests. This is a proposal that needs approval (40).
3. A worked example from the Altair reference image is recorded (41).
4. The Core 2 audit prompt, in its current form (items 1 to 9, owner statement on the guard change, 8 new test failures, "AI is off" item), is recorded in full so no later session loses it (42).
5. Work register, decisions and next actions are refreshed (33, 37, 38, 43 to 45). New decisions: D-14, D-15, D-16.
6. Sections 33 to 38 from v1.5.1 are kept, with only the edits marked "(v1.6)".

## 33 (replaces the v1.4 work register). Work register, 17 Nov 2026

| Item | Status | Evidence | Waiting on |
|---|---|---|---|
| v1.4 plan saved in repo (full text) | Done | SHA256 matches the owner's file | None |
| v1.4 conflicts file | Done. Counts aligned: 1 direct + 7 integration = 8 open items | Agent closeout | None |
| Section 32 code gap report | Done | Agent report | Owner approval |
| Offer fix F1 to F3 | Report not yet reviewed | None seen | Report, then approval |
| Schedule input labels fix | Report not yet reviewed | None seen | Run after the offer fix |
| Core 2 audit and section 29 diagnosis | Prompt revised (items 1 to 9, see 42). NOT SENT yet | Owner statement: "I haven't sent any prompt yet" | Owner sends the prompt |
| Core 2 audit chat summary (earlier agent attempt) | Not accepted. Several claims wrong or unproven | Reviewer notes in 42.2 | Revised prompt run |
| 8 new test:cores failures | Unexplained. Reported as new since 16 Nov (baseline quote 92 pass, 0 fail, from `AUDIT-2026-11-16-0034.md`, not verified) | Agent summary, not verified | Audit item 2 |
| "AI is off" on one project, saved result on another | Unexplained. Added as audit item 9 | Owner screenshots | Audit item 9 |
| FreeLLMAPI (v1.6) | Recorded. NOT approved for any use inside the app | Owner message, 17 Nov | D-14 |
| Material suggestion style (v1.6) | PROPOSED. Not built | This plan, section 40 | D-15, D-2 |
| Migration 037 | Not started | Owner statement | Offer fix verified |
| Phone tests (Android and iPhone, separately) | NOT RUN | Agent report | Owner |
| Knowledge Base seed | Blocked | 11 draft materials, 0 approved, no reviewer | D-2, Core 2 audit |

Deferred bugs (listed, not fixed, each its own slice): two-way trade swap, closing a listing after a sale, verified-user checks on Accept, Decline and Confirm, and D-6.
Suggestion items from the schedule screen: S-1, S-2, N-1 to N-4. All PROPOSED, NOT DONE. N-4 is the floating chat button covering the end of the "Recommend approved catalog materials" button (seen again in the owner's screenshot of the first project).

## 34. Proposed rules from the conflicts review (all PROPOSED)

- **34.1 (R-10, task order).** The Core 2 audit and the section 29 diagnosis run before any section 32 slice, as v1.3 says. The offer fix and the label fix are separate tasks, and each needs its own owner approval. They do not replace the audit. This replaces the v1.4 "Immediate next action". The owner approves this order, or states a different one.
- **34.2 (R-3, labels).** Missing Knowledge Base facts show "Unknown". AI-only parts show "Not available without AI". Section 27 recommendation rules do not change. (v1.6) Material suggestions follow the label rules in 40.2.
- **34.3 (R-4, consent).** The report keeps provider-switch consent with provider attribution (max 3). Dataset consent (D-8) never authorizes analysis, display or sharing of a third person's photo. D-12 is decided before S32-4. (v1.6) A gateway that picks the provider by itself conflicts with provider attribution. See 39.4.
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

File and line evidence for each part is in the agent's closeout report (`SECTION32-CLOSEOUT-2026-11-17.md`) and in `SECTION32-CODE-GAP-2026-11-17.md`.
35.2 Knowledge Base: 11 draft materials, 0 reviewed, 0 approved, 0 reviewers. The `price_observations` and `quantity_rules` tables were not found. These counts come from the local development database. The live database was not re-checked (NOT RUN).
35.3 Alignment (fixed): the section 32 report (not the code gap report, as v1.5 said) had said 0 direct and 8 integration items. The agent corrected it. Both it and the conflicts file now say 1 direct task-order conflict and 7 integration items, 8 open in all.
35.4 Per-piece "Search online" exists (`PieceSearchSummary.tsx`, fixed Google search link, text only). It covers part of report part 4.
35.5 Recommendation: S32-1 first, as an unsaved derived report (storage option A). Not approved yet.
35.6 Two clarifications. (a) "Unknown" for quantities and prices is the intended Knowledge Base rule. No combined report exists yet, so it has not been observed. It does not mean user-entered confirmed prices disappear. (b) A labeled test set (20 to 30 cases) is needed before any accuracy claim for image reading. v1.4 gates the S32-4 build on billing proof, the consent flow, the Core 2 audit and owner approval. A test set as a build prerequisite would be a new proposal and is not proposed here.
35.7 Protected-set check: 888 files matched before and after. Today's full selection is 889 because v1.5 was added. (v1.6) Adding v1.5.1 and this file changes the count again. The Core 2 audit item 6 must report the current count and explain the difference.

## 36. Path corrections for future agent prompts

- v1.3: `Documents/WHOLE_PLAN/MD_FILES/updated/ForgeMind Plan Update v1.3.md`.
- Slice reports live in `forgemind-mobile/docs/reports`, not the parent `docs/reports`. Each prompt names the exact folder.
- The parent folder is not a git repo. The repos are `forgemind-mobile` and `forgemind-backend`.
- (v1.6) Plan files v1.5, v1.5.1 and v1.6 are saved under `Documents`, next to earlier plan updates. A plan file in `Documents` is part of the protected hash set.

## 37. Open decisions and what each blocks

| ID | Question | Blocks |
|---|---|---|
| Q-1 | Is the sample character Altair? (The reference image used in 41 looks like Altair from Re:CREATORS. Owner to confirm.) | Only the wording of the worked example |
| D-1 | Which folder is the real working copy? | Core 2 audit step 15 |
| D-2 | Who reviews catalog rows (not the author alone)? | S32-3, Knowledge Base seed, any "Reviewed" material label |
| D-4 | May the assistant store full conversations? Recommended: structured result only | Section 28 |
| D-6 | Who approves marketplace users: Holder only, or Head Organizers too? | Marketplace slice |
| D-8 | Where is the consent record for cosplayer images? | Dataset use |
| D-9 | Is export wanted? Recommended: in-app view first | S32-5 |
| D-10 | Where is a report stored? Recommended: unsaved at first | S32-1 storage choice, and any saved report |
| D-11 | Is the user's image discarded after analysis? Recommended: yes, unless saved | S32-4 only |
| D-12 | May a user send a third person's photo? | S32-4 |
| D-13 | Billing proof for the Groq project, or another provider | S32-4 |
| D-14 (v1.6) | May FreeLLMAPI be used only as a developer tool for the coding agents (recommended for now), or also as an AI provider inside the app? | Any app use of FreeLLMAPI; also the consent text |
| D-15 (v1.6) | Does the material suggestion replace the current per-piece output, or sit beside it until it is proven? Recommended: beside it first, then replace after acceptance | S32-1 design |
| D-16 (v1.6) | Should material suggestions depend on the user's skill level and budget, or show all three options every time? | Material block layout |
| D-3, D-5, D-7 | Live location, adviser letter, Dispatch Board | Unchanged from v1.3 |

## 38. Immediate next action (v1.6, replaces the v1.5.1 list)
1. Owner approves or changes the order in 34.1.
2. Send the Core 2 audit and section 29 diagnosis prompt (section 42) in a new session. Read-only, no live AI call. The prompt has not been sent yet.
3. Do NOT run `setup-claude` or `setup-codex` before or during that audit session (see 39.3).
4. Review the offer-fix and schedule-label reports when they arrive.
5. Decide D-10, D-14, D-15, D-16. Then decide whether to approve S32-1. D-2 is needed before S32-3. D-11, D-12 and D-13 are needed before S32-4.

No slice starts without owner approval.

---

## 39. FreeLLMAPI (new in v1.6)

### 39.1 What the owner has
- A local FreeLLMAPI gateway at `http://127.0.0.1:31415` (the owner's own port).
- Two setup commands the owner supplied:
  - For Codex CLI: `npx freellmapi setup-codex --url http://127.0.0.1:31415`
  - For Claude Code: `npx freellmapi setup-claude --url http://127.0.0.1:31415`
- The owner said the keys exist. **No key value was sent in the message, and none is written in this plan.** Keys stay out of every plan, report, prompt and chat. If a key was pasted anywhere (chat, a file in `Documents`, a report), treat it as exposed and replace it.

### 39.2 What the public project documentation says (read on 17 Nov 2026, not tested by me)
- FreeLLMAPI is a self-hosted gateway that puts many free-tier LLM providers behind one OpenAI-compatible endpoint. It also accepts the Anthropic Messages format (so Claude Code can use it) and the Responses format (so Codex CLI can use it).
- Its setup commands back up the existing tool configuration first, merge instead of overwriting, and support `--dry-run`, which prints the changes without writing them. There are also `launch` commands that pass credentials to one session only, instead of writing them to a config file.
- It is described as local-first and single-user. Free tiers have quotas and rate limits, and model quality varies.
- Its default port in the documentation is 3001. The owner's is 31415. The command takes the owner's URL, so this is only a difference to note.
- UNVERIFIED by me: which providers sit behind the owner's gateway, what each retains or trains on, and what the gateway logs. The agent must check from the owner's own gateway settings, read-only.

### 39.3 Rules for the developer-tool use (Codex CLI and Claude Code)
1. **Dry run first.** Run each command with `--dry-run` and read the diff before any real write. The real write changes the tool's own configuration, not the app.
2. **Not during the Core 2 audit.** The audit says no live AI call. Pointing the agent at a gateway changes which model reads the code. Keep the audit session as it is. Run the setup only after the audit report is accepted.
3. **No key in files.** Prefer the launcher style that keeps credentials out of config files. Keys are never printed, committed, pasted into a report or placed in `Documents`.
4. **Quality is not the same.** Free-tier models can follow the audit rules less well. After any switch, the first task must be a small, read-only check, and the reviewer (owner plus this adviser) reviews it as usual. Do not run a slice under a new model without that check.
5. **Protected files.** Setup writes to the tool's config in the user profile, not the repos. Before and after the setup, the agent re-runs the protected-set hash and confirms the repos did not change.

### 39.4 Rules if FreeLLMAPI were ever used inside the app (NOT APPROVED, see D-14)
- A gateway chooses the provider by itself. Plan 34.3 requires consent with provider attribution, so the user sees which provider receives data. A router that rotates providers cannot give that, unless the app pins one provider per call and shows its name.
- Images of people, third-person photos (D-12) and project descriptions are personal data under the Data Privacy Act of 2012. Free-tier providers may keep or train on inputs. This is UNVERIFIED and must be checked per provider before any image or personal text is sent.
- The billing guard in `providerEligibility.ts` stays. The owner says the guard change was on purpose (OWNER STATEMENT, not verified by an agent). Do not loosen it to let a gateway through.
- The new transport validation that rejects the tests' fake key (failures 7 and 8) is NOT confirmed as intended. It must be classified in the audit before any new provider path is added.
- Any new provider needs: a named entry in the provider code, a consent text per receiving provider, a billing proof or a "free, no billing" proof (D-13), a fake provider path for tests, and its own owner approval.
- A phone cannot reach `127.0.0.1` on the PC. The backend, not the phone, would call the gateway. The phone still reaches the backend by the LAN address.
- Text-only calls first. No image goes through a gateway until D-11, D-12, D-13 and the consent flow are done.

## 40. Material suggestion style (new in v1.6, PROPOSED)

### 40.1 Why
The owner wants the system to suggest in the style shown by the Altair example, instead of the current output (per-piece "What to look for", a generic Google search link, and material alternatives without reviewed rules). In plan terms this closes the gap in report part 5 (Substitutes) and part 8 (Safety notes), and adds a per-piece "Materials" block.

### 40.2 The block, for every piece
| Line | Meaning |
|---|---|
| Best match | The material that looks closest to the character |
| Budget option | A cheaper material that still reads right |
| Easiest option | The easiest material or approach for a beginner (for example "buy plain, then alter") |
| Watch out | One note on comfort, weight, heat, durability or safety |

Rules:
1. Every line carries a label: **Reviewed** (from an approved Knowledge Base row) or **Suggested, not reviewed** (AI-made, draft or rule-made but not yet approved). Today the Knowledge Base has 0 approved rows, so every line would show "Suggested, not reviewed". "Reviewed" needs D-2.
2. No prices, no quantities, no live price lookup (34.6). Show "Unknown".
3. If the project inventory already has a fitting material, show it first as "You already have this". Confirmed user-entered facts are never overwritten (34.6).
4. Safety notes are part of the block for props, armor, spurs, blades and heat tools. This also fills report part 8.
5. The block works without AI for pieces added by hand: it uses the Knowledge Base by piece type. AI only adds "Suggested, not reviewed" extras, and shows "Not available without AI" when AI is off (34.2).
6. The "easiest option" line follows the user's skill level, if the app records one (D-16). Otherwise show all three options.
7. The block never says a material is "correct" or "accurate". It says "suggested".
8. Existing actions (Confirm, Apply/Undo, approach choices, Search online) are not renamed or removed (34.4). D-15 decides whether the old per-piece output is replaced later.

### 40.3 Where it fits in the slices
- S32-1 (unsaved derived report, no AI): add the Materials block from the Knowledge Base only, labeled "Suggested, not reviewed". If the Knowledge Base has no row for a piece type, show "Unknown".
- S32-2: project-level comparison (hardest and easiest parts, report part 6) and the safety block.
- S32-3: reviewed Knowledge Base rows turn lines into "Reviewed" (needs D-2).
- S32-4: AI reading of an image proposes pieces and extra material lines (needs D-11, D-12, D-13, the audit and the consent flow).
- Acceptance for S32-1 materials: (a) every piece shows the four lines or "Unknown"; (b) every line has a label; (c) no price or quantity appears; (d) turning AI off still shows the block for hand-added pieces; (e) an old saved project opens with its old content intact; (f) a fake provider test with a network guard proves no live call.

## 41. Worked example: Altair reference image (not reviewed, from the image and general knowledge)

Pieces seen: peaked cap with gold fan emblem, long black high-collar coat, gold trim and bird emblem panel, red diagonal sash, red armband, belt with round buckle, brown side pouches, gray armored gauntlets, flared skirt hem with gold border, black leggings, platform boots with spurs, very long silver-white twin-tail wig, dark red ribbons.

| Piece | Best match | Budget option | Easiest option | Watch out |
|---|---|---|---|---|
| Peaked cap, gold fan emblem | Felt or twill over a buckram base | Craft foam plus fabric | Buy a plain military cap, add the emblem | Fit the head size |
| Long black coat, high collar | Twill, gabardine or heavy cotton | Cotton drill | Buy a black long coat and alter it | Heavy and hot in a convention hall |
| Gold trim and bird emblem | Gold faux leather or metallic vinyl | Gold ribbon or bias tape | Iron-on gold vinyl | Glue-on trim does not survive washing |
| Red sash and armband | Satin or poly-satin | Grosgrain ribbon | Pre-made ribbon | Pin or sew it so it lies flat |
| Belt with round buckle | Faux leather with a plastic buckle | Webbing belt | Buy a belt and cover the buckle | Keep the buckle light |
| Brown side pouches | Faux leather or leatherette | Felt or canvas | Buy small pouches and recolor them | Not so stiff that walking is hard |
| Gray armored gauntlets | EVA foam with a paint finish | Craft foam | Foam gauntlet patterns | Sand edges, keep fingers able to move |
| Flared skirt hem, gold border | Petticoat or hoop under the coat, gold trim on the hem | Stiffening layer such as crinoline | Ready-made petticoat | Check that you can walk and sit |
| Black leggings | Stretch cotton or poly blend | Any black leggings | Buy them | None |
| Platform boots with spurs | Boot covers over black boots | Craft foam spurs | Buy black platform boots | Spurs can hurt people. Use soft foam. |
| Long silver-white twin-tail wig | Heat-safe synthetic, at least 100 cm | Standard synthetic wig | Pre-styled long wig | Brush gently, long hair tangles |
| Dark red ribbons | Satin ribbon | Grosgrain ribbon | Any red ribbon | None |

Status: example only. Nothing here is a Knowledge Base fact, and none of it is reviewed.

## 42. Core 2 audit and section 29 diagnosis: current prompt content (NOT SENT)

This section keeps the audit prompt in the plan, so no session loses it. The owner has not sent it.

### 42.1 Common rules
READ ONLY. NO CODE CHANGES. Update only `docs\reports\CORE2-AUDIT-AND-DIAGNOSIS-2026-11-17.md`, after backing it up with a name ending `.bak3-2026-11-17`. No source, plan or other report edits. No commit, reset, clean or stash. No live AI call, no key values, no migration, no database write, no dataset image opening. Do not start any service. Paste raw output for every command and tag every line RAN, REVIEWED or NOT RUN. If a command is blocked, write NOT RUN and continue.

**OWNER STATEMENT (not verified by the agent):** the change to the provider eligibility guard (`providerEligibility.ts`) was made on purpose. Label it "OWNER STATEMENT" in the report. The owner did not say whether the new transport validation (failures 7 and 8) was also on purpose. Do not assume it was.

### 42.2 Why the earlier agent summary was not accepted
- It found a baseline: a 16 Nov audit file recording 92 passes and 0 failures. If the quote is right, the 8 `test:cores` failures are new since 16 Nov.
- Backend tests ran: 106 pass. The arithmetic works: 50 + 23 + 7 + 8 + 18 = 106, and 292 + 106 = 398.
- Failures 1 to 6: provider eligibility returns "unavailable" before the test logic runs. Failures 7 and 8: a new check rejects the test's fake key. Section 32 testing needs fake providers. The agent called this "low severity, no production impact" without evidence.
- TypeScript numbers do not add up: 498 + 29 + 13 + 3 = 543, not 563. Twenty errors are unaccounted for. One of the six `src/` files with errors is `photoConsent.ts`, which relates to the image-consent flow.
- The hash comparison was wrong. The closeout method covered the same folders plus `Documents/**/*.md`. The agent's 1,797 files differ from the closeout's 889.
- The provider table was incomplete (Gemini key status "Unknown", alias key "Unknown", Groq "historical").
- `test:planning-ledger` used temporary tables rolled back. That is a database write, and the audit rule said read-only.
- Test totals may double count (`test:cores` may run backend tests as "group 2").
- The checklist skipped A6, A9, A10, A11, the consent texts and the exposure map.

### 42.3 Items
1. **Typecheck arithmetic.** Find the other 20 errors. Paste per-folder counts so the sum is exactly 563. No estimates.
2. **The 8 new test failures.** Paste the quote from `AUDIT-2026-11-16-0034.md` (file and line) that shows 92 passing. For each failure: the check name, the exact assertion text, and the code file and line that returns "provider_unavailable" or rejects the key. Report what changed since 16 Nov in `providerEligibility.ts` and the transport validation (file modification times and `git diff --stat` for those files only, raw). Classify each failure as STALE TEST, GUARD BEHAVING AS INTENDED (TEST NEEDS A FAKE PROVIDER ALLOWED BY THE GUARD, without loosening the billing guard), POSSIBLE BUG, or CANNOT TELL. Failures 7 and 8 must not be classed as intended unless a code comment, an earlier report or a plan line (cite file and line) says so. Answer: (a) is the new transport validation on the real production path or only on test paths; (b) would a fake or offline provider used by a new test (for example the planned section 32 tests) be rejected today. Say CONFIRMED, NOT CONFIRMED or CANNOT TELL, with evidence. Remove "low severity" and "no production impact" unless proven by file and line.
3. **Double counting.** Does `test:cores` run any backend test file that the backend scripts also run? Paste the runner config, list overlapping files, give a corrected grand total.
4. **Database write.** For `test:planning-ledger`: database name and host only (never a password or connection string), where the rollback is (file and line), and a read-only count of `materials_catalog` rows by status now against the earlier count (11 draft, 0 reviewed, 0 approved). If the rollback cannot be proven, write NOT PROVEN.
5. **Providers.** For every provider and alias in the provider code, report yes or no for whether the key variable is set and non-empty, without printing any value, with file and line of each check. NOT RUN with a reason if it cannot be checked. No "historical". (v1.6) Also list whether any variable or code path points at a gateway URL such as `127.0.0.1:31415` (yes or no and file and line only).
6. **Hashes.** Run the closeout method exactly: sorted (Windows relative path, SHA256) pairs for `forgemind-mobile` and `forgemind-backend` `src`, `scripts`, `migrations`, `tests`, `package*.json`, plus `Documents\**\*.md`; hash `json.dumps(rows)`. Report the current set and the legacy set without `Documents\ForgeMind_Plan_Update_v1_5.md` (expected 888 files, 72ae80d5cd2d44a62e8642a9d549240ceafbe2bb0703cac14393c9d71eb4da1c; 889 files hash e1cf42494cd630095927de1b965268a4d932e8695dcf2b5fda63e93eb1822f5a before this task's additions). If counts differ, list the files that explain it (v1.5.1 and v1.6 are new). Explain why the earlier method gave 1,797 files. Remove the claim that the closeout excludes Documents.
7. **Report sections.** Paste the report's headings with line numbers. For each of A6 (mock proof and key-name search), A9 (web and phone blockers), A10 (file counts, formats per extension, sizes, referenced and unused files per dataset folder, consent-record finding, working-copy finding), A11 (recheck of lines cited in SECTION32-CODE-GAP), consent text per receiving provider, AI-credit exposure map, API and database dependencies, risks, smallest next slice with acceptance criteria, file and line for every EXISTS or PARTIAL capability, and the `BudgetGuidancePanel.tsx` and `BudgetGuidanceService.ts` line paste: say PRESENT (with line number) or MISSING. Add anything MISSING, with raw evidence.
8. **`photoConsent.ts`.** List its error lines (file, line, message only) and whether `git status` shows it as modified. Do not fix it.
9. **"AI is off" on one project, saved result on another.** The owner sees, on Plan > Planning > Attire (localhost:8081): project `proj-1794915857672-71tqx1pd5ah` shows "AI is off right now. Add pieces by hand." with Analyze attire greyed out; project `proj-1794568146164-zilsl0w5va` shows an "AI Costume Overview" with "1 proposed piece - Ready for your review". Do NOT click Analyze attire, send no image, make no live AI call. Find by reading code and read-only database queries:
   a. The exact file and line that produces the "AI is off" text and the exact condition that greys out Analyze attire, with every input (backend /health value, consent state, image state or size gating, project data, anything else). Quote the lines.
   b. Whether the condition is GLOBAL or PER PROJECT, with evidence.
   c. Whether the second project's overview is a SAVED earlier result or a new analysis: record existence, created date, provider and model recorded, and status, without image data, prompts or keys. NOT FOUND with where looked, if not found.
   d. Whether the first project would behave like the second if the same condition applied (CONFIRMED, NOT CONFIRMED, CANNOT TELL).
   e. Best explanation, labeled CONFIRMED (file and line) or HYPOTHESIS. No guesses. No suggestion to loosen the billing guard.
   f. Whether the message says why and what to do next. Quote it and compare with what section 29 of the v1.3 plan asks for. Propose only.
   Add a report section named "Analyze attire disabled on one project".
   Reviewer note (inference, not verified): the project IDs look like creation timestamps, so the first project is about 17 Nov and the second about 13 Nov. The changelog says live vision output was accepted on 13 Nov and hit HTTP 429 and invalid output on 15 Nov. So the second overview was probably saved while the provider still worked. The agent must check this, not assume it.

### 42.4 Ending
STOP after the report. Reply with a short summary: the corrected typecheck sum; for each of the 8 failures STALE TEST, GUARD AS INTENDED, POSSIBLE BUG or CANNOT TELL; whether a fake provider is rejected today; the corrected test total; the database check result; the provider key table (yes or no); the hash counts; which report sections were MISSING; whether "AI is off" is global or per project; and whether the second project's overview is a saved result. Wait for approval. Do not start any fix or slice. Attach the report file when possible.

### 42.5 Possible next slice, only after the audit is verified
If the 8 failures are stale tests only, a small slice could update those 8 tests to match the guard, with no production code change. It needs its own approval. If failures 7 and 8 are a bug, handle them separately. If the cause of "AI is off" is the billing guard (a global block), nothing is wrong with the new project. The fix the plan already asks for is a plain message that says why and what to do next, and a billing proof before any provider is turned on.

## 43. Changelog entry and screenshots recorded in this session

- Changelog line seen (2026-11-16, DATA-AI-UI-1, REVIEWED): prepared dataset review and evaluation tools, an explicit human-label training gate, and separate candidate outputs; active models and legacy paths preserved; attire-analysis instructions and the result and guide content improved; navigation left alone. The line was cut off in the paste.
- The "AI is off right now" message and the saved overview on another project are not explained by that changelog line. Audit item 9 covers them.
- The floating chat button covers the end of the "Recommend approved catalog materials" button (N-4).

## 44. Overall report additions (for `ForgeMind_Overall_Report`, next version)

Add to section 1 of the overall report: Core 2 audit prompt revised and not sent; 8 new `test:cores` failures reported (unverified); "AI is off" item; FreeLLMAPI recorded; material suggestion style proposed. Add to section 5 (NOT RUN): setup of Codex CLI or Claude Code through the gateway has not been run and must wait for the audit. Add to section 6: D-14, D-15, D-16.

## 45. Boundaries for this plan update

- This file proposes. It starts no build, no migration, no provider change and no gateway setup.
- Nothing here says a feature exists. The material block is PROPOSED, FreeLLMAPI in the app is NOT APPROVED, and "Reviewed" labels are impossible until D-2.
- No key, password or connection string appears in this file. None may be added.
- The agent that saves this file may add only this file and may not edit v1.3, v1.4, v1.5 or v1.5.1.

---

# PART E - TRADE AND PURCHASE: THE ITEM GOES TO THE OTHER PERSON'S INVENTORY (new in v1.7)

## 46. Owner requirement (recorded 19 Nov 2026)

> In the Marketplace, when a trade is done, the item from the traded goes to the other side's own inventory. Likewise, when a user buys an item, it goes to the buyer's inventory.

Status: **REQUIRED by the owner. Mechanics in section 47 are PROPOSED.**

### 46.1 What the older plan files already say (read on 19 Nov 2026)

| Item | Where | Says |
|---|---|---|
| Trade swap | Master Plan 6C, Phase 5 | Both parties confirm. All-or-nothing inventory transfer. Rollback on failure. Update affected project inventory. |
| After a trade | Master Plan 6B, Core 4 | Resource updates after approved trades. A completed trade re-plans affected pieces only. |
| Engineering rules | Master Plan 8.3 | Use a database transaction for inventory swaps. AI cannot change ownership without a user-confirmed action. |
| Screens | Master Plan 13 | "Trade confirmation" and "inventory transfer result" screens. |
| Purchase transfer | Nowhere | **Not stated.** |
| Known gaps | v1.5 / v1.6.1 (33) | Two-way trade swap, closing a listing after a sale, verified-user checks on Accept, Decline and Confirm: all listed as deferred bugs. |

### 46.2 What the changelog says is built (not re-checked in code)

- Accepting an offer only changes the offer status. It does not change the listing, other offers or any inventory (changelog, FE-6 Step 3).
- Listings are free-form (title, description, category, price, condition). Nothing in the changelog links a listing to an inventory item.
- A trade offer's "item you are offering" is typed text, not a pick from the inventory.
- The server inventory exists with `version` locking, `client_id`, `original_project_ref` and a `reserved_trade_id` field described as a "Trade system reservation flag" (changelog, M1). The agent must verify whether `reserved_trade_id` is really used.

So today **nothing moves between inventories**.

## 47. Rules for the item transfer (all PROPOSED, except 46)

**Words used.** *Giver* = the person who hands an item over. *Receiver* = the person who gets it. In a trade, each person is both. *Handover* = the real-world exchange, which happens outside ForgeMind.

### 47.1 Scope
- **R-M1.** The transfer applies to **trade** and **purchase** offers. **Commission** offers do not transfer an item in this slice (see 47.9).
- **R-M2.** ForgeMind does **not** process payment, shipping or disputes (concept limit, Master Plan 2 and 20.4). The transfer only records that both people say the handover happened. It never proves payment or delivery. Purchase transfer needs adviser approval (D-17) before it is switched on.
- **R-M3.** One listing = one item for now. Bundles and quantities stay in Marketplace Phase 6.

### 47.2 Items must come from the inventory
- **R-M4.** A listing is linked to one item in the seller's inventory. An unlinked listing cannot complete a transfer. The seller must link it first.
- **R-M5.** In a trade offer, the offered item is **picked from the proposer's inventory**, not typed.
- **R-M6.** Only a **free** item can be listed or offered. An item **committed** to a project, or already **reserved**, cannot. The owner must release it first.

### 47.3 Reservation
- **R-M7.** When an offer is **accepted**, the item(s) involved are **reserved** (`reserved_trade_id`). A reserved item cannot be edited, deleted, committed to a project, listed again or offered in another trade.
- **R-M8.** Other pending offers on the same listing are closed as "Item no longer available". Closing them never touches inventory.

### 47.4 Handover confirmation (human decision)
- **R-M9.** After accept, the offer shows **Awaiting handover**, with one tick per person.
- **R-M10.** Each person confirms only for themselves:
  - Trade: "I gave my item and received theirs."
  - Purchase, seller: "I handed over the item."
  - Purchase, buyer: "I received the item."
- **R-M11.** Either person can **cancel before both have confirmed.** Cancel releases the reservation and returns the offer to Cancelled. Nothing moves.
- **R-M12.** The transfer starts **only when both ticks exist**. No silent transfer. No AI decision. No timer decides it (see D-20).

### 47.5 The transfer (all or nothing)
- **R-M13.** The transfer is **one database transaction**: either every item moves, the listing closes and the history is written, or nothing changes. Any failure rolls back everything and the offer stays "Awaiting handover" with a plain error message.
- **R-M14.** It is **idempotent**: a repeated tap or retry cannot move an item twice. A stale item version is rejected.
- **R-M15.** The item **keeps its record** and changes owner (recommended, D-18). The giver no longer sees it. The receiver sees it in My Items as a **free** item.
- **R-M16.** Fields that belong to the giver's private use are cleared or reset for the receiver: project commitment, personal notes, acquisition cost (shown as **Unknown** until the receiver enters it). Nothing is invented.
- **R-M17.** Photos and condition history: see D-19. Recommended: photos shown on the listing travel with the item, the old condition history is kept and labelled "before you got it".
- **R-M18.** The receiver's item gets a label: **Acquired by trade** or **Acquired by purchase**, with the date and the giver's **display name** (never an email).

### 47.6 History and privacy
- **R-M19.** Every transfer writes an **append-only ownership record**: item, from, to, reason (trade / purchase), offer id, time. It cannot be edited. It needs a new migration (next free number after 037, the agent checks).
- **R-M20.** Chat text is never read for any of this. Emails are never shown. Only display names.

### 47.7 Effects on projects
- **R-M21.** The **giver's** projects: the item was free (R-M6), so no project loses a committed piece. Matching and the owned list refresh.
- **R-M22.** The **receiver's** projects: the app may suggest "You now own X. Mark this piece as Own?" The user decides. A transfer never changes a project, budget, task or approach by itself. Confirmed budget amounts are never changed.
- **R-M23.** Core 4 re-plans only the affected pieces, only after the user confirms (Master Plan 5, Core 4).

### 47.8 Control and safety
- **R-M24.** Both people must be **verified marketplace users** at every step (this also closes the deferred "verified-user checks on Accept, Decline and Confirm" bug). The decision D-6 (who approves users) is still open.
- **R-M25.** Server-side checks, not just hidden buttons: only the two parties of the offer can confirm or cancel it.
- **R-M26.** The whole flow sits behind a marketplace **feature flag**. Switching it off must not corrupt an in-progress offer.

### 47.9 Not in this slice
- Commission: the finished item joins the buyer's inventory only when the buyer confirms it was received. PROPOSED for later (M-T6).
- Payment, shipping, refunds, disputes, bundles, quantities.
- Live AI of any kind. This feature needs **no AI call**.

## 48. Screens and wording

All screens must work on **web (localhost:8081) and phone**, in simple words. No `Alert.alert` (use the existing confirmation modal). No `cond && <Text>` (use a ternary).

| Screen | What it shows |
|---|---|
| Create listing | "Pick the item from your inventory" list of free items. Unlinked listing blocked with a plain reason. |
| Make trade offer | "Pick the item you will give" from your inventory (free items only). |
| Offer detail, after accept | **Awaiting handover**, two ticks (You / Other person), one confirm button with the wording in R-M10, and a Cancel button. |
| Confirm popup | "This will move the item to [display name]'s inventory. This cannot be undone." |
| Result screen | "Item added to your inventory" with a button "Open My Items". For the giver: "Item moved to [display name]". |
| My Items | Tag "Acquired by trade / purchase" and date. Reserved items show "Reserved for an offer". |
| Listing | Status becomes Sold (or Traded). Pending offers show "Item no longer available". |
| Error | Plain message: what failed, nothing was moved, what to do next. |

## 49. Acceptance tests (all TEST NOW: local, synthetic data, no live AI)

Each test is run on **web and phone**. Use two disposable verified accounts, A and B.

1. Trade: A and B each list or offer a free item, B proposes, A accepts. Both items show Reserved.
2. Only one tick: nothing moves. Both ticks: A's item appears in B's inventory and B's in A's, with the right label.
3. Cancel before both ticks: reservations released, no item moves.
4. Failure injected mid-transfer: nothing moves, items still reserved, offer still Awaiting handover.
5. Double tap and retry on the final confirm: the item moves once.
6. Purchase: seller's item moves to the buyer. Listing is Sold. Other pending offers say "Item no longer available".
7. A committed item cannot be listed or offered.
8. A reserved item cannot be edited, deleted, committed or listed again.
9. An unverified user cannot accept, decline or confirm.
10. A third account cannot confirm or cancel the offer.
11. The receiver's acquisition cost shows Unknown, notes and project link are empty.
12. The ownership record exists, cannot be edited, and shows display names only.
13. A project's budget, tasks and approach are unchanged after a transfer.
14. Switching the feature flag off mid-flow leaves the offer readable and intact.
15. Existing inventory, listings and offers still open (regression). Old offers without a linked item keep working as before.

Test class: TEST NOW for all of the above. RESERVE: none (no AI). DO NOT TEST YET: purchase transfer until D-17 is decided.

## 50. Slices (each needs its own owner approval)

Order: Core 2 audit and offer fix first (34.1), unless the owner reorders.

| Slice | What | Depends on |
|---|---|---|
| M-T0 | Read-only audit of listings, offers, inventory, `reserved_trade_id` and the deferred bugs | Owner sends prompt 52 |
| M-T1 | Link listing and trade offer to inventory items. Free-item rule | M-T0, D-18 |
| M-T2 | Accept reserves items. Handover ticks, cancel | M-T1 |
| M-T3 | Atomic trade transfer and ownership record (new migration) | M-T2, D-19 |
| M-T4 | Purchase transfer, listing Sold, close other offers | M-T3, **D-17** |
| M-T5 | "You now own X" project suggestion (no automatic change) | M-T3 |
| M-T6 | Commission receipt (later) | M-T4 |

## 51. Patches to earlier plan text

| File and place | Change |
|---|---|
| Master Plan v1.1, 6B | Add: "Resource updates after approved trades **and confirmed purchases**." |
| Master Plan v1.1, 6C, Trading and inventory swap | Keep the sentence. Add: "A confirmed purchase moves the item to the buyer's inventory by the same all-or-nothing rule. See v1.7 section 47." |
| Master Plan v1.1, 6C, Listing creation | "Inventory-linked item selection" becomes **required** for any listing that can be traded or sold (R-M4). |
| Master Plan v1.1, 5 Core 4 | Add "confirmed purchase" next to "completed trade" as a re-plan trigger (user-confirmed, R-M22). |
| Master Plan v1.1, 10.2 Marketplace gate | Add: "item transfer, reservation, handover confirmation and ownership history". |
| Master Plan v1.1, 20.4 | Add: "The item transfer records a handover that both people confirm. It does not process payment or shipping." Purchase transfer stays gated by D-17. |
| Master Plan v1.1, 13 screen inventory | Add "awaiting handover" and the confirm popup. |
| Progress Tracker v1.1, Marketplace row | Functional: not verified. Next action: M-T0 audit. |
| v1.6.1, 33 deferred bugs | Map them: two-way trade swap = M-T3, closing a listing after a sale = M-T4, verified-user checks = R-M24. They stay "listed, not fixed". |

## 52. Prompt for the coding agent: M-T0 audit (READ-ONLY, ready to paste)

```
TASK M-T0: Marketplace trade and purchase inventory transfer audit.
READ-ONLY. No code edits. No migrations. No live AI calls. No packages. No service restarts. Preserve every existing change and file.

Read first: ForgeMind_Plan_Update_v1_7.md (sections 46 to 50), ForgeMind_Plan_Update_v1_6_1.md, and the Master Plan v1.1 (sections 6B, 6C, 8.3, Phase 5).
Work in forgemind-mobile and forgemind-backend. Run `git status` in each first and paste it.

Report, with file path and line number for every claim. Say PRESENT, PARTIAL or MISSING:
1. What happens in code when an offer is accepted (purchase, trade, commission). Does it touch the listing, other offers or any inventory item?
2. Is a listing linked to an inventory item anywhere (listing table, create-listing screen, API)?
3. Is the "item you are offering" in a trade offer typed text or a pick from inventory?
4. Is `reserved_trade_id` (and `version`, `original_project_ref`) used anywhere besides the type definition? Which file and which line?
5. Can an item committed to a project be listed or offered today?
6. Does the server inventory API have a way to change an item's owner? Is there any transaction helper for multi-record changes?
7. Are Accept, Decline and Confirm checked for verified users on the server?
8. Is there any ownership history table? List the migration numbers in use and the next free number.
9. Is there a marketplace feature flag mechanism?
10. List existing tests for offers, listings and inventory, and run only those that do not call AI. Give exact counts and the baseline failures.
11. The deferred bugs: two-way trade swap, closing a listing after a sale, verified-user checks. For each, say exactly where the gap is.

Test coverage rule: every test step you propose must cover BOTH web (localhost:8081) and phone (Expo Go), never only one.

End with: the smallest safe first slice (M-T1), its acceptance criteria, risks, and what needs my approval. STOP. Do not implement anything.
```

**[v1.7 note]** The decisions D-17 to D-22, the work register and the next action for this part are in Part 0 (R4 to R6).

---

# APPENDIX A - UI REDESIGN SPEC (UI ONLY, 18 Nov 2026)

## FORGEMIND UI REDESIGN SPEC (UI ONLY)

Source design: "FORGEMIND UI Redesign 18 Nov 2026 8.56 pm" (7 pages). Agent cannot read PDF. This file = full text of design. Follow it.
Thesis title (exact, do not edit): FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION
Plan ref: ForgeMind_Plan_Update_v1_6.md (rules 34.4, 40.2, 35.6). Test target: Expo Go primary, Expo Web + mobile preview secondary.

---

### 0. SCOPE. READ FIRST. STRICT.

ONLY CHANGE: how screens LOOK and how controls are LAID OUT. Layout, spacing, text, labels, placeholders, input types, colors, chips, bars, cards, icons positions.

DO NOT CHANGE:
- Business logic. State logic. Reducers. Context. Handlers' behavior.
- API calls, endpoints, request/response shapes, backend repo (forgemind-backend: ZERO edits).
- Data models, types of stored data, AsyncStorage keys, migrations.
- AI provider code, prompts, providerFactory, eligibility. NO live AI calls.
- What Confirm does. What Apply/Undo does. Rename nothing that exists. Remove no existing action (plan 34.4).
- package.json, dependencies. NO installs. No new libraries.
- Tests (do not edit, do not add, do not delete).

If design needs a logic change to work -> DO NOT DO IT. Write it under "BLOCKED BY LOGIC" in final report. Keep old behavior, new look.

Known logic bugs (NOT YOUR JOB here, report only if you see them): confirm stops clickable, "Unnamed piece" from buildLabels, 6 "proposal is possibly null" errors in CostumeIntelligencePanel.tsx, stored-revision disable. Another task (Part 1c) fixes these. Do not touch their logic. Do not claim you fixed them.

---

### 1. RULES FOR WORKING

1. Step 1 = READ ONLY. Find real files for screens below. Report real file paths + real component names. Do not invent paths, lines, endpoints. If unsure write UNKNOWN.
2. Before edit: run `git status` and save output. After all edits: `git status` again. Only UI files may differ. Show both.
3. Reuse existing handlers/props/state. Only move/restyle. Wire new button to the SAME existing handler as old button.
4. If a new element has no existing handler (example: success screen) -> build it as view only from existing state, or mark BLOCKED BY LOGIC. Do not invent state logic.
5. Typecheck: run `npx tsc --noEmit` before and after. Paste both raw counts. Must NOT go up. Baseline reported by earlier agent: 569 total, 19 in src/. Count in your own run, do not trust this number.
6. Do not run test:cores. Do not call live AI. No keys/passwords in files or report.
7. Work in small batches (one screen per batch). After each batch: list files changed, what changed, what not tested.
8. Final report tags every line: RAN (with raw output pasted), REVIEWED (file read), NOT RUN. Editing a file is NOT "RAN". Do not say "tests pass" unless pasted output.
9. Do not stop for "token budget". Do not ask questions. If blocked -> write BLOCKED + reason + continue next screen.
10. Do not copy typos from design (list in section 12).

---

### 2. GLOBAL STYLE (from design)

- Look: clean, light background, white cards, rounded corners, soft spacing. Purple primary.
- Header bar: purple, white title centered ("Planning"), back arrow left, chat icon right.
- Primary color: deep purple (use existing theme primary color if app has one. Do NOT hardcode new palette if theme exists. If none, report).
- Primary button: full width, filled purple, white bold text, rounded.
- Secondary action: text link style in purple, centered under primary ("Review one by one").
- Status chips (small rounded pills):
  - Suggested = grey pill
  - Needs check = orange/yellow pill
  - Added = green pill
- Filter chips: All / Needs check / Added. Selected = filled or outlined purple. Others = light.
- Bottom nav (5 tabs, in this order): Home, Projects, Plan, Market, You. Plan active (purple). Use the app's existing nav. Do not change nav structure.
- Text: short. Less words. Max 2 short lines per summary. Long text hidden behind "Read more".
- Text size: title bold, body small, chips smaller. Keep readable on 390 px wide.
- Floating chat button must NEVER cover content or buttons (see 3.6).
- Sample text in design marked "SAMPLE" / "PROPOSED DESIGN" = design labels only. NEVER put the words SAMPLE or PROPOSED DESIGN in the app.

---

### 3. SCREEN 1: ANALYSIS RESULT SCREEN (after AI reads reference)

Likely file (earlier agent report, VERIFY): src/components/CostumeIntelligencePanel.tsx and the reference review screen. Report real names.

Top to bottom:

#### 3.1 Summary card (white card, top)
- Title bold: "6 pieces found" (number = real count of pieces, from existing data)
- Subtitle purple small: "Ready for your review"
- Body (2 short lines): "We found 6 possible pieces from your reference. Review the results and confirm what works for you."
- Link: "Read more" (expands the old long text: coverage notes, long AI explanation). Old long text is KEPT, just collapsed. Do not delete any info.
- Progress line: "2 of 6 added" + thin progress bar (purple fill = added/total). Use existing added count. Do not invent counting logic: if count already exists, show it. If not, derive only from existing list in view code.

#### 3.2 Tabs (under summary)
Pieces | Colors and style | Coverage | On 3D model
- Tabs scroll horizontally if narrow. Active tab = purple text + underline.
- Tab content = the existing sections moved into tabs:
  - Pieces = piece list (3.3)
  - Colors and style = existing colors/style info
  - Coverage = existing "Check image coverage" text
  - On 3D model = existing 3D preview entry (see screen 5)
- Do not delete any existing section. Move it under the right tab.

#### 3.3 Filter chips + piece list (Pieces tab)
- Chips: All | Needs check | Added
- Filter = view-only filter on existing list.
- Compact piece card (one row each):
  - Left: small square thumbnail/icon (use existing piece image/icon. If none, plain type icon placeholder.)
  - Middle: piece name (bold), under it ONE status pill.
  - Right: chevron / tap area opens Piece Card (screen 2).
- One status per card. Priority if many apply: Needs check > Added > Suggested. (Design showed two pills on one card = error. Use one.)
- Rows are small. Show ~2-3 at once, list scrolls inside the screen.
- Remove old big per-piece blocks with 3 buttons (Confirm / Edit / Remove) from the list row. Those actions live in Piece Card (screen 2).

#### 3.4 "About this analysis" link
- Small purple link under list. Opens/expands the long old text (model used, provider, caveats). Existing content only.

#### 3.5 Action bar (bottom, above nav)
- Primary button: "Confirm all 6 pieces" (number = real count not yet added, or total. Use total pieces pending. Report which).
- Secondary text link under: "Review one by one".
- Bar must NOT cover the list or the "Review adding proposed pieces" / "Recommend approved catalog materials" buttons. Put those two buttons INSIDE the scroll content (e.g. under the list), or in the bar, but never hidden behind it. Scroll content needs bottom padding = bar height.
- "Confirm all" must call the existing confirm-all handler (added in Part 1b). If it does not exist -> BLOCKED BY LOGIC, keep button visible but report.
- "Review one by one" = opens first piece in Piece Card (screen 2). View navigation only.
- Keep wording distinct: this "Confirm" = save to plan draft. Reference-review "Confirm" (locks review, opens 3D) is a DIFFERENT action. Do not merge them. Do not rename existing ones. New labels only as written here.

#### 3.6 Chat button
- Moved so it never covers content. Put at header right (chat icon in purple header, as in design), OR keep floating but offset above action bar and bottom nav with enough padding. Header icon preferred (matches design). Keep same onPress behavior.
- Check: nothing hidden at the bottom on 390 px and on small phone height.

---

### 4. SCREEN 2: PIECE CARD CLOSE-UP (tap a piece)

Shows one piece, clear and scannable.

- Header: back arrow, "Planning" title (same bar).
- Big image/icon of piece (existing).
- Piece name bold: e.g. "Spiky Silver-Grey Wig".
- Status pill (one): Suggested / Needs check / Added.
- Quick facts row (chips): Type (e.g. Wig), Color (e.g. Silver-grey), plus existing details. Real values only.
- Section "What to look for": 1-2 short lines (existing AI text, cleaned). Rest behind "Details" / "More".
- Section "Piece details": collapsed list (existing fields).
- Actions (simple, where thumb is):
  - Primary: "Confirm" (calls existing single-piece confirm). After confirm, pill = Added.
  - "Edit" -> opens Edit sheet (screen 4).
  - "Remove" -> existing remove handler, keep existing confirm-before-remove if exists.
  - "Search online" (link/button, existing search action if present. If none, omit and report.)
  - "More" overflow for rarely used.
- Numbers 1-9 in the design image = designer markers, NOT UI. Ignore.
- Per-piece Confirm must not clear other pieces (that is logic bug, report if seen, do not fix here).

---

### 5. SCREEN 3: CONFIRM ALL FLOW

#### 5.1 Popup (one popup, not six)
- Tap "Confirm all 6 pieces" -> ONE modal/bottom sheet:
  - Title: "Add all 6 pieces?"
  - Text: "You're about to add these to your plan."
  - Buttons: "Cancel" (secondary), "Add all" (primary).
- "Add all" calls the same confirm-all handler. "Cancel" closes only.
- Behind popup: list stays visible dimmed. Pieces shown with name + pill.

#### 5.2 Success screen/state
- After all added:
  - Header summary: "6 pieces found", "All 6 added", progress "6 of 6 added" full bar.
  - Big message: "All set!" and "Your 6 pieces were added to your plan."
  - Primary button: "See pieces on 3D model" -> goes to 3D screen (screen 5). Existing navigation to 3D only.
  - Secondary: "Continue planning" -> back to Plan.
- All piece pills = Added (green).
- NOTE: only THIS button opens 3D. "Confirm all" itself must not lock the review or jump to 3D (plan 34.4).
- If a success state cannot be driven by existing state -> view-only banner from existing "all added" condition. If impossible -> BLOCKED BY LOGIC.

---

### 6. SCREEN 4: EDIT PIECE SHEET

Bottom sheet or modal, short.

- Title: "Edit piece". Subtitle: "Edit name, type, colors and notes."
- Fields (each with LABEL above + PLACEHOLDER inside):
  - Name: placeholder "e.g. Spiky silver wig"
  - Type: picker/dropdown, options: Wig, Top, Bottom, Shoes, Accessory, Other. Helper text: "Pick a type so the piece shows on 3D."
  - Colors: placeholder "e.g. Silver grey"
  - Notes (label "Anything to remember"): placeholder "e.g. Needs heat-safe fibers"
- Buttons: "Cancel" (secondary), "Save" (primary). One tap each.
- Use existing edit handlers/fields. Do not add fields that have no data field. Do not remove existing fields: if existing edit has more fields, keep them in the same sheet.
- Placeholder is a light hint, never real data. Disappears when typing.
- Types (Wig, Top, Bottom, Shoes, Accessory, Other) = use the existing type list in code. If code list differs, use code list, report difference.

---

### 7. SCREEN 5: PIECES ON 3D MODEL

- Title: "Pieces on 3D Model". Help text: "See pieces together in 3D. Tap a chip to highlight a piece."
- 3D view (existing component) at top.
- Chips row/list of pieces below, each chip: piece name + small tag:
  - "Real shape" (piece has real 3D shape)
  - "Simple placeholder" (default plain shape)
  - "Not shown yet" (no 3D)
- Legend explains the 3 tags. Plain words.
- Truth (earlier findings, VERIFY in code): real shapes only for wig, top, bottom, shoes. Gloves excluded on purpose. Accessory shows "Not shown yet". Other types (coat, gauntlets, headband, undershirt, sandals, trousers, hair) = default plain shape = "Simple placeholder". Tag must follow REAL code behavior, not the design image. Design showed Boots as "Real shape" and Belt/Headband as placeholder/not shown: same logic, follow code.
- Tap chip = highlight that piece in 3D ONLY IF existing 3D component already supports highlight. If not -> chips are labels only, report BLOCKED BY LOGIC.
- Do NOT promise shapes that do not exist.
- Known limit (not your job): 3D reads only confirmed reference review, not AI proposal. Do not build a bridge here.

---

### 8. SCREEN 6: MATERIALS LINES (per piece)

Per plan 40.2. Under a piece (or its tab): exactly FOUR short lines:
1. Best match
2. Budget option
3. Easiest option
4. Watch out
- Each line = label (bold) + one short phrase + pill "Suggested, not reviewed".
- Reason for pill: Knowledge Base has 11 draft materials, 0 approved, 0 reviewers (D-2 open). So label every line "Suggested, not reviewed". Never "Reviewed".
- NO prices. NO quantities. No "cheaper"/numbers.
- Missing fact = text "Unknown". AI-only part = "Not available without AI".
- Use real existing material data only. If a line has no data, show "Unknown". Do NOT write sample text (design example: wig, heat-safe, silver-grey ready-style = SAMPLE only. NEVER ship it).
- If data shape does not give four lines -> show what exists in this 4-line layout, mark missing as "Unknown", report BLOCKED BY LOGIC for the rest.
- Item D-15 open (replace old output or sit beside it): default = BESIDE the old output. Do not delete old material UI.

---

### 9. OTHER SCREENS: INPUTS (UI ONLY, same style rules)

Apply only if time left, after screens 1-6 and only as UI (placeholder + input type). Report list first, then edit.
- Every text input: has label + placeholder (light hint example).
- Input kind by data:
  - Hours / days / numbers -> numeric keyboard (keyboardType numeric). Placeholder e.g. "e.g. 4".
  - Date -> existing date picker, no free text.
  - Time -> existing time picker or time-masked input.
  - Money-like fields (if any) -> numeric.
  - Free text -> normal keyboard.
- Fields reported earlier as missing placeholder (agent list, count unreliable, VERIFY): Available tools, Clothing and materials available, Project preferences, Buffer days before deadline, Time needed (hours), Must finish first, plus edit fields in reference review and AI proposal panel.
- Task form: checkbox symbols typed as text -> use real checkbox/switch component already in app; text-link buttons -> proper buttons. Only if no logic change.
- DO NOT change validation logic or saved values. Input type only restricts typing on screen. If a field's stored type is string and you restrict typing, keep stored value the same string.

---

### 10. COPY (exact UI text, keep short)

- "6 pieces found" (count real)
- "Ready for your review"
- "We found 6 possible pieces from your reference. Review the results and confirm what works for you." (count real)
- "Read more"
- "2 of 6 added" (real)
- Tabs: "Pieces", "Colors and style", "Coverage", "On 3D model"
- Chips: "All", "Needs check", "Added"; pill "Suggested"
- "About this analysis"
- "Confirm all 6 pieces", "Review one by one"
- Popup: "Add all 6 pieces?", "You're about to add these to your plan.", "Cancel", "Add all"
- Success: "All set!", "Your 6 pieces were added to your plan.", "See pieces on 3D model", "Continue planning"
- Piece card: "What to look for", "Piece details", "Confirm", "Edit", "Remove", "Search online", "More", "Details"
- Edit: "Edit piece", "Edit name, type, colors and notes.", "Name", "Type", "Colors", "Anything to remember", "Pick a type so the piece shows on 3D.", "Cancel", "Save"
- 3D: "Pieces on 3D Model", "Real shape", "Simple placeholder", "Not shown yet"
- Materials: "Best match", "Budget option", "Easiest option", "Watch out", "Suggested, not reviewed", "Unknown", "Not available without AI"
- Names shown to user: NO underscores, NO ids, NO raw snake_case in any text. Display-only cleaning is allowed ONLY in the view if the existing label function already returns it. Do NOT edit buildLabels logic (that is Part 1c).

---

### 11. DESIGN NUMBERS / CHECKS FOR ME

After work, give a table: Screen | Real file | Changed? | Old behavior kept? | NOT TESTED.
Test list for owner (localhost:8081 + narrow 390 px, then Expo Go):
- Summary card short, "Read more" shows old text.
- Tabs switch, all old sections still reachable.
- Filter chips filter the list.
- Compact rows, one pill each.
- Action bar does not cover anything. Chat button covers nothing.
- Confirm all -> ONE popup -> Add all / Cancel work as before (same handler).
- Success state shows and buttons navigate.
- Piece card actions work like old ones.
- Edit sheet placeholders visible, Type picker lists types, Save/Cancel work.
- 3D tags match real behavior.
- Materials: 4 lines, all "Suggested, not reviewed", no price, no SAMPLE word.
- Narrow phone width: no horizontal scroll. Dark mode: not tested unless you test.

---

### 12. DESIGN TYPOS. DO NOT COPY.

"Black Steeless Tunic", "Black Steeveless Tunic", "Black Skeweks Tonic", "Spiky Silver-Grey" variants "Sply", "Splyy", "Birritted Pants", "Gold Beit", "Gold Bell", "Monar" (nav), "Suspense!", "Addict", "removings", "Planing", "We analyzed your company" (wrong word), "Plan" shown twice in nav, "Black 516x416", "(1x90x20 ...)". Use REAL piece names from data. Sample pieces in design (Spiky Silver-Grey Wig, Black Sleeveless Tunic, Black Fitted Pants, Black Boots, Gold Belt, Black Headband, Grey Armguards) = placeholders only. Do not hardcode.
Also ignore in design: "AI" filter chip (not in plan), "Price" labels, "Needs decision", "Proposed" tags, "SAMPLE", "PROPOSED DESIGN", numbers 1-9 markers.
Showing two pills (Needs check + Added) on one card = error. One pill only.

---

### 13. ORDER OF WORK

1. READ ONLY: map files for screens 1-6 (+ inputs list for 9). Save `git status` and tsc count. Write map to docs/reports/ui-redesign/UI-MAP.md (new file). STOP and show map ONLY in report (no waiting for answer; continue).
2. Screen 1 (analysis result) -> report batch.
3. Screen 2 (piece card) -> batch.
4. Screen 3 (confirm all popup + success) -> batch.
5. Screen 4 (edit sheet) -> batch.
6. Screen 5 (3D tags/legend) -> batch.
7. Screen 6 (materials 4 lines) -> batch.
8. Section 9 inputs.
9. Final: git status after, tsc after, files changed list, BLOCKED BY LOGIC list, NOT TESTED list.

### 14. FINAL REPORT FORMAT

First line: FINISHED / PARTIAL. Then per screen: DONE / PARTIAL / BLOCKED + one line why.
Then: files changed (path list), git status before/after (raw), tsc before/after (raw count), BLOCKED BY LOGIC list, NOT TESTED list, owner test list from section 11.
No recap of steps. No invented line numbers. No "tests pass" without raw output. No questions at the end.

---

# APPENDIX B - UI PLAN: WHERE AI ANSWERS GO (UI ONLY, 18 Nov 2026)

## FORGEMIND UI PLAN: WHERE AI ANSWERS GO (UI ONLY)

Companion to FORGEMIND_UI_REDESIGN_SPEC.md (8:56 pm design). This file = plan for the AI-answer parts of Planning > Attire (`/projects/<id>/planning?tool=attire`).
Evidence = 7 owner screenshots, 18 Nov 2026 (web preview, localhost:8081). Code claims = UNVERIFIED until agent reads files.

### 0. SCOPE (STRICT)

UI ONLY. Layout, order, wording, collapse, chips, spacing, placeholders.
NO change: logic, state, handlers, API, AI prompts/providers, data shape, stored values, backend, package.json, tests, migrations.
Need logic to do it -> keep old behavior, write under BLOCKED BY LOGIC.
No live AI calls. Do not edit buildLabels logic (Part 1c owns "Unnamed piece"). Display-only cleaning of underscores only if done in the view and the old value stays stored unchanged.
Folder path from owner (his computer): `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\Documents`. Name says "Copy". Open decision D-1 = which folder is the real working copy. Agent: confirm this path is the repo (or the docs folder inside it) with `git rev-parse --show-toplevel` before any edit. If not a git repo -> STOP edits, report.

### 1. WHAT I SEE NOW (observed in screenshots)

| # | Screenshot area | What shows now | Verdict |
|---|---|---|---|
| S1 | Top of attire tool | "Add pieces by hand" link, "More options", "About this analysis" (collapsed OK). Then "Suggested" heading + long help line ("Review each piece. Confirm saves it; Edit changes the draft; Remove discards it. Existing pieces stay unchanged."). "Analyzed by Groq ? qwen/qwen3.8-27b". Then "AI Costume Overview" + "5 proposed pieces - Ready for your review" + long paragraph + "These are image-based suggestions. Review..." | KEEP: collapsed groups, provider attribution. CHANGE: wall of text, big headings, stray "?" separator, help line too long. |
| S2 | Collapsed groups + confirm | "Style, colors and layers", "Check image coverage", "What needs your confirmation" (collapsed groups OK). "Confirm all pieces (5)  0 of 5 added" + Confirm all (good, exists). Piece card: long name, "Type: Wig", "Colors: rust_pink, amber_gold", "What to look for: ... visib..." (cut), Search online, Confirm, Edit, Remove | KEEP: Confirm all card, collapsed groups. CHANGE: compact card, status pill, no underscores, 3 buttons crowd the card. |
| S3 | Approach card (per piece) | "Synthetic wig (...): Buy" expanded. Repeats Type, "Colors: Add colors in the piece review", What to look for (again). Search online, Select for re-planning, long "Chosen material / Suggested tools / Your available tools / Cost, shipping and labor require verified prices". 5 choice buttons: I own it, I will make it, I will buy it (selected), I will alter it, Commission it | KEEP: 5 approach choices (core feature), selected state. CHANGE: repeated info, long note, buttons as loose text. |
| S4 | Approach cards list | Collapsed cards "Slate-grey slim necktie: Buy" etc. Input "Available hours per week" value 2, "hrs /..." and helper text | KEEP: collapsed cards. CHANGE: show approach as a pill not ": Buy" in the name. Input needs placeholder + numeric look + tidy helper. Chat button covers "hrs /week". |
| S5 | Actions + AI reasons | Buttons: Review dated schedule, Review automatically prepared initial plan, Prepare local task proposal. Small text "Local planning uses rules ... sends nothing to external AI...". Then 3+ long paragraphs: "Synthetic wig ... Suggested Buy: As a beginner with limited tools ... regenerate its tasks." per piece | KEEP: local-only note (good for trust). CHANGE: paragraphs = biggest text wall; 3 equal big buttons confuse order. |
| S6 | Budget | 4 stat cards (Total budget, Actual spending, Remaining budget, Unallocated reserve, PHP), "Budget utilization: 0%" + bar. "AI budget assistant" group: "Assess budget feasibility", "Ask Groq to explain budget risks". "Component allocations (5)" + "Review component allocation update" | KEEP: stat cards, bar, collapsed groups, provider named on the button. CHANGE: 2 AI buttons look same as normal buttons; long button label wraps. |
| S7 | Allocations + costs | Per-piece rows "... · ceiling PHP 409.09" (collapsed), "Show fewer". "Project costs and expense history": input "Tool or shipping cost name", greyed "Add tool cost" | KEEP: collapsed rows. CHANGE: name+price jammed in one line; input placeholders/types; disabled button needs reason hint. |

Chat button (purple circle, bottom right) covers content in S2, S3, S4, S5, S6, S7. Fix everywhere (see Rule R7).

### 2. THE FIX IN ONE LINE

Every AI answer = short headline + one status pill + ONE line of "why" + "Read more" for the rest. Same fact shown ONCE. Old long text is kept, only collapsed. Nothing deleted.

### 3. RULES FOR ALL AI ANSWER AREAS

- R1 Headline first: max ~6 words, bold. Example: "5 pieces found".
- R2 One short line (max ~2 lines on 390 px) under it. Long AI paragraph goes behind "Read more" (expand in place).
- R3 One status pill per item. Pills: Suggested (grey), Needs check (orange), Added (green). Approach pill for approach choice: Buy / Make / Own / Alter / Commission (neutral purple outline).
- R4 AI label: every AI-made block shows a small tag "AI suggestion". Provider + model stays visible but small, inside "About this analysis" (plan 34.3 provider attribution must remain). Fix stray "?" separator -> use " - " or "·" (view text only).
- R5 No raw ids or underscores in anything the user reads (rust_pink -> "Rust pink"). View-only display cleaning. Stored value unchanged. Do not edit buildLabels.
- R6 One fact once: Type and Colors show on the piece card only. Approach card does NOT repeat Type/Colors/What to look for; it links "See piece".
- R7 Chat button never covers content: add bottom padding to every scroll area = nav bar + chat button size + gap, OR move chat to header icon (matches 8:56 pm design). Same onPress. Preferred: header icon.
- R8 Buttons ladder: ONE primary per area (filled), others secondary (light fill) or text link. AI-triggering buttons get a small "AI" icon/tag + provider name in small text.
- R9 Plain words, short. Labels from section 7 only.
- R10 Money rules: no new prices anywhere. Existing budget numbers stay as they are. Material lines (plan 40.2) = no prices, no quantities.
- R11 Honest labels: "Suggested, not reviewed" on material lines (KB 11 draft, 0 approved, 0 reviewers, D-2 open). Never "Reviewed". Missing fact = "Unknown". AI-only part without AI = "Not available without AI".
- R12 Do not touch what Confirm does. Confirm (save piece to draft) vs reference-review Confirm (locks review) vs Apply/Undo = 3 different actions (plan 34.4). Do not merge, do not rename existing.

### 4. NEW LAYOUT BY AREA (maps to S1-S7)

#### 4.1 Top (S1) - Analysis summary
Order top to bottom:
1. Summary card (white): "5 pieces found" / "Ready for your review" / 1 line "We found 5 possible pieces from your reference." / "Read more" (opens the old AI Costume Overview paragraph + "image-based suggestions" note).
2. Progress "0 of 5 added" + bar.
3. Small row: "Add pieces by hand" (text link) and "More options" (collapsed, keep).
4. "About this analysis" collapsed (keep): inside = help line (Confirm/Edit/Remove meaning), "Analyzed by Groq - qwen/qwen3.8-27b", image-based note.
5. Remove big "Suggested" heading as page title. "Suggested" becomes a pill only.
Counts = existing numbers. No new counting logic.

#### 4.2 Groups (S2)
Keep collapsed groups: "Style, colors and layers", "Check image coverage", "What needs your confirmation". Convert into the 8:56 pm tabs ONLY if the agent can do it as view-only (same content, same data). Else keep collapsed groups, restyle only. Report which.
Inside "What needs your confirmation": keep the "Confirm all pieces (5)" card (primary button) as is, moved to a bottom action bar per spec screen 1 if possible.

#### 4.3 Piece card (S2)
Compact row: thumbnail/type icon | name (max 2 lines, "..." if longer) + 1 pill | chevron.
Tap -> piece close-up (spec screen 2): Type chip, Color chips (cleaned), "What to look for" 2 lines + "More", actions Confirm (primary), Edit, Remove, Search online (secondary/link).
Long names like "Synthetic wig (rust pink with darker undertones)": show full name in close-up, truncated in the row.
Per-piece 3-button row removed from the list row (actions live in close-up). Handlers unchanged.

#### 4.4 Approach card (S3, S4)
Collapsed row: piece name | approach pill (e.g. "Buy"). Not "Name: Buy" text.
Expanded:
- Segmented control for the 5 choices: I own it | I will make it | I will buy it | I will alter it | Commission it. Same handlers. Selected = filled purple. Wrap into 2 rows if narrow.
- One line "Why": the AI reason, 1 line + "Read more" (old long paragraph from S5 shown here, collapsed).
- Row: "Search online" link, "Select for re-planning" link.
- "Materials" block = four lines per spec section 8 (Best match, Budget option, Easiest option, Watch out) each "Suggested, not reviewed". The old note ("Chosen material... Suggested tools... Your available tools... Cost, shipping and labor require verified prices.") collapses into "More details".
- No Type/Colors/What-to-look-for repeat.
Input "Available hours per week": label above, placeholder "e.g. 6", numeric keyboard, helper 1 line "Optional. Used to calculate task dates." Suffix "hrs / week" fully visible (not hidden by chat button).

#### 4.5 Plan actions + AI reasons (S5)
Button ladder (same handlers, same order of flow):
1. Primary: "Review automatically prepared initial plan"
2. Secondary: "Review dated schedule"
3. Secondary: "Prepare local task proposal"
Add a one-line step hint above: "Step 1: approach per piece. Step 2: prepare plan. Step 3: review schedule." ONLY if it matches real flow in code; else omit and report.
Keep the "Local planning uses rules ... sends nothing to external AI" note, shorten to 1 line + "Read more".
The per-piece paragraphs ("Synthetic wig - Suggested Buy: ...") move INTO each approach card's "Why" (4.4). In this spot show only a collapsed group "Why we suggested these (5)" with the same text inside. No text deleted.

#### 4.6 Budget (S6)
Keep 4 stat cards + utilization bar. Stat card text: label small, value bold.
"AI budget assistant" group: keep collapsed. Inside: 2 buttons with "AI" tag; second button label shortened to "Explain budget risks" with small "Uses Groq" caption (provider attribution kept). Buttons same handlers.
"Component allocations (5)": keep. Button label wraps -> shorten visual to "Review allocation update" ONLY if the label is plain text in the view and no test depends on it (agent checks tests by grep; if a test depends, keep label).
Do not add new numbers.

#### 4.7 Ceiling rows + costs (S7)
Row = piece name (line 1, max 1-2 lines) + "Ceiling PHP 409.09" as a right-aligned small pill/line. Not "name · ceiling PHP" jammed.
"Project costs and expense history": inputs with label + placeholder:
- Name: "e.g. Glue gun" (current "Tool or shipping cost name" becomes label)
- Amount: "e.g. 250", numeric keyboard
Disabled "Add tool cost": show a 1-line hint "Enter a name and an amount." (view text only; enable rule unchanged).

### 5. AI ANSWER MAP (where each answer lands)

| AI answer (from existing data) | Now | After |
|---|---|---|
| Costume overview paragraph | Big block under heading | Summary card "Read more" |
| Image-based suggestions note | Under paragraph | "About this analysis" |
| Provider + model | Plain line with "?" | "About this analysis", small |
| Piece list (name, type, colors, what to look for) | Long cards | Compact rows + close-up |
| Image coverage | Collapsed group | Keep (tab or collapsed) |
| Style, colors, layers | Collapsed group | Keep (tab or collapsed) |
| Approach suggestion + reason | Walls of text in S5 | Per-piece "Why" (1 line + Read more) |
| Material guidance (tools, chosen material) | Dense note | 4 material lines + "More details" |
| Budget assistant output | Group | Keep group, buttons tagged AI |
| Allocation ceilings | Jammed rows | Name + ceiling pill |

### 6. PHASES (small batches, each ends with a short report)

- P0 READ ONLY. Confirm repo root (path above). Map real files/components for S1-S7. `git status` + `npx tsc --noEmit` count saved. Write docs/reports/ui-redesign/UI-AI-MAP.md.
- P1 Chat button + bottom padding (R7) on all attire screens. Smallest, highest value.
- P2 Summary card + About this analysis (4.1).
- P3 Compact piece rows + close-up + underscore cleaning (4.3).
- P4 Approach cards: pill, segmented choices, Why, no repeats, hours input (4.4).
- P5 Action ladder + reasons grouping (4.5).
- P6 Budget + allocations + costs (4.6, 4.7).
- P7 8:56 pm extras: confirm-all popup, success state, edit sheet, 3D legend (spec screens 3-5) if not done.
- P8 Final: git status after, tsc after, files list, BLOCKED BY LOGIC, NOT TESTED.

### 7. COPY (exact short labels)

"5 pieces found" (real count) | "Ready for your review" | "Read more" | "About this analysis" | "AI suggestion" | "Why" | "More details" | "Add pieces by hand" | "More options" | "See piece" | "Search online" | "Select for re-planning" | approach pills Buy, Make, Own, Alter, Commission | "Available hours per week" placeholder "e.g. 6" | "Explain budget risks" + "Uses Groq" | "Ceiling PHP 409.09" | "Enter a name and an amount." | "Suggested, not reviewed" | "Unknown" | "Not available without AI".
Never in app: SAMPLE, PROPOSED DESIGN.

### 8. BLOCKED-BY-LOGIC WATCHLIST (report, do not fix)

- Per-piece Confirm clearing other pieces; Confirm stops clickable; "Unnamed piece"; 6 "proposal is possibly null" errors in CostumeIntelligencePanel.tsx (Part 1c).
- If "Colors: Add colors in the piece review" is a data gap (colors not carried to the approach card): show "Unknown" in the close-up; do not fix data.
- If the AI "why" text is not stored per piece (only one combined string): keep the combined text in one grouped block; report.
- If tabs cannot be done without moving state: keep collapsed groups.
- If any label change breaks a test (agent greps tests): keep the label.

### 9. OPEN OWNER DECISIONS

- D-1: is `...\CosForge_System - Copy\Documents` the real working copy?
- D-15: material lines replace old per-piece output or sit beside it (default here: beside it).
- D-2: no reviewers -> all material lines stay "Suggested, not reviewed".
- Chat button: header icon (preferred) or floating with padding?

### 10. OWNER TEST LIST (after agent report)

1. Open `localhost:8081/projects/<id>/planning?tool=attire`, width ~390 px.
2. Summary short; "Read more" shows the old paragraph; provider shown in "About this analysis".
3. No "?" in the provider line. No underscores anywhere.
4. Piece rows compact, one pill each; close-up has Confirm/Edit/Remove/Search online; Confirm still works as before.
5. Approach pill shows in collapsed row; 5 choices switch same as before; "Why" short, expands.
6. Hours input: placeholder, numeric keyboard, nothing hidden.
7. Budget cards unchanged numbers; AI buttons tagged; allocation rows readable; cost inputs have hints.
8. Chat button covers nothing on every screen.
9. Compare old vs new text: nothing deleted (all behind Read more/More details).
10. Not tested unless done: Expo Go on phone, dark mode, small screens.

---

# APPENDIX C - DEVELOPMENT PROGRESS TRACKER v1.1 (14 Nov 2026 snapshot)

## FORGEMIND — DEVELOPMENT PROGRESS TRACKER
**Version 1.1 | 14 November 2026**

> Companion to `ForgeMind_Complete_Development_Master_Plan_v1.1.md`. Update this tracker after each approved implementation slice. Do not mark a feature Verified without evidence.

### Current checkpoint

| Area | Functional implementation | Verification | UI/UX | Next action |
|---|---|---|---|---|
| Core 1 / C1-A | Implemented per owner report | 44 focused tests; 19 authenticated browser checks; backend 188 passed; mobile 198 passed with 7 baseline failures; 62 public tables unchanged (reported) | C1-B deferred | Preserve; schedule owner/native acceptance later |
| Core 1 / C1-B | Not started | Not applicable | Polish pending | Defer unless usability blocker |
| Core 2 | Audit pending | Not established | Audit usability | No-live-AI functional audit |
| Core 3 | Not audited in current phase | Not established | Not established | After Core 2 |
| Core 4 | Not audited in current phase | Not established | Not established | After Core 3 |
| Resource Management | Status not established | Not established | Not established | Audit dependencies and persistence |
| Event Coordination | Baseline reported backend persistence gaps | Not fully verified | Not fully audited | Verify authenticated persistence |
| Marketplace | 160 decisions specified; implementation not verified | Not established | Not assessed | Staged, scope-gated audit |
| Cross-domain integration | Not established | Not established | Not established | Phase 8 |

### Status definitions

- **Functional implementation:** Not audited / Not started / In progress / Implemented / Blocked
- **Verification:** Not tested / Automated passed / Isolated integration passed / Owner acceptance pending / Verified
- **UI/UX:** Not audited / Basic usable / Usability blocker / Polish pending / Polished
- **AI-credit exposure:** None identified / Mocked only / Live call required / Reserved for final acceptance
- **Scope:** Approved / Pending approval / Out of scope
- **Data safety:** Not assessed / Preserved in tests / Migration required / Blocked

### Test classification

| Label | Use |
|---|---|
| TEST NOW | Necessary, local/automated, synthetic, or safely mocked test |
| DEFER | Useful acceptance check not needed to unblock current work |
| RESERVE | Live AI/API test or final integrated demonstration |
| DO NOT TEST YET | Incomplete dependencies, unsafe data, or misleading test |

For every test, record whether it calls a live AI provider. Ordinary UI, deterministic logic, and database tests are generally token-free only when no live AI service is invoked.

### Immediate next slice

**Slice:** Core 2 Functional Audit  
**Authorization:** Audit and report only. No implementation approval yet.  
**AI-credit policy:** No live AI calls. Use source inspection, synthetic data, local tests, and mocked AI responses.  
**Deliverable:** Core 2 Functional Audit Report with existing/missing/broken functions, API/database dependencies, permissions/consent, AI-credit exposure, test coverage, UI blockers, risks, and the smallest safe implementation recommendation.

### Implementation slice log

| Date | Slice ID | Approved objective | Files changed | Tests and exact results | Live AI calls? | Data impact | Status / reviewer |
|---|---|---|---|---|---|---|---|
| 2026-11-14 | C1-A | Reference-image isolation and independent Budget recovery | See C1-A implementation report | 44 focused; 19 authenticated browser; backend 188; mobile 198 with 7 baseline failures; 62 public tables unchanged (owner-reported) | No live AI test reported | Existing data/infrastructure reportedly preserved | Implemented; original-owner/native acceptance pending |
| Pending | C2-AUDIT | Core 2 functional audit | None yet | Not run | No | Read-only inspection; synthetic data only | Awaiting audit report |

### Live AI test ledger

Record only actual live provider calls. Do not invent costs or token counts.

| Date | Core/feature | Provider operation | Purpose | Expected/actual credit impact | Result | Retest justified? |
|---|---|---|---|---|---|---|
| — | — | — | No live test recorded in this tracker yet | Unknown | — | — |

### Decision and approval log

| Date | Decision | Owner approval | Consequence |
|---|---|---|---|
| 2026-11-14 | Functionality-first, polish-later development strategy | Approved in conversation | Complete approved workflows before comprehensive UI redesign |
| 2026-11-14 | C1-A implementation | Approved in conversation; owner reports implementation complete | Record isolated verification; preserve limitations |
| 2026-11-14 | C1-B deferred | Agreed development sequence | Do not begin comprehensive Budget UI redesign yet |
| 2026-11-14 | Core 2 audit is next | Recommended and included in v1.1 | Audit only; implementation requires separate approval |

### Required report after every slice

1. Objective and approval reference.
2. Baseline and Git status.
3. Changed files and reasons.
4. API/database/migration changes.
5. Actual workflow behavior.
6. Tests, exact counts, baseline comparison.
7. Live vs mocked AI calls and credit exposure.
8. Data preservation evidence.
9. UI changes and screenshots.
10. Limitations and outstanding acceptance checks.
11. Test recommendation (TEST NOW / DEFER / RESERVE / DO NOT TEST YET).
12. Rollback and next smallest safe step.

