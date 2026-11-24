# ForgeMind Plan Update v1.4

**Version 1.4 | 17 Nov 2026 | Status: PROPOSED, WAITING FOR OWNER APPROVAL**
Builds on v1.3. Anything not listed here stays as in v1.3.

Official title (preserve exactly): FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

## What changed in v1.4

1. **New section 32:** Image-to-Project Overview Report.
2. **Section 27 addition:** two more Knowledge Base files for shop types and substitutes (27.1).
3. **Section 31 addition:** v1.3 holds only sections 17 and 26 to 31. Sections 1 to 25, including 25.3 (provider router and consent), are in v1.2 and earlier files. A consolidated master plan is still needed.
4. **New section 33:** work register that tracks every pending slice, report, and decision from recent sessions.
5. **Section 17 addition:** one extra audit step (step 16).
6. **Open decisions:** D-9 to D-13 added. Q-labels from the earlier draft are merged into them.
7. **DSPy/GEPA is parked** (32.11).

## 17 (addition). Core 2 audit extra step

16. Read-only, report only: find how "Analyze attire" and the project overview work today. For each of the eight report parts in section 32.2, say exists, partial, or missing, with file and line as proof. This feeds the section 32 gap report.

## 27.1 (addition). Knowledge Base files for the report

Section 27 covers materials, quantities, and prices. Section 32 also needs two rule tables. Both go in `datasets\knowledge\`:

- `shop_types.csv`: `piece_type, shop_type, search_hint, notes, reviewer, status`
- `substitutes.csv`: `piece_type, substitute, look_change_note, difficulty_change, source, reviewer, status`

The same rules as section 27 apply. These tables hold shop **types** and search hints only. They never hold prices, stock, or shop claims. Draft rows are not shown as recommendations until a named reviewer approves them (D-2 extends to these files).

## 32. Image-to-Project Overview Report

### 32.1 Purpose
The user sends a character image and gets one readable report covering the whole project. It replaces scattered per-tab results with one overview. The existing tabs stay as the working screens.

### 32.2 Report parts (fixed order)
1. **Overview:** character, version or outfit, difficulty, plain summary.
2. **Piece list:** plain name, type, colors, and a "what to look for" line.
3. **Approach per piece:** own, buy, make, alter, or commission.
4. **Where to look:** shop types and search links per piece. No scraping, no shop API, no live prices or stock.
5. **Substitutes:** cheaper or easier options, each with what changes in the look.
6. **Hardest and easiest parts.**
7. **Missing or unclear items:** what the user must confirm.
8. **Safety notes:** sharp edges on foam props and armor, glue and paint fumes, heat, weight, visibility.

### 32.3 Rules
- **AI suggests, the user decides.** Nothing saves until the user taps Confirm.
- **Prices, quantities, and materials** come only from the Knowledge Base (section 27). With no data, show "Unknown", never a guess. Price ranges follow the section 27 label "estimate from N dated observations".
- **"Where to buy"** means shop types and links the user can open. The report says it cannot confirm that a shop sells the item.
- **Consent** is asked before every image send and names the provider (section 25.3, max 3 providers). The billing guard stays on.
- **AI off or blocked:** the user adds pieces by hand and the app builds the same report from what they typed. Parts that need AI show "Not available without AI" and never fake content.
- **Character identification is a suggestion.** The user can correct it before anything saves.
- **Dataset images:** never send or show images from `chracters_datasets`.
- **Training:** reports and images are not used for training unless the user opts in.
- **User images (new):** the image the user sends is not stored after analysis unless the user chooses to save it to the project (Q-5).
- **Image consent scope:** consent for one analysis does not cover display to other users or sharing.
- **Honest scope:** the report is planning help. The app does not guarantee fit, shop availability, or safety of homemade props.

### 32.4 Shop types (types and links only, no prices)
- Online marketplaces (Shopee, Lazada)
- Fabric and trim markets (Divisoria)
- Thrift and ukay-ukay stores
- Cosplay wig and costume shops
- Craft and hardware stores (EVA foam, contact cement, paint)
- Tailors and custom makers (for commission)
- Facebook cosplay buy-and-sell groups
- International marketplaces (Etsy)

Shipping time, import fees, and customs show as "check the shop".

### 32.5 Worked example
**Example only. The character must be confirmed by the owner (Q-1).** The assistant could not see the image in chat, so the character is not confirmed.

Character: Altair, Re:CREATORS, military uniform. Difficulty: high effort because of the wig length, coat flare, and gauntlets. A beginner can manage it by buying a base coat and adding trim. No prices.

| # | Piece | What to look for | Approach | Substitute |
|---|---|---|---|---|
| 1 | Wig | Silver-white to light lavender, very long twin tails | Buy | Two clip-in long wigs, or one wig plus extensions |
| 2 | Hair ribbons | Two long dark-red ribbons | Buy | Deep-red satin ribbon |
| 3 | Peaked cap | Black, white stripe band, gold fan badge | Alter | Plain black peaked cap plus a craft-foam or gold-felt badge |
| 4 | Headset | Gold ear device, right side | Make | Small gold headphone cup or painted foam piece |
| 5 | Coat | Long black double-breasted, high collar, gold piping, front patterns, flared skirt with grey panel and gold hem band | Alter or make | Black long coat or dress plus gold trim and a felt or printed front panel |
| 6 | Skirt flare | Wide bell shape | Make or buy | Tulle petticoat under the coat |
| 7 | Sash | Red diagonal strap, gold edges | Make | Red ribbon or webbing |
| 8 | Epaulettes | Gold shoulder pieces | Buy or make | Pre-made gold epaulettes |
| 9 | Armband | Red band with black stripes | Make | Red felt with black tape |
| 10 | Belt | Wide gold belt, round black buckle | Make or alter | Gold ribbon or vinyl on a normal belt, painted foam buckle |
| 11 | Pouches | Brown leather-look hip pouches | Buy or make | Small brown bags, or foam covered in faux leather |
| 12 | Gauntlets | Grey armored forearm and hand pieces | Make | Craft foam over arm warmers or fingerless gloves |
| 13 | Legs and boots | Black stockings, dark platform boots, buckles, a spur | Buy or alter | Black platform boots plus a foam spur or strap |

- **Hardest:** gauntlets and coat flare.
- **Easiest savings:** buy a coat base, use a clip-in wig, make ribbons and sash from trims.
- **Safety:** check foam props for sharp edges, and ventilate when using glue and paint.
- **Notice:** the Knowledge Base has no approved materials yet, so quantities and prices show Unknown.

### 32.6 Data needs
- Piece-type to shop-type table (`shop_types.csv`, reviewed).
- Piece-type to substitute table with a "what changes in the look" line (`substitutes.csv`, reviewed).
- Knowledge Base seed per section 27, with a named reviewer. The 11 draft catalog materials stay unrecommended until reviewed.

### 32.7 Build slices (each needs separate owner approval)

| ID | What it does | Notes |
|---|---|---|
| S32-1 | Report screen built from manually added pieces, no AI | Needs a storage decision (Q-4) |
| S32-2 | Per-piece "Search online" link and substitute lines from rules | Needs `shop_types.csv` and `substitutes.csv` |
| S32-3 | Knowledge Base seed with a named reviewer | Needs D-2 |
| S32-4 | AI image reading | Only after billing proof and consent flow |
| S32-5 | Shareable or exportable report (PDF or card) | Optional, last (D-9) |

Order is S32-1 to S32-5. S32-1 and S32-2 need no AI and no billing, so they can proceed once approved.

### 32.8 Tests
- All automated tests use fake providers.
- Every test covers web (localhost:8081) and phone (Expo Go). If phone cannot run, write "phone: NOT RUN" and list the steps.
- One live call per provider is reserved for final acceptance.
- Required cases:
  - AI off
  - billing blocked
  - no consent
  - wrong character guess corrected by the user
  - unknown price shows Unknown
  - old saved projects still open
  - dataset images never sent
  - the image is not kept after analysis unless the user saves it

### 32.9 Thesis alignment
- This section supports the "AI-assisted cosplay project planning" objective.
- No accuracy claim for image reading until a labeled test set exists (20 to 30 cases, section 27).
- Always compare AI output against the rule-based baseline. Without that comparison, "AI-assisted" is not defensible before a panel.
- The report itself is mostly rule-based aggregation. Say so in the thesis and do not call it AI.

### 32.10 Gate
Start building only after the Core 2 audit is delivered and approved, and after a separate owner approval for each slice.

### 32.11 Parked: DSPy/GEPA prompt optimization
Not now. It needs paid model calls, which the billing guard blocks, and a labeled test set. Reopen after the Knowledge Base and billing proof exist.

## 31 (addition). Outdated-file register

| File | Problem | Action |
|---|---|---|
| ForgeMind Plan Update v1.3 | Delta only. Sections 1 to 25 live in older files, so 25.3 cannot be read from v1.3 | Plan a consolidated master (v2) after the audit |
| ForgeMind Plan Update v1.4 | New | Replace the agent's draft copy with this text if they differ |

## 33. Work register (as of 17 Nov 2026)

| Item | Status | Waiting on |
|---|---|---|
| Offer fix F1 to F3 (item transfer error, mobile state, plain error message) | Prompt sent | Report, then approval |
| Schedule input labels fix (hours, buffer days) | Prompt prepared | Run after the offer fix, because both edit files |
| v1.4 plan and gap report (this section 32) | Prompt sent | Report |
| Core 2 audit and section 29 diagnosis | Never delivered | A new session |
| Migration 037 | Not started | Offer fix verified |
| Phone tests on Android and iPhone | NOT RUN | Owner, using each report's steps |
| Knowledge Base seed | Blocked | Core 2 audit, D-2 |

**Deferred bugs (listed, not fixed, each its own slice):** two-way trade swap, closing a listing after a sale, verified-user checks on Accept, Decline, and Confirm, and D-6.

**Suggestion tracker items proposed from the schedule screen:** S-1 input limits, S-2 simpler "Required start" wording, N-1 to N-4 Attire tab polish. All PROPOSED, NOT DONE.

## Open decisions (adds to D-1 to D-8 in v1.3)

- **Q-1:** Is the sample character Altair? Owner to confirm.
- **Q-2 (D-9):** Is export (PDF or share card) wanted? Recommendation: view in app first, export last.
- **Q-3:** Resolved as a proposal. Substitutes and shop types go in `datasets\knowledge\` as in 27.1. Reviewer still needed (D-2).
- **Q-4 (D-10):** Where is a report stored without breaking saved projects? Options come from the gap report.
- **Q-5 (D-11):** Is the user's image discarded after analysis? Recommendation: yes, unless saved by the user.
- **D-12:** Does consent from one user for their own image allow the app to analyze a third person's photo (for example, a friend's cosplay)? Needs a rule before S32-4.
- **D-13:** Billing proof for the Groq project, or choose another provider. Until then, image reading stays blocked and users add pieces by hand.
- **D-6 stays open:** Head Organizers approve marketplace users in code, but the plan says Holder only.

## Immediate next action
Wait for the three reports: the offer fix, the v1.4 gap report, and then the schedule label fix. After that, send the Core 2 audit prompt. No slice starts without owner approval.
