# FORGEMIND FLOWCHARTS (TEXT VERSION)

Source: Alord's Canva slides ("ForgeMind Flowcharts.pdf" and "Build Approach Planning.pdf").
This file = same flows in plain text, so the agent reads them with no guessing.
If this file and a PDF disagree, THIS FILE wins. Tell Alord about the difference.

Legend: [USER] = user screen/action. [AI] = AI action. [DECIDE] = user decision. [DATA] = stored data.
Rule for all flows: AI proposes. User decides. Nothing saves without user confirm.
Only exception in whole system: marketplace listing auto-block.

---

## FLOW 0. OVERVIEW: HOW FORGEMIND WORKS (8 steps)

1. [USER] Sign in
2. [USER] Short brief: skill, budget, date, owned items
3. [USER] Choose character, or upload image
4. [AI] AI reads image
5. [AI] Check pieces (user confirms)
6. [USER] See on 3D model
7. [AI] Plan budget and materials
8. [USER] My Projects

The 4 AI parts that power steps 3 to 7:
1. Budget Guidance
2. Character Suggestion
3. Attire and Materials
4. Build Approach and Task Planning (slide 1 still says "Task Planning". Use the full name.)

---

## FLOW 1. AI BUDGET GUIDANCE AND ADAPTIVE RE-PLANNING

1. [DATA] Project brief + confirmed pieces
2. [AI] Suggest a spending ceiling per part (example: wig max 500)
3. [DECIDE] User reviews and adjusts
4. [DATA] Ceilings saved
5. [USER] User logs a cost
6. Check: over the ceiling?
   - NO -> [DATA] update totals. Back to step 5.
   - YES -> go to 7.
7. [AI] Recompute budget. Show 4 options:
   a. Rebalance (move money between parts)
   b. Raise total budget
   c. Choose cheaper option
   d. Accept overspend
8. [DECIDE] User chooses one option
9. [DATA] Budget context updated. Back to step 5.

Notes:
- Slide numbering: the 4 options sit inside one AI box. User choice = step 7, context update = step 8 on the slide. Same flow as above.
- AI must NOT move money by itself. User picks.

---

## FLOW 2. CHARACTER SUGGESTION AND RESOURCE-BASED CUSTOMIZATION

1. [DATA] Owned items, budget, skill, deadline. (Slide text is garbled: "vned It". It means "Owned items".)
2. [AI] Rank characters/variants. Give a reason for each.
3. [DECIDE] User picks one.
   - Character not in library -> go to 4a.
4a. [USER] Upload reference image
4b. [AI] Propose colors and tags
4c. [DECIDE] User confirms. Then go to 5.
5. [USER] 3D base body shows owned pieces as worn, missing pieces as translucent targets
6. [DECIDE] User customizes: wear owned item / recolor / accept or reject an approximated piece
7. [USER] Save to my project

Notes:
- Slide skips number 4 (it is 4a, 4b, 4c). Not an error in logic.
- Slide has garbled button labels (picture of a phone). Real buttons: "Wear owned", "Recolor", "Reject", "Accept approximated".
- 3D body = fixed base body (Type A / Type B). No size slider. No scan. No likeness.

---

## FLOW 3. ATTIRE ANALYSIS AND MATERIALS RECOMMENDATION

1. [USER] Upload reference image
2. [DECIDE] Consent screen: "This image will be sent to the AI."
   - DECLINED -> [USER] stop. Offer manual entry.
   - ACCEPTED -> go to 3.
3. [AI] Detect pieces (wig, top, bottom, footwear, accessory). Give plain color name + confidence.
4. [DECIDE] User confirms or fixes each piece
5. Check: exact match found?
   - YES -> show as matched.
   - NO -> label "Approximated". [DECIDE] User picks "Use this anyway" or "Skip".
6. [AI] Recommend materials per piece from the materials catalog + buy-or-make direction
7. [USER] Save to project

Notes:
- On the slide, the "matched" box has an arrow into the "Approximated" box, and a "No" label sits after step 4. This looks like a drawing mistake. Meaning used here: YES and NO both lead on to step 6.
- Materials come ONLY from the catalog. Never invent items or prices. Unknown cost = "unknown".
- Consent step 2 does NOT exist in the app yet. Build it before anything else.

---

## FLOW 4. BUILD APPROACH AND TASK PLANNING (current version)

Replaces the older "Dynamic Task Planning" slide (slide 5 in "ForgeMind Flowcharts.pdf"). That slide is OLD. Ignore it.

1. [DATA] Saved project: look, inventory, budget, deadline
2. [USER] User opens Planning
3. [AI] Propose an approach per piece: Make / Buy / Alter / Commission. One-line reason each.
   - Buy or Commission -> link to marketplace listings
   - Make -> materials + safety note (from catalog)
4. [DECIDE] User confirms or changes each choice
5. [AI] Build phased plan, working back from the deadline:
   research, materials, mock-up, build, finish, test, plus buffer time.
   Include a mock-up task and a test-wear task.
6. [USER] User views plan
7. [DECIDE] User edits, reorders, adds, rejects tasks
8. [AI] Regenerate tasks, costs, readiness. Back to step 6.

Re-plan trigger: if budget, inventory, or deadline changes -> go back to step 3.

Notes:
- Slide step 7 box has no number. It is step 7.
- Slide shows only "Buy / Commission" and "Make". "Alter" is missing on the slide. It belongs here.
- Slide step 5 does not list the phases. The phases above are the intended content.
- Plan is generated per project. Not a fixed template. Adviser requires this.
- Approach choice feeds Flow 1 (budget ceilings) and Flow 3 (materials).
- Buffer (about 20% or 1-2 weeks) = typical guidance, not fact. Label it so.
- Never hardcode supplier or platform names. They live in the materials catalog.

---

## FLOW 5. HUMAN CONTROL AND DATA RULES

1. AI only suggests. User confirms results.
2. Consent before sending any image or text to AI.
3. Fixed catalog data. Computed reasoning. (Data may be fixed. Reasoning must change per user and per project.)

Exception: automatic listing block in marketplace.

---

## KNOWN ERRORS IN THE CANVA PDFs (cosmetic, not logic)

| Where | Error | Meaning |
|-------|-------|---------|
| Slide 1 | Badge 4 says "Task Planning" | Should be "Build Approach and Task Planning" |
| Flow 2 | "vned It" | "Owned items" |
| Flow 2 | "Approxated" | "Approximated" |
| Flow 2 | Garbled phone buttons | See Flow 2 notes |
| Flow 3 | Odd arrow from "matched" into "Approximated" | See Flow 3 notes |
| Flow 4 | Step 7 unnumbered, "Alter" missing, phases missing | See Flow 4 notes |
| Slide 5 (old) | "Dynamic Task Planning" | Old. Replaced by Flow 4 |
