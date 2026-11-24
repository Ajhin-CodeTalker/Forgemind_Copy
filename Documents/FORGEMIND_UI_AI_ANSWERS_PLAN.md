# FORGEMIND UI PLAN: WHERE AI ANSWERS GO (UI ONLY)

Companion to FORGEMIND_UI_REDESIGN_SPEC.md (8:56 pm design). This file = plan for the AI-answer parts of Planning > Attire (`/projects/<id>/planning?tool=attire`).
Evidence = 7 owner screenshots, 18 Nov 2026 (web preview, localhost:8081). Code claims = UNVERIFIED until agent reads files.

## 0. SCOPE (STRICT)

UI ONLY. Layout, order, wording, collapse, chips, spacing, placeholders.
NO change: logic, state, handlers, API, AI prompts/providers, data shape, stored values, backend, package.json, tests, migrations.
Need logic to do it -> keep old behavior, write under BLOCKED BY LOGIC.
No live AI calls. Do not edit buildLabels logic (Part 1c owns "Unnamed piece"). Display-only cleaning of underscores only if done in the view and the old value stays stored unchanged.
Folder path from owner (his computer): `C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\Documents`. Name says "Copy". Open decision D-1 = which folder is the real working copy. Agent: confirm this path is the repo (or the docs folder inside it) with `git rev-parse --show-toplevel` before any edit. If not a git repo -> STOP edits, report.

## 1. WHAT I SEE NOW (observed in screenshots)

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

## 2. THE FIX IN ONE LINE

Every AI answer = short headline + one status pill + ONE line of "why" + "Read more" for the rest. Same fact shown ONCE. Old long text is kept, only collapsed. Nothing deleted.

## 3. RULES FOR ALL AI ANSWER AREAS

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

## 4. NEW LAYOUT BY AREA (maps to S1-S7)

### 4.1 Top (S1) - Analysis summary
Order top to bottom:
1. Summary card (white): "5 pieces found" / "Ready for your review" / 1 line "We found 5 possible pieces from your reference." / "Read more" (opens the old AI Costume Overview paragraph + "image-based suggestions" note).
2. Progress "0 of 5 added" + bar.
3. Small row: "Add pieces by hand" (text link) and "More options" (collapsed, keep).
4. "About this analysis" collapsed (keep): inside = help line (Confirm/Edit/Remove meaning), "Analyzed by Groq - qwen/qwen3.8-27b", image-based note.
5. Remove big "Suggested" heading as page title. "Suggested" becomes a pill only.
Counts = existing numbers. No new counting logic.

### 4.2 Groups (S2)
Keep collapsed groups: "Style, colors and layers", "Check image coverage", "What needs your confirmation". Convert into the 8:56 pm tabs ONLY if the agent can do it as view-only (same content, same data). Else keep collapsed groups, restyle only. Report which.
Inside "What needs your confirmation": keep the "Confirm all pieces (5)" card (primary button) as is, moved to a bottom action bar per spec screen 1 if possible.

### 4.3 Piece card (S2)
Compact row: thumbnail/type icon | name (max 2 lines, "..." if longer) + 1 pill | chevron.
Tap -> piece close-up (spec screen 2): Type chip, Color chips (cleaned), "What to look for" 2 lines + "More", actions Confirm (primary), Edit, Remove, Search online (secondary/link).
Long names like "Synthetic wig (rust pink with darker undertones)": show full name in close-up, truncated in the row.
Per-piece 3-button row removed from the list row (actions live in close-up). Handlers unchanged.

### 4.4 Approach card (S3, S4)
Collapsed row: piece name | approach pill (e.g. "Buy"). Not "Name: Buy" text.
Expanded:
- Segmented control for the 5 choices: I own it | I will make it | I will buy it | I will alter it | Commission it. Same handlers. Selected = filled purple. Wrap into 2 rows if narrow.
- One line "Why": the AI reason, 1 line + "Read more" (old long paragraph from S5 shown here, collapsed).
- Row: "Search online" link, "Select for re-planning" link.
- "Materials" block = four lines per spec section 8 (Best match, Budget option, Easiest option, Watch out) each "Suggested, not reviewed". The old note ("Chosen material... Suggested tools... Your available tools... Cost, shipping and labor require verified prices.") collapses into "More details".
- No Type/Colors/What-to-look-for repeat.
Input "Available hours per week": label above, placeholder "e.g. 6", numeric keyboard, helper 1 line "Optional. Used to calculate task dates." Suffix "hrs / week" fully visible (not hidden by chat button).

### 4.5 Plan actions + AI reasons (S5)
Button ladder (same handlers, same order of flow):
1. Primary: "Review automatically prepared initial plan"
2. Secondary: "Review dated schedule"
3. Secondary: "Prepare local task proposal"
Add a one-line step hint above: "Step 1: approach per piece. Step 2: prepare plan. Step 3: review schedule." ONLY if it matches real flow in code; else omit and report.
Keep the "Local planning uses rules ... sends nothing to external AI" note, shorten to 1 line + "Read more".
The per-piece paragraphs ("Synthetic wig - Suggested Buy: ...") move INTO each approach card's "Why" (4.4). In this spot show only a collapsed group "Why we suggested these (5)" with the same text inside. No text deleted.

### 4.6 Budget (S6)
Keep 4 stat cards + utilization bar. Stat card text: label small, value bold.
"AI budget assistant" group: keep collapsed. Inside: 2 buttons with "AI" tag; second button label shortened to "Explain budget risks" with small "Uses Groq" caption (provider attribution kept). Buttons same handlers.
"Component allocations (5)": keep. Button label wraps -> shorten visual to "Review allocation update" ONLY if the label is plain text in the view and no test depends on it (agent checks tests by grep; if a test depends, keep label).
Do not add new numbers.

### 4.7 Ceiling rows + costs (S7)
Row = piece name (line 1, max 1-2 lines) + "Ceiling PHP 409.09" as a right-aligned small pill/line. Not "name · ceiling PHP" jammed.
"Project costs and expense history": inputs with label + placeholder:
- Name: "e.g. Glue gun" (current "Tool or shipping cost name" becomes label)
- Amount: "e.g. 250", numeric keyboard
Disabled "Add tool cost": show a 1-line hint "Enter a name and an amount." (view text only; enable rule unchanged).

## 5. AI ANSWER MAP (where each answer lands)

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

## 6. PHASES (small batches, each ends with a short report)

- P0 READ ONLY. Confirm repo root (path above). Map real files/components for S1-S7. `git status` + `npx tsc --noEmit` count saved. Write docs/reports/ui-redesign/UI-AI-MAP.md.
- P1 Chat button + bottom padding (R7) on all attire screens. Smallest, highest value.
- P2 Summary card + About this analysis (4.1).
- P3 Compact piece rows + close-up + underscore cleaning (4.3).
- P4 Approach cards: pill, segmented choices, Why, no repeats, hours input (4.4).
- P5 Action ladder + reasons grouping (4.5).
- P6 Budget + allocations + costs (4.6, 4.7).
- P7 8:56 pm extras: confirm-all popup, success state, edit sheet, 3D legend (spec screens 3-5) if not done.
- P8 Final: git status after, tsc after, files list, BLOCKED BY LOGIC, NOT TESTED.

## 7. COPY (exact short labels)

"5 pieces found" (real count) | "Ready for your review" | "Read more" | "About this analysis" | "AI suggestion" | "Why" | "More details" | "Add pieces by hand" | "More options" | "See piece" | "Search online" | "Select for re-planning" | approach pills Buy, Make, Own, Alter, Commission | "Available hours per week" placeholder "e.g. 6" | "Explain budget risks" + "Uses Groq" | "Ceiling PHP 409.09" | "Enter a name and an amount." | "Suggested, not reviewed" | "Unknown" | "Not available without AI".
Never in app: SAMPLE, PROPOSED DESIGN.

## 8. BLOCKED-BY-LOGIC WATCHLIST (report, do not fix)

- Per-piece Confirm clearing other pieces; Confirm stops clickable; "Unnamed piece"; 6 "proposal is possibly null" errors in CostumeIntelligencePanel.tsx (Part 1c).
- If "Colors: Add colors in the piece review" is a data gap (colors not carried to the approach card): show "Unknown" in the close-up; do not fix data.
- If the AI "why" text is not stored per piece (only one combined string): keep the combined text in one grouped block; report.
- If tabs cannot be done without moving state: keep collapsed groups.
- If any label change breaks a test (agent greps tests): keep the label.

## 9. OPEN OWNER DECISIONS

- D-1: is `...\CosForge_System - Copy\Documents` the real working copy?
- D-15: material lines replace old per-piece output or sit beside it (default here: beside it).
- D-2: no reviewers -> all material lines stay "Suggested, not reviewed".
- Chat button: header icon (preferred) or floating with padding?

## 10. OWNER TEST LIST (after agent report)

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
