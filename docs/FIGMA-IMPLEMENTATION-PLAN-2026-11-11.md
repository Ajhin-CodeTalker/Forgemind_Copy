# Figma implementation plan
Date: 2026-11-11 (Asia/Manila)
Status: REVIEWED / PROPOSED. No application source changes or runtime tests performed.
Design file: 23gHEhf4ikacM9zOqymcAQ
Session: 8bae3dd6-dbca-4cb8-b306-b5ea7df587cc

## Inspection coverage
One page, 49 top-level frames: foundations, 14 main screens, 34 scenario variants.
Full page structural metadata retrieved.
Detailed design context and screenshots retrieved for foundations and:
- 01 · Home (2:9655)
- 02 · Projects (2:9686)
- 04 · Reference added (2:9748)
- 06 · Costume breakdown (2:9810)
- 08 · Budget (2:9872)
- 09 · Timeline (2:9903)
- 10 · Material comparison (2:9934)
- 11 · Task detail (2:9965)
- 12 · Review AI plan (2:9996)
- 14 · Your space (2:10058)
New project, Project workspace, Materials, and Plan updated detailed requests were rejected by the Figma Starter-plan MCP call limit. Detailed scenario inspection and prototype wiring remain incomplete. Metadata alone is insufficient to implement missing screens accurately.

## Existing application
Target: forgemind-mobile. Expo ^58.0.17, React Native 0.88.0, React 19.3.0, TypeScript ~6.0.3, React Navigation 7.
App.tsx composes existing authentication, projects, inventory, events, marketplace, chat, calendar, consent and theme providers. Web wraps the app in PhoneFrame; Android and iOS share native architecture.
RootNavigator gates authentication/onboarding and supports cosplayer/organizer roles.
Current cosplayer tabs: Projects (Home label), Characters, OwnedItems, Marketplace, Profile.
ProjectStackNavigator includes home, all projects, create, briefs, reference review, project dashboard and planning.
ProjectPlanningScreen uses existing BudgetGuidancePanel, ProjectFoundationPanel, CharacterRecommendationsPanel, MaterialsPlanningPanel, DynamicPlanPanel and OwnedOutfitPanel.
useProjectContext and ProjectsContext supply existing data. Preserve account filtering, persistence, consent, correction history and error handling.
Backend package uses Express/PostgreSQL; no backend changes proposed for the initial visual pass.
Substantial pre-existing mobile modifications and untracked files must be preserved. Other worktree copies are not targets.

## Confirmed design specifications
- Primary #6546E8, deep #4930B5, lavender #F1EDFF, background #FAF9FF, ink #201B36, muted #716A85, success #18765A, warning #946016.
- White surfaces, border #E8E4F1.
- Inter: display 32/38 bold; heading 24/30 bold; section 18/24 semibold; body 14/21 regular; label 14/20 semibold; small 12/18 medium; micro 10/14 semibold.
- Spacing 4/8/12/16/24/32/48; touch targets at least 44; buttons 48; inputs 52; card radius 16; hero radius 24.
- Reference screens 390 x 844, content margin 24, bottom navigation 84 including reference home-indicator space. Use real system safe areas; do not draw fake status bars or duplicate native home indicators.
- Main navigation: Home, Projects, Plan, You. Core navigation: Parts, Materials, Budget, Timeline.
- Keep project imagery and values dynamic. Lunar knight, USD $800 and Nov 28 are sample content, not production defaults.
- Download exact Figma assets locally; no screenshot UI or temporary runtime URLs.

## Proposed implementation sequence
1. Complete missing Figma context/asset inspection when access permits. Read versioned Expo docs required by mobile AGENTS.md before code changes. Record baseline typecheck and relevant tests.
2. Adapt existing theme and shared Button/Input/Card/StatusBadge components. Preserve existing contracts and dark appearance; inspect shared-token callsites.
3. Adapt cosplayer navigation to four design destinations: Home reuses ProjectsScreen; Projects reuses AllProjectsScreen; Plan opens selected project or chooser; You adapts ProfileScreen. Retain Characters, OwnedItems and Marketplace through visible shortcuts and existing stacks. Update nested calls and web links together; preserve organizer access.
4. Implement Home/Projects cards, filters, empty states, continue/create actions, saved reference images and derived progress using existing data and callbacks.
5. Adapt CreateProjectScreen/NewBriefScreen and reference flows to New project/Reference added, retaining actual uploads, validation, consent and review. Optional sample mode must be explicitly selected and isolated.
6. Restyle ProjectDashboardScreen as Project workspace, using existing context and real metrics.
7. Implement core layouts using confirmed components for Parts, MaterialsPlanningPanel for Materials, BudgetGuidancePanel for Budget, DynamicPlanPanel for Timeline. Extract focused material comparison and task details while retaining persisted IDs.
8. Implement Review AI plan and Plan updated around verified persistence. Audit proposal/ledger support first: current MaterialsPlanningPanel saves a component material and explicitly does not update costs/tasks atomically. Do not simulate connected saves. Retain stale-data checks, cancellation, retry and errors.
9. Adapt ProfileScreen to Your space, retaining account/appearance/privacy controls and feature shortcuts. Add preferences only with actual persistence. Sample reset must never clear real user projects.
10. Test base screens and reachable state variants, compare visuals, correct differences and report remaining platform gaps.

## Design-state discrepancies
Variant metadata titled Materials approved still shows $680 planned/$120 buffer in several screens, while Plan updated shows $620/$180. Task completed variants retain 5/12 and 42% labels. Derive production totals/progress from persisted state rather than hardcoding contradictory reference numbers. Inspect full variants before final visual decisions.

## Validation
- Compare baseline and final TypeScript results; separate existing errors from regressions.
- Inspect and run relevant existing pure/planning/navigation tests: npm run test:pure, test-foundation-ui.mjs, test-four-core-planning.mjs, test-web-linking.mjs.
- Browser widths 320/360/390/768/1366: overflow, text scaling, keyboard/focus, scroll, safe areas and asset geometry.
- Exercise create/save/reopen, upload, empty/loading/error states, core navigation, material review/cancel/apply, failed save/retry, task completion/reopen and existing destinations.
- Compare against Figma at 390 x 844 using matching fixture data.
- Record Android and iOS acceptance separately. Browser or Android results do not establish iPhone acceptance.

## Frame inventory
- 2:9494: ForgeMind · Foundations &amp; components
- 2:9655: 01 · Home
- 2:9686: 02 · Projects
- 2:9717: 03 · New project
- 2:9748: 04 · Reference added
- 2:9779: 05 · Project workspace
- 2:9810: 06 · Costume breakdown
- 2:9841: 07 · Materials
- 2:9872: 08 · Budget
- 2:9903: 09 · Timeline
- 2:9934: 10 · Material comparison
- 2:9965: 11 · Task detail
- 2:9996: 12 · Review AI plan
- 2:10027: 13 · Plan updated
- 2:10058: 14 · Your space
- 2:11135: 01 · Home / Materials approved
- 2:11241: 02 · Projects / Materials approved
- 2:11338: 05 · Project workspace / Materials approved
- 2:11392: 06 · Costume breakdown / Materials approved
- 2:11460: 07 · Materials / Materials approved
- 2:11507: 08 · Budget / Materials approved
- 2:11571: 09 · Timeline / Materials approved
- 2:11623: 10 · Material comparison / Materials approved
- 2:11654: 11 · Task detail / Materials approved
- 2:11695: 12 · Review AI plan / Materials approved
- 2:11735: 14 · Your space / Materials approved
- 2:11767: 01 · Home / Task completed
- 2:11898: 02 · Projects / Task completed
- 2:12021: 05 · Project workspace / Task completed
- 2:12101: 06 · Costume breakdown / Task completed
- 2:12202: 07 · Materials / Task completed
- 2:12283: 08 · Budget / Task completed
- 2:12381: 09 · Timeline / Task completed
- 2:12484: 10 · Material comparison / Task completed
- 2:12542: 11 · Task detail / Task completed
- 2:12611: 12 · Review AI plan / Task completed
- 2:12678: 14 · Your space / Task completed
- 2:12735: 01 · Home / Materials + task completed
- 2:12866: 02 · Projects / Materials + task completed
- 2:12989: 05 · Project workspace / Materials + task completed
- 2:13069: 06 · Costume breakdown / Materials + task completed
- 2:13170: 07 · Materials / Materials + task completed
- 2:13251: 08 · Budget / Materials + task completed
- 2:13349: 09 · Timeline / Materials + task completed
- 2:13452: 10 · Material comparison / Materials + task completed
- 2:13510: 11 · Task detail / Materials + task completed
- 2:13579: 12 · Review AI plan / Materials + task completed
- 2:13646: 14 · Your space / Materials + task completed
- 2:13703: 13 · Plan updated / Materials + task completed

