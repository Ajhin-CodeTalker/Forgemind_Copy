# Planning UI inspection before Task 06B

2026-11-10 — **REVIEWED: source/history inspection only.** No Task 06B implementation. Only this report was created; no application source, existing buttons, database, migration, environment or service was changed. Migration 031 was not applied. No live UI/session/backend request was exercised, so this report establishes code behavior, not the selected device's current runtime state.

## 1. Which implementation introduced the buttons?

| Button | Origin and evidence |
|---|---|
| Save to my project | Existing budget wiring, present in mobile commit `c241ae0` dated 9 November 2026, titled `feat: wire confirmed budget guidance to existing planning backend`. Task 02 subsequently extended the operations and confirmation/recovery behavior. |
| Reload guidance | Present in the same pre-Stage-1 budget panel/commit. |
| Reload project information | Task 02 foundation repair's `ProjectFoundationPanel` and `useProjectContext`, documented in [TASK-02-FOUNDATION.md](TASK-02-FOUNDATION.md). That panel is still uncommitted foundation work; no separate introducing commit was established. |

These three buttons are earlier functionality. Task 06 Stage 1 added the separate assessment and Gemini buttons; their presence does not mean Task 06B was implemented.

## 2. What does each existing button do?

- **Save to my project, when no budget plan is loaded:** prepares creation of component budget guidance from the project budget and confirmed components. It first opens a confirmation modal. Confirming sends `POST ${API_BASE_URL}/planning/`; cancelling sends no save. A saved shared context and nonempty confirmed component review are required. The backend creates/retrieves the owner-linked plan and records its ledger state.
- **Save to my project, in a budget confirmation/overspend option:** confirms the particular pending budget operation, such as an allocation or overspending choice, through the existing backend ledger. It is not a generic save of the whole project. The special local-link recovery action only retries saving the budget-plan ID on the device.
- **Reload guidance:** reads the saved device plan-ID link and fetches that backend plan with `GET /planning/:planId`. Without a device link, it looks up `GET /planning/linked/:localProjectId` and can save a recovered link locally. It clears displayed overspend options and triggers shared-context refresh. It does not run feasibility, invoke Gemini, apply a proposal or create a backend project.
- **Reload project information:** reruns the shared-context assembler. It rereads the brief, component review and local consent, reloads budget guidance, and combines those with the current project/task/local-budget, inventory and event context values. It does not independently fetch every inventory/event/project source again, synchronize the entire project, or save task proposals.

Sources: [BudgetGuidancePanel.tsx](../src/components/BudgetGuidancePanel.tsx), [budgetGuidance.ts](../src/utils/budgetGuidance.ts), [ProjectFoundationPanel.tsx](../src/components/ProjectFoundationPanel.tsx), [useProjectContext.ts](../src/hooks/useProjectContext.ts).

## 3. Are they connected to the new Stage 1 assessment?

They share the same budget panel, controller and ledger data, but **none of these three buttons calls the new feasibility endpoint**. Saving/refreshing existing guidance supplies the plan that assessment needs. Assessment itself is read-only; Gemini explanation has its own per-request consent modal.

## 4. Does Save save locally or through the backend?

**The Planning budget save normally writes through the backend.** `BudgetGuidanceService` attaches the saved Bearer session token. Backend `planning_plans` and `planning_ledger` hold the financial plan/history; AsyncStorage holds an account/local-project-scoped link to its plan ID.

The project, brief and task stores remain device-first. Saving this budget does not upload/synchronize the whole project. The same button wording elsewhere in the app can perform different actions; this finding concerns Planning's budget panel.

Sources: [BudgetGuidanceService.ts](../src/services/BudgetGuidanceService.ts), [budgetAdapter.ts](../src/utils/budgetAdapter.ts), [backend repository](../../forgemind-backend/src/planning/repository.ts).

## 5. Why the missing verified backend project UUID warning?

`assembleProjectContext` emits it whenever the local project lacks `backend_project_id`. Local project IDs and backend budget-plan IDs are distinct from backend project UUIDs. Existing project creation does not automatically create a corresponding backend project, and budget creation permits `project_id: null`.

The warning's phrase “Budget is linked on this device only” describes the missing canonical project association; **it does not mean the budget ledger is stored only locally**. The backend can also recover the owner-scoped local-project correlation stored in the budget ledger. The warning checks the local field's absence; it does not query the database to prove that no related project record exists anywhere.

Source: [sharedProjectContext.ts](../src/utils/sharedProjectContext.ts). [Task 03 acceptance](TASK-03-ACCEPTANCE.md) historically demonstrated a backend budget with a null project link; that is not a fresh inspection of your selected project's records.

## 6. Can this project access GET feasibility?

**Yes in the current design, once it has a successfully loaded owner-accessible backend budget plan. A backend project UUID and Migration 031 are not required.** The URL is:

```text
GET ${API_BASE_URL}/planning/:budgetPlanId/feasibility
```

Here `:budgetPlanId` is `controller.current.plan.id`, not the local project ID or a backend project UUID. The backend authenticates the session and loads the owner-filtered plan.

If the screen shows the initial Save button with no plan total/component ledger, its controller currently has no loaded budget plan, so assessment is not available yet. That can mean no plan was created, or loading failed; the visible error distinguishes failures. The UUID warning alone cannot determine which case applies.

Actual access still depends on a valid session, reachable configured API, an accessible plan and a running backend containing the Stage 1 route. These runtime conditions were not tested here. Task 03 previously documented an older running backend missing some planning routes; this is historical evidence, not a diagnosis of the current server.

Sources: [backend router](../../forgemind-backend/src/planning/router.ts), [backend mount](../../forgemind-backend/src/index.ts), [mobile controller](../src/utils/budgetGuidance.ts).

## 7. Where should the new buttons appear?

In **Project → Planning → Budget guidance**, below the “Plan total” sentence and above actual-spending totals/component cards:

1. **Assess budget feasibility** — requests the read-only GET assessment.
2. **Ask Gemini to explain budget risks** — opens disclosure/Allow/Decline; Allow requests `POST /planning/:budgetPlanId/analyze`.

Both are inside the `current`-plan branch of `BudgetGuidancePanel`. They are hidden while guidance initially loads or no plan is loaded. The parent screen also requires a selected project, user email and enabled `budgetPlanning` capability (currently true). Gemini configuration does not control button visibility; an unconfigured service returns an unavailable result after an allowed request.

Consequently, seeing the initial Save button plus both reload controls is consistent with this implementation and does not demonstrate missing Task 06B work. If a plan total is visible but these new buttons are absent, the viewed app may be using an older bundle; that remains an unverified possibility.

**Stop point:** inspection complete; wait for review. No saves, reload actions, provider requests or migration operations were performed during this inspection.
