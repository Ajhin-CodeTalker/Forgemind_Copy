# ForgeMind Flowcharts (Version 2)

Source spec for the 10 flowchart slides (16:9, 1440x810). This is the intended content. Colors: Purple #B39DDB = user actions, Teal #7FC8C8 = AI actions, Amber #F9C96B = user decisions, Grey #E0E0E0 = data / storage.


## Style rules

- Spell every label EXACTLY as written. No typos. No garbled or invented text.
- NO text inside photos or phone mockups. NO photos on top of boxes or arrows. Keep any picture small, in a corner, screen blank.
- Every box has a number badge and a label. Every arrow shows direction.
- Decisions are DIAMONDS with labeled exits (Yes / No). Loops are arrows going back. Dashed arrow = optional path.
- Min font 14 pt. Title 44 pt bold, left-aligned. Font Roboto or Inter. Rounded boxes.
- Same legend on every slide, bottom right: Purple = User actions. Teal = AI actions. Amber = User decisions. Grey = Data / storage.
- COLORS ONLY: Purple #B39DDB, Teal #7FC8C8, Amber #F9C96B, Grey #E0E0E0, text navy #0F1B33, background #F5F5F5.
- Mark NEW items with a small amber "NEW" tag.
- DO NOT add, drop, or reword boxes.

## Slide 1: How ForgeMind works

**Subtitle:** AI-powered planning from idea to build.  
- Row 1, arrows left to right: 1 Sign In [purple] > 2 Short Brief: skill, budget, date, owned items [purple] > 3 Choose Character or Upload Image [purple] > 4 AI Reads Image [teal] > 5 Check Pieces [teal] > 6 See on 3D Model [purple] > 7 Plan Budget and Materials [teal] > 8 My Projects [purple].
- Row 2, label "The 4 AI parts", 4 teal boxes: P1 Budget Guidance (arrow up to step 7). P2 Character Suggestion (arrows up to steps 3 and 6). P3 Attire and Materials (arrows up to steps 4 and 5). P4 Task Planning (arrow up to step 7).
- Row 3 NEW: grey box Inventory (owned items), two-way arrows with step 2 and step 6. Purple box Marketplace: List, Trade, Buy, Commission, two-way arrow with Inventory, label "A confirmed trade swaps items between two users' inventories". Arrow from Inventory to the 4 parts, label "Updated inventory feeds all parts".
- Footer: AI suggests. The user decides.

## Slide 2: Master User Flow. Vertical, arrows down.

- Project Briefing: Description OR uploaded character image [purple] > Consent + Image / Text Analysis: If image analysis is requested, check consent first [amber] > diamond "Consent given?" (No: purple box "Manual entry. Image is NOT sent." then joins next. Yes: teal box "AI analyzes image / text") > Confirm Project Context: Character, components, budget, deadline, skills, inventory [amber] > three teal boxes side by side: PART 1 Budget guidance, PART 2 Character + resource match, PART 3 Attire + materials > all three into one grey box SHARED PROJECT CONTEXT: Confirmed decisions and current project data > teal box PART 4 BUILD APPROACH + TASK PLAN: Generate a complete plan; user reviews and edits > purple box Dashboard: budget, components, materials, tasks, readiness.
- Arrow from Dashboard back to Shared Project Context, label "User-approved changes update only affected components and tasks".
- NEW dashed arrow: Marketplace trade completed > grey box User Inventory > Shared Project Context.

## Slide 3: AI Budget Guidance and Adaptive Re-planning.

- 1 Project Brief + Confirmed Pieces [grey] > 2 AI Suggests Spending Ceiling per Part [teal] > 3 User Reviews and Adjusts [amber] > 4 Ceilings Saved [grey] > 5 User Logs Cost [purple] > 6 diamond "Over Ceiling?" [amber].
- No > grey box "Update Totals" > back to 5.
- Yes > big teal box "AI Recomputes Budget + Shows 4 Options" with 4 cells: a. Rebalance | b. Raise Total Budget | c. Choose Cheaper Option | d. Accept Overspend > 7 User Chooses Option [amber] > 8 Budget Context Updated [grey] > back to 5.
- Notes: Backend code calculates money, AI text never changes confirmed amounts. Unknown price = "Unknown". Shows 4 numbers: estimated, confirmed, actual, remaining.
- Tagline teal: AI proposes, user decides.

## Slide 4: Character Suggestion and Resource-Based Customization.

- 1 Owned Items, Budget, Skill, Deadline [grey] > 2 AI Ranks Characters/Variants with Reasons [teal] > 3 User Picks One [amber] > 5 3D Base Body Shows Owned and Missing Pieces [purple] (note: Owned = worn. Missing = translucent target) > 6 User Customizes: Wear Owned, Recolor, Accept or Reject Approximated Piece [amber] > 7 Save to My Project [purple].
- Dashed branch from 3, label "Character Not in Library": 4a Upload Reference Image [purple] > 4b AI Proposes Colors and Tags [teal] > 4c User Confirms [amber] > joins 5.
- Note: Fixed base bodies Type A and Type B. No size slider. No body scan. User can pick a character directly if they already know it.

## Slide 5: Attire Analysis and Materials Recommendation

**Subtitle:** AI identifies pieces and suggests materials. You confirm, refine, and save.  
- 1 User Uploads Reference Image [purple] > 2 Consent Screen: "Image sent to AI" [amber]. Declined > purple box "Stop and Offer Manual Entry". Accepted > 3 AI Detects Pieces with Colors and Confidence [teal] > 4 User Confirms or Fixes Each Piece [amber] > 5 diamond "Exact Match Found?" [amber]. Yes > grey box "Show as matched" > joins 6. No > amber box: Label "Approximated" + User Decides: Use Anyway or Skip > joins 6.
- 6 AI Recommends Materials per Piece + Buy-or-Make Direction [teal] (note: materials only from the catalog, cost unknown = "Unknown") > 7 User Saves to Project [purple].

## Slide 6: Build Approach and Dynamic Task Planning.

- 1 Saved Project: Look + Inventory + Budget + Deadline [grey] > 2 User Opens Planning [purple] > 3 AI Proposes Approach per Piece: Make / Buy / Alter / Commission, one-line reason [teal] (small branches: Buy or Commission > "Link to marketplace listings". Make > "Materials + safety note (from catalog)") > 4 User Confirms or Changes Each Choice [amber] > 5 AI Builds Phased Plan, working back from the deadline [teal] (small text: research, materials, mock-up, build, finish, test, buffer time; includes a mock-up task and a test-wear task) > 6 User Views Plan [purple] > 7 User Edits, Reorders, Adds, or Rejects Tasks [amber] > 8 AI Regenerates Affected Tasks, Costs, Readiness [teal] > back to 6.
- Dashed arrow to 3: "Budget, inventory, or deadline changes". NEW dashed arrow to 3: "Trade completed (inventory changed), affected piece only".
- Note: Approach choice feeds Part 1 (budget ceilings) and Part 3 (materials).
- Tagline teal: Plan is generated per project, not fixed.

## Slide 7: Human Control and Data Rules. Five purple cards:

- 1 AI only suggests; user confirms results. 2 Consent before sending any image or text. 3 Fixed catalog data, computed reasoning. 4 NEW: Ownership moves only after both users confirm. 5 NEW: Listing outside owned items: Trade or Both only, with seller consent form and notice to other users.
- Bracket line joins all five. Grey pill: Exception: automatic listing block in marketplace. Small note: Holder identity check, listing screen, and appeal path still apply to every listing and trade.

## Slide 8 (New): Marketplace Listing and Seller Consent

**Subtitle:** Owned items list freely. Anything else needs consent and must be Trade or Both.  
- Diamond 0 "Holder-verified?" [amber]: No > purple "Stop. Verify identity first." Yes > 1 User Opens Create Listing [purple] > 2 User Chooses Listing Type: Sell / Trade / Both [amber] > diamond 3 "Is the item in the user's inventory?" [amber].
- YES > grey box "Pick from Inventory. Details auto-fill. Item status = Listed." > goes to 8.
- NO > diamond "Listing type includes Trade?" [amber]. No (Sell only) > purple "Blocked: Sell needs an owned item. Switch to Trade or Both." Yes > 5 Seller Consent Form [purple] with text: "This item or service is not in my inventory. I agree I am offering it. Other users will be told." Fields: item or service, how I will provide it. Buttons: I agree / Cancel > diamond 6 "User agrees?" (No > purple "Stop. Nothing saved." Yes > 7 Consent Saved: user, listing, wording version, time [grey]) > 8 Automatic Listing Screen [teal] > diamond "Passes?" (No > purple "Blocked. Holder appeal path." Yes > 9 Listing Published [grey], badge for not-owned: "Not in seller's inventory. Seller consent on file.") > 10 Other User Sees Notice and Ticks Acknowledgement before sending an offer [amber].

## Slide 9 (New): Trade Offer and Inventory Swap

**Subtitle:** A confirmed trade swaps owned items between two inventories.  
- Two lanes: left "User A (lister)", right "User B (offerer)".
- 1 B Opens A's Listing [purple] > 2 B Picks Items to Offer from B's OWN Inventory [purple] (note: if A's listing is not-owned, B ticks the acknowledgement first) > 3 Structured Offer Saved. B's items = In trade (locked). [grey] > 4 A Reviews Offer: Accept / Counter / Decline [amber]. Decline > grey "Items unlocked. End." Counter > back to 2. Accept > 5 Both Users Confirm Final Swap [amber] > diamond "Both confirmed?" (No > grey "No swap. Items stay locked until cancelled." Yes > 6) > 6 wide grey box ONE ALL-OR-NOTHING TRANSACTION: Item X leaves A's inventory and appears in B's inventory. Item Y leaves B's inventory and appears in A's inventory. Failure > grey "Roll back. Nothing moves. Both users told." > 7 Ownership Transfer Saved. Listing Closed. Items = Available under new owners. [grey] > 8 Both Users See Updated Inventory [purple] > 9 Affected Parts Re-plan (only the affected piece) [teal].
- Draw a small swap picture: A inventory [X] and B inventory [Y] with two crossing arrows. No text in the picture.
- Dashed box labeled "PROPOSED, to confirm": Not-owned listing: B confirms delivery, then B's item moves to A and B gets a new inventory record.

## Slide 10: What Updates When Something Changes

**Subtitle:** Update only what is affected. Keep completed and unrelated work.  
- Two columns, grey "What changed?" > teal "What updates?", one arrow per row:
- Total budget > Allocations, remaining amount, affected cost recommendations.
- One component's budget > That component's options and affected overall allocation.
- Inventory > Material needs, purchase recommendations, affected build approaches.
- Material or product > Related cost, sourcing, and construction tasks.
- Build approach > Tasks for that component, dependencies, cost, schedule.
- Deadline > Task dates, durations, feasibility, buffer time.
- Task completion > Progress and tasks that depend on it.
- NEW Trade completed > Both inventories, owned/missing status, approach, cost, related tasks of the affected piece.
- NEW Item listed or listing removed > Item status (Available or Listed).
- NEW Offer cancelled or declined > Locked items return to Available. No inventory change.
- Bottom amber banner: Do not regenerate everything. If unsure what changed, explain and ask the user first.

## Differences found in the Canva output (ForgeMind_Flowcharts_1.pdf)

Checked against the intended content above. Fix by re-running only the affected slide.

- **Slide 1:** steps 2 to 7 are wrong (shows Consent + Image/Text Analysis, Confirm Project Context, Build Approach + Task Plan, and so on). Parts are renamed (Idea & Analysis, Budget & Resources, Characters & Scheduling, Execution & Tracking). Duplicate badges (2, 2, 2, 21, 22). Intended: the 8-step flow and the 4 parts Budget Guidance, Character Suggestion, Attire and Materials, Task Planning.
- **Slide 4:** uses a different flow (Character in Library? diamond, "AI Assemblies" typo). Missing step "User Customizes: Wear Owned, Recolor, Accept or Reject Approximated Piece" and "Save to My Project".
- **Slide 5:** shorter labels. Consent Screen lost "Image sent to AI". Detect step lost "with Colors and Confidence". Approximated box lost the Label "Approximated" wording.
- **Slide 6:** Alter is missing from the approach step (shows only Buy / Commission and Make). Mock-up task and test-wear task text missing. Loop-back arrow and re-plan labels are unclear.
- **Slide 8:** consent form text reads "I confirm I have the holder's consent to list this item. Holder name + Signature + Date". This contradicts the design. Intended text: "This item or service is not in my inventory. I agree I am offering it. Other users will be told." Also typo "(Selly)" and a stray "Ih" label.
- **Slide 9:** the PROPOSED box says not-owned items are removed from the swap. The framework (Section 18.8) says the buyer confirms delivery, then the buyer's item moves and a new inventory record is created. Legend typos ("Puple", "Pulpe").
- **Slide 10:** content is correct, but the number badges are scrambled and several are duplicated.
- **Slides 2, 3, 7:** content matches. Small badge-number glitches only.
