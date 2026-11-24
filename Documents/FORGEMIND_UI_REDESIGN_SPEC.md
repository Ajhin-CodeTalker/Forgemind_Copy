# FORGEMIND UI REDESIGN SPEC (UI ONLY)

Source design: "FORGEMIND UI Redesign 18 Nov 2026 8.56 pm" (7 pages). Agent cannot read PDF. This file = full text of design. Follow it.
Thesis title (exact, do not edit): FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION
Plan ref: ForgeMind_Plan_Update_v1_6.md (rules 34.4, 40.2, 35.6). Test target: Expo Go primary, Expo Web + mobile preview secondary.

---

## 0. SCOPE. READ FIRST. STRICT.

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

## 1. RULES FOR WORKING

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

## 2. GLOBAL STYLE (from design)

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

## 3. SCREEN 1: ANALYSIS RESULT SCREEN (after AI reads reference)

Likely file (earlier agent report, VERIFY): src/components/CostumeIntelligencePanel.tsx and the reference review screen. Report real names.

Top to bottom:

### 3.1 Summary card (white card, top)
- Title bold: "6 pieces found" (number = real count of pieces, from existing data)
- Subtitle purple small: "Ready for your review"
- Body (2 short lines): "We found 6 possible pieces from your reference. Review the results and confirm what works for you."
- Link: "Read more" (expands the old long text: coverage notes, long AI explanation). Old long text is KEPT, just collapsed. Do not delete any info.
- Progress line: "2 of 6 added" + thin progress bar (purple fill = added/total). Use existing added count. Do not invent counting logic: if count already exists, show it. If not, derive only from existing list in view code.

### 3.2 Tabs (under summary)
Pieces | Colors and style | Coverage | On 3D model
- Tabs scroll horizontally if narrow. Active tab = purple text + underline.
- Tab content = the existing sections moved into tabs:
  - Pieces = piece list (3.3)
  - Colors and style = existing colors/style info
  - Coverage = existing "Check image coverage" text
  - On 3D model = existing 3D preview entry (see screen 5)
- Do not delete any existing section. Move it under the right tab.

### 3.3 Filter chips + piece list (Pieces tab)
- Chips: All | Needs check | Added
- Filter = view-only filter on existing list.
- Compact piece card (one row each):
  - Left: small square thumbnail/icon (use existing piece image/icon. If none, plain type icon placeholder.)
  - Middle: piece name (bold), under it ONE status pill.
  - Right: chevron / tap area opens Piece Card (screen 2).
- One status per card. Priority if many apply: Needs check > Added > Suggested. (Design showed two pills on one card = error. Use one.)
- Rows are small. Show ~2-3 at once, list scrolls inside the screen.
- Remove old big per-piece blocks with 3 buttons (Confirm / Edit / Remove) from the list row. Those actions live in Piece Card (screen 2).

### 3.4 "About this analysis" link
- Small purple link under list. Opens/expands the long old text (model used, provider, caveats). Existing content only.

### 3.5 Action bar (bottom, above nav)
- Primary button: "Confirm all 6 pieces" (number = real count not yet added, or total. Use total pieces pending. Report which).
- Secondary text link under: "Review one by one".
- Bar must NOT cover the list or the "Review adding proposed pieces" / "Recommend approved catalog materials" buttons. Put those two buttons INSIDE the scroll content (e.g. under the list), or in the bar, but never hidden behind it. Scroll content needs bottom padding = bar height.
- "Confirm all" must call the existing confirm-all handler (added in Part 1b). If it does not exist -> BLOCKED BY LOGIC, keep button visible but report.
- "Review one by one" = opens first piece in Piece Card (screen 2). View navigation only.
- Keep wording distinct: this "Confirm" = save to plan draft. Reference-review "Confirm" (locks review, opens 3D) is a DIFFERENT action. Do not merge them. Do not rename existing ones. New labels only as written here.

### 3.6 Chat button
- Moved so it never covers content. Put at header right (chat icon in purple header, as in design), OR keep floating but offset above action bar and bottom nav with enough padding. Header icon preferred (matches design). Keep same onPress behavior.
- Check: nothing hidden at the bottom on 390 px and on small phone height.

---

## 4. SCREEN 2: PIECE CARD CLOSE-UP (tap a piece)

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

## 5. SCREEN 3: CONFIRM ALL FLOW

### 5.1 Popup (one popup, not six)
- Tap "Confirm all 6 pieces" -> ONE modal/bottom sheet:
  - Title: "Add all 6 pieces?"
  - Text: "You're about to add these to your plan."
  - Buttons: "Cancel" (secondary), "Add all" (primary).
- "Add all" calls the same confirm-all handler. "Cancel" closes only.
- Behind popup: list stays visible dimmed. Pieces shown with name + pill.

### 5.2 Success screen/state
- After all added:
  - Header summary: "6 pieces found", "All 6 added", progress "6 of 6 added" full bar.
  - Big message: "All set!" and "Your 6 pieces were added to your plan."
  - Primary button: "See pieces on 3D model" -> goes to 3D screen (screen 5). Existing navigation to 3D only.
  - Secondary: "Continue planning" -> back to Plan.
- All piece pills = Added (green).
- NOTE: only THIS button opens 3D. "Confirm all" itself must not lock the review or jump to 3D (plan 34.4).
- If a success state cannot be driven by existing state -> view-only banner from existing "all added" condition. If impossible -> BLOCKED BY LOGIC.

---

## 6. SCREEN 4: EDIT PIECE SHEET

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

## 7. SCREEN 5: PIECES ON 3D MODEL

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

## 8. SCREEN 6: MATERIALS LINES (per piece)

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

## 9. OTHER SCREENS: INPUTS (UI ONLY, same style rules)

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

## 10. COPY (exact UI text, keep short)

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

## 11. DESIGN NUMBERS / CHECKS FOR ME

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

## 12. DESIGN TYPOS. DO NOT COPY.

"Black Steeless Tunic", "Black Steeveless Tunic", "Black Skeweks Tonic", "Spiky Silver-Grey" variants "Sply", "Splyy", "Birritted Pants", "Gold Beit", "Gold Bell", "Monar" (nav), "Suspense!", "Addict", "removings", "Planing", "We analyzed your company" (wrong word), "Plan" shown twice in nav, "Black 516x416", "(1x90x20 ...)". Use REAL piece names from data. Sample pieces in design (Spiky Silver-Grey Wig, Black Sleeveless Tunic, Black Fitted Pants, Black Boots, Gold Belt, Black Headband, Grey Armguards) = placeholders only. Do not hardcode.
Also ignore in design: "AI" filter chip (not in plan), "Price" labels, "Needs decision", "Proposed" tags, "SAMPLE", "PROPOSED DESIGN", numbers 1-9 markers.
Showing two pills (Needs check + Added) on one card = error. One pill only.

---

## 13. ORDER OF WORK

1. READ ONLY: map files for screens 1-6 (+ inputs list for 9). Save `git status` and tsc count. Write map to docs/reports/ui-redesign/UI-MAP.md (new file). STOP and show map ONLY in report (no waiting for answer; continue).
2. Screen 1 (analysis result) -> report batch.
3. Screen 2 (piece card) -> batch.
4. Screen 3 (confirm all popup + success) -> batch.
5. Screen 4 (edit sheet) -> batch.
6. Screen 5 (3D tags/legend) -> batch.
7. Screen 6 (materials 4 lines) -> batch.
8. Section 9 inputs.
9. Final: git status after, tsc after, files changed list, BLOCKED BY LOGIC list, NOT TESTED list.

## 14. FINAL REPORT FORMAT

First line: FINISHED / PARTIAL. Then per screen: DONE / PARTIAL / BLOCKED + one line why.
Then: files changed (path list), git status before/after (raw), tsc before/after (raw count), BLOCKED BY LOGIC list, NOT TESTED list, owner test list from section 11.
No recap of steps. No invented line numbers. No "tests pass" without raw output. No questions at the end.
