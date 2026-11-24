**FORGEMIND**

**Master System Framework & User Flow**

Version 2 \| Updated November 12, 2026 \| Adds marketplace trading, ownership swap, and consent rules

## **Purpose**

An AI-assisted cosplay project planning system that helps users move from a character idea or reference image to a realistic, editable plan for budget, materials, construction, and event preparation.

> **Core principle**
>
> AI suggests. The user decides. ForgeMind updates the affected parts of the project.

> **Planning document: design stage**
>
> This document describes the proposed system flow and behavior before implementation prompts are sent to the coding agent. It is not a claim that every proposed feature is already implemented.

> **What changed in Version 2** (amber NEW tags and amber rows mark every addition; all Version 1 content is kept)
>
> \- Marketplace trading now moves **currently owned items** from one user's inventory to the other user's inventory (a swap). Full rules are in the new Section 18.
>
> \- Listing screens show only items from the lister's own inventory, unless the lister uses the new consent path for items or services they do not own.
>
> \- Listings outside owned items are allowed **only if the listing type is Trade or Both**, and only after a seller consent form. Other users are told before they can offer.
>
> \- Sections 1, 3, 4, 5, 7, 8, 9, 10, 11, 12, and 17 received small additions that link to Section 18. Appendix A gives suggested wording for the Concept Checklist. Appendix B is the revision log.

# **1. Confirmed system decisions**

These decisions are based on the user's latest direction and are the rules for the proposed workflow.

| **Decision**                            | **Rule**                                                                                                                                                       |
|-----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Project entry**                       | The user can type a character or costume description, upload a character/reference image, or use both.                                                         |
| **AI timing**                           | After the briefing is complete and the image/component results are reviewed and confirmed, ForgeMind automatically prepares recommendations.                   |
| **Dashboard presentation**              | Recommendations, suggested steps, and the cosplay plan appear in the user's project dashboard.                                                                 |
| **Task planning**                       | AI generates an initial complete plan. If one component changes later, update the affected component and related tasks rather than rebuilding the whole plan.  |
| **User control**                        | The user can accept, edit, add, delete, reject, or change recommendations and tasks.                                                                           |
| **Implementation approach**             | Extend the existing application. Inspect and reuse working code before adding or installing anything.                                                          |
| **NEW** **Marketplace trading**         | A trade swaps currently owned items between two users. Each item leaves one inventory and appears in the other user's inventory. See Section 18.               |
| **NEW** **Listing source**              | The items shown when a user creates a listing come from that user's own inventory. The item must be in the lister's inventory unless the consent path applies. |
| **NEW** **Listing outside owned items** | Allowed only if the listing type is Trade or Both. The seller must first complete a consent form, and other users are told before they can buy or offer.       |

# **2. What ForgeMind is intended to do**

ForgeMind supports a cosplayer through the practical work of preparing a costume. It helps the user understand what needs to be made, bought, altered, or commissioned; what materials and tools are needed; how much money to allocate; what tasks must be completed; and how to work toward a target date.

The system should consider the user's skills, budget, time, owned items, available tools, material access, comfort, mobility, and the intended event when those details are provided.

The system must not assume every user is making the same costume. Recommendations and tasks must be based on the current project's confirmed information.

**NEW** ForgeMind also lets verified users list items and services, and trade owned items with each other. A completed trade changes both users' inventories, so later recommendations use the updated inventory.

# **3. Master user flow**

> **PROJECT BRIEFING**
>
> Description OR uploaded character image

↓

> **CONSENT + IMAGE / TEXT ANALYSIS**
>
> If image analysis is requested, check consent first

↓

> **CONFIRM PROJECT CONTEXT**
>
> Character, components, budget, deadline, skills, inventory

↓

| **PART 1** / Budget guidance | **PART 2** / Character + resource match | **PART 3** / Attire + materials |
|------------------------------|-----------------------------------------|---------------------------------|

↓

> **SHARED PROJECT CONTEXT**
>
> Confirmed decisions and current project data

↓

> **PART 4: BUILD APPROACH + TASK PLAN**
>
> Generate a complete plan; user reviews and edits

*User-approved changes update only affected components and tasks.*

> **NEW** **MARKETPLACE (optional branch, any time after sign-in)**
>
> Verified user lists owned items, or lists a not-owned item or service with consent (Trade or Both only). Completed trades swap items between inventories. The updated **User Inventory** feeds the Shared Project Context, so Parts 1 to 4 use it on the next update.

# **4. Detailed user journey**

## **Phase 1: Start and brief the project**

- **Projects page:** The user chooses Start a New Project.

- **Project goal:** The user may type a character name, describe the costume, upload an image, or combine text and image.

- **Budget:** Enter the total amount available. The system should use the user's currency and store money safely as pesos and centavos where applicable.

- **Deadline:** Enter the target completion date or event date.

- **Skills and resources:** Enter skill level, owned clothes and costume pieces, materials, tools, and other available resources.

- **Reference library:** Allow more than one image where supported. Images from different angles and close-up details can help identify costume layers and small parts.

- **Consent:** Before sending an image to an AI service, show the existing consent flow. If the user declines, provide manual entry and do not send the image.

## **Phase 2: Analyze and confirm**

- Analyze the text and/or image using the existing services where possible.

- Identify visible costume components such as clothing, armor, props, wig, footwear, accessories, closures, and other relevant pieces.

- Show each detected component with its name, description, color, and confidence or uncertainty where the technology provides it.

- Mark uncertain results as uncertain. Do not claim an exact match when the result is only an approximation.

- Let the user correct, rename, add, remove, or confirm components.

- Do not continue to AI planning with an invalid or missing project brief. Offer a clear manual-entry path.

## **Phase 3: Automatic AI recommendations**

After the briefing and component review are confirmed, prepare the recommendations automatically. Show the result in the project dashboard as readable suggestion cards and suggested next steps. The user should not need to manually create the initial task list.

## **Phase 4: Build approach and task plan**

- For each confirmed component, recommend Make, Buy, Alter, or Commission.

- Explain why the approach fits the user's resources, skills, budget, and deadline.

- Generate a complete initial plan with only the phases and tasks needed for that project.

- Include task order, dependencies, estimated duration, materials, tools, estimated cost, and target dates when enough information exists.

- Show the plan for user review before treating it as the user's confirmed plan.

## **Phase 5: Dashboard and ongoing updates**

- Show budget, spent amount, remaining amount, components, materials, shopping, tasks, deadlines, and readiness.

- Let the user edit the plan and record purchases or completed work.

- When a project input changes, identify what is affected and update only those parts.

- Keep completed tasks and unrelated user decisions. Explain what changed and why.

- If a change makes the deadline or budget unrealistic, explain the problem and offer alternatives.

## **Phase 6 (NEW): Marketplace listing and trading (optional, any time)**

- The user opens the marketplace. Only Holder-verified users may list, trade, commission, or chat.

- To list an item, the user picks it from their own inventory. The listing type is Sell, Trade, or Both.

- To list an item or service the user does not own, the listing type must be Trade or Both, and the user must complete the consent form first.

- Another user who wants an item offers items from their own inventory. Both users confirm. The system then swaps the items between the two inventories in one safe step.

- After a trade, both inventories update. Project recommendations that use inventory (Parts 1 to 4) refresh the affected parts only.

- Full rules, states, and test cases are in Section 18.

# **5. The four connected AI components**

The four components share one project context. They are not four separate assistants that forget what the others have learned.

## **Part 1: AI Budget Guidance**

**Purpose:** Help the user decide how much to spend on each costume component and keep the full project within the available budget.

- Suggest a spending ceiling for each component, based on the total budget and project needs.

- Show estimated cost, confirmed cost, actual spending, and remaining budget separately.

- Consider items the user already owns so the system does not recommend buying them again without a reason.

- When a component exceeds its suggested ceiling, show choices: find a cheaper option, rebalance other allocations, increase the total budget, or accept the higher cost.

- Recalculate totals when the user confirms a financial decision.

- Keep unknown prices marked as estimates or unknown. Never invent a confirmed price.

- **NEW** An item gained through a trade counts as owned. If the trade value is not a money amount, do not invent a price for it; mark the cost as unknown or zero cash.

**Expected results:** Suggested allocations, per-component spending ceilings, expense records, remaining budget, overspending warnings, and alternatives.

## **Part 2: AI Character Suggestion and Resource Matching**

**Purpose:** Help users choose a character or costume version that is practical for their resources and goals.

- Use the user's description, uploaded reference, preferences, budget, skills, owned items, tools, and deadline.

- If the user has not chosen a character, suggest possible candidates and explain why each is suitable.

- Consider costume complexity, resource compatibility, estimated cost, time, comfort, and mobility.

- Show what the user already owns, what is missing, and what could be substituted or customized.

- Allow the user to choose a candidate or continue with their own uploaded/described character.

- Do not force a recommendation if the user's target character is already known.

- **NEW** Owned means the item is currently in the user's inventory. An item that is listed or in a pending trade is still owned, but is shown as Listed or In trade and is not counted as available until the trade is cancelled.

**Expected results:** Character options, reasons, resource match, missing components, customization suggestions, and a user-confirmed character configuration.

## **Part 3: AI Attire Analysis and Materials**

**Purpose:** Understand the costume pieces and recommend suitable materials, tools, and sourcing options.

- Use confirmed costume components from image and text analysis.

- Recommend suitable materials for each component, including alternatives based on what the user owns.

- Consider material type, thickness, flexibility, durability, finish, skill level, tools, and safe handling.

- Support component-specific search so the user can search for a wig, fabric, foam, footwear, accessory, or other item.

- Show product source, price, seller, and availability only when returned by a real catalog or search source.

- Support Make, Buy, Alter, and Commission as possible sourcing/build directions.

- Let the user compare options and confirm the selected material or product.

- **NEW** Marketplace listings from other ForgeMind users can appear as a sourcing option. Show each listing's type (Sell, Trade, Both) and its ownership status (In seller's inventory, or Not owned with seller consent on file).

**Expected results:** Component descriptions, material suggestions, tools, alternatives, product search results, and confirmed sourcing choices.

## **Part 4: AI Build Approach and Dynamic Task Planning**

**Purpose:** Decide how each component should be handled and automatically create a practical project plan.

- Recommend Make, Buy, Alter, or Commission for each component.

- Explain the recommendation using budget, skill, time, tools, material access, and construction difficulty.

- Generate a complete initial task plan after enough project details and component decisions are confirmed.

- Create only relevant tasks. Possible phases include research, design, sourcing, mock-up, construction, finishing, fitting, testing, repairs, and packing.

- Set task order and dependencies. For example, do not schedule final painting before the surface is prepared.

- Estimate time and cost where there is enough information. Mark uncertain estimates clearly.

- Allow users to add, edit, delete, reorder, reject, and complete tasks.

- When a component changes, update only the related tasks and dependencies. Preserve completed and unrelated work.

- **NEW** Buy and Commission tasks may link to marketplace listings. A trade task (for example, "Trade for a wig") is created only when the user chooses it, and it completes only when the swap is confirmed.

**Expected results:** Build approach per component, complete initial task plan, schedule, dependencies, materials, tools, estimated effort, and updated plan.

# **6. Example: how the four parts work together**

> **Example project: illustrative values only**
>
> A user describes a character and uploads a reference image. The user has a ₱3,000 budget, a 14-day deadline, beginner skill level, a black wig, a white shirt, and black shoes.

| **Component**   | **User resource / finding**                   | **Possible AI approach**                                                            |
|-----------------|-----------------------------------------------|-------------------------------------------------------------------------------------|
| **Purple wig**  | Black wig is owned, but color does not match. | Compare buying a purple wig with altering the owned wig. Show cost and feasibility. |
| **White top**   | White shirt is already owned.                 | Consider using or altering it instead of buying another top.                        |
| **Black skirt** | No suitable skirt is listed in inventory.     | Compare buying a skirt with making one from suitable fabric.                        |
| **Boots**       | Black shoes are owned.                        | Check whether they are an acceptable visual and practical substitute.               |

## **How information moves**

- **Budget Guidance:** Sets suggested spending limits and checks the whole ₱3,000 budget.

- **Character and Resource Matching:** Uses the confirmed character and owned items to identify realistic options.

- **Attire and Materials:** Identifies the purple wig, white top, skirt, and footwear; suggests materials and real search options.

- **Build Approach:** Recommends an approach for each component and generates the tasks needed to complete them.

- **Dashboard:** Displays the recommendations, costs, tasks, deadline, and progress.

## **Example of a later change**

The user changes the wig spending ceiling from ₱500 to ₱800. ForgeMind updates the wig allocation, checks the remaining project budget, and refreshes relevant wig options and purchasing tasks. It does not erase the skirt tasks or other completed work.

If the user changes the skirt from MAKE to BUY, ForgeMind removes or marks obsolete the uncompleted fabrication tasks, creates relevant product-search and purchase tasks, and updates the cost and schedule. The user reviews and confirms the changes.

> **Important:** These examples show the intended behavior. They are not fixed rules or prewritten task lists that should be repeated for every project.

> **NEW** **Example of a trade (illustrative only)**
>
> The user owns a black wig and wants a purple wig. Another verified user lists a purple wig from their inventory as Trade. The user offers the black wig from their own inventory. Both confirm. The purple wig leaves the other user's inventory and appears in the user's inventory; the black wig moves the opposite way. Part 1 and Part 4 then update only the wig component: the "buy wig" task is marked done by trade, and the wig cost shows as unknown or zero cash.

# **7. Additional cosplay planning considerations**

The following information can improve recommendations and planning. Use it when relevant to the user's project; do not force every item into every project.

## **Reference library and costume breakdown**

- Allow multiple reference images, including front, back, side, and detail views.

- Record colors, textures, layers, closures, and small accessories when they can be identified.

- Include clothing, armor, props, wigs, footwear, accessories, underlayers, modesty layers, and fasteners where relevant.

## **Materials, tools, and safety**

- Possible materials include EVA foam, thermoplastics, fabric, foam clay, cardboard, PVC, resin, electronics, paints, primers, and adhesives.

- Possible tools include craft knives, cutting mats, heat guns, rotary tools, sewing machines, glue guns, sandpaper, measuring tools, and protective equipment.

- Material advice must consider safe handling, ventilation, heat, dust, adhesives, and the user's experience.

- Do not present general temperature, chemical, or safety advice as universal. Use product instructions and appropriate safety guidance.

## **Marketplace and sourcing**

- Support search for new, secondhand, handmade, and commissioned items where reliable sources are available.

- Show seller details, listing price, condition, reviews, shipping, and links only when verified by the source.

- Encourage users to check measurements, seller history, payment protection, delivery timing, and item condition.

- ForgeMind may create a purchase or commission task, but must not buy anything or contact a seller without the user's explicit action.

- **NEW** Trading between ForgeMind users follows the ownership, consent, and swap rules in Section 18. ForgeMind still does not process payments, arrange shipping, or mediate disputes.

## **Event and convention preparation**

- When the user provides an event date, the plan may include costume test wear, mobility and comfort checks, repair kit preparation, packing, transport, and convention-rule checks.

- For group cosplay, optional tasks may include character assignments, shared materials, group communication, photoshoot coordination, and backup plans.

- Only add event tasks when they apply to the user's stated goal.

# **8. Shared project context and system behavior**

All four components must read and update the same project information. This prevents one part from making recommendations using old or conflicting details.

| **Shared information**                      | **What it stores**                                                                                                                                                                                             |
|---------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Project profile**                         | Project name, description, selected character, deadline, total budget.                                                                                                                                         |
| **Images and consent**                      | Image references, consent choice, analysis status, and permitted processing details.                                                                                                                           |
| **Costume components**                      | Detected and user-confirmed pieces, descriptions, colors, confidence, and status.                                                                                                                              |
| **User inventory**                          | Owned clothes, materials, tools, quantities, and condition where known. \[NEW\] Also each item's status (Available, Listed, In trade, Transferred) and how it was obtained (added by user, received by trade). |
| **Budget and expenses**                     | Allocations, ceilings, estimates, confirmed prices, and actual spending.                                                                                                                                       |
| **Materials and products**                  | Catalog items, specifications, sources, search results, and selected options.                                                                                                                                  |
| **Build approaches**                        | Make, Buy, Alter, or Commission decisions and explanations.                                                                                                                                                    |
| **Tasks and dependencies**                  | Task status, dates, order, dependencies, duration, and related component.                                                                                                                                      |
| **Project history**                         | User decisions, changes, approvals, and plan revisions.                                                                                                                                                        |
| **NEW** **Marketplace listings and trades** | Listing type (Sell, Trade, Both), linked inventory item or not-owned description, status, offers, both users' confirmations, and the swap result.                                                              |
| **NEW** **Consent records**                 | Seller consent for not-owned listings: who agreed, to what exact wording and version, which listing, and when. Also each buyer's acknowledgement of the notice.                                                |
| **NEW** **Ownership transfer history**      | Which item moved from which user to which user, when, and under which trade. Never edited after saving.                                                                                                        |

## **Recommended technical approach**

- **Structured database:** Store project information, confirmed choices, budget records, tasks, and revisions.

- **Computer vision:** Analyze images and identify visible costume components. Use existing models and services where they are suitable.

- **LLM:** Explain recommendations, compare approaches, and generate contextual suggestions.

- **Backend calculations:** Calculate money, validate limits, and check totals using reliable code rather than relying on an AI text answer.

- **Planning logic:** Generate tasks and dependencies from confirmed requirements, then schedule them against the deadline.

- **User approval:** Save important choices only after the user confirms them.

- **NEW** **Database transaction for trades:** The swap of two inventory items must be one all-or-nothing database transaction written in backend code, never decided by AI text.

## **Dynamic update rules**

| **What changed?**                             | **What should update?**                                                                                                                                                        |
|-----------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Total budget                                  | Allocations, remaining amount, and affected cost recommendations.                                                                                                              |
| One component's budget                        | That component's options and any affected overall allocation.                                                                                                                  |
| Inventory                                     | Material needs, purchase recommendations, and affected build approaches.                                                                                                       |
| Material or product                           | Related cost, sourcing, and construction tasks.                                                                                                                                |
| Build approach                                | Tasks for that component, its dependencies, cost, and schedule.                                                                                                                |
| Deadline                                      | Task dates, durations, feasibility, and buffer time.                                                                                                                           |
| Task completion                               | Progress and tasks that depend on the completed work.                                                                                                                          |
| **NEW** **Trade completed**                   | Both users' inventories; for each user, the affected component's owned/missing status, Make/Buy/Alter/Commission choice, cost, and related tasks. Nothing else is regenerated. |
| **NEW** **Item listed or listing removed**    | The item's status (Available or Listed). The item stays owned and is not shown as a purchase need for the lister.                                                              |
| **NEW** **Trade offer cancelled or declined** | Locked items return to Available. No inventory change.                                                                                                                         |

> **Do not regenerate everything for a small change.** Preserve completed tasks, unrelated choices, and the user's edits. If the system cannot safely determine what changed, explain the issue and ask the user before replacing information.

# **9. Proposed dashboard layout**

The dashboard is the user's main workspace after recommendations are prepared. It should show the current project state and provide access to the four core parts.

| **Dashboard section**              | **What the user sees**                                                                                                                                                      |
|------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Project overview**               | Character or costume goal, reference images, deadline, and overall status.                                                                                                  |
| **AI suggestions**                 | Readable recommendation cards and suggested next steps, with accept/edit/reject controls.                                                                                   |
| **Budget**                         | Total budget, allocated amount, spent amount, remaining amount, and warnings.                                                                                               |
| **Costume components**             | Owned, missing, selected, purchased, in progress, and completed items.                                                                                                      |
| **Materials and shopping**         | Recommended materials, product search, selected listings, and purchase status.                                                                                              |
| **Build approach**                 | Make, Buy, Alter, or Commission decisions for each component.                                                                                                               |
| **Task plan**                      | Phases, task list, dates, dependencies, progress, and edits.                                                                                                                |
| **Readiness**                      | A transparent progress summary based on confirmed components and tasks.                                                                                                     |
| **NEW** **Marketplace and trades** | My listings and their status, incoming and outgoing offers, trades waiting for confirmation, and trade history. Items in the inventory show Available, Listed, or In trade. |

# **10. What should be measured during evaluation?**

| **Component**                                        | **Possible evaluation measures**                                                                                                                                                                                                                                                                                      |
|------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Budget Guidance**                                  | Calculation correctness, total-budget compliance, usefulness of alternatives, and correct updates after changes.                                                                                                                                                                                                      |
| **Character Suggestion**                             | Relevance, resource compatibility, budget suitability, and user/expert ratings.                                                                                                                                                                                                                                       |
| **Attire Analysis**                                  | Precision, recall, F1-score, and user-confirmed component accuracy using a labeled test set.                                                                                                                                                                                                                          |
| **Materials Recommendation**                         | Material suitability, catalog match quality, source accuracy, and expert/user ratings.                                                                                                                                                                                                                                |
| **Task Planning**                                    | Task relevance, dependency correctness, schedule feasibility, preservation of completed tasks, and user acceptance.                                                                                                                                                                                                   |
| **NEW** **Marketplace trading (functional, not AI)** | Swap correctness (both inventories change, or neither), no duplicate or lost items, consent gate always enforced for not-owned listings, ownership-type rule enforced (not-owned listing blocked for Sell only), and test pass rate of the Section 18.12 cases. This is functional testing, not an AI accuracy claim. |

Compare dynamic task generation with a simple fixed-template baseline if the thesis needs to demonstrate the value of context-based planning. Use a clearly defined test set and evaluation method.

# **11. Existing application: reuse before rebuilding**

The November 9 changelog describes an existing Expo/React Native application, backend, Python/Flask AI service, database, image consent and analysis paths, character catalog, budget work, inventory-backed 3D preview, and local task-generation logic. The proposed design must extend these foundations rather than assume they are absent.

| **Existing foundation**                                       | **Design instruction**                                                                                                                                                                                                                |
|---------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Projects and briefing screens                                 | Keep the current navigation and extend existing screens where suitable.                                                                                                                                                               |
| Image consent and review                                      | Reuse the existing consent and component-confirmation flow. Do not create a duplicate consent system.                                                                                                                                 |
| Local image pipeline and Gemini                               | Inspect both paths and their limits. Do not assume one is automatically the fallback for the other.                                                                                                                                   |
| Budget backend work                                           | Verify authenticated persistence and live UI before expanding it.                                                                                                                                                                     |
| Character catalog and matcher                                 | Inspect existing catalog and matching services before adding new ones.                                                                                                                                                                |
| 3D preview and assets                                         | Keep the planning workflow usable even when a particular 3D asset is unavailable.                                                                                                                                                     |
| Existing task generation                                      | Extend it into context-based planning; do not replace it without evidence.                                                                                                                                                            |
| **NEW** **Existing marketplace, inventory, and listing code** | Inspect first. Reuse the existing inventory table, listing screens, and listing auto-block. Do not assume they already support ownership checks, consent, or swaps. Verify before building anything new.                              |
| **NEW** **Existing consent flow**                             | The new seller consent form is a different consent (about listing a not-owned item). Reuse the existing consent screen pattern and storage style where suitable, but keep image-consent records and listing-consent records separate. |

# **12. Rules that must always be followed**

| **Rule**                               | **Meaning**                                                                                                                                                                                                                |
|----------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Human decisions**                    | AI suggests. The user confirms important choices before they are saved or acted on.                                                                                                                                        |
| **No fake information**                | Do not invent product prices, sellers, availability, material specifications, image matches, or completed tests.                                                                                                           |
| **Clear uncertainty**                  | Label estimates, approximations, and low-confidence detections.                                                                                                                                                            |
| **Consent**                            | Do not send images to an external AI service before the required consent choice.                                                                                                                                           |
| **Manual option**                      | If image processing is declined or unavailable, allow manual project entry.                                                                                                                                                |
| **Budget safety**                      | Use backend calculations and validate totals. Do not let generated text silently change confirmed financial records.                                                                                                       |
| **Editable results**                   | Let the user add, edit, delete, reorder, accept, or reject suggestions and tasks.                                                                                                                                          |
| **Safe re-planning**                   | Update affected work only and preserve completed or unrelated work.                                                                                                                                                        |
| **Existing code first**                | Inspect current source, services, database, and dependencies before building.                                                                                                                                              |
| **Honest testing**                     | Separate tests that passed from live browser, phone, provider, and database behavior that remains unverified.                                                                                                              |
| **NEW** **Owned items only in trades** | A trade can only move items that are currently in the owning user's inventory. Ownership never moves by AI decision.                                                                                                       |
| **NEW** **Swap is all or nothing**     | Both inventory changes happen together in one backend transaction, after both users confirm. If anything fails, nothing moves.                                                                                             |
| **NEW** **Not-owned listing rule**     | A listing for an item or service the lister does not own is allowed only if the listing type is Trade or Both, and only after the seller consent form.                                                                     |
| **NEW** **Tell the buyer**             | Every listing outside owned items shows a clear notice, and the other user must acknowledge it before sending an offer.                                                                                                    |
| **NEW** **Existing safeguards stay**   | Holder identity verification, the automatic listing screen (the only automatic block), the Holder appeal path, and transaction-scoped chat still apply to every listing and trade. The consent form does not replace them. |

# **13. Library and component installation rules**

- Inspect package.json, lockfiles, Python requirements, environment files, and current service setup first.

- Check whether an existing library or service already provides the required capability.

- Reuse working dependencies. Do not install a second package that does the same job without a clear reason.

- Install only genuinely missing packages that are compatible with the existing Expo, React Native, Node.js, and Python versions.

- Use the correct package manager and record the package name, version, purpose, and installation result.

- Do not expose API keys or secrets in mobile code, source control, or logs.

- Run focused tests and a full relevant typecheck after changes. Record existing baseline failures separately from new failures.

# **14. Caveman-style coding-agent prompt rules**

Every future implementation prompt should use simple words but give complete instructions. Simple wording must not mean incomplete requirements.

| **Prompt section**       | **What the agent must be told**                                                          |
|--------------------------|------------------------------------------------------------------------------------------|
| **1. Task**              | State exactly what to inspect or build.                                                  |
| **2. Existing system**   | Name the relevant existing screens, files, services, and behavior to inspect and reuse.  |
| **3. Expected behavior** | Describe what happens from the user's first action to the final result.                  |
| **4. User controls**     | List what the user can add, edit, delete, accept, reject, and confirm.                   |
| **5. Connections**       | Explain which other core components and project records must update.                     |
| **6. Dependencies**      | Inspect first. Reuse existing packages. Install only missing compatible libraries.       |
| **7. Protection rules**  | Say what must not be replaced, deleted, reset, or changed.                               |
| **8. Tests**             | Give exact test cases and explain what success means.                                    |
| **9. Report**            | List changed files, packages, tests, failures, remaining risks, and unverified behavior. |

# **15. Should prompts be sent in the same agent session?**

> **Recommendation:** start a new dedicated coding-agent session for the implementation stage, but keep the same project workspace and Git branch.

- Use the current discussion to finish the design. Do not send implementation prompts yet.

- In the new agent session, first ask for a read-only audit of the current source code, dependencies, database, services, tests, and changelog.

- Review the audit before approving the implementation plan.

- Then implement one major feature at a time, test it, and document the result.

- Do not run two coding agents against the same working files at the same time.

# **16. Proposed design and implementation stages**

| **Stage**             | **Work**                                                                                | **Code changes?**        |
|-----------------------|-----------------------------------------------------------------------------------------|--------------------------|
| **01 Flow design**    | Finalize the user journey, screens, decisions, and update behavior.                     | No                       |
| **02 System audit**   | Inspect existing code, services, dependencies, data, and tests.                         | No                       |
| **03 Architecture**   | Define shared project context, data flow, and component connections.                    | Design first             |
| **04 UI/UX**          | Finalize screen layouts and interactions.                                               | Only after approval      |
| **05 Implementation** | Extend and connect the four core components.                                            | Yes                      |
| **06 Testing**        | Test calculations, recommendations, persistence, re-planning, and real-device behavior. | Yes, if fixes are needed |

# **17. Current design status**

| **Decision**                    | **Current direction**                                                                                                                                                     |
|---------------------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Project entry                   | Text description, uploaded character/reference image, or both.                                                                                                            |
| AI generation                   | Automatic after briefing and component confirmation.                                                                                                                      |
| Recommendation display          | Show suggestions and planning steps in the project dashboard.                                                                                                             |
| Task generation                 | Generate the initial complete plan automatically.                                                                                                                         |
| Later changes                   | Update affected components and tasks only; preserve unrelated and completed work.                                                                                         |
| User control                    | User can review, accept, edit, add, delete, and reject.                                                                                                                   |
| Agent prompt                    | Do not send implementation prompt until the flow and existing-system audit are approved.                                                                                  |
| **NEW** **Marketplace trading** | Design stage. Rules in Section 18 are proposed from the latest direction. Nothing here is implemented or tested.                                                          |
| **NEW** **Not-owned listings**  | Allowed only with Trade or Both, plus seller consent form and buyer notice. Completion handling for these listings is a proposal waiting for confirmation (Section 18.8). |

# **18. Marketplace trading and ownership transfer**

> **NEW** **Whole section is new in Version 2.** Status: proposed design. No part is claimed as built, tested, or verified.

## **18.1 Purpose**

Let verified users list and trade the cosplay items they currently own, so that a trade changes both users' inventories for real. Let users also offer an item or service they do not own, but only through a clear consent step that protects the other users.

## **18.2 Confirmed rules from the user's direction**

| **Rule** | **Statement**                                                                                                                                                                                                      |
|----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **R1**   | Trading uses **currently owned items**. Items shown when a user creates a listing, or picks what to offer, come from that user's own inventory.                                                                    |
| **R2**   | Items that a user lists must exist in that user's inventory, and after a completed trade the received item must appear in the **other user's inventory**.                                                          |
| **R3**   | When a trade happens, items **swap places**: the item goes from user A to user B, and likewise the other item goes from user B to user A.                                                                          |
| **R4**   | A user may list something **outside their owned items** (a service, or a specific item not in their inventory) **only after a consent form** in which they agree they are offering it and it is not an owned item. |
| **R5**   | The consent must also be **told to the other users** who want to buy or trade for that listing.                                                                                                                    |
| **R6**   | A user may list without owning the item **if and only if** the listing type is **Trade or Both** (Sell and Trade). A Sell-only listing needs an owned item.                                                        |

## **18.3 Listing type and ownership matrix**

| **Listing type**          | **Item in lister's inventory?** | **Allowed?**      | **Consent form needed?**                                                           |
|---------------------------|---------------------------------|-------------------|------------------------------------------------------------------------------------|
| Sell only                 | Yes                             | Yes               | No                                                                                 |
| Trade only                | Yes                             | Yes               | No                                                                                 |
| Both (Sell and Trade)     | Yes                             | Yes               | No                                                                                 |
| **Sell only**             | **No**                          | **Blocked**       | Not applicable. Show: switch to Trade or Both, or add the item to inventory first. |
| **Trade only**            | **No**                          | Yes, with consent | **Yes**, before the listing is saved                                               |
| **Both (Sell and Trade)** | **No**                          | Yes, with consent | **Yes**, before the listing is saved                                               |

*Holder identity verification and the automatic listing screen (permitted-category check) apply to every row. A listing that fails the screen is blocked and can be appealed through the Holder appeal path.*

## **18.4 Listing flow**

1.  Check that the user is Holder-verified. If not, stop and show how to get verified.

2.  User opens Create Listing and chooses the listing type: Sell, Trade, or Both.

3.  The screen shows the user's inventory as the item picker. Only owned items appear here.

4.  **Owned item chosen:** item details fill from the inventory record. The item status becomes Listed. Go to step 7.

5.  **User says the item or service is not in the inventory:** check the listing type. If Sell only, block and explain. If Trade or Both, show the consent form (Section 18.5).

6.  If the user does not agree to the consent form, stop. Nothing is saved. If the user agrees, save the consent record, then continue.

7.  Run the automatic listing screen. If blocked, show the reason and the Holder appeal path. If passed, publish the listing.

8.  A not-owned listing is published with a visible notice badge (Section 18.5) so that other users see it before opening it.

## **18.5 Seller consent form and buyer notice**

### **When it appears**

Only when the lister chooses a service or an item that is not in their inventory, and only when the listing type is Trade or Both.

### **What the form must contain**

- The exact item or service being listed, in the lister's words.

- A plain statement: "This item or service is not in my ForgeMind inventory. I agree that I am offering it, and I understand other users will be told this before they buy or trade."

- How the lister will provide it (for example: made to order, will source it, service done by me). The lister types this; the system does not invent it.

- A required "I agree" action and a "Cancel" action. No pre-checked box.

### **What the system stores**

Which user, which listing, the exact consent wording and its version, the text the user entered, and the date and time. A saved consent record is never edited. Use the project's existing consent screen pattern; do not use Alert.alert on web.

### **What other users see**

- A badge on the listing card: "Not in seller's inventory. Seller consent on file."

- On the listing page, the seller's own description of how they will provide it.

- Before an offer or purchase request can be sent, the user must tick an acknowledgement: "I understand this item or service is not in the seller's inventory." The acknowledgement is stored with the offer.

## **18.6 Trade offer and swap flow**

1.  User B opens a listing from user A. The listing type decides what B may do: Trade or Both allows an offer of items; Sell or Both allows a purchase request.

2.  For a trade, B chooses what to offer from **B's own inventory** (owned items only).

3.  If A's listing is not-owned, B sees the notice and ticks the acknowledgement first.

4.  The system saves a structured offer (A's item or service in exchange for B's item or items). B's offered items change to In trade and cannot be listed or offered elsewhere.

5.  User A reviews the offer: Accept, Counter, or Decline. Decline unlocks B's items and ends the offer. Counter returns to step 2 with changed terms.

6.  After Accept, **both users confirm the final swap** in the app. Chat remains transaction-scoped and is not analyzed by AI.

7.  The backend runs one all-or-nothing transaction: A's listed item is removed from A's inventory and added to B's inventory; B's offered item is removed from B's inventory and added to A's inventory. If any step fails, everything rolls back.

8.  The system saves an ownership transfer record, closes the listing, resets both items to Available under their new owners, and tells both users.

9.  Each user's inventory-linked recommendations refresh only for the affected components (Section 8, dynamic update rules).

## **18.7 Inventory before and after a swap**

|                      | **Before the swap**                          | **After the swap**                                           |
|----------------------|----------------------------------------------|--------------------------------------------------------------|
| **User A inventory** | Has item X (Listed). Does not have item Y.   | Does not have X. Has Y (Available).                          |
| **User B inventory** | Has item Y (In trade). Does not have item X. | Does not have Y. Has X (Available).                          |
| **Records**          | Offer saved, both confirmations pending.     | Ownership transfer record saved for X and Y. Listing closed. |

## **18.8 Not-owned listings: completion handling (PROPOSED, needs confirmation)**

In a not-owned listing the lister has no inventory item to move, so the standard two-way swap cannot happen. The rule below is a proposal only and must be confirmed by the user before implementation.

- B's offered owned item moves to A's inventory only after B confirms that A delivered the item or service (for a physical item, after B confirms receipt).

- A physical item received this way is added to B's inventory as a new record, marked as received by trade. A service creates a completed-service record and no inventory record.

- Until B confirms, B's offered item stays In trade (locked) and can be released by cancelling before delivery.

- ForgeMind still does not mediate disputes, arrange shipping, or process payments. Disputes go through the Holder.

## **18.9 States**

| **Object**         | **Allowed states**                                                                                                |
|--------------------|-------------------------------------------------------------------------------------------------------------------|
| **Inventory item** | Available, Listed, In trade, Transferred (old record kept in history).                                            |
| **Listing**        | Draft, Blocked by screen, Published, Has pending offer, Closed (traded or sold), Removed by lister.               |
| **Offer**          | Sent, Countered, Accepted (waiting for both confirmations), Confirmed, Declined, Cancelled, Failed (rolled back). |

## **18.10 Data to store (proposed; inspect the existing schema first)**

- **Inventory item:** owner, name, category, condition, status, how obtained (added by user or received by trade).

- **Listing:** lister, listing type, linked inventory item or not-owned description, status, screen result.

- **Listing consent:** user, listing, wording version, user-entered text, time. Never edited.

- **Offer:** listing, offering user, offered inventory items, acknowledgement of not-owned notice, status, both confirmations with times.

- **Ownership transfer:** item, from user, to user, offer, time. Never edited.

*Table and column names are not decided here. They must follow the existing database naming after the audit.*

## **18.11 Integrity checks and edge cases**

| **Case**                                         | **Required behavior**                                                                         |
|--------------------------------------------------|-----------------------------------------------------------------------------------------------|
| Same item listed twice                           | Blocked. One inventory item can have only one active listing or offer.                        |
| Listed item edited or deleted from inventory     | Blocked while Listed or In trade. The user must remove the listing or cancel the offer first. |
| Offered item no longer available at confirmation | Swap fails and rolls back. Both users are told. Nothing moves.                                |
| One user confirms, the other does not            | No swap. Items stay locked until both confirm or the offer is cancelled.                      |
| Two users offer on the same listing              | Listing accepts one confirmed swap only. The second offer is declined or fails safely.        |
| User tries Sell only for a not-owned item        | Blocked with a clear message.                                                                 |
| Consent skipped or cancelled                     | Listing is not saved.                                                                         |
| User not Holder-verified                         | Cannot list, offer, or chat.                                                                  |
| Listing fails the automatic screen               | Blocked before publishing. Holder appeal path is offered.                                     |

## **18.12 Test cases (to run after implementation)**

| **\#** | **Test**                                                 | **Success means**                                                                 |
|--------|----------------------------------------------------------|-----------------------------------------------------------------------------------|
| T1     | Owned item, Sell, publish.                               | Listing is published; item shows Listed.                                          |
| T2     | Not-owned item, Sell only.                               | Blocked with message; nothing saved.                                              |
| T3     | Not-owned item, Trade, user cancels consent.             | Nothing saved.                                                                    |
| T4     | Not-owned item, Trade, user agrees.                      | Consent record saved; listing published with notice badge.                        |
| T5     | Not-owned item, Both, user agrees.                       | Same as T4.                                                                       |
| T6     | Other user opens a not-owned listing.                    | Notice and badge are shown; offer is blocked until acknowledgement is ticked.     |
| T7     | B's offer picker.                                        | Shows only B's own inventory items.                                               |
| T8     | Both confirm a swap of X and Y.                          | X is only in B's inventory and Y is only in A's inventory; transfer record saved. |
| T9     | Force failure during the swap.                           | Both inventories unchanged; both users told.                                      |
| T10    | Try to list or offer an item already Listed or In trade. | Blocked.                                                                          |
| T11    | Decline or cancel an offer.                              | Locked items return to Available.                                                 |
| T12    | Two users confirm swaps on one listing at the same time. | Only one swap succeeds.                                                           |
| T13    | Unverified user tries to list.                           | Blocked.                                                                          |

*Mark each test EXECUTED-VERIFIED, REVIEWED, or UNVERIFIED when reported.*

## **18.13 Open questions for the user to confirm**

1.  Rule R2 is read as: the item a user lists is shown from their own inventory, and a completed trade places each item in the other user's inventory. Is this the intended meaning?

2.  Section 18.8: is the proposed handling for not-owned listings acceptable (receipt confirmation, then a new inventory record for physical items)?

3.  Can one trade include several items on one or both sides, or one item per side only?

4.  For Sell or Both listings, ForgeMind does not process payments. Is a sale confirmed by both users in the app, with money handled outside, and does the sold item then move to the buyer's inventory the same way?

5.  Who writes the final legal wording of the seller consent form (adviser, Holder, or the group)? Draft wording above is a design placeholder, not legal advice.

## **18.14 Honest status**

> Proposed design only. Not implemented. Not tested. Not verified. The existing marketplace and inventory code must be audited before any of this is built (Section 11).

# **Appendix A: Suggested wording for the Concept Checklist (not yet applied)**

The submitted Concept Checklist Form was not edited, because it is a signed department form. Suggested sentences to add if the adviser allows an update:

### **Add to Scope (at the end of the marketplace sentences)**

*"Marketplace trading operates on items a user currently owns: listings draw from the lister's inventory, and a confirmed trade swaps the two items between the two users' inventories in a single all-or-nothing operation. A user may list an item or service outside their owned items only when the listing type is Trade or Both, after agreeing to a seller consent form, and all other users are notified of this before they can offer or buy."*

### **Add to Limitation**

*"Seller consent confirms only that the lister knows the item or service is not in their inventory; it does not verify that the lister can actually provide it. The system does not process payments, arrange shipping, or mediate disputes arising from such listings."*

> **Possible conflict found:** The Concept Checklist still describes the 3D visualization as using a "self-selected size-slider" and plus-size range. The Agent Framework states that slider scaling was cancelled on 28 Sep 2026 and that fixed base bodies (Type A / Type B) are used. The checklist should be reconciled with the adviser.

# **Appendix B: Revision log**

| **Version** | **Date**     | **Change**                                                                                                                                                                                                                                        |
|-------------|--------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 1           | Earlier      | Original Master System Framework (17 sections).                                                                                                                                                                                                   |
| 2           | Nov 12, 2026 | Added Section 18 (marketplace trading and ownership transfer). Added NEW items to Sections 1, 2, 3, 4 (Phase 6), 5, 6, 7, 8, 9, 10, 11, 12, 17. Added Appendices A and B. All Version 1 content kept. Heading dashes changed to colons for style. |

# **End of framework**

*ForgeMind is intended to help each user move from a cosplay idea to a realistic and editable project plan. The system analyzes the user's goal and resources, recommends options, prepares the work, and adapts when the user makes a change. The user remains in control of every important decision.*
