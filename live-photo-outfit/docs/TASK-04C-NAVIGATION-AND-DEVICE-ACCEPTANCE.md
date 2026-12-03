# Task 04C — navigation history and device acceptance

2026-11-10. **Browser navigation repair verified; Android device acceptance NOT RUN.**

104 automated regressions pass (84 existing plus 20 URL/configuration tests). Browser acceptance records 139 successful navigation checks across all six widths. The full 42-layout matrix also passes. Final TypeScript diagnostics exactly match the established 50-error baseline; the typecheck still exits 2. Migration 031 remains unapplied.

## Root cause

The authenticated `NavigationContainer` in `RootNavigator.tsx` had no `linking` prop. The installed React Navigation implementation explicitly enables linking only when that prop is supplied. In-app stack transitions therefore changed React state while the browser stayed at `/`; browser Back traversed the previous document instead of returning from Planning to the dashboard.

React Navigation's existing linking support synchronizes its navigation state with the browser History API. This repair uses that support, without custom `pushState`/`popstate` handlers, a second navigation store, a replacement navigator or new dependencies. See the [official linking documentation](https://reactnavigation.org/docs/configuring-links/).

A second issue caused repeated dashboards: saving an edited brief replaced the briefing route with a new dashboard above the existing dashboard. That is now a return to the matching existing project route.

## Files changed

| File | Task 04C change |
|---|---|
| `src/navigation/webLinking.ts` | Typed path configuration for existing cosplayer/organizer routes, including opaque project-ID paths and initial Home state. |
| `src/navigation/RootNavigator.tsx` | Supply linking only on web; distinguish signed-out, onboarding and main-role containers by key so the correct navigator initializes from the current URL. |
| `src/navigation/ProjectStackNavigator.tsx` | Identify dashboards by their existing project ID; use `popTo` after briefing Save instead of creating another dashboard. |
| `scripts/test-web-linking.mjs` | Tests using installed React Navigation URL parsing/serialization and complete registered-screen coverage. |
| `scripts/task04c-browser.cjs` | Browser Back/Forward, tab, direct-link, refresh and duplicate-overview acceptance with URL evidence. |
| `scripts/task04b-browser.cjs` | Optional evidence-directory override so its existing 42-layout suite can run again without overwriting Task 04B evidence. |
| `scripts/task04b-typecheck.cjs`, `scripts/task04b-compare-types.cjs` | Same optional output-directory override for fresh Task 04C diagnostics/comparison. |
| This report, `docs/evidence/task04c/`, `CHANGELOG.md` | Results, screenshots and Android checklist. |

Existing unrelated/earlier dirty files were preserved. No project/brief/component store or business calculation changed.

## Navigation repair

Existing route names stay intact. The path map describes those routes; it does not own a separate navigation state. React Navigation handles URL parsing, history entries and Back/Forward restoration.

| Screen | URL shape |
|---|---|
| Home | `/` |
| All projects | `/projects` |
| Project dashboard | `/projects/:projectId` |
| Project Planning | `/projects/:projectId/planning` |
| Briefing | `/briefing?projectId=:projectId` (standalone briefing remains possible) |
| Project components | `/projects/:projectId/components` |
| Character picker for project | `/projects/:projectId/characters` |
| Characters tab | `/characters` |
| My Items tab | `/items` |
| Marketplace tab | `/marketplace` |
| Profile tab | `/profile` |

All registered stack screens remain in the map, including organizer routes. Secondary screen parameters use the library's normal query serialization. Project IDs remain exact strings; no UUID casting, alias conversion or component-ID change occurs. Parser tests include encoded spaces/slashes and static creation routes so they are not mistaken for project IDs.

Direct project URLs initialize Home plus the requested project in React Navigation state. The existing account-filtered project lookup still determines whether the record is available. Authentication is not bypassed by the URL. Linking is not enabled for the native platform, so this does not introduce Android deep-link handlers or modify native URL schemes.

`ProjectDashboard.getId` uses the existing `projectId`. Briefing Save calls the existing stack's `popTo('ProjectDashboard', { projectId })`; it reuses the matching dashboard when present and supports the library's fallback when it is absent. Browser checks prove one visible Back after an edited-brief Save reaches Home, rather than another dashboard.

## Browser acceptance and URL evidence

Executed against the existing app at `http://localhost:8081` in real headless Chromium. Browser Back/Forward use actual browser history, not mocked navigation callbacks. An isolated cached-account/project fixture is used; backend/AI calls are blocked. This proves UI navigation and local saved-route restoration, not a real authenticated server session.

**139 recorded navigation checks PASS**, including all of the following at 320, 360, 375, 390, 768 and 1366px:

- Home to dashboard; dashboard to Planning and briefing.
- Planning Back to dashboard, Forward to Planning, then Back again.
- Briefing Back to dashboard, Forward to briefing, then Back again.
- Dashboard to Characters and Marketplace; Back restores the project dashboard; Forward restores the tab.
- Brief Save returns to the existing dashboard; one visible Back reaches Home.
- Direct project URL load, refresh retaining that project route and UI, and direct Planning URL load.
- An additional unknown-project URL check displays “Project not found” instead of another project's data.

Representative actual URLs from the fixture:

| Action | Before | After | Result |
|---|---|---|---|
| Dashboard → Planning | `http://localhost:8081/projects/proj-task04b-ui` | `http://localhost:8081/projects/proj-task04b-ui/planning` | PASS |
| Planning → browser Back | `http://localhost:8081/projects/proj-task04b-ui/planning` | `http://localhost:8081/projects/proj-task04b-ui` | PASS |
| Browser Forward | `http://localhost:8081/projects/proj-task04b-ui` | `http://localhost:8081/projects/proj-task04b-ui/planning` | PASS |
| Briefing → browser Back | `http://localhost:8081/briefing?projectId=proj-task04b-ui` | `http://localhost:8081/projects/proj-task04b-ui` | PASS |
| Dashboard → Characters | `http://localhost:8081/projects/proj-task04b-ui` | `http://localhost:8081/characters` | PASS |
| Dashboard → Marketplace | `http://localhost:8081/projects/proj-task04b-ui` | `http://localhost:8081/marketplace` | PASS |
| Project refresh | `http://localhost:8081/projects/proj-task04b-ui` | `http://localhost:8081/projects/proj-task04b-ui` | PASS |

[Complete navigation records](evidence/task04c/browser-navigation.json) include before/after URLs, width and assertions for every step, 24 supplementary layout records and zero uncaught browser errors. [Dashboard at 320px](evidence/task04c/dashboard-320.png), [Planning at 320px](evidence/task04c/planning-320.png), [briefing at 320px](evidence/task04c/briefing-320.png), [refreshed project at 320px](evidence/task04c/refreshed-project-320.png).

All tested in-app backward/forward transitions retain the app origin. Back beyond the first visited app document remains normal browser behavior; no history trap or fabricated external-history replacement was added. Initial Home state for a direct link is not falsely described as a pre-existing browser history entry.

## Responsive and regression results

The Task 04B matrix was rerun into a separate Task 04C evidence directory:

| Width | Dashboard | Brief | Components | Editor | Confirmation | Planner | Creation |
|---|---|---|---|---|---|---|---|
| 320 | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 360 | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 375 | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 390 | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 768 | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 1366 | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

At height 900px, all **42 layout checks pass**, with no horizontal out-of-bounds elements or document overflow. The same runner also passes manual component edit/add/remove/confirm with stable IDs/deletion history, named image-free creation, the five tabs and the formerly failing Planning browser Back. [Full matrix/results](evidence/task04c/layouts/after-browser.json). This is browser acceptance, not touch/keyboard/device certification.

Executed commands from `forgemind-mobile`:

```powershell
node --test scripts/test-foundation.mjs scripts/test-foundation-ui.mjs scripts/test-budget-guidance.mjs scripts/test-planning-briefs.mjs scripts/test-reference-reviews.mjs scripts/test-local-ai-consent.mjs scripts/test-web-linking.mjs
node scripts/task04c-browser.cjs
$env:FORGEMIND_UI_EVIDENCE_DIR='docs/evidence/task04c/layouts'
node scripts/task04b-browser.cjs after
$env:FORGEMIND_UI_EVIDENCE_DIR='docs/evidence/task04c'
node scripts/task04b-typecheck.cjs
node scripts/task04b-compare-types.cjs
```

- [Regressions](evidence/task04c/regressions.txt): **104 pass, zero fail** (84 existing + 20 linking tests). The linking tests use installed library functions and assert every registered stack screen remains represented.
- [Final no-emit command status](evidence/task04c/typecheck-status.json): **exit 2**. [Diagnostics](evidence/task04c/typecheck.txt): **50**, baseline **50**. [Comparison](evidence/task04c/typecheck-comparison.json): added/removed `[]`, exact file/line/column/code/complete-message additions/removals `[]`. The comparison command passes; TypeScript itself still fails.
- An intermediate linking-type diagnostic was corrected by using the actual nested navigator parameter types, without a cast, suppression or exclusion. The final complete check above was rerun.
- `git diff --check` passed. No dependencies were installed or upgraded.

## Android phone acceptance checklist — NOT RUN

Fill in device model, Android version, Expo Go/app version, app revision, font/display scale, network and test date before testing. Use an ordinary signed-in test account and the existing approved app/backend setup. Record PASS/FAIL/NOT RUN for every row; keep screenshots of failures. This checklist does not authorize a service restart, migration or real financial changes.

| Status | Area | Phone steps and acceptance criterion |
|---|---|---|
| NOT RUN | Launch/dashboard | Open Home and an existing project. Confirm the correct account's name/character/status, full wrapped project title, distinct Back/action space, readable budget/deadline/readiness and reachable sections. |
| NOT RUN | Creation | Create a clearly named test project with budget/date and owned items, without an image. Save once; reopen from Home. Confirm details survive and hardware/visible Back does not traverse duplicate overviews. |
| NOT RUN | Briefing | Open Edit project brief, change character/outfit name and available tools/resources/preferences, Save, reopen and verify. Save errors must stay visible and must not announce success. |
| NOT RUN | Component editing | Open Edit components on an image-free and a confirmed project. Unlock with confirmation; edit name/type/material/notes/approach, open optional colors/style, save and reopen. Add a piece; cancel a removal once, then confirm removal of a test piece. |
| NOT RUN | Component confirmation | Cancel confirmation and verify the draft remains editable. Confirm explicitly, revisit Check pieces, then unlock again. All action buttons must be reachable with no hidden/clipped text or overlapping modal. |
| NOT RUN | Planning | Open planning from the dashboard. Check shared information, task review controls, guidance state and readable errors if unavailable. Do not approve budget changes just to test navigation. |
| NOT RUN | Native navigation | Test visible Back and Android system Back from Planning, briefing, component list and editor; return to the expected previous screen. Switch Characters/Marketplace and return Home. Confirm that project details have not switched to another record. Test account switching separately if appropriate. |
| NOT RUN | Keyboard | Focus project name, budget and multiline resource/component fields. Type, select and scroll while the keyboard is open; ensure active fields and Save/Cancel can be reached. Check numeric input and system Back dismissing the keyboard before leaving as appropriate. |
| NOT RUN | Image picker | Use a small non-personal JPEG/PNG/WebP test reference. Open the gallery, Cancel, reopen and choose it. If permission is requested, verify denial/retry handling. Picking must not silently trigger analysis. Record large-image behavior separately; native resizing remains unverified. |
| NOT RUN | Image consent | With the account's consent preference set to Ask through existing Profile controls, request reference analysis and inspect the full wording, remembered-choice explanation, optional learning control and fixed reachable actions. Choose Decline to verify manual entry remains available. Allow/service execution needs a separate owner-approved test; no AI accuracy acceptance is implied. |
| NOT RUN | Scrolling/touch | Scroll every section in portrait and landscape, including editor, confirmation and planner. Controls must respond once per tap, support comfortable touch targets and remain reachable at a narrow width/larger text. Check the existing 3D area does not prevent reaching subsequent controls; no 3D changes are part of this repair. |
| NOT RUN | Budget readability | Check long/large peso values, remaining amounts, date and labels at normal and larger font scale. Identify unavailable/cached/local totals clearly. Compare displayed amounts to known saved data without creating a test expense in a real ledger. |
| NOT RUN | Restart/reopen | Close/reopen the app and revisit the saved test project/brief/components. Confirm the existing device persistence and account boundaries. Record actual outcome; browser fixture persistence is not phone proof. |

For every failure record: exact taps, expected/actual behavior, device/orientation/font scale, screenshot and whether data saved. Do not mark phone acceptance complete from a desktop viewport or Android web export.

## Remaining issues and limits

- No physical Android phone was accessed. Native system Back, keyboard, permissions, picker, consent layout and device restart results remain NOT RUN.
- Browser tests use local fixtures and blocked backend/AI requests. Real login/session transitions, authenticated persistence, live financial states and multi-device behavior remain outside these acceptance claims.
- The ordinary Expo server serves direct paths correctly in these tests. A production web host must also serve the app for these paths; production rewrite/deployment acceptance was not run.
- Organizer screen registration is covered by parser/configuration tests, but full organizer/dual-role browser acceptance is not claimed. The existing dual-role default selection remains; no new role-persistence mechanism was added.
- Existing Task 04B persistence-dependent fields, native large-image questions, wider application diagnostics and category-suite issue are not repaired by this navigation change.

## Protected scope and stop point

**Migration 031 remains unapplied. No database tooling, SQL command or schema/data migration was run for Task 04C.** Its up/down hashes remain the Task 04A values. No database or disposable clone was reset/deleted.

Project IDs, component IDs, authentication services, storage implementations, budget calculations, task generation, AI and 3D sources are unchanged. No routes were removed, no second navigation store was created, and no service start/stop/restart, commit or push occurred.

Stop here for review and actual device results. Do not proceed to AI integration or a development migration.
