# ForgeMind functionality audit - 2026-11-16

This is a broad safe audit, not acceptance of every feature. EXECUTED-VERIFIED means a command confirmed the stated result during this audit. REVIEWED means inspected source. UNVERIFIED means no end-to-end acceptance evidence. No application fixes, navigation edits, package installs, migrations, real-account writes or live AI calls were made. Browser tests use intercepted APIs and synthetic accounts; backend tests use fake providers/in-memory stores. Python excludes the real-model segmentation test. Test networking blocks external hosts and standard database/application ports while allowing ephemeral loopback fixture servers.

## Results

| Check | Current result | Status |
|---|---|---|
| Backend Node tests: 23 files | 219 passing Node test units; all selected files exit 0 | EXECUTED-VERIFIED |
| Backend additional image/AI/photo/health/learning suites: 9 files | 354 custom assertions pass; all exit 0 | EXECUTED-VERIFIED |
| Python safe tests | 89 passed | EXECUTED-VERIFIED |
| Mobile selected Node tests: 32 files | 26 files exit 0; 6 files exit 1 | EXECUTED-VERIFIED |
| Mobile additional TypeScript scripts | framework learning and outfit-photo pass; photo-consent fails its wording assertion | EXECUTED-VERIFIED |
| Mobile pure suite | 183 pass, 1 fail | EXECUTED-VERIFIED |
| Targeted browser UI | 51 checks pass; no runtime errors reported | EXECUTED-VERIFIED |
| Connected project browser flow | 14 checks pass; no runtime errors reported | EXECUTED-VERIFIED |
| Backend TypeScript | exit 0, no diagnostics | EXECUTED-VERIFIED |
| Mobile TypeScript | exit 2, 262 error diagnostics | EXECUTED-VERIFIED |
| Full native Android/iPhone acceptance | No device controlled | UNVERIFIED |
| Real attire recognition accuracy / 75-85% target | No held-out live predictions evaluated | UNVERIFIED |

Do not convert these counts into an application success or recognition percentage. Suites overlap, legacy scripts report file-level wrappers, and untested features have no denominator. Node units and custom assertions are reported separately to avoid double counting. Exact per-file outcomes and assertions are below and in the evidence directory.

## Functionality matrix

| Area and intended function | Evidence and outcome | Remaining acceptance |
|---|---|---|
| Project creation and briefing: persist linked identities, edit briefs, recover progress | Unit fixtures pass failed-save/draft-ID handling, linked brief identity and recovery. Browser opens connected project and reloads saved progress. | Real authenticated create/edit/sync against PostgreSQL UNVERIFIED. |
| Project guide: identify missing steps and open planning tools | Browser confirms collapsed steps, expansion, saved brief/components/budget recognition, links between cores and no overflow. | Native touch/keyboard/font-scale acceptance UNVERIFIED. |
| Character match: preserve chosen/original target and rank candidates | Ranking, feasibility, history and known-target preservation fixtures pass; browser preserves manual target with no library match. | Real matcher inference, ranking relevance and original user record UNVERIFIED. |
| Attire analysis: consent, upload, validate detailed pieces and review uncertainty | Client/contract tests and fake-provider specificity pass. Browser verifies explicit consent, friendly error, fresh consent on retry, saved materials/tools/reasons and honest coverage wording. | Whether a real photo identifies every visible piece is UNVERIFIED. Passing a prompt/contract test is not recognition evidence. |
| Reference/image extraction: validate images, decode, extract colors and respect model cache rules | 89 Python checks and backend image/extractor/resolver suites pass synthetic inputs. Missing/corrupt model handling covered. | Actual trained-model segmentation and representative cosplay accuracy UNVERIFIED. |
| Budget: weighted allocations, expenses, version conflicts, cheaper options | Backend reasoning/expense/quote tests pass; mobile budget arithmetic passes; browser budget guidance wraps. | Real expense persistence/rollback/approval UNVERIFIED. Budget interaction mock has missing dependency, so that older UI test did not execute fully. |
| Materials: show saved suggestions, observations, uncertainty and required tools | Browser renders saved tools/reasons and expanded material cards. Component/resource tests pass. | Live material catalog retrieval/approval and real supplier prices UNVERIFIED. Unknown costs cannot honestly become exact quotes without evidence. |
| Build and tasks: five approaches, dependencies, scheduling, selective replan, confirmation/history | Fixtures cover OWN/MAKE/BUY/ALTER/COMMISSION, preserving manual/completed work and schedule conflicts. Browser accepts a synthetic local initial plan and recovers it. | One rejected-history regression assertion fails; C3-A UI harness cannot find controls. Stale-result/cancel/save behavior in those failed cases remains UNVERIFIED. |
| Inventory: browse/filter, confirm identity, display available photo, report broken photo | Browser verifies usable later photo, broken-photo explanation, text-entry label, filters and responsive layout. Identity/migration/deletion-request fixtures pass. | Real add/edit/delete, upload storage and cross-device ownership sync UNVERIFIED. No real items altered. |
| Voice/text/photo entry | Photo validation, consent boolean gating, extraction port and mock multipart transports pass. | Device camera/microphone/library permissions, recording, real transcription and categorization UNVERIFIED. |
| 3D preview / saved looks | Saved-look and outfit-photo/framework utility scripts pass. | Interactive WebGL, fixed A/B bodies, garment fit and native renderer acceptance UNVERIFIED. No new controls or body changes made. |
| Marketplace/listings/offers/moderation/trade | Backend marketplace and moderation rule tests pass; pure offer/listing/capability logic exercised. | Real publish/upload, offer acceptance, payment/trade completion and concurrent users UNVERIFIED. No transaction created. |
| Chat | Moderation/rule checks provide limited coverage. | Delivery, subscriptions/reconnect, real conversations and multi-user authorization UNVERIFIED. |
| Auth/accounts/roles | Stub routes exercise denial/error/consent boundaries; no actual login performed. | Registration/login/logout/session expiry, staff/organizer/holder authorization across live endpoints UNVERIFIED. |
| Events/calendar/contests/invite meetups/QR | Event-link and pure logistics/date checks exercised. | Live create/join/approve/check-in/calendar publication and physical QR scan UNVERIFIED. |
| Profile/portfolio/diary/share/privacy | Consent and normalized-context privacy tests pass; source inventory includes screens. | Sharing/export behavior, retention in real database, diary/portfolio edits and native share sheet UNVERIFIED. |
| Network/provider health | Backend fake health matrix and provider-discovery/policy tests pass; no provider inference sent. | This does not prove a configured live provider can successfully analyze an image or that LAN phone access works. |
| Navigation/deep links | 11 common URLs parse and round-trip; browser core links work and previous two-column planning UI renders. | Three assertions fail in old linking tests; see analysis below. Navigation was not changed. |

## Failures and interpretation

1. **Mobile TypeScript: 262 diagnostics.** The project does not pass its full static check. The log includes missing Jest globals/types and other project diagnostics. This matches the previous audit count, but is still an unresolved build-quality blocker; do not label the mobile project type-clean. See mobile-types.txt for every location.
2. **Pure category count: 183 pass / 1 fail.** The assertion expects eight categories while the current list has seven (assertion text also mentions a prompt expecting nine). This is a contract/expectation mismatch, not proof a category UI crashes. Establish the intended category list before fixing it.
3. **C3-A reliability: 4 pass / 16 fail.** The custom React harness fails reading props from an undefined matched control. These tests never reach much of the intended submit/cancel/stale-response/save behavior. Likely harness/control-shape drift; those interaction guarantees remain unverified until reproduced in a current harness or browser. Do not claim the sixteen scenarios work or that sixteen application failures are proven.
4. **Completion regressions: 9 pass / 1 fail.** Rejected-history fixture expects no initial proposal, but receives a pending proposal. Source suppresses proposals by change_history.component_ids, while the test supplies only status: rejected. That explains the mismatch. Whether older stored history lacks component IDs and can repeatedly offer rejected work needs a real migration/compatibility check; unresolved, not dismissed.
5. **Foundation UI: 4 pass / 1 fail.** Budget panel loads a service absent from the fixture: Unexpected screen dependency ../services/AiProviderService. Budget confirmation behavior is not verified by this failed test.
6. **Foundation: 22 pass / 2 fail.** SQL fake rejects the new project-deletion guard query; response fake lacks res.on. Fixture drift blocks history/recovery/router assertions. No actual database used.
7. **Planning popup: 9 pass / 3 fail.** Historical byte hashes differ for button, manualLocal and budgetConfirm sections. Provider wording/decline tests pass. A historical hash mismatch is evidence of changes since that baseline, not behavioral proof; needs focused diff review.
8. **Web linking: 17 pass / 3 fail.** Tests build/assert the old Projects stack while project dashboards now live under Home/Plan and Projects uses ProjectListStackNavigator. The all-screen comparison similarly compares ProjectStackNavigator to config.screens.Projects (now just AllProjects). Additionally, source REVIEWED: Home registers CreateCharacter but the Home linking map omits it; this is a potential direct-link completeness gap even after correcting old tests. Common URL round trips passed. Navigation remains untouched.
9. **Photo consent: 6 custom checks pass / 1 fails.** Boolean consent gate and upload guard pass; wording assertion calls includes on an undefined imported constant. Stale export/wording expectation requires review. It does not prove consent is bypassed.

No failures were repaired because the requested scope is testing/reporting and working behavior must be preserved.

## AI and datasets: what this audit establishes

EXECUTED-VERIFIED: dataset preparation/scoring tests pass as part of the Python suite. Fake-provider attire contracts and offline image processing pass. REVIEWED from the previous dataset preparation: downloaded Fashionpedia data and annotation manifests exist, while 300 matching pairs still require human labels. Merely storing datasets does not train the system. No training, model replacement or candidate deployment was done in this audit.

UNVERIFIED: 75-85% recognition. Independent reviewed ground truth and saved real predictions are still needed. Existing Windows sklearn DLL policy issue was documented previously; it was not re-tested or changed here. No accuracy percentage is inferred from test counts, datasets, or UI output. Unknown materials, hidden details, quantities and prices must stay uncertain when the image or records cannot support them.

## Scope exclusions and safety

Not executed: connected-context.test.ts, material-catalog.test.ts, planning-ledger.test.ts, project-deletion.test.ts, project-recovery-list.test.ts and test_learning_postgres.mts, because they connect to/write a real database or may migrate it. No whole-repository inference discovery; Python test_segmentation_fallback.py uses real models and was excluded. Real-service scripts, migration/seed/build/deploy, account creation, data deletion and approval flows were not run. Historical scripts writing their old evidence directories and unavailable native/device runners were not run indiscriminately. No new dependencies were installed. Tests generated isolated audit evidence/temp files and the existing pure-test compiler output only.

No claim is made that every screen was clicked or every function executed. The source inventory covers 75 screen files; 30 router declarations were found by a limited static pattern, which can omit dynamic/chained registrations. Those inventories are a review checklist, not complete runtime coverage. Browser acceptance is web-only; viewport emulation is not Android/iPhone evidence.

## Priorities

1. Repair test harnesses and resolve mobile TypeScript errors in a separately scoped change; preserve app behavior and navigation.
2. Reproduce rejected-proposal history with legacy records and audit Home CreateCharacter link completeness.
3. Use an isolated disposable test database for end-to-end auth, project/inventory CRUD, financial ledgers, roles, market/trade/chat and event workflows, before production acceptance.
4. Run Android Expo Go and iPhone acceptance for permissions, keyboard, accessibility/font scaling, audio, image picking, WebGL and LAN recovery.
5. Prepare reviewed held-out cosplay labels, then run separately authorized inference and score precision/recall before claiming the recognition target.

## Reproduction and evidence

Harness: ../evidence/FUNCTIONAL-AUDIT-2026-11-16/run.cjs. Additional backend harness: extra.cjs. Browser wrapper: browser.cjs (screens or flow argument). They reuse existing tools; inspect before reuse. Logs and JSON are in ../evidence/FUNCTIONAL-AUDIT-2026-11-16/. Python exact command and each selected test file are in run.cjs. Each test output remains separate. Browser results/screenshots are under screens/ and flow/.

## Executed test files

| Output file | Node pass/fail | Custom pass/fail (separate; may overlap wrapper) |
|---|---|---|
| backend-attire-specificity.test.ts.txt | 4/0 | n/a |
| backend-build-piece-contract.test.ts.txt | 2/0 | n/a |
| backend-c3a-groq-availability.test.ts.txt | 14/0 | n/a |
| backend-c3a-reliability.test.ts.txt | 3/0 | n/a |
| backend-cheaper-quote.test.ts.txt | 1/0 | n/a |
| backend-dispatch-policy.test.ts.txt | 5/0 | n/a |
| backend-expenses.test.ts.txt | 3/0 | n/a |
| backend-final-vision-remediation.test.ts.txt | 7/0 | n/a |
| backend-flow1-validation.test.ts.txt | 1/0 | n/a |
| backend-four-core-provider-regression.test.ts.txt | 4/0 | n/a |
| backend-free-tier-eligibility.test.ts.txt | 8/0 | n/a |
| backend-marketplace-rules.test.ts.txt | 18/0 | n/a |
| backend-moderation-data.test.ts.txt | 8/0 | n/a |
| backend-moderation.test.ts.txt | 7/0 | n/a |
| backend-nov13-vision-regression.test.ts.txt | 3/0 | n/a |
| backend-planning-engine.test.ts.txt | 50/0 | n/a |
| backend-project-context-error.test.ts.txt | 1/0 | n/a |
| backend-task-c1-consent-guard.test.ts.txt | 3/0 | n/a |
| backend-task-g1-groq-vision.test.ts.txt | 7/0 | n/a |
| backend-task06-build-provider.test.ts.txt | 5/0 | n/a |
| backend-task06-core1.test.ts.txt | 17/0 | n/a |
| backend-task07-costume.test.ts.txt | 5/0 | n/a |
| backend-task08b-providers.test.ts.txt | 43/0 | n/a |
| backend-types.txt | n/a | n/a |
| extra-gemini_adapter.txt | n/a | 12/0 |
| extra-health.txt | n/a | 36/0 |
| extra-image_processing.txt | n/a | 18/0 |
| extra-learning.txt | n/a | 18/0 |
| extra-mobile-test-framework-learning.ts.txt | 1/0 | 12/0 |
| extra-mobile-test-outfit-photo.ts.txt | 1/0 | 23/0 |
| extra-mobile-test-photo-consent.ts.txt | 0/1 | 6/1 |
| extra-outfit_extractor.txt | n/a | 9/0 |
| extra-outfit_resolver.txt | n/a | 55/0 |
| extra-photo_resolver.txt | n/a | 26/0 |
| extra-photo_route.txt | n/a | 55/0 |
| extra-vlm.txt | n/a | 125/0 |
| mobile-pure.txt | n/a | 183/1 |
| mobile-test-acceptance-gaps.mjs.txt | 5/0 | n/a |
| mobile-test-budget-guidance.mjs.txt | 11/0 | n/a |
| mobile-test-c1a-reference.mjs.txt | 12/0 | n/a |
| mobile-test-c3a-reliability.cjs.txt | 4/16 | n/a |
| mobile-test-completion-regressions.mjs.txt | 9/1 | n/a |
| mobile-test-component-planning.mjs.txt | 12/0 | n/a |
| mobile-test-costume-analysis.mjs.txt | 10/0 | n/a |
| mobile-test-costume-coverage.mjs.txt | 3/0 | n/a |
| mobile-test-deletion-request.mjs.txt | 6/0 | n/a |
| mobile-test-event-link.mjs.txt | 1/0 | 7/0 |
| mobile-test-extraction-port.cjs.txt | 1/0 | n/a |
| mobile-test-final-ranking-evidence.mjs.txt | 3/0 | n/a |
| mobile-test-five-approaches.mjs.txt | 7/0 | n/a |
| mobile-test-flow2b.mjs.txt | 1/0 | 33/0 |
| mobile-test-foundation-ui.mjs.txt | 4/1 | n/a |
| mobile-test-foundation.mjs.txt | 22/2 | n/a |
| mobile-test-history-ui.mjs.txt | 3/0 | n/a |
| mobile-test-local-ai-consent.mjs.txt | 24/0 | n/a |
| mobile-test-migration.mjs.txt | 1/0 | 19/0 |
| mobile-test-nov13-vision.mjs.txt | 1/0 | n/a |
| mobile-test-own-verification.mjs.txt | 5/0 | n/a |
| mobile-test-planning-briefs.mjs.txt | 16/0 | n/a |
| mobile-test-planning-popup.cjs.txt | 9/3 | n/a |
| mobile-test-project-deletion.mjs.txt | 6/0 | n/a |
| mobile-test-project-workflow.mjs.txt | 7/0 | n/a |
| mobile-test-proposal-history.mjs.txt | 4/0 | n/a |
| mobile-test-provider-discovery.cjs.txt | 4/0 | n/a |
| mobile-test-reference-reviews.mjs.txt | 5/0 | n/a |
| mobile-test-saved-looks.mjs.txt | 5/0 | n/a |
| mobile-test-selective-replanning.mjs.txt | 3/0 | n/a |
| mobile-test-task06-feasibility.mjs.txt | 5/0 | n/a |
| mobile-test-web-linking.mjs.txt | 17/3 | n/a |
| mobile-types.txt | n/a | n/a |
| python-safe-tests.txt | n/a | n/a |

## Screen source checklist

All entries below are REVIEWED inventory only unless the functionality matrix above gives narrower EXECUTED-VERIFIED evidence.

- forgemind-mobile\src\screens\auth\LoginScreen.tsx
- forgemind-mobile\src\screens\auth\RegisterScreen.tsx
- forgemind-mobile\src\screens\cosplayer\About3DPreviewScreen.tsx
- forgemind-mobile\src\screens\cosplayer\AllBriefsScreen.tsx
- forgemind-mobile\src\screens\cosplayer\AllProjectsScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CalendarBrowseScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CharacterBrowseScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ChatListScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ChatThreadScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CommissionProgressScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ContestsListScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CosplayDiaryScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CreateCharacterScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CreateInviteMeetupScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CreateListingScreen.tsx
- forgemind-mobile\src\screens\cosplayer\CreateProjectScreen.tsx
- forgemind-mobile\src\screens\cosplayer\EntryMethodScreen.tsx
- forgemind-mobile\src\screens\cosplayer\EventMeetupsScreen.tsx
- forgemind-mobile\src\screens\cosplayer\InviteMeetupDetailScreen.tsx
- forgemind-mobile\src\screens\cosplayer\InviteMeetupsHomeScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ItemConfirmationScreen.tsx
- forgemind-mobile\src\screens\cosplayer\JoinInviteMeetupScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ListingDetailScreen.tsx
- forgemind-mobile\src\screens\cosplayer\MakeOfferScreen.tsx
- forgemind-mobile\src\screens\cosplayer\MarketplaceRegistrationScreen.tsx
- forgemind-mobile\src\screens\cosplayer\MarketplaceScreen.tsx
- forgemind-mobile\src\screens\cosplayer\MatchResultsScreen.tsx
- forgemind-mobile\src\screens\cosplayer\NewBriefScreen.tsx
- forgemind-mobile\src\screens\cosplayer\OfferDetailScreen.tsx
- forgemind-mobile\src\screens\cosplayer\OfferLogScreen.tsx
- forgemind-mobile\src\screens\cosplayer\OwnedItemDashboard.tsx
- forgemind-mobile\src\screens\cosplayer\OwnedItemDetail.tsx
- forgemind-mobile\src\screens\cosplayer\PhotoEntryScreen.tsx
- forgemind-mobile\src\screens\cosplayer\PlanningBriefScreen.tsx
- forgemind-mobile\src\screens\cosplayer\PortfolioManagementScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ProjectChooserScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ProjectDashboardScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ProjectPlanning2DScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ProjectPlanningScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ProjectsScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ReferenceReviewProjectScreen.tsx
- forgemind-mobile\src\screens\cosplayer\ReferenceReviewScreen.tsx
- forgemind-mobile\src\screens\cosplayer\TextEntryScreen.tsx
- forgemind-mobile\src\screens\cosplayer\VariantListScreen.tsx
- forgemind-mobile\src\screens\cosplayer\VoiceEntryScreen.tsx
- forgemind-mobile\src\screens\dev\HeadOrganizerRegistrationScreen.tsx
- forgemind-mobile\src\screens\dev\StaffRegistrationScreen.tsx
- forgemind-mobile\src\screens\holder\HolderReviewQueueScreen.tsx
- forgemind-mobile\src\screens\onboarding\AccountCreationScreen.tsx
- forgemind-mobile\src\screens\onboarding\RoleSelectionScreen.tsx
- forgemind-mobile\src\screens\onboarding\WelcomeScreen.tsx
- forgemind-mobile\src\screens\organizer\AddLogisticsEntryScreen.tsx
- forgemind-mobile\src\screens\organizer\CalendarApprovalScreen.tsx
- forgemind-mobile\src\screens\organizer\CalendarManageScreen.tsx
- forgemind-mobile\src\screens\organizer\ContestManageScreen.tsx
- forgemind-mobile\src\screens\organizer\CreateEventScreen.tsx
- forgemind-mobile\src\screens\organizer\EventDetailScreen.tsx
- forgemind-mobile\src\screens\organizer\EventLogisticsScreen.tsx
- forgemind-mobile\src\screens\organizer\EventsScreen.tsx
- forgemind-mobile\src\screens\organizer\GroupMeetupScreen.tsx
- forgemind-mobile\src\screens\organizer\LogisticsEntryDetailScreen.tsx
- forgemind-mobile\src\screens\organizer\LogisticsHomeScreen.tsx
- forgemind-mobile\src\screens\organizer\ManageStaffScreen.tsx
- forgemind-mobile\src\screens\organizer\MeetupsScreen.tsx
- forgemind-mobile\src\screens\organizer\RequestOrganizerAccessScreen.tsx
- forgemind-mobile\src\screens\organizer\VerifyCosplayersScreen.tsx
- forgemind-mobile\src\screens\organizer\VerifyStaffScreen.tsx
- forgemind-mobile\src\screens\Preview3DTestScreen.tsx
- forgemind-mobile\src\screens\shared\AppearanceHubScreen.tsx
- forgemind-mobile\src\screens\shared\ComponentShowcaseScreen.tsx
- forgemind-mobile\src\screens\shared\DiagnosticsScreen.tsx
- forgemind-mobile\src\screens\shared\PolicyViewerScreen.tsx
- forgemind-mobile\src\screens\shared\ProfileScreen.tsx
- forgemind-mobile\src\screens\shared\ShareableCardScreen.tsx
- forgemind-mobile\src\screens\testing\FE-5-5-PhoneFrameTest.tsx
