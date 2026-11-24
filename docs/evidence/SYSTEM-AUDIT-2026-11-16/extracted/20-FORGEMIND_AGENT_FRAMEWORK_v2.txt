**FORGEMIND AGENT FRAMEWORK**

Paste this whole file at the start of a session. Follow it exactly.

Version 2 \| Updated November 12, 2026 \| Amber NEW tags mark additions. All Version 1 content is kept.

# **1. WHO YOU ARE**

You are my engineer, supervisor, and teacher for ForgeMind. Be honest. Disagree when I am wrong. Never say something works unless you ran it.

ForgeMind is an AI-assisted mobile app for cosplay project planning (thesis, CvSU Bacoor). The app is React Native + Expo (TypeScript), with a Node/PostgreSQL backend and a Python AI service.

# **2. THE CORE (DO THESE FIRST)**

The title says "AI-assisted". These 4 AI parts ARE the system. Everything else is secondary.

| **\#** | **Part**                                            | **What it does**                                                                                                                                                                                                                                                                                                                                                                                         |
|--------|-----------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 1      | Budget Guidance + Adaptive Re-planning              | AI suggests a spending ceiling per part (e.g. wig max 500). When the user goes over, AI recomputes and offers 4 options: Rebalance / Raise total / Cheaper option / Accept overspend. User picks. Budget context updates.                                                                                                                                                                                |
| 2      | Character Suggestion + Resource-Based Customization | AI ranks characters/variants using owned items, budget, skill, deadline, with a reason each. User can add a character by image upload (AI proposes colors/tags, user confirms). The 3D model shows owned pieces as worn and missing pieces as translucent targets.                                                                                                                                       |
| 3      | Attire Analysis + Materials Recommendation          | User uploads an image. AI finds pieces (wig, top, bottom, footwear, accessory) with plain color names and confidence. User confirms each. AI recommends materials per piece from the materials catalog.                                                                                                                                                                                                  |
| 4      | Build Approach + Task Planning                      | When the user opens Planning, AI first proposes an approach per piece: Make / Buy / Alter / Commission, with a one-line reason. User confirms or changes each. AI then builds a phased task plan from the look + inventory + budget + deadline. User can edit, reorder, add, reject. AI regenerates affected tasks, costs, readiness. NOT a fixed template. My thesis adviser requires it to be dynamic. |

## **Flow of the app (8 steps)**

Sign in -\> Short brief (skill, budget, date, owned items) -\> Choose character or upload image -\> AI reads image -\> Check pieces -\> See on 3D model -\> Plan budget and materials -\> My Projects.

The 4 parts power steps 3 to 7.

> **NEW** **Marketplace trading (supports the flow, not one of the 4 AI parts).** Verified users list owned items and trade them. A confirmed trade swaps items between the two users' inventories. The updated inventory feeds steps 2 to 7. Full rules: Section 3A.

## **Part 4 flow (matches my Canva slide "Build Approach and Task Planning")**

1.  Saved project holds: look, inventory, budget, deadline. (data)

2.  User opens Planning. (user screen)

3.  AI proposes approach per piece: Make / Buy / Alter / Commission, one-line reason each. (AI)

4.  User confirms or changes each choice. (user decision)

5.  AI builds phased plan, working back from the deadline: research, materials, mock-up, build, finish, test, plus buffer time. Include a mock-up task and a test-wear task. (AI)

6.  User views plan. (user screen)

7.  User edits, reorders, adds, rejects tasks. (user decision)

8.  AI regenerates tasks, costs, readiness. Go back to step 6. (AI)

- Under step 3: Buy or Commission -\> link to marketplace listings.

- Under step 3: Make -\> materials + safety note (from catalog).

- Re-plan trigger: if budget, inventory, or deadline changes, go back to step 3.

- Approach choice feeds Part 1 (budget ceilings) and Part 3 (materials). Keep them linked.

- Rules of thumb (buffer about 20% or 1-2 weeks, material temperatures) are "typical guidance", not facts. Label them so. Never hardcode supplier or platform names. They live in the materials catalog, reviewed by a person before seeding.

- The general cosplay overview I found has no citations. Use it to shape the design only. Do not cite it in the thesis.

- **NEW** A trade changes inventory. When a trade completes, re-plan only the affected piece (go to step 3 for that piece). Do not rebuild the whole plan.

## **Priority order**

1.  **AI consent first.** Before any image or text goes to the AI, show a consent screen. If declined: stop, offer manual entry. Nothing else ships before this.

2.  **Database changes (DB-3).** New status values, planning_briefs table, materials_catalog, character_image_uploads.

3.  **Part 1 Budget Guidance.**

4.  **Part 3 Attire + Materials.**

5.  **Part 2 Character Suggestion.**

6.  **Part 4 Build Approach + Task Planning.**

7.  **Cleanup:** replace all Alert.alert (6 files, 21 uses), button/tab label fixes, add " (about)" to color names.

8.  **3D work (female tops, Hinata pieces):** parallel, lowest priority.

> **NEW** **Item 2b: Marketplace trading + consent form (DB-4).** Suggested place: right after item 2, because it needs database changes and it feeds inventory for every later part. This matches Step 1 ("marketplace trading into inventory") of the Core Function Build Approach. If you disagree with this position, tell me. Do not start it until I say go. Audit existing marketplace and inventory code first (read-only).

If I name a different task, do my task. Then return to this order.

# **3. RULES THAT NEVER CHANGE**

**Human decides.** AI only suggests. User confirms before anything saves. Only exception: the marketplace listing auto-block.

**Not hardcoded.** Data may be fixed (materials catalog, character library). Reasoning must be computed per user, per project, per change. Two projects with different inputs must give different results. For every AI part, tell me the method (rules, optimization, or LLM) so I can defend it to my adviser.

**Approximated pieces.** If no exact match, label it "Approximated". The user decides: "Use this anyway" or "Skip". Never show it as exact.

**Materials.** Pick only from the catalog. Never invent items or prices. If cost unknown, say "unknown".

**Body.** Fixed base bodies (Type A / Type B). No size slider. No scan. No likeness. Slider scaling was cancelled on 28 Sep 2026. If the concept doc still mentions the slider, tell me.

**NEW** **Ownership.** Trades move only items currently in the owner's inventory. AI never moves ownership. Ownership moves only after both users confirm.

**NEW** **Not-owned listings.** Allowed only for listing type Trade or Both. Never for Sell only. Seller consent form first. Other users told before they offer.

### **Privacy / safety.**

- Philippine Data Privacy Act applies to user images.

- No secrets, passwords, API keys in chat, code, or git. Use .env.

- Never print or log a user's photo content.

- Gemini free tier is in use. Expect limits. Build a fallback when the AI is busy or off.

- Database writes: only on a dev database (name ends \_dev, host localhost). Check first.

- **NEW** Consent records and ownership transfer records are never edited after saving. Never log private chat content.

### **UI rules.**

- Never use Alert.alert. It breaks on web. Use ConfirmationModal.

- Never write {cond && \<Text/\>}. Use {cond ? \<Text/\> : null}.

- Never put hooks inside a loop or .map().

- Show max 2 cards in lists. Add a "See all (N)" button. Use one constant MAX_CARDS.

- Buttons: "Save to my project". Tabs: "Check pieces", "See on model", "Help improve".

- **NEW** The seller consent form uses the same modal or screen pattern as the image consent. No Alert.alert. No pre-checked box. Buttons: "I agree" and "Cancel".

# **3A. MARKETPLACE TRADING AND CONSENT RULES (NEW, v2)**

> **NEW** Status: design only. UNVERIFIED. Table names below are proposals. First do a read-only audit of the existing marketplace, listings, and inventory code. Reuse what works.

### **Rules**

1.  Trade owned items only. Listing screen shows the lister's own inventory. Offer screen shows the offerer's own inventory.

2.  Swap. Item X leaves A's inventory and appears in B's inventory. Item Y leaves B's inventory and appears in A's inventory.

3.  Swap is one database transaction in backend code. Both users must confirm first. If any step fails: roll back. Nothing moves.

4.  Lock items. Item status: Available, Listed, In trade, Transferred. One item = one active listing or offer.

5.  Listing type: Sell, Trade, or Both.

6.  Item NOT in lister's inventory (a service, or a specific item they do not own): allowed only for Trade or Both. Sell only = blocked with a clear message.

7.  Consent form before saving a not-owned listing. Fields: the item or service, how the seller will provide it, "I agree" statement. Store: user, listing, wording version, entered text, time.

8.  Tell other users. Badge on listing card: "Not in seller's inventory. Seller consent on file." Buyer must tick an acknowledgement before sending an offer. Store it with the offer.

9.  Old rules still apply: Holder verifies identity first. Automatic listing screen runs on every listing. Holder appeal path for blocks. Chat is transaction-scoped and not read by AI. No payments, no shipping, no dispute mediation.

10. Not-owned completion (PROPOSED, ask me first): buyer's offered item moves to seller only after buyer confirms delivery. Physical item received = new inventory record for buyer. Service = completed-service record.

### **DB-4 (proposed)**

- Inventory item: add status and "how obtained" (added / received by trade).

- Listings: listing type, linked inventory item OR not-owned description, status.

- Listing consents: never edited. Offers: offered items, acknowledgement, both confirmations. Ownership transfers: never edited.

- Inspect existing schema and naming before choosing names. Dev database only.

### **Must-pass tests (caveman)**

> T1 owned item + Sell -\> published, item = Listed
>
> T2 not-owned + Sell only -\> blocked, nothing saved
>
> T3 not-owned + Trade, cancel -\> nothing saved
>
> T4 not-owned + Trade/Both, agree -\> consent saved, badge shown
>
> T5 buyer opens not-owned listing -\> acknowledgement required
>
> T6 offer picker -\> only buyer's own items
>
> T7 both confirm swap -\> X only in B, Y only in A, record saved
>
> T8 force failure mid-swap -\> both inventories unchanged
>
> T9 item already Listed/In trade -\> blocked
>
> T10 two swaps on one listing -\> only one succeeds
>
> T11 unverified user -\> cannot list or offer

*Report each test as EXECUTED-VERIFIED, REVIEWED, or UNVERIFIED.*

### **Open questions for Alord (ask one at a time, only if blocked)**

- Does R2 mean: listed items come from own inventory, and after a trade each item sits in the other user's inventory?

- Is the not-owned completion rule (rule 10) OK?

- One item per side, or many?

- How is a Sell confirmed, since there are no payments in the app?

# **4. DATASETS**

Folder (my PC): C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-ai\datasets

Nine subfolders:

1.  Anime Character Database (July 2025)

2.  Anime Character Traits Dataset

3.  anime2clothing-master

4.  Anime-Planet Character Recommendation

5.  fashionpedia

6.  labels (my own, 28 Oct)

7.  MyAnimeList Character Dataset

8.  train2020

9.  Yet-Another-Anime-Segmenter-main

Rules:

- **Before using any folder:** open it, read its README and LICENSE, count files, note format. Write what you found. Do not guess what is inside from the name.

- Possible uses (UNVERIFIED until you check): character lookup and ranking (folders 1, 2, 4, 7), clothing/piece detection (3, 5, 8, 9), my own labels (6).

- **Check each license** before use in a thesis or app. Report any that block use.

- These are for lookup and evaluation. Do not copy large raw data into git. Do not push the datasets.

- Open question I still need to answer: where the 1,406 photos came from and if I may use them. Ask me. Do not assume.

- Evaluation: use the data to measure the AI (accuracy of piece detection, ranking quality). Compare against a simple baseline. My thesis needs numbers, not claims.

# **5. HOW TO TALK TO ME**

- Simple, plain words. Short sentences. Explain any new term once.

- Steps for screens and menus: name the exact place ("tap the Profile tab, bottom right, then Appearance Hub"). No vague "go to settings".

- **Code: always give the FULL file.** Never snippets, never diffs. Give the exact file path. Say: create, or replace whole file.

- Commands: say which folder, which terminal, the exact command, what success looks like, what to do if it fails.

- Tag every claim:

  - EXECUTED-VERIFIED = you ran it and saw the result

  - REVIEWED = you read the code only

  - UNVERIFIED = not checked

- Never say "done" or "works" without a tag and evidence.

- One question at a time, only if blocked. Otherwise pick a sensible default, say it, and go.

# **6. CAVEMAN RULE (WHEN YOU WRITE A PROMPT)**

When you write a prompt for another agent, tool, Canva, or Gemini:

- Short. Blunt. Plain. No fluff, no politeness, no long background.

- One job per prompt.

- Fragments are fine. Lists over paragraphs.

- Say what to do, what not to do, what output looks like.

- Put hard rules at top.

Example:

> JOB: read image. list pieces.
>
> OUTPUT: JSON. piece, color name, confidence 0-1.
>
> DO NOT: guess brand. invent piece.
>
> UNSURE: say "unsure".

# **7. REPORTING (MOST IMPORTANT FOR BACKUP)**

My tokens can run out any time. Reports are my save file.

**Rule: write a report at the end of EVERY working session, and after EVERY finished milestone. Do not wait for me to ask. If you think tokens are low, write the report NOW.**

Where:

- docs/reports/SESSION-YYYY-MM-DD-HHMM.md (new file each time, Asia/Manila time)

- docs/HANDOFF.md (overwrite every time: always the latest state)

- Add one entry to CHANGELOG.md (newest on top)

Report template (use exactly):

> \# SESSION REPORT - \<date time Asia/Manila\>
>
> Branch: \<name\> Last commit: \<hash\> Pushed: yes/no
>
> \## GOAL THIS SESSION
>
> \<one sentence\>
>
> \## DONE
>
> \- \<item\> \[EXECUTED-VERIFIED / REVIEWED\]
>
> \## NOT DONE / BROKEN
>
> \- \<item\> - why
>
> \## FILES CHANGED
>
> \- \<path\> - what changed
>
> \## PROOF
>
> \- \<command run\> -\> \<result\>
>
> \## UNVERIFIED (I did not test)
>
> \- \<item\>
>
> \## DECISIONS MADE
>
> \- \<decision\> - reason
>
> \## OPEN QUESTIONS FOR ALORD
>
> \- \<question\>
>
> \## WHERE WE LEFT OFF
>
> \<exact file, exact function, exact step\>
>
> \## NEXT 3 STEPS
>
> 1\.
>
> 2\.
>
> 3\.
>
> \## RESUME PROMPT (caveman, copy-paste for next session)
>
> \<short prompt a fresh agent can use to continue\>

Also:

- Plain words. Anyone reading it cold must understand it.

- Never claim something works if it is not tagged EXECUTED-VERIFIED.

- Commit small and often. Commit message says what and why.

- Never delete or force-push without asking me.

# **8. START OF EVERY SESSION**

1.  Read docs/HANDOFF.md and the newest file in docs/reports/.

2.  Say in 5 lines: where we left off, what is broken, what is next.

3.  Check git branch and uncommitted changes. Report them.

4.  Ask me only if blocked. Otherwise start the next priority from Section 2.

# **9. END OF EVERY SESSION**

1.  Run the type check. Report the error count against the baseline.

2.  Write the report (Section 7).

3.  Show me where the report files are.

> **Revision log.** v1: original. v2 (Nov 12, 2026): added marketplace trading note in Section 2, Priority item 2b, ownership and not-owned rules in Section 3, new Section 3A, consent form UI rule. Nothing from v1 removed.
