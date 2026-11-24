# ForgeMind Plan Update v1.4
Status: PROPOSED. WAITING FOR OWNER APPROVAL. Newer than v1.3 only for the items listed here. Anything not listed stays as in v1.3.

## Change list (v1.3 to v1.4)
- C-1: New section 32, Image-to-Project Overview Report.
- C-2: Section 27 (Knowledge Base) is the only allowed source of prices, quantities and materials for section 32. No change to its rules. Section 32 adds a need for "substitute rules" and "shop types per piece type" (see 32.6). Whether they live in section 27 or in their own table is an open question (Q-3).
- C-3: Section 25.3 (consent) applies to every image send in section 32. No change to its rules.
- C-4: Sections 28 and 29 are not changed by this update. The conflicts file lists anything that needs review.
- C-5: DSPy/GEPA prompt optimization is PARKED. It needs paid model calls (the billing guard blocks them) and a labeled test set of 20 to 30 cases per core. Reopen only after the Knowledge Base and billing proof exist.

## 32. Image-to-Project Overview Report

32.1 Purpose
The user sends a character image and gets ONE readable report that covers the whole project.

32.2 Report parts (in this order)
1. Overview: character, version or outfit, difficulty, plain-language summary.
2. Piece list: each piece with a plain name, type, colors, and a "what to look for" line.
3. Approach per piece: own, buy, make, alter, or commission.
4. Where to look: shop types and search links per piece. No scraping, no shop API, no live prices or stock.
5. Substitutes: cheaper or easier options, each with what changes in the look.
6. Hardest and easiest parts.
7. Missing or unclear items: what the user must confirm.
8. Safety notes for props and armor (sharp edges, glue and paint fumes, heat, weight, visibility).

32.3 Rules
- AI suggests, the user decides. Nothing saves until the user taps Confirm.
- Prices, quantities and materials come only from the Knowledge Base (section 27). If no data exists, show "Unknown". Never guess.
- "Where to buy" means shop TYPES and search links the user can open. It does not mean live prices or stock.
- Consent is asked before every image send and names the provider. The billing guard stays on.
- The rule-based fallback must work when AI is off or blocked: the user adds pieces by hand and the app builds the same report from what they typed. Parts that need AI show "Not available without AI" and never fake content.
- Do not send images from chracters_datasets.
- Reports and images are not used for training unless the user opts in.
- The report must say it is a suggestion, and that the app cannot confirm that a shop sells the item.
- Character identification by the AI is a suggestion. The user can correct it before anything is saved.

32.4 Shop types (types and links only, no prices)
Online marketplaces (Shopee, Lazada); fabric and trim markets (Divisoria); thrift and ukay-ukay stores; cosplay wig and costume shops; craft and hardware stores (EVA foam, contact cement, paint); tailors and custom makers (commission); Facebook cosplay buy-and-sell groups; international marketplaces (Etsy). Shipping time and import fees are shown as "check the shop".

32.5 Worked example (example only; the character must be confirmed by the owner, Q-1)
Character: Altair, Re:CREATORS, military uniform. Difficulty: high effort (wig length, coat flare, gauntlets). A beginner can do it by buying a base coat and adding trim.
Pieces (13), with approach and substitute. No prices.
1. Wig: silver-white to light lavender, very long twin tails. Buy. Substitute: two clip-in long wigs, or one wig plus long extensions.
2. Hair ribbons: two long dark-red ribbons. Buy. Substitute: any deep-red satin ribbon.
3. Peaked cap: black, white stripe band, gold fan badge. Alter. Substitute: plain black peaked cap plus a badge from craft foam or gold felt.
4. Headset: gold ear device on the right side. Make. Substitute: small gold headphone cup or painted foam piece.
5. Coat: long black double-breasted, high collar, gold piping, front patterns, flared skirt with grey panel and gold hem band. Alter or make. Substitute: black long coat or dress plus gold trim and a felt or printed front panel.
6. Skirt flare: wide bell shape. Make or buy. Substitute: tulle petticoat under the coat.
7. Sash: red diagonal strap with gold edges. Make. Substitute: red ribbon or webbing.
8. Epaulettes: gold shoulder pieces. Buy or make. Substitute: pre-made gold epaulettes.
9. Armband: red band with black stripes. Make. Substitute: red felt with black tape.
10. Belt: wide gold belt, round black buckle. Make or alter. Substitute: gold ribbon or vinyl on a normal belt, painted foam buckle.
11. Pouches: brown leather-look hip pouches. Buy or make. Substitute: small brown bags, or foam covered in faux leather.
12. Gauntlets: grey armored forearm and hand pieces. Make. Substitute: craft foam over arm warmers or fingerless gloves.
13. Legs and boots: black stockings, dark platform boots, buckles and a spur. Buy or alter. Substitute: black platform boots plus a foam spur or strap.
Hardest: gauntlets, coat flare. Easiest savings: buy a coat base, clip-in wig, make ribbons and sash from trims.
Safety: check foam props and armor for sharp edges; ventilate when using glue and paint.
Notice: the Knowledge Base has no approved materials yet, so quantities and prices show Unknown.

32.6 Data needs
- Piece-type to shop-type table (rule-based, reviewed by a named person).
- Piece-type to substitute table with a "what changes in the look" line (rule-based, reviewed by a named person).
- Knowledge Base seed for materials, quantities and price observations (section 27), with a named reviewer. Draft entries are not recommended until reviewed.

32.7 Build slices (each needs separate owner approval)
S32-1: report screen built from manually added pieces, no AI.
S32-2: per-piece "Search online" link and substitute lines from rules.
S32-3: Knowledge Base seed with a named reviewer.
S32-4: AI image reading, only after billing proof.
S32-5: shareable or exportable report (PDF or card), optional.

32.8 Tests
Fake providers for all automated tests. Every test covers web (localhost:8081) AND phone (Expo Go). One live call per provider is reserved for final acceptance. Required cases: AI off, billing blocked, no consent, wrong character guess corrected by the user, unknown price shows Unknown, old saved projects still open.

32.9 Thesis alignment (AGENT NOTE allowed here)
This section supports the "AI-assisted cosplay project planning" objective. Do not claim accuracy for image reading until a labeled test set exists. Compare AI output against the rule-based baseline.

32.10 Gate
Start building only after (a) the Core 2 audit is delivered and (b) the owner gives a separate approval for each slice.

## Open questions and decisions
- Q-1: Is the sample character Altair? Owner to confirm.
- Q-2: Is the report export (PDF or share card) wanted? Recommendation: view in app first, export later.
- Q-3: Do substitute rules and shop types live in section 27 or in their own table? Who reviews them?
- Q-4: Where is a report stored without breaking saved projects? (see part B item 8)
- D-6: Who approves marketplace users: Holder only (plan) or Head Organizers too (code)? OPEN.
- Billing: non-secret billing proof for the Groq project, or choose another provider. OPEN. Until then, image reading stays blocked and users add pieces by hand.
- Migration 037: waits until the offer fix F1-F3 is checked.
