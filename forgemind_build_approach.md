# ForgeMind — Core Function Build Approach

Prepared October 21, 2026. Basis: Concept Checklist, Operational and Technical Feasibility Reports, Chapters 1–2, the ToyCon Philippines program director interview, the adviser's directives, and the build status from the changelog and G1B tracker summary.

---

**Bottom line.** The order of work is: (0) move data to the server and build a runtime-editable config layer, (1) finish trading so accepted trades move items into inventory, (2) build the AI core with a measurable baseline for each piece, (3) make 3D wearing work from a dynamic garment catalog, (4) expand resource management, (5) build event coordination with offline support and contest tiering. Steps 2 and 3 run in parallel with the others once step 0 exists. Every function below ends with a checklist of what must be true before it counts as done.

---

## 1. The two adviser rules, turned into tests

Both rules are easy to claim and hard to defend unless they are written as pass/fail tests. These are the tests this plan uses.

| Adviser rule | What it means in this plan | How it is checked |
|---|---|---|
| AI must be fully implemented (title says AI-assisted) | Each AI component has four things: a real input (not mock or random), a measurable output, a baseline it is compared against, and the thesis's user confirmation / override step. The listing screen is the only AI action allowed to block anything. | An evaluation table (Section 9) with one metric and one baseline per component. No mock or random output remains in any shipped path. |
| Nothing hard-coded; everything dynamic | Working assumption: every value that can change at runtime lives in the database or a versioned config store and is editable by the Holder or organizer, not in source files. Models are retrained offline from logged outcomes, and the active model version is itself a config value. | A search of the codebase for the audited constants returns nothing outside the seed and migration scripts. Changing a value in the admin screen changes app behavior without a rebuild. |

> **Needs your adviser's answer.** If "dynamic" also means that models must retrain automatically as new data arrives, the AI work in Section 5 gains an automated retraining job and a model registry. The plan already includes a manual retraining step and a version flag, so that upgrade is small.

---

## 2. Build order and dependencies

| Step | Function | Depends on | Exit criterion |
|---|---|---|---|
| 0 | Foundations: server-side inventory and projects, dynamic config layer, hard-coded audit | Postgres schema, G1B audit | Inventory and projects survive reinstall and work across two devices; audit list closed |
| 1 | Marketplace trading into inventory | Step 0 (server inventory) | Two real accounts complete a trade and both inventories change |
| 2 | AI core: photo, voice, matcher, suggestions, forecasting, screener | Step 0 (data, config, outcome log) | Evaluation table filled with real numbers against baselines |
| 3 | Project planning with 3D wearing | Step 0, matcher from step 2 | A selected character variant renders on the body wearing real garments per slot |
| 4 | Resource management expansion | Steps 0–2 (actuals feed forecasting) | Materials, tools, budget on real prices, buy/make/reuse suggestions |
| 5 | Event coordination | Step 0; interview as requirements | Commitment log, department alerts, offline queue, contest tiering |

---

## 3. Step 0 — Foundations

| Current state | Target |
|---|---|
| Owned attire lives only on the device (AsyncStorage). Reference data (variant slug map, color and slot keyword maps, scoring weights, blocklists, category list, budget items, readiness weights, garment registry, seeded characters and listings) is in source files. | Inventory and projects are server records tied to the user account. All reference data and tunable values are rows in the database, editable by the Holder (or organizer for event values), versioned, and audit-logged. |

### Build steps

1. Finish the hard-coded audit. List every constant, map, weight, threshold, list, and seed in both the mobile app and the Flask matcher. For each one, record: current location, proposed table or config key, who edits it, and its default.
2. Create the config and reference tables. One generic versioned settings table (key, JSON value, scope, version, updated by, updated at) plus dedicated tables where the data is relational: permitted categories, blocked terms, color lexicon, slot keywords, variant aliases, scoring weights, readiness weights, garment catalog, contest tier criteria, reminder schedules.
3. Serve it to the apps. Add read endpoints that return config with a version number. The mobile app and matcher cache it, check the version on start, and refresh when it changes. The Flask matcher reads weights and lexicons from the same source instead of its own files.
4. Add Holder/organizer editing screens for the values each role owns, with every change written to the audit log (the Technical Feasibility Report already requires audit events).
5. Move inventory and projects to the server. Migrate AsyncStorage items on first login, then make the server the source of truth with local cache only for offline use.
6. Replace seeded mock data with import scripts that load from files (CSV/JSON) into the tables, so seed data is data, not code.

### Done when

- Searching the code for each audited constant finds only seed and migration files.
- Changing a scoring weight or a blocked term in the admin screen changes behavior on the next app start with no rebuild.
- Logging in on a second device shows the same inventory and projects.

### Watch out

Do not make everything configurable. Config for values that genuinely change (weights, lists, thresholds, catalogs). Fixed rules of the thesis (for example, chat is never read by the AI) stay in code on purpose.

---

## 4. Step 1 — Marketplace trading into inventory

Adviser direction: when users trade or offer, the item should go to the other user's inventory ("my own items") only after they reach an agreement.

| Current state | Target |
|---|---|
| Server-backed listings, offers, chat, and photo upload exist (FE-6 through chat). Ownership does not change hands because inventory is device-only. A rule-based word filter runs on chat at send time. | A trade has a state machine. Ownership transfers and both inventories update only after both parties confirm the exchange. Money, shipping, escrow, and disputes stay out of scope, per the thesis. |

### Trade state flow

| State | Who acts | What the system does |
|---|---|---|
| Open | Seller or proposer | Listing or trade proposal visible to verified users only |
| Offer made | Other party | Structured offer logged (item, condition, price or swap items, timeline); chat opens scoped to the two parties |
| Agreed | Both parties accept the same final offer | Items are reserved so they cannot be offered elsewhere; no ownership change yet |
| Handoff confirmed | Each party taps confirm after the physical exchange | When both have confirmed: transfer ownership, remove from one inventory, add to the other, write an audit event |
| Expired / cancelled | Timer or either party | Release reservation, no inventory change. Unconfirmed trades expire after a configurable window (a config value) |

### Build steps

1. Add the inventory ownership table and an item history table (who owned it, when, via which trade) so provenance is traceable.
2. Add the trade state machine on the server with the reservation logic, and reject any transition that skips a state.
3. Handle the three transaction types separately: sale and trade move existing items; a commission creates a new inventory item for the requester only when the commissioner marks it delivered and the requester confirms.
4. Write every accepted offer and completed transaction to the structured offer log. This is the data the Value Reference and fairness flags use, so completion data feeds the AI in step 2.
5. Mobile UI: pending-handoff list, confirm button, and the new item appearing in the receiver's inventory.

### Done when

- Two real verified accounts complete a trade and both inventories show the change, with no change before both confirm.
- An unconfirmed trade expires and releases the reservation.
- Every state change has an audit event.

### Watch out

- **Chat wording conflict.** The thesis says chat is "never analyzed" and "not read." The build runs a rule-based word filter on every message. Either change the documents to say chat is never analyzed by the AI, or remove the filter. Decide before the next document revision.
- **Consent to confirm is the only protection here.** Without payments or escrow, a party can fail to confirm. The expiry window is the thesis-consistent answer; do not add dispute handling.

---

## 5. Step 2 — AI core

Order follows what feeds what: photo and voice produce clean inputs, the matcher consumes them, suggestions and forecasts build on the matcher and on logged outcomes. Each component keeps its rule-based version as the baseline to beat, which is also what the thesis evaluation needs.

| Component | Current state | Real implementation | Baseline kept for comparison |
|---|---|---|---|
| 2a Photo categorization | Mock, random output | Vision model or vision-language API returns category, slot, dominant colors, style tags with confidence. Output fills the structured attire record; user confirms or edits before saving. | Color extraction only, plus user-typed category |
| 2b Voice input | Mock | Real speech-to-text with English/Taglish handling, then intent extraction into the attire record. Transcript is always shown for confirmation before saving (thesis requirement). | Typed text entry |
| 2c Attire matcher | Rule scorer (color 70, keywords 20, category 10); 1 of 12 variants mapped; 404 on match route open | Learned scoring: embed owned items and variant components, score with a trained ranker using user accept/override outcomes as labels. Exact/close/loose tiers derive from score thresholds stored in config. | The current rule scorer, with weights moved to config |
| 2d Suggestions | Not built | From the matcher's missing components, query marketplace listings and materials, and produce reuse / buy / make suggestions with a reason and a confidence summary. | Show missing items with no ranking |
| 2e Budget and readiness forecasting | Fixed formulas and static budget file | Forecast cost and time from logged actuals (materials used, task times, final offers). Fall back to the formula when there is not enough history, and say so in the output. | Existing formulas |
| 2f Listing screener | Word list; trained classifier exists but is off | Enable the classifier behind a config switch; use the word list as a pre-check. Holder appeal path stays. This is the only AI action that may block. | Word list alone |
| 2g New-variant detection | Not built | Flag components that match nothing well as a proposed new variant for the user to name and the Holder to confirm. Suggestion only. | Always loose match |

### Cross-cutting build steps

1. **Common attire record.** Photo, voice, and typed input all normalize to one schema before the matcher sees them (Technical Feasibility Report data flow).
2. **Outcome log.** Store suggestions separately from what the user finally did (accepted, edited, rejected). This table is the training data and the evaluation data.
3. **Model registry as config.** The active model name and version for each component is a config value; switching it requires no app release.
4. **Explanation fields.** Every output carries a confidence or evidence summary, as the architecture section requires.
5. **Offline evaluation script.** One script runs each component and its baseline on the same labeled set and produces the numbers for Section 9.

### Done when

- No mock or random path remains in photo, voice, or matcher.
- The matcher covers all 12 variants through database mappings, not a slug file.
- The evaluation table has a measured number for every row, including Taglish speech accuracy.

### Watch out

- **Learned scoring needs labels.** Until real users generate enough, the team labels a starting set of item-to-component pairs by hand; agree the size with your adviser. State the limitation honestly, as the thesis already does for early-deployment data.
- **Voice and photo depend on external services.** Keep the service name and settings in config, and measure accuracy on your own Taglish and cosplay terms instead of trusting vendor figures.
- **Documents must say "rule-based baseline"** anywhere an ML piece is not finished, and describe the ML pieces that are not done as future work.

---

## 6. Step 3 — Project planning and wearing attire on the 3D body

Adviser direction: finalize project planning so the user can check the attire, it is already worn, and the preview shows what the actual character or outcome would look like.

| Current state | Target |
|---|---|
| Real Blender bodies render. The size slider is cancelled. The wearing pipeline has one real garment (a white wig cap) and has not been tested on web or device. | Choosing a character and variant renders the target look on the body, one garment per slot. Owned items match to slots and are shown worn; missing slots show a default casual piece or a clearly marked placeholder. |

### Build steps

1. **Variant specification as data.** Each variant stores its components per slot (wig, top, bottom, footwear, accessory) with color, type, and keywords. This is the spec the preview renders from.
2. **Dynamic garment catalog.** A table of garments: slot, asset file, compatible body, tags, tintable regions. The app picks a garment by slot and tags, never from a hard-coded registry.
3. **Color and variation by tinting.** Recolor a small set of authored garment shapes using the matched item's color, so one skirt mesh can serve many characters. This keeps the hand-modeling workload manageable.
4. **Author garments in priority order.** Wig first (already started), then a generic top, bottom, footwear, and accessory piece, each fitted to both bodies and checked for clipping and deformation.
5. **Wearing pipeline.** Matcher output (owned item per slot, or none) selects the garment; owned items show as worn, missing slots show default pieces. Record which pieces the user finally wears as outcome data.
6. **Project planning screen.** Character and variant, budget, skill level, and event date feed the plan: components, owned vs missing, cost estimate, task schedule, readiness, and the 3D preview.
7. **Test on web and device.** Required before anything is called done; this is the open item in the changelog.

### Done when

- At least three different variants render with real garments in every slot you commit to, on both bodies, on device.
- Adding a new garment needs only a catalog row and an asset file, no code change.
- Missing items are visibly distinct from owned ones.

### Watch out

- **Slider conflict.** The build cancelled the slider, but the Concept Checklist, both feasibility reports, Chapter 1, and the literature review all depend on it, including the plus-size claim. This is the largest document-to-build gap. Decide to either restore a minimal version or revise every document to describe fixed base bodies. The decision should come before further document edits.
- **Hand-modeling is the schedule risk, not the code.** Commit to a number of slots and garments you can actually finish and say so in the scope.

---

## 7. Step 4 — Resource management expansion

| Current state | Target |
|---|---|
| Inventory of attire (device-only) plus a static budget file; budget and readiness are formulas. | A real resource layer: materials and tools with quantities, reuse across projects, budget on real prices, buy/make/reuse suggestions, and cost and time actuals. |

### Build steps

1. **Materials and tools inventory.** Items with type, quantity, unit, condition, and the project each is allocated to. Distinguish owned, allocated, and consumed.
2. **Reuse across projects.** When a new project starts, the matcher checks wearable attire and the material stock for reusable pieces; allocated stock is not offered twice.
3. **Budget tied to real prices.** Replace the static budget file with the Value Reference built from accepted marketplace offers, falling back to user-entered prices when there is no history. Show which basis was used.
4. **Buy / make / reuse suggestion** per missing component, using budget, skill level, time to event, and current listings. Every suggestion can be overridden.
5. **Actuals.** Log real cost, materials consumed, and time per task. These feed forecasting (2e) and the browsable build history the thesis describes.
6. **Skill-fit flags and guides.** Mark components above the user's stated skill and attach linked guides, as in the Significance of the Study.

### Done when

- A project shows owned, reusable, to-buy, and to-make components with a cost estimate whose basis is visible.
- Completing a project writes actuals that change the next forecast.
- No budget item list lives in a source file.

---

## 8. Step 5 — Event coordination (from the ToyCon interview)

The interview gives specific requirements. The table maps each stated problem to a feature and marks whether it is already in the thesis scope.

| Problem stated in the interview | Feature | In thesis scope? |
|---|---|---|
| Sponsor commitments change hours before stage time (4 actors became 8, needing parking, entourage space, backstage room) | Per-sponsor stage-time commitment record (15–30 minute included slot), headcount-change flag, and a change alert routed only to affected departments (stage, parking, security, backstage, logistics) | Yes (commitment-change routing). Add the commitment record and headcount flag |
| Arrival times and plate numbers arrive on the day; coordinators must be pressed for them | Required logistics fields with deadlines and escalating reminders per guest or sponsor; missing-item dashboard | Yes |
| Needs differ by guest: dressing room, food, security, entourage, vehicle | Configurable requirement checklist per guest type, stored as data | Yes (extend the logistics fields) |
| Venue connectivity is dead; teams use walkie-talkies, Discord, runners | Offline-first app: queue edits locally, sync when online, show last-synced time, resolve conflicts per field with an audit trail | Matches the "network resilience" in the trial run plan. Live location relay stays out of scope |
| Sandbagging: veterans beat newbies; no one has time to sort years of records | Contest tier suggestion (newbie, veteran, pro) from opt-in history, with organizer-defined criteria; final decision stays with the organizer | Yes. Strongest AI case in the project |
| Information scattered across Messenger, email, Drive, spreadsheets | Import of past contest records from CSV/Sheets; one event workspace | Yes (centralization) |
| Exhibitor registration; photographer incident reports | Not planned | No. Exhibitors would be a scope expansion; decide deliberately |

### Contest tiering approach

1. **Import and clean.** Load past entrants (years competed, placements, awards). Match the same person across years with name matching and an organizer review queue for uncertain matches; this is the hardest data task.
2. **Rule baseline.** Organizer-defined tier criteria stored as data (for example, minimum awards or years) produce a tier for each person, with the matching evidence listed.
3. **Learned version.** Once organizers label a set of past entrants, train a simple classifier or scoring model and compare it against the rule baseline.
4. **Suggestion only.** The organizer sees the tier, the evidence, and confidence, and can change it. No automatic assignment.

### Build steps for the rest of the module

1. Commitment log with history and "changed" flags, then department routing rules stored as data.
2. Reminder escalation schedule as config (how many days before, who is notified).
3. Offline queue and sync on the mobile app, tested by running with airplane mode on.
4. Finish the Dispatch Board (FE-7 Step 6), which fits the runner and secretariat workflow the interview describes.
5. Contest tiering as above.

### Done when

- Changing a sponsor's headcount immediately alerts only the affected departments and appears in the log.
- An organizer can edit logistics offline and see the changes sync later.
- Contest tier suggestions are produced from imported history with the evidence shown, and the accuracy is measured against organizer labels.

---

## 9. Evaluation plan for the AI components

Fill this with real numbers. These are suggested metrics; confirm with your adviser.

| Component | Metric | Compared against | Data needed |
|---|---|---|---|
| Photo categorization | Category and color accuracy | Color-only / typed baseline | Labeled photos of real attire |
| Voice input | Word error rate on Taglish and cosplay terms; rate of corrections at the confirmation step | Typed entry | Recorded phrases from team members and testers |
| Attire matcher | Agreement with human-labeled exact/close/loose ratings; top-k hit rate | Current rule scorer | Team-labeled item-to-component pairs, then user outcomes |
| Forecasting | Error in estimated cost and time vs actuals | Existing formulas | Completed projects with logged actuals |
| Listing screener | Precision and recall; wrongly blocked rate; appeals upheld | Word list alone | Labeled listings, including edge cases |
| Contest tiering | Agreement with organizer-assigned tiers | Rule baseline | Labeled past entrants |

---

## 10. Document-to-build alignment items

These are conflicts in the documents themselves or between the documents and the build. They need a decision, not just code.

| Item | What the conflict is | Options |
|---|---|---|
| Size slider | Build cancelled it; the checklist, both reports, Chapter 1, and literature review depend on it | Restore a minimal slider, or revise all documents to fixed base bodies |
| Chat | Documents: never analyzed or read. Build: rule-based word filter on every message | Reword to "never analyzed by AI", or remove the filter |
| Live location | Checklist: not tracked. Build plan and an earlier report: a relay is a goal | Choose one; the thesis currently says not tracked |
| AI claims | Documents describe voice, photo classification, and ML screening; build has mocks and rules | Finish them in step 2, or label as rule-based baseline and future work |
| Block diagram wording | Appendix 1 of the Technical Feasibility Report labels the AI "decides" and lists "Autonomous Actions", against the decision-support boundary | Reword to suggestions, with the listing block as the one exception |
| Payment gateway | The system architecture diagram shows an external payment gateway; scope excludes payments | Remove it or mark it as a future phase |
| Figure 1 caption | Chapter 1 caption reads "Management Information Systems with Sales Forecasting for Sepyen Moto Theoretical Framework", which looks like a leftover from another paper | Correct to the ForgeMind framework |
| Holder "pay" | Operational Feasibility Report says the Holder verifies users before they "list for sale, trade, pay or commission" | Remove "pay"; payments are excluded |
| Changelog | Many entries are dated Sept 16 but belong to Sept 19–21 or Oct 14, and some are marked complete when partly done | Clean up before it supports any defense document |

---

## 11. Decisions needed

1. **Adviser:** does "dynamic" mean runtime-editable reference data (assumed here), or also automatic model retraining?
2. **You and your adviser:** keep or restore the size slider, which changes many documents.
3. **Scope:** are exhibitor registration and photographer incident reports out, as the thesis currently says?
4. **Live location:** confirm it stays out of scope.
5. **3D:** how many garment slots and garments you will commit to finishing, and by when.
6. **Deadline:** the defense and demo dates, so the steps above can be turned into a dated schedule.

---

*Status in this document comes from the build summary written earlier in this conversation. If the changelog has changed since then, the "current state" cells should be rechecked before you rely on them.*
