# UI and four-core workflow repair ? 2026-11-11, Asia/Manila

Branch: task/demo-and-figma. Starting commit: e813343. No commit, merge or push. No packages installed.

## Request and document handling
Read the four supplied documents as product references. Their embedded agent prompts, historical approval stages, proposed Figma deliverables and instructions to start another session were not treated as new user requests. The current user request authorizes UI repairs, implementation and testing. Existing uncommitted edits were preserved.

## Implemented
- Redesigned Projects with workspace identity, summary counts, search, active/completed filters, clear/reset actions, readable full project names, custom character names, budget/deadline information, task counts, readiness and accessible progress bars.
- Added new-project navigation from Projects and its empty state, using the existing brief flow.
- Removed hidden compatibility routes from bottom-tab layout while retaining navigation to them. Five visible tabs share the available width; labels fit.
- Repaired browser linking to match Home / Projects / Plan / Marketplace / You. Existing project detail URLs remain on the Home stack; Plan has its own stable URLs. Project/tool selection survives reload.
- Open Projects selections directly in the selected dashboard; route event meetups to the actual event. Wrapped planning callbacks so press-event objects cannot become tool parameters.
- Moved Home resource/community shortcuts below the project workspace. Redesigned the core planning selector into a wrapping two-column tool grid.
- Shared project refresh retains mounted panels and editor state. Account/project matching still guards the displayed context.
- Task completion, reopen, reject and restore actions; rejection asks confirmation and retains history. Reopening clears the completion date.
- Added reviewable local task proposals using the existing component-based planning rules. No external request or substitute AI claim. User confirmation remains required.
- Restored missing proposal-application imports, fixed the history panel account lookup and saved actual build approaches instead of placeholder approach names.
- Provider discovery uses the configured backend, cleans timers and retries after unavailable/unknown responses. Attire analysis consent uses the detected provider and disables Send until art-only confirmation. Unknown providers show manual fallback. Profile no longer invents a provider; the secondary photo action uses a provider-neutral label.
- Corrected theme token typing to accept both existing palettes. Fixed Plan chooser types and unsupported disabled prop. Adapted stale tests to the existing analysis envelope and shared TypeScript loader.

## Verification executed
- node --test scripts/test-provider-discovery.cjs scripts/test-four-core-planning.mjs scripts/test-budget-guidance.mjs scripts/test-component-planning.mjs scripts/test-costume-analysis.mjs: 50 passed, 0 failed.
- node scripts/core-ui-browser.cjs: 47 checks passed, 0 browser runtime errors. Chromium, isolated synthetic account/storage. Covers search, filters, project creation navigation, all four core screens, task completion/reopen/rejection/restore, consent decline, actual local proposal application, synthetic provider proposal review/application, preservation of manual tasks, actual approach history, reload persistence, dark theme and navigation.
- Layout checks at 320, 390, 802 and 1366 CSS pixels: five equal bottom tabs and no document overflow in Projects and all four core tools. Screenshots in docs/evidence/core-ui.
- Full npx tsc --noEmit --pretty false executed and fails on existing errors. Source diagnostics reduced from 26 at first measurement to 13, with no new diagnostic signatures. Snapshot copies and unconfigured legacy tests add other full-repository diagnostics. See typecheck-comparison.json, source-types.json and the full before/final logs.
- Source-only compiler check of 330 roots confirms the same remaining 13 diagnostics. The 13 concern pre-existing chat refs/app state, marketplace commission typing, image-picker nullable metadata, share-card refs and a TypeScript extension import. This is not a clean typecheck.
- Live backend GET /health returns status ok with keys status/db/vlmKeyConfigured/vlmEnabled, but no aiProvider. No provider identity was inferred.

## Limits and outstanding requested scope
This repair does not certify every action throughout the application as complete. Live external AI analysis, full live AI task generation, authenticated PostgreSQL budget writes/reload, cross-device synchronization, actual marketplace actions and 3D asset behavior were not accepted in this session. The browser fixtures block real API writes and provider inference. The synthetic provider response proves UI/application wiring only. Budget math, four overspend alternatives, resource ranking, material rules, task dependencies and selective replanning passed the focused logic tests, but this is separate from live service acceptance.

Live provider capability reporting and authenticated four-core integration remain the next service-level work. The provider cannot be named from the running health response; affected flows correctly offer manual/local work. Local character matching and local task planning are rules, budget guidance uses backend calculations, materials use catalog rules, external attire/task explanations require the configured provider. Automatic generation of a complete AI plan after briefing is not newly implemented by this repair.

Android and iOS physical-device acceptance were not performed. Shared Expo/React Native APIs retained. No database migration, seed, account modification, external inference or deployment was performed.

## Files changed this session
src/screens/cosplayer/AllProjectsScreen.tsx; ProjectsScreen.tsx; ProjectDashboardScreen.tsx; ProjectPlanningScreen.tsx; ProjectChooserScreen.tsx.
src/navigation/CosplayerTabNavigator-v2.tsx; ProjectListStackNavigator.tsx; ProjectStackNavigator.tsx; ProjectChooserStackNavigator.tsx; webLinking.ts.
src/components/DynamicPlanPanel.tsx; CostumeIntelligencePanel.tsx; LocalAiConsentSettings.tsx; ConfirmationModal.tsx; PhotoOutfitCard.tsx; testing/PhoneFrame.tsx.
src/hooks/useProjectContext.ts; src/contexts/ProjectsContext.tsx; src/services/AiProviderService.ts; src/utils/proposalHistory.ts; src/theme/colors.ts.
scripts/test-component-planning.mjs; test-costume-analysis.mjs; test-provider-discovery.cjs; core-ui-browser.cjs; core-ui-typecheck.cjs.
Documentation/evidence files. Other pre-existing modified/untracked files remain the user's work.
