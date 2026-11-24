# ForgeMind Plan Update v1.6

**Version 1.6 | 17 Nov 2026 | Status: PROPOSED, WAITING FOR OWNER APPROVAL**
Builds on v1.5.1, which builds on v1.5, v1.4 and v1.3. v1.5 and v1.5.1 stay unchanged in the repo (v1.5 SHA256 03348696C4C6299F141459FD847908C7EB674DE05A41C885A8670320303F0D89). Anything not listed here stays as in v1.4. v1.4 keeps its line numbers, so the conflicts file stays readable.

Official title (preserve exactly): FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

**Honest scope note.** This file carries every section of v1.5.1 (33 to 38) in full, then adds sections 39 to 45. The text of v1.3 and v1.4 was not in front of me when I wrote this. Their content is referenced here, not copied. The agent that saves this file must keep v1.3 and v1.4 in the repo and must not merge or rewrite them.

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
