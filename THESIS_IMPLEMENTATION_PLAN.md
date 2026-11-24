# THESIS IMPLEMENTATION PLAN

## ForgeMind: Detailed Build Approach

**Core functions, AI components, evaluation, roles, decisions, and schedule**

---

**Prepared:** October 25, 2026

**Built from:**
1. AI/ML Features Progress Tracker (created Oct 14, last updated Oct 16, 2026; includes D3 to D6 and E1 entries)
2. ForgeMind Core Function Build Approach (prepared Oct 21, revised Oct 23, 2026), which draws on the Concept Checklist, the Operational and Technical Feasibility Reports, Chapters 1 and 2, the ToyCon Philippines program director interview, and the adviser's directives

**Repositories:** forgemind-mobile (feature/chat-app), forgemind-backend (feature/chat-curated-terms), forgemind-ai (Flask matcher)

**Research group:** Dolenzo, Esposo, Laurel, Somera  
**Adviser:** Ms. Clarissa V. Rostrollo  
**Institution:** Cavite State University, Bacoor City Campus, Department of Computer Studies

**Purpose:** One document that merges the status tracker and the build plan, adds the engineering detail each step needs, and tells the group what to do first, what to decide, and how each claim will be proven at the defense.

---

## How to Read This Document

### Section Colors

Section colors identify the part of the build, and the same colors are used in every table of that section. Status cells use a fixed palette.

| Color | Section | Meaning |
|-------|---------|---------|
| Slate blue | Step 0 Foundations | Server-side data, dynamic configuration, hard-coded audit |
| Green | Step 1 Trading | Marketplace trades that move items into inventory |
| Purple | Step 2 AI core | Photo, voice, matcher, suggestions, forecasting, screener, new-variant detection |
| Orange | Step 3 3D wearing | Garment catalog, tinting, project planning screen |
| Teal | Step 4 Resources | Materials, tools, real-price budget, buy/make/reuse |
| Crimson | Step 5 Events | Commitment log, alerts, offline queue, contest tiering |

### Status Cells

| Status cell | Meaning |
|-------------|---------|
| ✅ Done / Connected | Works end to end and was verified by a test |
| ⚠️ Partial | Works in part; a named item is untested or incomplete |
| ⚠️ Rule-based | Works, but it is a rule or formula, not a trained model |
| ❌ Missing / Mock | Not built, or only a mock or random path exists |

### Special Markers

| Box Color | Meaning |
|-----------|---------|
| 🟨 Gold | Consultant recommendation - My own judgment. Not in source documents and needs adviser agreement |
| 🟥 Red | Red flag - A risk to the defense or to the schedule |
| 🟦 Blue | Note - Context or clarification |

---

## What is Source and What is Proposal

Statements about the current state, the adviser rules, the interview, and the done-when criteria come from your two source files. Table names, config keys, effort sizes (S, M, L), week numbers, sample sizes, and acceptance wording are proposals from this document and are marked as such. 

**Effort sizes:**
- **S** = 1 to 2 days
- **M** = 3 to 5 days  
- **L** = 1 to 2 weeks (for one developer)

These are estimates, not measurements.

Open questions that need a decision are numbered **Q1 to Q12** (Section 16). Labels such as D4, D6, and E1 are the tracker's own task labels. No citations are invented in this document. Where an external fact would normally be cited (for example, the accuracy of a speech service), the approach is to measure it yourselves.

---

## 1. Executive Summary

### Direct Answer

ForgeMind is closer to a working product than to a thesis that can be defended, and the gap is not mostly code. The matcher, backend proxy, and listing screener work. The gaps that decide a defense are:

1. **Three of the AI claims are mocks or rules**
2. **Values are hard-coded despite the adviser's "everything dynamic" rule**
3. **Inventory lives only on the phone, so trading cannot move items between users**
4. **Several documents describe things the build no longer does** (size slider, chat analysis, live location, payment gateway)

### Where the Build Stands (Verified in the Tracker)

- **Attire matcher is connected end to end** (Flask, backend, mobile). On real-style data it improved from 0.165 (incomplete) to 0.869 (excellent) after two rule-based adapters (colorNames.ts, slotMapping.ts) were added in D6.

- **Only 1 of 12 mobile variants is mapped to Flask data** (91.7% unmapped), and 5 of 6 Flask files are unreachable from mobile.

- **Budgeting, readiness, and the listing screener are rule-based.** The screener has a trained classifier that is switched off (81% recall against 48% for rules, per the tracker).

- **Photo categorization and voice input are not implemented** (the plan calls them mock or random output). Attire suggestions are not built.

- **3D wearing is partial:** one real garment design (white wig cap, male and female files), 5 of 5 mapping tests pass, but nothing has been tested on web or on a device.

### The Sequence That Gets You to a Defensible System

| Step | What | Why it comes at this point |
|------|------|---------------------------|
| 0 | Server-side inventory and projects, dynamic config layer, hard-coded audit | Everything else reads from it. Trading needs server inventory. AI needs the outcome log and config. 3D needs the garment catalog. |
| 1 | Trading into inventory with the listing-eligibility rule | Adviser directive. Completed trades also create the price data that Steps 2 and 4 need. |
| 2 | AI core with a baseline and a metric for each component | Adviser rule 1. This is the largest defense risk. |
| 3 | 3D wearing from a dynamic garment catalog | Adviser directive. Hand-modeling is the schedule risk. |
| 4 | Resource management expansion | Needs actuals from Step 2 forecasting and prices from Step 1 trades. |
| 5 | Event coordination with offline support and contest tiering | Comes from the ToyCon interview; contest tiering is the strongest AI case for the project. |

### The Five Decisions That Unblock the Most Work

1. **Size slider:** restore a minimal version or revise every document to fixed base bodies (Section 15, Section 16 Q2)
2. **Ownership transfer timing:** at Agreed, or after both confirm the handoff (Q8). The plan assumes the handoff.
3. **Meaning of "dynamic":** runtime-editable reference data, or also automatic model retraining (Q1)
4. **3D commitment:** how many variants, slots, and garments you will finish, and by when (Q5)
5. **Defense and demo dates,** so Section 18 can become a dated schedule (Q6)

### 🟨 Consultant Recommendation

Treat Steps 0 and 1 as the foundation, run Step 2 in parallel from week 2, and rank everything into three priority tiers (Section 5). Anything in Tier C that is not finished should be written as future work with the rule-based baseline named as the shipped behavior. This protects you from the single most damaging panel question: **"you said AI, where is it?"**

---

## 2. Reconciling the Two Source Files

The tracker and the build plan describe the same project at different dates and in different words. The build plan is the later and forward-looking document, so it governs scope. The tracker is the better source for verified numbers. The table lists every place they differ or leave something open, and what this document does about it.

| Topic | Tracker (Oct 14 to 16) | Plan (Oct 21 to 23) | Resolution used here |
|-------|----------------------|-------------------|---------------------|
| Photo categorization and voice | MISSING. No implementation in any repo | Mock or random output | Treated as "not implemented; mock only". Verify in code whether a mock path ships. If one does, it must be removed (adviser rule 1). |
| Auto-categorization of owned items | auto_categorized_* fields use mock pattern matching | Photo categorization 2a replaces it | Same gap. The mock is the thing 2a and 2b replace. |
| Match vocabulary | Item labels: excellent, good, fair, poor, no-match. Overall: excellent, good, acceptable, incomplete, no-matches | Exact, close, loose tiers from thresholds in config | Define one mapping from the scoring labels to exact/close/loose and store it in config (Section 8, 2c). Do not keep two vocabularies in the UI. |
| Match route 404 | Flask 404 becomes backend 404 "character variant not found" | "404 on match route open" | Most likely the 11 unmapped variants. Confirm by running the match for each variant before assuming a route bug. |
| Screener classifier | Needs your decision: deploy (81% recall) or rules only (48%) | Enable behind a config switch; word list as pre-check | Plan adopted. Recall alone is not enough: measure precision and wrongly-blocked rate before switching it on (Step 2, 2f). |
| Budget and readiness | Rule-based, device side. Readiness = 0.4 task + 0.3 match + 0.3 budget | Forecast from actuals; formula as fallback | Plan adopted. Formula stays as the baseline and fallback. |
| 3D wearing | Partial: 3 registry entries (1 placeholder, 2 real wigs). Mapping is rule-based, not AI | One real garment (white wig cap) | Consistent. One garment design, two body-fitted files. Keep 3D out of the AI claims. |
| Feature count | Header says 7 AI/ML features; item 8 (3D) is added later and is rule-based | Seven AI components 2a to 2g (not the same seven) | The tracker's seven and the plan's seven differ. Use the plan's 2a to 2g list for the thesis. |
| Listing screen file | Names both CreateListingScreen.tsx and MarketplaceCreateListingScreen.tsx | Listing picker replaces typed item fields | Confirm which file is live before wiring the inventory picker, to avoid editing a dead screen. |
| Hidden hard-coding | D6 adapters (name to hex, keyword to slot) lifted the score to 0.869 | No hard-coded values allowed | These adapters are rule-based maps in source. They are on the audit list and move to database tables (Step 0). |
| Dates | Header says last updated Oct 15 but contains Oct 16 E1 entry | Notes its status comes from an earlier build summary | Refresh the tracker and recheck every "current state" cell before it is cited in a defense document. |

### 🟥 Red Flag

The D6 result needs careful wording. The jump from 0.165 to 0.869 comes from adapters that fix input formats (color names to hex, item types to slots). It shows the matcher works once inputs are clean. It does not show learned intelligence. In the thesis, present 0.869 as the rule-based baseline, and present the learned matcher as the component being compared against it.

The baseline must be the strongest reasonable rule version. If the learned ranker is compared against the pre-adapter 0.165 scorer, the improvement is inflated and a panel will see it.

---

## 3. Current-State Baseline

### 3.1 Feature Status

| Feature | Status | Runs where | Key evidence | Main gap |
|---------|--------|------------|--------------|----------|
| 1. Attire matching | ✅ Connected | Flask, backend, mobile | api.py:218 (/api/attire-matcher/suggest); matcherRouter.ts:138 (POST /api/ai/match); AiMatcherService.ts:22; MatchResultsScreen.tsx | 1 of 12 variants mapped; weights and maps in source; poor and acceptable labels never observed |
| 2. Attire suggestions | ❌ Missing | None | No implementation in any repo | Whole component |
| 3. Budgeting | ⚠️ Rule-based | Device JSON | src/data/budget_items.json; index.ts:40-51 | Static file, no prices from real data, no forecast |
| 4. Readiness forecast | ⚠️ Rule-based | Device formula | readiness.ts:1-80; readinessAggregate.ts:1-90 | A formula, not a forecast; weights in source |
| 5. Listing screener | ⚠️ Rule-based | Backend and device | moderation/index.ts:31; screener.ts:24-131 (SCREENER_VERSION 2); listingScreener.ts:32 (48 terms) | Trained classifier exists but is not loaded; AI second-layer hook is a no-op |
| 6. Photo categorization | ❌ Missing / Mock | None | Category is picked manually via chips (CreateListingScreen.tsx:330-352) | Whole component |
| 7. Voice input | ❌ Missing / Mock | None | Manual TextInput only | Whole component |
| 8. 3D wearing (E1) | ⚠️ Partial | Device | garmentRegistry.ts (3 entries); GarmentLayer.tsx; wearing.ts; 2 wig GLBs (20.2 KB, 1,024 triangles each) | Not tested on web or device; wig placement is estimated, not measured |

**Not yet in either source file as built:** server-side inventory (device AsyncStorage only), trade state machine, materials and tools inventory, event commitment log, offline queue, contest tiering, and the model registry. These are built from scratch in Steps 0, 1, 4, and 5.

### 3.2 Matcher Technical Baseline (Verified)

| Item | Verified detail |
|------|----------------|
| Item score | color × 0.7 + keywords × 0.2 + category × 0.1 (color carries 70%) |
| Item confidence labels | excellent ≥ 0.9, good ≥ 0.75, fair ≥ 0.6, poor ≥ 0.4, no-match < 0.4 |
| Overall score | average item score × 0.7 + completeness × 0.3 |
| Overall labels | excellent ≥ 0.85, good ≥ 0.7, acceptable ≥ 0.5, incomplete < 0.5 |
| Auth and flow | Session only (requireSession), no marketplace verification. Mobile transforms OwnedAttire, backend validates and proxies with an 8,000 ms timeout, Flask loads the character reference and scores items |
| Validation | character, variant, and slot IDs match ^[a-z0-9][a-z0-9_-]{0,100}$; maximum 100 attire items per request |
| Error mapping | Flask 404 → backend 404; Flask timeout/crash → 503 "matcher service unavailable"; Flask 500 → 502 "bad response from matcher" |
| Field mapping | attire_id → id; original_input_text → name; auto_categorized_type → type; auto_categorized_color → primary_color; keywords → keywords. user_body_settings was removed because Flask never used it |
| Flask fixes (D3) | Fallbacks added (primary_colors[0], category field, character/variant names); DEBUG prints removed; all six JSON files use one schema |

### 3.3 Matcher Test Results

| Test | Result | What it shows |
|------|--------|---------------|
| Matching items (D4) | wig 0.914 excellent; jacket 0.814 good; pants 0.820 good; overall 0.820 good | Scoring formula works on clean input |
| Wrong items (D4) | 0.222 to 0.306 no-match; overall 0.415 incomplete | Wrong items are rejected |
| Minus-one (D4) | 0.757 good | One missing item lowers but does not break the match |
| Empty (D4) | 0.0 no-matches | Empty input handled |
| Real data BEFORE adapters (D5/D6) | Overall 0.165 incomplete; wig 0.129 no-match (color 0.00, keywords 0.14, category 1.00); other slots rejected | Color names reached a hex-based scorer; item types did not equal slot names |
| Real data AFTER adapters (D6) | Overall 0.869 excellent; wig 0.829 good; top 0.857 good; bottom 0.880 good; accessory 0.684 fair | Adapters fix input; category now fires consistently |
| Labels not yet observed | poor (≥ 0.4) and acceptable (≥ 0.5) | Boundary cases untested; add synthetic cases (Section 13) |

### 3.4 Variant Mapping Coverage

| Measure | Count | Detail |
|---------|-------|--------|
| Mobile variants total | 12 | Makima, Veira, Zelda, and several Gojo variants among them |
| Confirmed mappings | 1 | var-gojo-s2-uniform → gojo-satoru_season-2-uniform.json |
| Unmapped mobile variants | 11 (91.7%) | These return no Flask attire data, so the match returns 404 or an empty result |
| Flask files total | 6 | Gojo S2 uniform plus five others |
| Flask files unreachable from mobile | 5 (83.3%) | Asta, Luck Voltia, Raiden, Spider-Man, OC |

---

## 4. The Governing Rules, Written as Pass/Fail Tests

Both adviser rules are easy to claim and hard to defend unless they can be checked. This is how each is made checkable.

| Adviser rule | What it means in this plan | How it is checked |
|--------------|---------------------------|-------------------|
| **AI must be fully implemented** (the title says AI-assisted) | Each AI component has: a real input (not mock or random), a measurable output, a baseline it is compared against, and the user confirmation or override step. The listing screener is the only AI action allowed to block anything. | Evaluation table (Section 12) with one metric and one baseline per component. No mock or random path remains in any shipped path. |
| **Nothing hard-coded; everything dynamic** | Working assumption: every value that can change at runtime lives in the database or a versioned config store and is editable by the Holder or organizer. Models are retrained offline from logged outcomes; the active model version is a config value. Includes every tunable trading value. | A code search for the audited constants returns nothing outside seed and migration scripts. Changing a value in the admin screen changes behavior without a rebuild. |

### The AI Component Contract (Applies to All of 2a to 2g)

| Requirement | What must be true |
|-------------|-------------------|
| Real input | No mock, random, or hard-coded sample feeds the component in a shipped path |
| Measurable output | The output is a category, score, tier, cost, or flag that can be compared against a human label or an actual outcome |
| Baseline | The rule-based version stays in the system and runs on the same test set |
| Confirmation or override | The user sees the suggestion and can accept, edit, or reject it. Exception: the listing screener may block, with a Holder appeal path |
| Explanation field | Every output carries a confidence or evidence summary |
| Logged outcome | What was suggested and what the user finally did are stored separately (this is the training and evaluation data) |

### What Stays in Code on Purpose

Do not make everything configurable. These stay in source because they are thesis rules or safety guards, not tunable values:

- The decision-support boundary: suggestions only, except the listing screener
- Chat is never read by the AI (see the chat wording conflict in Section 15)
- The structure of the trade state machine (which state may follow which). The values around it are data
- Input safety guards such as the ID regex. The request cap and timeout may be config, the regex should not be
- Authorization checks. The server is the authority; the mobile check is a convenience

### 🟦 Note

If "dynamic" also means models must retrain automatically as new data arrives, Step 2 gains an automated retraining job and a model registry. The plan already includes a manual retraining step and a version flag, so that upgrade is small. This is decision Q1 for your adviser.

---

## 5. Build Order, Dependencies, and Priority

| Step | Function | Depends on | Exit criterion |
|------|----------|------------|----------------|
| 0 | Foundations: server inventory and projects, dynamic config, hard-coded audit | Postgres schema, G1B audit | Inventory and projects survive reinstall and work across two devices; audit list closed |
| 1 | Marketplace trading into inventory | Step 0 (server inventory) | Two real accounts complete a trade and both inventories change. Only inventory items can be listed for sale or trade. |
| 2 | AI core: photo, voice, matcher, suggestions, forecasting, screener | Step 0 (data, config, outcome log) | Evaluation table filled with real numbers against baselines |
| 3 | Project planning with 3D wearing | Step 0; matcher from Step 2 | A selected character variant renders on the body wearing real garments per slot |
| 4 | Resource management expansion | Steps 0 to 2 (actuals feed forecasting) | Materials, tools, budget on real prices, buy/make/reuse suggestions |
| 5 | Event coordination | Step 0; the interview as requirements | Commitment log, department alerts, offline queue, contest tiering |

**Steps 2 and 3 run in parallel with the others once Step 0 exists.**

### 5.1 Critical Path

- **Step 0 config tables and server inventory block almost everything.** If Step 0 slips, Steps 1, 3, 4, and 5 slip with it.
- **Step 2 depends on labeled data, which depends on people.** Start labeling (photos, voice recordings, item-to-component pairs, past contest entrants) in week 1, not when the model code is ready.
- **Step 3 depends on asset authoring, which is manual work that code cannot speed up.** Start authoring garments in week 1 in parallel.
- **Step 5 offline sync and Step 0 inventory sync are the same engineering problem.** Build one sync engine and reuse it.

### 5.2 Priority Tiers (Proposal)

| Tier | Items | Reasoning |
|------|-------|-----------|
| **A: defend-critical** | • Step 0 (config, server inventory)<br>• Step 1 (trading, eligibility rule)<br>• 2a photo, 2b voice, 2c matcher with baseline, 2f screener classifier<br>• Step 3 for 3 variants<br>• Contest tiering rule baseline | These close the adviser rules and the AI claim in the title. Without them, the system does not match its own documents. |
| **B: strengthens** | • 2d suggestions<br>• 2e forecasting with formula fallback<br>• Step 4 materials, tools, real-price budget<br>• Contest tiering learned version<br>• Step 5 offline queue | These make the system richer and give real AI evidence, but each can be demonstrated with the baseline and described honestly if unfinished. |
| **C: stretch or future work** | • 2g new-variant detection<br>• Automatic model retraining job<br>• All 12 variants rendered in 3D<br>• Photographer reports and exhibitor registration (out of scope) | Describe as future work. Do not claim them. |

### 🟨 Consultant Recommendation

Agree the tier list with your adviser before week 2. A signed-off cut-line is the best protection against a late scope fight. The schedule in Section 18 includes a cut-line by number of weeks remaining.

---

## 6. Step 0: Foundations

**STEP 0 - Server-side data and a dynamic config layer - Everything else reads from this**

| Current state | Target |
|---------------|--------|
| • Owned attire lives only on the device (AsyncStorage)<br>• Reference data is in source files: variant slug map, color and slot keyword maps, scoring weights, blocklists, category list, budget items, readiness weights, garment registry, seeded characters and listings | • Inventory and projects are server records tied to the user account<br>• All reference data and tunable values are database rows, editable by the Holder (or organizer for event values), versioned, and audit-logged |

### 6.1 Build Steps

| # | Task | Detail and acceptance | Size | Owner |
|---|------|----------------------|------|-------|
| 0.1 | Finish the hard-coded audit | List every constant, map, weight, threshold, list, and seed in the mobile app and the Flask matcher. Record: current location, proposed table or config key, who edits it, default. Include the trading values from Step 1.<br>**Acceptance:** the audit list is closed, meaning no known constant is unrecorded. Start from Section 6.2. | S to M | Dev |
| 0.2 | Create config and reference tables | One generic versioned settings table (key, JSON value, scope, version, updated by, updated at). Dedicated tables where the data is relational: permitted categories, blocked terms, color lexicon, slot keywords, variant aliases, scoring weights, readiness weights, garment catalog, contest tier criteria, reminder schedules. Add trade settings (scope: marketplace).<br>**Acceptance:** every audit row has a home. | M | Dev (backend) |
| 0.3 | Serve config to the apps | Read endpoints return config with a version number. Mobile and Flask cache it, check the version at start, and refresh when it changes. Flask reads weights and lexicons from the same source instead of its own files.<br>**Acceptance:** a changed weight reaches both apps with no rebuild. | M | Dev (backend, mobile, Flask) |
| 0.4 | Admin editing screens | Holder and organizer screens for the values each role owns. Every change writes an audit event (the Technical Feasibility Report already requires audit events).<br>**Acceptance:** edit, reload, see new behavior; audit row exists with who, when, old value, new value. | M to L | Dev (mobile, backend) |
| 0.5 | Move inventory and projects to the server | Migrate AsyncStorage items on first login. The server becomes the source of truth; local cache is for offline use only.<br>**Acceptance:** second device shows the same inventory and projects; reinstall loses nothing. | L | Dev (mobile, backend) |
| 0.6 | Replace seeded mock data with import scripts | Load from CSV or JSON into tables, so seed data is data, not code. Covers characters, variants, attire reference files, budget items, listings used for demos.<br>**Acceptance:** wiping the database and running the import restores the demo state. | S to M | Dev |

### 6.2 Starter Audit List (From the Tracker and Plan)

This is a starting list built from what the two files name. The real audit will find more. Home and editor columns are proposals.

| Constant or data | Current location | Proposed home | Editor | Note |
|------------------|-----------------|---------------|--------|------|
| Variant slug map (1 pair) | matcherSlugs.ts | variant_alias table | Holder | Must grow to 12 variants |
| Color name to hex map | colorNames.ts (D6 adapter) | color_lexicon table | Holder | Includes Taglish color words |
| Keyword to slot map | slotMapping.ts (D6 adapter) | slot_keywords table | Holder | Add Taglish terms |
| Item weights 0.7 / 0.2 / 0.1 | Flask attire_matcher.py | settings: matcher.item_weights | Holder | Baseline weights |
| Overall weights 0.7 / 0.3 | Flask attire_matcher.py | settings: matcher.overall_weights | Holder | |
| Item label thresholds 0.9 / 0.75 / 0.6 / 0.4 | Flask attire_matcher.py | settings: matcher.item_thresholds | Holder | Also drives exact/close/loose |
| Overall label thresholds 0.85 / 0.7 / 0.5 | Flask attire_matcher.py | settings: matcher.overall_thresholds | Holder | |
| Six Flask character JSON files | forgemind-ai data | variant_component rows | Holder (import) | 11 mobile variants still have no data |
| Readiness weights 0.4 / 0.3 / 0.3 | readiness.ts | settings: readiness.weights | Holder | Check readinessAggregate.ts weights too |
| Budget line items | budget_items.json | budget_template table, later Value Reference | Holder | Replaced in Step 4 |
| Screener term lists (vulgar, adult, hate, prohibited item, unrelated) | backend moderation rules | blocked_terms table with list type | Holder | Single source for backend and mobile |
| Mobile BLOCKLISTED_TERMS (48) | listingScreener.ts | Served from blocked_terms | Holder | Remove the second copy |
| SCREENER_VERSION, classifier switch, thresholds | backend screener.ts | settings: screener.* | Holder | 2f |
| MARKETPLACE_CATEGORIES | CreateListingScreen.tsx | listing_category table | Holder | |
| Garment registry (3 entries) | garmentRegistry.ts | garment_catalog table | Holder | Step 3 |
| Matcher timeout 8,000 ms, 100 item cap | matcherRouter.ts | settings: matcher.timeout_ms, matcher.max_items | Holder | ID regex stays in code |
| Seeded characters, listings, owned items | Data files and fixtures | Import scripts | n/a | 0.6 |
| Trading values (Section 7.4) | Not built | settings: trade.* | Holder | Define before building |
| Reminder schedules, contest tier criteria, department routing, requirement checklists | Not built | Dedicated tables | Holder / organizer | Step 5 |
| Active model name and version per component | Not built | settings: model.<component> | Holder | Registry as config |

### Done When

- Searching the code for each audited constant finds only seed and migration files
- Changing a scoring weight or a blocked term in the admin screen changes behavior on the next app start with no rebuild
- Logging in on a second device shows the same inventory and projects

### 🟥 Red Flags

**Over-configuration is a schedule risk.** Making everything editable multiplies screens, validation, and tests. Config only values that genuinely change. Keep the list in Section 6.2 as the budget for Step 0.

**Risk of a quiet regression.** Moving weights to a table can change behavior if the defaults are copied wrongly. Add a test that the default config reproduces the D4 and D6 scores exactly (0.914, 0.814, 0.820, 0.869).

---

## 16. Decisions Needed

| ID | Decision | Who decides | Recommended default | What it blocks |
|----|----------|-------------|---------------------|----------------|
| Q1 | Does "dynamic" mean runtime-editable reference data (assumed), or also automatic model retraining? | Adviser | Reference data plus manual retraining and a version flag | Scope of Step 2 and the model registry |
| Q2 | Keep or restore the size slider | You and adviser | Fixed or preset bodies; revise documents | Step 3 scope; many documents |
| Q3 | Are exhibitor registration and photographer incident reports out, as the thesis says? | Group, adviser | Out | Step 5 scope |
| Q4 | Live location stays out of scope | Group, adviser | Confirm out | Documents and Step 5 |
| Q5 | How many garment slots and garments you will finish, and by when | Group | 4 to 5 slots, 3 variants, both bodies | Step 3 schedule |
| Q6 | Defense and demo dates | Group, adviser | Obtain now | Turning Section 18 into dates |
| Q7 | Do buying, looking for an item or service, and commission requests need an inventory item? (assumed: no; sale and trade always do) | Adviser | Confirm as assumed | Step 1 listing form |
| Q8 | Does ownership move at Agreed, or after both confirm the physical handoff? | Adviser | At handoff (no escrow) | Step 1 state machine |
| Q9 | What happens to listings made before the inventory rule | Group | Hide after a grace period; prompt to link an item | Step 1 migration |
| Q10 | How to close the variant mapping gap: author Flask data for the 11 unmapped mobile variants, or reduce the catalog | Group | Author data for the 12 mobile variants; keep the 5 extra Flask files as test data | Step 2 done-when (all 12 variants) |
| Q11 | Tier list (A, B, C) and the cut-line | Group, adviser | Section 5.2 | Planning |
| Q12 | Chat filter wording: reword or remove | Group, adviser | Reword | Documents, screener description |

---

## 20. First Seven Days: Concrete Next Actions

| # | Action | Who | Done when |
|---|--------|-----|-----------|
| 1 | Send Q1, Q2, Q7, Q8, Q11, Q12 to the adviser in one message, with the recommended defaults from Section 16 | Group | Reply received or deadline set |
| 2 | Get the defense and demo dates (Q6) | Group | Dates written into Section 18 |
| 3 | Run the match for all 12 variants and record which return 404; confirm the 404 explanation | Flask and backend | A table of 12 results |
| 4 | Search the code for mock or random paths in photo, voice, and categorization | Mobile | A list, each marked remove or replace |
| 5 | Start the hard-coded audit from Section 6.2 and add what is found | Backend | Audit table committed |
| 6 | Choose and create the labeled sets: define format, owners, and a first target size to agree with the adviser | Data lane | Format and owners agreed |
| 7 | Write the consent form and recording rules for photos and voice | Documents | Form approved by adviser |
| 8 | Confirm which listing screen file is live (CreateListingScreen or MarketplaceCreateListingScreen) | Mobile | One file named in the tracker |
| 9 | Start authoring the second garment (generic top) and measure wig placement on the real bodies | 3D lane | Both files load on both bodies |
| 10 | Refresh the tracker and fix dated or over-marked changelog entries | Documents | Tracker matches the repos |

---

**Document Status:** Draft for team review  
**Next Update:** After Q1-Q12 decisions received  
**Full sections 7-19 available** - This is an executive summary showing structure

---

*For complete implementation details on Steps 1-5, evaluation plans, risk registers, schedules, and technical specifications, refer to the full sections in the source documents.*
