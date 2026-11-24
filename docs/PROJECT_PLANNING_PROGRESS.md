# ForgeMind project planning implementation

Updated: October 31, 2026 (Asia/Manila).

Product reference: `ForgeMind_Complete_Guide.pdf`, prepared October 31, 2026,
provided from `Context_Papers/Con-Template`. A searchable local extraction is
saved as `docs/ForgeMind_Complete_Guide.extracted.txt`.

Implement the guide progressively in the existing mobile app. The guide is the
product reference; its example names, dates, confidence values and prices are
illustrations, not application defaults or measured results.

## Current delivery: milestone 1 — saved project brief

Implemented in `forgemind-mobile`:

- Home → **Plan from a reference** → **New project brief**. No catalog selection
  is required to start this path.
- Character/outfit name, reference image with preview and replacement, three
  skill levels, peso budget and target date, following guide Part 2, Step 01.
- Save and reopen a brief from Home. Updates retain the same brief identity.
- Account-scoped, versioned local persistence. Reference image bytes are saved
  with the brief, so the image does not depend on an expiring picker/blob URL.
- Input validation: required name/image, image format and 1 MB limit, nonnegative
  budget with two decimal places, real calendar date and no past deadlines on save.
- Visible read/write errors. Unreadable saved data is never silently reset;
  failed writes do not display a successful save. Concurrent saves are serialized.

This is a saved brief, not a generated plan. The primary action is **Save project
brief** until a working analysis stage can produce components for review. Storage
is currently local to this device/browser. Server sync is still pending.

Existing selected-variant project creation and 3D preview remain available while
the reference-based planning journey is built. Briefs do not create seeded tasks,
budget rows, readiness scores, or inventory ownership claims.

## Implementation sequence and acceptance criteria

| Milestone | Guide steps | State | Acceptance criteria |
| --- | --- | --- | --- |
| 1. Project brief | 01, p.7 | Implemented; UI validation pending | Create without a catalog selection, save all five inputs, restart and reopen; another account cannot see the brief. |
| 2. Analysis and component review | 02–04, pp.8–10 | Next | Analyze the actual reference; cancellable request with real status; edit/add/delete six component types including accessory; preserve source evidence and user corrections; confirm before proceeding. |
| 3. Outfit preview integration | 05, p.11 | Existing viewer; integration pending | Confirmed component colors and styles drive the existing viewer; both bodies, front/side/back and layer controls work; unsupported items remain in the checklist with an explicit label. |
| 4. Dated task plan | 06, p.12 | Existing manual tasks; generation pending | Confirmed sourcing and skill produce editable tasks grouped by component, due dates and a countdown from the actual deadline; own/buy/make affect task choice. |
| 5. Budget and expenses | 07, pp.13–14 | Existing manual budget; integration pending | Own it contributes zero new acquisition cost; estimates identify their source; expenses track actual spending; totals derive from component/expense records. |
| 6. Budget alerts | 08, p.15 | Pending | Detect overrun from those same totals; name the cost driver; suggestions require a user decision and never alter a plan silently. |
| 7. Smart shopping | 09, p.16 | Pending | Generate search terms from confirmed buy components; exclude owned items; show a price basis rather than invented market prices. |
| 8. Summary and sharing | 10, p.17 | Pending | Summary agrees with tasks, component ownership and budget; save/share only actual project data; document the readiness formula. |
| 9. Server persistence | Cross-cutting | Pending | Account-owned records, authenticated authorization, reference uploads, local migration, reload across two devices and explicit sync failure behavior. |

Milestone 1 completes the brief capture and persistence portion of Step 01.
The guide's **Analyze with AI** action belongs to milestone 2. Do not count any
later milestone complete merely because a screen or helper already exists.

## Findings from the source audit

- `ProjectsContext.tsx` initializes projects/tasks/budget from static datasets and
  resets them on account changes. It is not a persistent server project store.
- `CreateProjectScreen.tsx` requires a selected catalog variant; it does not
  provide the guide's reference-first brief. The new brief entry removes that
  prerequisite for the new journey.
- `ProjectDashboardScreen.tsx` already contains manual task, budget, event and
  milestone tools plus `CostumeViewer`. Reuse these instead of adding another
  independent plan/dashboard data model.
- `ProjectPlanningScreen.tsx` already wires a costume viewer and owned-item
  controls. Some character-to-catalog mapping is still hardcoded.
- `outfitExtractor.ts` and `extractedOutfit.ts` provide a deterministic five-slot
  baseline (wig/top/bottom/shoes/gloves). The guide has six component types with
  accessories included. The extractor is not itself a connected project-analysis
  endpoint; the new brief makes no claim that analysis has happened.
- Backend migration `006_domain_6_projects.js` defines project/task/budget/
  milestone tables, but the active backend has no project router. Catalog UUID
  foreign keys must be reconciled with free-form reference briefs before sync.

## Product decisions carried forward from the guide

- Existing authored garments are the initial 3D rendering path. Photo-faithful
  try-on remains a separate visual-standard decision, not an implied promise.
- Five 3D slots versus six planning component types: an accessory can stay in
  checklist, tasks and budget without being falsely shown as supported in 3D.
- Own it / Buy it / Make it is user-confirmed sourcing. Owning a component and
  previewing a target piece must remain distinct.
- Confidence percentages require a calibrated source. The baseline's
  low/medium/high labels must not be converted into invented percentages.
- Use computed totals: the guide identifies inconsistent sample budget totals
  and component statuses; do not copy those inconsistencies.
- Voice commands, ghost pieces, comparison and saved looks are marked proposed
  in the Wearing journey. They are separate from the ten-step planning delivery.

## Verification

Automated: from `forgemind-mobile`, run `npm run test:planning-briefs` (Node 24+).
Nine tests cover budget validation, required inputs, dates, image limits,
persistence across repository instances, account isolation, editing, concurrent
saves, corrupt data protection, failed writes/retry, expired-brief handling and
separate reference entries with failed-commit rollback. Image data is stored in
bounded entries separate from the brief index so multiple briefs do not grow a
single storage entry beyond Android's practical row limit.

Validation result: **9 tests passed**. Full app TypeScript checking reports
**28 errors outside the changed files**, in existing chat, theme, listing, photo,
preview and backup-tool files. No diagnostics were reported in the new brief
files or modified navigation/Home files. The output is retained in
`forgemind-mobile/docs/changes/PROJECT_PLANNING_BRIEF_TYPECHECK.txt`.
`git diff --check` passed. The app must not be described as build-clean.

Implementation references: [Expo SDK reference required by AGENTS.md](https://docs.expo.dev/versions/v57.0.0/),
[installed SDK 58 image picker API](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/),
and [AsyncStorage storage limits](https://react-native-async-storage.github.io/2.0/advanced/Limits/).

Manual validation remains required on Expo web and a device:

1. Sign in; open Home → New project brief. Enter a unique outfit name, select an
   image, skill, budget and a future deadline, then save.
2. Open the saved brief, change budget and save; verify there is only one row.
3. Restart the app/browser and verify the image and all fields still load.
4. Switch accounts and verify the first account's briefs are not displayed.
5. Try blank fields, negative/malformed budget, invalid/past date, unsupported
   images and images above 1 MB. Each must show an actionable error.
6. Cancel the image picker and verify the existing reference remains intact.
7. Test storage-full/write failure: stay on the form with the entered values and
   an error; never show a saved brief that was not persisted.
8. Check narrow phone widths and light/dark themes. Verify the legacy project
   creation route still opens from the selected-variant card.
