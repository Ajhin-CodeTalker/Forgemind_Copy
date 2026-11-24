# ForgeMind Baseline Audit — 14 November 2026

**Scope:** continuation of the existing application; Section 17 of the Complete Development Master Plan. Audit and evidence only. No application fixes, dependency changes, migrations, commits, pushes, or scope expansion were performed.

**Conclusion:** ForgeMind has substantial existing implementation. Core 1 is not a greenfield task: its financial engine, authenticated API, ledger, expense operations, and review UI exist. The immediate defect is failure isolation in local briefing/reference loading. One damaged image record can prevent a different project's shared context from loading. Event Coordination, role governance, native acceptance, and parts of the test infrastructure remain significant gaps.

**Evidence vocabulary:** EXECUTED means a check ran in this audit; REVIEWED means source/document inspection; UNVERIFIED means no current acceptance evidence. Passing isolated tests does not establish complete feature acceptance.

## 1. Audit boundary and document reconciliation

The supplied Markdown master plan was read across Sections 0–19. The PDF companion was extracted in full. Current concept-checklist versions, title-aligned framework v4, title-alignment/development report v2, Agent Framework v2, Master System Framework v2, Flowcharts v2, thesis framework, 37-page thesis deck, Marketplace specification v1, and the Learning Outfit Framework were consulted. Current handoffs and the November 13 final-remediation report were inspected as historical claims, then checked against current code/tests where described below.

Embedded document commands such as committing, replacing full files, initializing a greenfield system, or starting the next implementation phase were not treated as user authorization. The user's present request is an audit followed by approval.

Additional historical/context/archived documents were discovered and inventoried; discovery/extraction alone is not claimed as a complete substantive review of every historical document. The reference-discovery manifest explicitly includes these additional files. The title-aligned v4/report-v2 PDFs were found; their named DOCX companions were not found in the inspected reference paths. The exact Marketplace Q1–Q52 decision log remains unavailable.

Instructions inspected: mobile and backend AGENTS.md. Backend instructions name a historical edit branch and restricted P-LIVE scope; this audit did not switch branches or invoke that old implementation task. The actual branches below were preserved. No assets or restricted evaluation images were sent to an external provider.

## 2. Section 17 execution record

| Step | Result |
|---|---|
| Read master plan | Read Markdown; full PDF text extracted; governing/current references consulted as above. |
| List repository | 69,571 source/document paths inventoried, with explicit exclusions below. |
| Detect frontend | Installed packages inspected, rather than relying on declared ranges. |
| Detect API/AI/database | Entry points, handlers, provider adapters, live service health, live database metadata and migrations inspected. |
| Detect state/realtime | React Context/hooks plus AsyncStorage and service calls; polling identified. |
| Map screens | 75 screen source files inventoried; navigation/domain mapping below and CSV attached. This is not 75-screen device acceptance. |
| Run app | Backend, Expo web, and Flask started using existing commands; database was already running. |
| Run baseline tests | Backend TypeScript and MTS groups, mobile MJS group, Python suite, typechecks, browser fixture checks. Exact results below. |
| Reproduce Core 1 issue | Exact missing-image message reproduced in memory and in an isolated real browser, including disabled Save and legacy overview fallback. |
| Desktop/mobile screenshots | Captured 1366, 390 and 320 CSS-pixel widths; full desktop Budget layout plus responsive web images. No native device run. |
| Produce report | This report, screen inventory, source inventory, sanitized metadata, test logs, screenshots. |
| Approval gate | No development fixes started. Owner approval required for the proposed first slice. |

**Outstanding acceptance:** original-account save/reload, original-project diagnosis, native Android/iOS, actual second-device recovery, live provider recognition quality, and broad Marketplace/Event Coordination end-to-end tests. The owner is signing in separately; sign-in had not been confirmed when this report was prepared. The audit cannot be called fully accepted while these checks remain open.

Inventory exclusions: generated dependency/runtime trees (`node_modules`, `.git`, virtual environments, Python caches, `.expo`), large datasets, historical AI source backups, and stale/linked worktrees named off-limits by backend instructions. Environment values and secrets were excluded from the inventory output. These exclusions do not mean those trees are absent.

## 3. Confirmed stack and working copies

| Layer | Actual observed version / implementation |
|---|---|
| Host tools | Node 24.19.0; npm 11.17.0; Windows PowerShell. |
| Client | Expo 58.0.17; React 19.3.0; React Native 0.88.0; react-native-web 0.21.4; TypeScript 6.0.3. Shared native/web app, not a web-only rewrite. |
| Navigation | React Navigation 7 family; native stack and bottom tabs; explicit web linking. |
| Backend | Express 4.22.3; pg 8.23.0; TypeScript 5.9.3; tsx 4.23.15. |
| Database | PostgreSQL 18.6; `forgemind_dev`; application connection uses `forgemind_app`. |
| Python | Python 3.14.7; Flask 3.1.3; flask-cors 6.0.5; numpy 2.5.3; scikit-learn 1.9.1; pandas 3.0.6. |
| Python environment drift | Installed torch 2.15.0 and transformers 5.22.1 differ from requirements.txt pins 2.6.0 and 4.48.3. Recreating the environment from that file is not proven reproducible. |
| Active AI | Backend health reports Groq configured for application AI, with a separate legacy photo-provider path reporting Gemini. Configuration/health is not a successful provider inference. |

| Repository | Preserved branch | HEAD |
|---|---|---|
| forgemind-mobile | `task/planning-generation` | `f8ca435` |
| forgemind-backend | `task/db-2` | `ff62fff` |
| forgemind-ai | `task/sys-spec-1` | `ac218d6` |

All three working copies contain pre-existing modifications and untracked files. Important new planning/deletion/provider code and migrations are among the untracked files. HEAD alone does not reproduce the running application. Backend `dist` is also dirty; use source-aware startup and verify runtime routes before trusting compiled output.

## 4. Architecture as found

```text
Expo / React Native application (also served through Expo web)
  App.tsx -> User / Theme / Projects / Inventory / Marketplace / Chat /
             Events / Logistics / Contest / other Context providers
  RootNavigator -> role-aware tab navigators -> native-stack screens
  Shared project context <- local briefing/review/task stores + server budget/inventory
       |
       +-> Express API :3000
             auth/users, planning ledger, connected project context,
             inventory, listings/photos, offers/chat, trades, calendar,
             outfit/material/correction routes
               |
               +-> PostgreSQL :5432 (36 recorded migrations)
               +-> selected hosted provider adapters (Groq/Gemini paths)
               +-> Flask AI :5000 (matching/screening/categorization/transcription)
       |
       +-> local reference-extraction path configured separately
```

The existing Python reference-extraction pipeline is covered by Python tests, but starting `src/api.py` on 5000 does not establish that a separate extraction endpoint is available. That additional runtime was not started or certified.

**State management:** React Context/useState and derived hooks. Budget guidance has a controller with local account/project link keys and authenticated server records. `useProjectContext` assembles the current brief, confirmed component review, resources, tasks, financial plan and consent. It also prepares local suggestions and synchronizes confirmed context. This is a hybrid persistence model, not a fully server-backed single store.

**Realtime:** marketplace refreshes about every 30 seconds; chat thread polling about every 5 seconds; unread counts about every 20 seconds; user refresh about every 30 seconds. Foreground/reconnect handling and some single-flight guards exist. No WebSocket, SSE, broker, durable subscription or event-delivery infrastructure was found in the inspected application paths. Polling response ordering, edits to same-count chat messages, and multi-device conflicts need targeted acceptance.

## 5. Module status

| Domain / capability | Implemented evidence | Current status / remaining work |
|---|---|---|
| Project creation / briefing | Existing forms, local per-account repository, project links, input validation, confirmation flows. | Implemented; damaged reference records can poison list loading. Original-account acceptance pending. |
| Core 1 financial engine | Integer-centavo arithmetic, weighted ceilings, reserve, actual/confirmed costs, four alternatives, expense revisions, optimistic version checks and append-only ledger. | Isolated backend tests pass. End-to-end usability blocked by reference/shared-context failure in affected records. |
| Core 1 UI | Summary cards, utilization text/bar, collapsible allocations, confirmation modal, history, reload, quote comparison, failure messages. | Partial redesign exists. Long header/navigation/copy pushes financial information below the first mobile viewport. |
| Core 2 character ranking | Explainable rule scores use inventory, confirmed pieces, skill, time, tools/preferences and selectively sourced prices. | Runtime recommendation registry contains **3** specifications. Broader character datasets/DB records do not imply all are ranked here. Full variant coverage and quality evaluation unverified. |
| Core 2 variants / 3D | Character/variant browsing, custom character path, owned/missing target visualization, fixed body choices, approximated pieces. | Continuous body-size requirement not implemented in inspected runtime. Native asset/size-range acceptance absent. |
| Core 3 attire analysis | Hosted artwork-consent flow, structured output validators, manual component review, provenance/corrections, approved-material queries. | Implemented paths; current audit made no external inference. Prior one-image success is historical, not a present quality result. Layered recognition remains unverified. |
| Materials catalog | Draft/review/history/permission code, SQL data, approved-only recommendation filtering. | **11 draft, 0 approved, 0 reviewer rows**. Empty approved recommendations are expected. Do not auto-approve seeds to make the screen look populated. |
| Core 4 planning | Per-piece approaches, local proposals, optional hosted proposals, task dependencies/effort/dates, review/apply/reject, protected tasks and selective revisions. | Implemented with isolated tests/browser fixtures; native and actual-owner scenarios remain incomplete. Unknown effort limits scheduling; conflict resolution is not a complete user workflow. |
| Inventory/resources | Authenticated inventory API, account cache, import path, commitment/version/provenance fields and photo handling. | Implemented; quantity/suitability coverage is incomplete. Resource matching must preserve unknown fit/material evidence; candidate names are not verified ownership assignment. |
| Marketplace listings | Verification/participant checks, permitted categories, screening, photos, listing details and appeal-related code. | Implemented source and some pure-rule tests; current full workflow not accepted. Existing types are `sell`, `trade`, `commission`, unlike the later Sell/Trade/Both model. |
| Structured offers/chat/trades | SQL offers, participant-only chat, confirmation timestamps, inventory transfer code, transactions/locks/history. | Substantial implementation; atomic/concurrent swap and current real two-party flow not re-executed here. Database currently has no trade/ownership-transfer rows. |
| Extended Marketplace | Later specification covers bundles, communities, partners/orders, refunds, SLA/support, versioned configuration and readiness. | Complete ecosystem not found as an integrated implemented subsystem. Many functions remain specified and scope-gated. |
| Event logistics/commitments/contests | Dedicated screens, Contexts, schema tables and local change log exist. | Partial/local implementation. Main contexts persist to global AsyncStorage keys; domain APIs are not mounted in the main server. Client guards do not supply backend authorization. |
| Event calendar/meetups | Public calendar API/UI; meetup/invite screens and local stores. | Existing behavior can conflict with exclusion of general event discovery. Event discovery and logistics are different functions. |
| Holder / administration | Verification/user-management screens and APIs, organizer request/review paths. | Role model conflicts: head organizer performs Holder functions; one Holder screen checks `is_holder_verified`; organizer request service is local/mock. Needs explicit role/permission mapping. No escalation exploit is claimed from inspection alone. |
| Shared UI / operations | Theme/tokens, navigation, error boundary, server banner, local consent, database app settings, scheduled cleanup/expiry/retention. | Partial foundation. Full granular flags, config second-person approval/version rollback, operational dashboards, restore drills and release gates not established. |

## 6. Core 1 defect reproduction and diagnosis

### C1-01 — one missing reference blocks unrelated project context (high)

**EXECUTED:** isolated in-memory reproduction and real Chromium UI with synthetic local data and all business-network requests intercepted. No real user/session was impersonated to the backend; fake fixture credentials never reached real business handlers.

1. Save a valid manual brief and a second image-based brief for the same synthetic account.
2. Remove only the second brief's image value in the isolated store, preserving its index entry.
3. Load the first project's Planning/Budget screen.
4. Observe **“A saved reference image could not be read.”** and disabled **Save to my project**.
5. Open Project overview; observe guidance-read warning and legacy-local fallback.

**Cause, REVIEWED:** `PlanningBriefRepository.list()` in `src/utils/planningBriefs.ts:111` loads every indexed image through `Promise.all`; line 115 throws for any missing reference. `useProjectContext.ts:36` calls that whole-account list before selecting the active project's brief. Its catch at line 49 sets the whole context to null. `BudgetGuidancePanel` refuses creation with null shared context. This is not an AI-provider failure or proof of corrupt financial arithmetic.

The historical underlying cause of any original missing image is **not established**. Separate image/index storage, past formats, deletion, quota failure or incomplete recovery are possibilities, not confirmed explanations. Inspect the affected account's metadata before any repair; do not clear storage, reseed projects, discard the reference index or restore an old snapshot blindly.

### C1-02 — financial use remains coupled to reference/context health (high)

The backend financial service does not need image bytes to read a saved plan. The current UI's shared-context dependency still blocks manual allocation creation when briefing loading fails. The manual workflow must remain usable with an unavailable image, while stale/changed component confirmations stay excluded until reviewed.

### C1-03 — two financial sources must remain visibly separate (medium)

REVIEWED: the dashboard and derived context distinguish legacy local budget entries from the server guidance ledger; local expenses are not automatically added again. Historical generated estimates are explicitly excluded from planned totals. No source-of-truth migration should run until each original record is mapped and reconciled. Failure fallback must not imply the user has spent nothing simply because server guidance could not load.

### Existing safeguards to preserve

- Server money uses safe integer centavos; prices remain unknown until supplied.
- User review precedes mutations; no automatic provider change to confirmed money.
- Expected-version checks reject stale writes; owner/local-project creation lookup avoids duplicate creation.
- Additive expenses and replacement actual totals are distinct operations.
- Cheaper quote preserves recorded spending; accepting an alternative cannot undo money already spent.
- A network-uncertain write requires reload rather than blind replay.
- Original project briefing and confirmed plan totals can differ explicitly; neither is silently overwritten.

**Not verified this audit:** original-account financial save/reload, all four alternatives through real authenticated browser/DB, corrupt/stale local-plan-link repair, quota failures on actual browser/native storage, and multi-device financial conflicts. Backend rollback tests cover parts of these contracts, not the whole user experience.

## 7. Mobile UI findings and redesign direction

Screenshots use synthetic projects and fixture financial state generated by the existing backend engine. They are real rendered application UI, but do not prove authenticated persistence. Viewports are CSS widths 320/390/1366, generally 900 high. The desktop Budget screenshots explicitly use `?view=full`; the broader existing fixture also exercises the app's desktop phone-frame mode.

| Screen / area | Current finding | Proposed next design |
|---|---|---|
| Planning/Budget | Long project name, large header, six two-column module buttons and repeated explanatory paragraphs consume most of the mobile viewport. Financial summaries begin near/below the bottom navigation. | Compact project context, smaller navigation treatment and budget summary before help text. |
| Budget summary | Existing cards show Total, Actual, Remaining, Reserve. Required planned/confirmed visibility is lower in allocation details. PHP amounts lack grouping separators here. | Distinguish allocation ceilings from known confirmed subtotal and incomplete/unknown estimates; readable grouped currency. |
| Budget help/rationale | Several paragraphs repeat “suggestion/ceiling/not market price” semantics before the main numbers. | One short disclosure plus expandable explanation and contextual AI rationale. |
| Allocation / expense entry | Collapsible details exist; many full-width actions remain per component. Expense records lack the planned date/vendor/evidence form. | One primary expense action, optional details, explicit add-vs-replace labels; design dated metadata before schema work. |
| Overrun choices | Four kinds exist, but only two initially shown through `MAX_CARDS`; remaining choices require See all. | Compact comparison that makes all four alternatives discoverable and exposes affected allocations/tasks. |
| Save/reload | Confirmation and failure messages exist; no persistent sticky review/save treatment. | Persistent Saving/Saved/Failed/Retry affordance with safe-area/keyboard-aware positioning. |
| Dashboard | Legacy/server distinction is present; fallback can dominate when context fails. | Clear partial-data state and independent financial retrieval with repair entry point. |
| Character/material/build | Existing fixture verifies navigation, manual tasks, local/hosted proposal review and responsive rendering in isolation. | Keep those workflows; apply shared layout/error patterns incrementally. |
| Global navigation | Five equal bottom tabs and no document overflow passed fixture checks. | Preserve this improvement. A horizontal-overflow pass does not certify touch access, keyboard behavior or native accessibility. |
| Floating gear overlap | Not reproduced in the current inspected Budget UI. | Record the historical screenshot as historical; inspect further only if the original account reproduces it. |
| Other/native screens | Source inventory exists; no exhaustive per-screen device/accessibility acceptance. Several legacy screens still use Alert.alert and local/mock services. | Audit those paths in their own vertical slices; do not claim a global redesign is complete. |

No browser runtime errors occurred in the adapted 47-check fixture or the focused Budget layout/error fixture. Early screenshots taken immediately after a viewport resize captured loading remounts; they were excluded from the selected Budget evidence. The retained saved-plan screenshots wait for the financial summary.

## 8. Database and API findings

EXECUTED: schema/constraint metadata and counts collected inside read-only transactions. All migrations 001–036 are recorded, including planning ledger (030), connected projects/catalog review/context/history (031–034), deletion/tombstones (035), and inventory category extension (036). No migration was applied by this audit.

Selected raw table counts (include existing disposable/history/archived data): projects 14; tasks 175; project briefs 12; project components 25; task dependencies 138; project context history 58; planning plans 10; planning ledger 43; legacy budget lines 7; owned attire 20; listings 13; structured offers 11; chat threads 4/messages 12; events 3; public event listings 2; tombstones 7. These are not counts of accepted or active workflows.

No rows exist in `guest_logistics`, `commitment_change_log`, contest criteria/opt-ins, trades/trade items/events, item ownership history, or Holder-verification-record tables. Empty tables alone do not prove missing implementation; the Event Coordination gap is supported by the local contexts and missing mounted domain APIs as well.

**Data preservation:** before/after SHA-256 fingerprints match for all **18 checked business/catalog/planning tables**. This is a scoped preservation check, not a full database backup or a guarantee about every housekeeping table. Existing service startup enables its normal cleanup/expiry/retention timers. Test-created SQL fixtures use temporary tables/outer rollback; no real account creation, permission grants or catalog approvals were performed.

| API group | Implementation found / acceptance boundary |
|---|---|
| `/health` | Live 200 with database OK; provider flags are presence/configuration information. |
| `/auth`, `/users` | PostgreSQL-backed credentials/sessions, server-side account reads and head-organizer gates. Full role reconciliation pending. |
| `/planning` | Preview/create/linked read, plan/history, feasibility/analyze, rebalance, expense/total/ceiling/confirmed-price operations, cheaper quote, project costs, component sync, accept/undo/delete. |
| `/project-context` | Owner-scoped list/read/write/deletion/tombstones; revision checks and confirmed-context/task history. Conflict is surfaced, not automatically resolved. |
| `/inventory` | Authenticated list/import/write/commitments/photos; offline cache in client. |
| `/marketplace` | Registration, listings/photos, offers, participant chat and governance paths. |
| `/trades` | Transactional reservation/confirmation/transfer service; current real two-party acceptance not run. |
| `/calendar` | Public event listing workflow, separate from missing server-backed organizer logistics/contests. |
| `/api/outfit` | Legacy photo/resolve plus costume analysis, materials and corrections routes. Hosted artwork consent is checked before provider dispatch. |
| `/api/ai` | Flask proxies for matching, transcription, categorization. These are separate paths from the newer costume flow. |

Live anonymous planning, project-context, inventory and transcription probes returned **401 invalid_session**, as expected. These checks establish an authentication boundary only, not complete authorization for every resource.

**Additional defect V-01, high, REVIEWED + boundary probe:** both web and native voice transcription POSTs in `VoiceEntryScreen.tsx` use `credentials:'include'` without the bearer header required by `/api/ai/transcribe`. The server reads Authorization, not a cookie fallback. That client request path is expected to receive 401 even after ordinary app sign-in. Microphone/provider end-to-end execution was not performed. Explicit hosted voice-consent coverage also needs review. Preserve editable transcript confirmation.

Other security/operational findings needing separate verification: public static `/uploads` serving is unsuitable for future private identity/address evidence without a separate protected storage path; broad rate-limit coverage is not demonstrated; session tokens are stored with AsyncStorage; role checks differ across old/new modules; several local stores are not account-scoped. No security certification, legal conclusion or external-service terms validation is claimed.

## 9. Tests executed and exact baseline outcomes

Logs are in `../evidence/baseline-audit-2026-11-14/`.

| Check | Result | Qualification |
|---|---|---|
| Backend `npm.cmd run typecheck` | **PASS**, exit 0 | No backend TypeScript diagnostics. |
| Backend `node --import tsx --test tests/*.test.ts` | **188 passed, 0 failed** | Node runner count includes file-level outcomes for custom harnesses. PostgreSQL integration fixtures roll back. Mock-provider failures in logs are intentional tests. |
| Backend selected `tests/test_*.mts` through tsx/Node test runner | **10 file suites passed, 0 failed** | Excluded exploratory background-hypothesis experiment. Internal custom assertions reported separately in raw log; do not add them to 188 as equivalent test units. |
| Mobile `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json` | **FAIL**, exit 2, **262 diagnostic entries** | 13 src; 90 __tests__; 155 archived/evidence; 4 other. Existing scope/config problem, not a clean app build. |
| Mobile selected `scripts/test-*.mjs` | **186 passed, 7 failed** out of 193 | Excluded two scripts that overwrite retained evidence files; no application test fixes made. |
| Python `.venv/Scripts/python.exe -m pytest tests -q --disable-warnings -p no:cacheprovider` | **81 passed** | Existing suite; no native/inference-quality conclusion. |
| Original existing core UI fixture | **FAIL** | Stops at old button selector `Recommend catalog materials`. Current UI says `Recommend approved catalog materials`. |
| Same core UI fixture, temporary in-memory label adapter and separate output dir | **47 checks passed**, no page errors | No source modification; synthetic local data and network stubs; not live authenticated acceptance. |
| Focused Budget error/layout probes | **PASS** | Missing-reference error, disabled Save and legacy fallback reproduced; saved-plan UI captured at 3 widths without document overflow. Synthetic engine state, not real financial writes. |
| Real HTTP service/anonymous access probes | **PASS for checked boundaries** | Backend/Flask health 200; protected routes tested return 401. |
| Database preservation | **18/18 fingerprints unchanged** | Protected subset only. |

Mobile source diagnostics occur in ChatContext (1), ChatThreadScreen (2), CreateListingScreen (5), OwnedItemDetail (1), ShareableCardScreen (3), photoConsent (1). Backup/test diagnostics must not be hidden and then described as fixed source errors. Separate application/test/archive TypeScript projects may be proposed later, with the source failures still tracked.

### Seven mobile failures

| Test | Observed cause / classification |
|---|---|
| Confirmed resource candidate coverage | Fixture items omit category metadata; current matching rejects cross-category candidates. Likely fixture drift after category filtering; verify intended behavior before changing either side. |
| Budget UI confirmation | Recording-hook harness rejects newly imported AiProviderService. Harness dependency coverage is stale; no UI defect established by this failure alone. |
| Repository expense/history | Fake SQL handler rejects new tombstone-check SQL. Fixture drift; real backend integration group passes. |
| Router operations/version checks | Mock response lacks `res.on`, now used for abort handling. Harness drift; do not remove real abort support to satisfy it. |
| Opaque web IDs | Test constructs old Projects/ProjectDashboard nesting; current project workspace lives under Home or Plan. Actual returned ID differs. Investigate real deep-link behavior separately. |
| Direct project navigation state | Test expects a Projects stack containing dashboard; current config routes it under Home. Test expectation and navigation model diverge. |
| ProjectStack screen linkage | Test compares ProjectStack routes against Projects tab's current list-only mapping. Update only after confirming intended URL/back behavior. |

The seven failures are retained as failures. They are not silently waived as “all tests pass.” There is no single comprehensive root test command; MJS/TS/MTS/Python/browser and historical Jest-style files are fragmented.

## 10. Screen inventory mapped to Section 13

The attached CSV inventories all **75 screen source files**, roles/domain hints, context/service dependencies and navigator references. Navigator-reference lists are evidence of containing navigators, not a one-to-one assertion that every listed route renders that source. Full route configuration remains `src/navigation/webLinking.ts` plus each navigator. Source-only or legacy/dev screens are explicitly unverified.

| Screen group / routes | Main inputs and outputs / actions | Data and permission boundary | States / evidence |
|---|---|---|---|
| Login/Register/onboarding | Credentials/profile/consent; sign-in and role setup | AuthService/UserContext and `/auth`; signed-out navigator | Source reviewed; original-account login not automated. |
| Home `/`, Projects `/projects`, Plan `/plan` | Project lists/search/status; create/open/recover/delete | ProjectsContext, local account snapshots and project-context recovery | Fixture search/reset/navigation passes; contextual deletion code exists, not executed on real records. |
| New brief `/projects/new`, `/briefing` | Goal/image/manual mode/budget/date/skill/resources; save brief | Local repository, connected foundation save | Validation tests; missing reference defect affects reads. |
| Overview `/projects/:projectId` | Tasks, financial summary, component progress; open tools and local edits | Shared context + legacy local data + server ledger | Legacy fallback reproduced; actual-owner data acceptance pending. |
| Planning `/projects/:projectId/planning` or `/plan/:projectId/planning` | Budget/Character/Attire/Build/3D/Information tabs | Derived hook, per-core controllers/services | 47 adapted fixture checks; error/layout probes; native unverified. |
| Components `/projects/:projectId/components` | Edit/confirm component proposals and source details | Reference review storage, consent/provenance | Isolated tests; preservation of changed-reference boundary required. |
| Characters `/characters` and project catalog | Search/select/create character/variant/match | Local libraries/custom records; separate Flask matching | Partial ranking coverage, three active specifications. |
| Inventory `/items` + EntryMethod/Text/Photo/Voice/Confirm/Detail | Owned-item capture, review, updates and commitments | Server inventory + account cache; hosted input requires appropriate consent | Source/isolated tests; voice bearer defect; media/native paths unverified. |
| Marketplace `/marketplace` + listing/create/detail | Register/filter/post/screen/appeal | Marketplace API, verified participant/role/category checks | Source + pure rules; real workflow pending. |
| Offers/OfferDetail/CommissionProgress | Structured terms, confirmations, history | SQL offers/trades; commission milestone store still local | Partial; current two-party/atomicity browser acceptance pending. |
| ChatList/ChatThread | Participant message/read/send | Participant-only API, polling and word moderation | Source tests/diagnostics; no private-chat AI path found. |
| Organizer `/events` | Create/confirm/update event, detail and classification | Events/Contest local contexts, organizer client guards | Partial; server persistence/authorization gap. |
| Organizer `/logistics` | Logistics entries, details, assignment and change log | Logistics/CommitmentLog local contexts; staff list can call auth service | Partial; globally keyed local records; no full acceptance. |
| Calendar/Meetups/Invites | Public listings, coordination/invites | Calendar API plus local meetup stores | Scope conflicts; user-specific permissions and persistence not certified. |
| Profile `/you`, `/profile` | Account/consent/theme/body/portfolio/diagnostics | Mixed server and local services | Exposes legacy extras; full help/privacy/notifications implementation not established. |
| Holder/Verify/Manage staff/calendar approval | Verification and organizer approvals | Mixed head-organizer server checks, is_holder_verified client check and mock OrganizerService | Role alignment and end-to-end audit required. |

Required screen-state acceptance (loading, empty, error, success, disabled, permission-denied), mobile keyboard/safe areas, screen readers, focus, contrast and real device behavior remain per-screen work. The CSV records missing acceptance explicitly rather than inventing it. Support center, community/order/refund ecosystem and operational readiness dashboards from the later specification were not found as complete current screen groups.

## 11. Conflicts and decisions requiring approval

| ID | Sources / conflict | Decision owner and consequence |
|---|---|---|
| S-01 | Concept PDF/title-aligned v4/master plan require continuous size slider; older Agent/Flowchart/runtime cancel it. Another updated concept DOCX says fixed base body. | Researchers/adviser confirm controlling approved version/date. No body-model rewrite until resolved. Current runtime uses fixed bodies. |
| S-02 | Concept excludes payment/shipping/dispute mediation; Marketplace v1 specifies fulfillment/returns/refunds/reconciliation. | Adviser/research-scope owner; expanded functions remain pending. Do not enable them as approved thesis scope. |
| S-03 | Official roles are Cosplayer/Event Organizer/Holder; runtime couples head organizer and Holder jobs with inconsistent flags. | Owner + adviser approve explicit permission mapping and migration plan. No grants or role changes in audit. |
| S-04 | Concept excludes general event discovery; current community calendar/public listing routes exist. | Researchers/adviser distinguish permitted coordination from discovery; decide retain/gate/change. |
| S-05 | New listing rules specify Sell/Trade/Both and not-owned consent; current API uses sell/trade/commission. | Owner must reconcile listing/offer compatibility before changes or data conversion. |
| S-06 | Marketplace “reuse realtime” choice assumes existing infrastructure. | Technical fact: existing system uses polling. Owner must approve any added event stack after a demonstrated need. |
| S-07 | Old documents call the project greenfield or cores the whole system. | Existing application confirmed; preserve four title domains and extend current code. No initialization/rewrite needed. |
| S-08 | Indefinite audit retention / delegated staff / sensitive-config approval are selected design directions. | Owner/institutional policy approval needed; no legal compliance is inferred from a design selection. |

Approval dates for these conflicts were not found in a reconciled decision register. Exact organizer fields/commitment/classification workflows and approved research objectives/instruments must be confirmed before final schema/thesis claims. This audit does not alter the approved academic wording or invent evaluation results.

## 12. Recommended first implementation slice — approval requested

**C1-A: isolate unavailable reference records and restore independent Budget loading.**

Deliver a small patch to existing repositories/hooks/UI, without schema migration or data deletion:

1. Add project-specific/tolerant briefing retrieval so a missing image in another record cannot break the active project. Preserve the damaged index/image metadata for repair; identify the affected brief safely.
2. Load an existing owner-scoped financial plan independently of optional image bytes. Support manual budget planning when image analysis is unavailable, using only valid user-confirmed components.
3. Show repair actions for the affected project: replace reference or explicitly continue manually. Never silently treat a changed reference's old components as confirmed for the new image.
4. Preserve legacy local entries separately; do not import/sum them automatically, clear local storage, regenerate plans, restore tombstones, or change unrelated tasks/expenses.
5. Retain current ledger/version/idempotency/uncertain-save safeguards. Handle stale plan links with explicit recovery behavior rather than false success.
6. Add focused repository/hook/browser regressions: unrelated damaged brief, active missing image, manual brief, changed-reference review, API failure, cancel, save/reload, duplicate confirmation and zero unintended records. Use synthetic data and a separate evidence directory.

**Acceptance gate:** missing-image reproduction no longer blocks unrelated/manual Budget use; actual authenticated save/reload checked against database; originals unchanged; focused tests pass; any remaining global baseline failures reported unchanged; owner reviews patch and screenshots.

**Next slice C1-B:** mobile Budget redesign on the stabilized data path: compact header/navigation, summary before explanation, expandable details, all four alternatives clearly discoverable, readable amounts/unknowns and persistent review/save feedback. Preserve the improved bottom tabs and unaffected core workflows.

Then reconcile test harness/navigation failures, address the voice authentication defect, implement server-backed Event Coordination with owner-approved fields/permissions, and undertake Marketplace/role/scope reconciliation. These are recommendations, not authorization to start.

## 13. Reproduction commands and evidence index

Existing commands used, each in its own repository:

```powershell
# forgemind-backend
npm.cmd run dev
npm.cmd run typecheck
node --import tsx --test tests/*.test.ts
# Selected test_*.mts files, excluding exploratory test_background_hypothesis.mts:
node --import tsx --test <the 10 selected test files>

# forgemind-mobile
npm.cmd run web -- --port 8081
node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
# scripts/test-*.mjs excluding test-four-core-planning.mjs and test-task07-batch02.mjs
node --test <selected script paths>

# forgemind-ai
.venv/Scripts/python.exe src/api.py
.venv/Scripts/python.exe -m pytest tests -q --disable-warnings -p no:cacheprovider
```

The all-stack PowerShell startup was inspected but not run: it contains process-kill/restart and other environment operations unnecessary for this audit. Existing dependencies were used unchanged. A PDF reader was installed only into a temporary audit-tools directory, outside all application environments and lockfiles.

Browser harness adaptation was performed in memory: redirect `evidenceDir` to a new audit directory, and match the current material button label. Original script/source retained unchanged. Focused probes used the same synthetic fixture initialization, blocked real business requests, and used the existing engine to generate a financial fixture. No live image/text/voice request or paid provider operation was dispatched.

- [Evidence directory](../evidence/baseline-audit-2026-11-14/)
- [Screen inventory](../evidence/baseline-audit-2026-11-14/screen-inventory.csv)
- [Repository inventory](../evidence/baseline-audit-2026-11-14/repository-inventory.txt)
- [Git state](../evidence/baseline-audit-2026-11-14/git-state.json)
- [Reference discovery manifest](../evidence/baseline-audit-2026-11-14/reference-discovery.json)
- [Database schema/counts/before fingerprints](../evidence/baseline-audit-2026-11-14/database-before.json)
- [Database preservation proof](../evidence/baseline-audit-2026-11-14/database-after-proof.json)
- [HTTP probes](../evidence/baseline-audit-2026-11-14/http-probes.json)
- [In-memory reference reproduction](../evidence/baseline-audit-2026-11-14/reference-reproduction.json)
- [Browser missing-image reproduction](../evidence/baseline-audit-2026-11-14/budget-error/missing-image-mobile.png)
- [Legacy fallback](../evidence/baseline-audit-2026-11-14/budget-error/legacy-fallback-mobile.png)
- [Mobile Budget layout, 390](../evidence/baseline-audit-2026-11-14/budget-layout/saved-plan-390.png)
- [Narrow Budget layout, 320](../evidence/baseline-audit-2026-11-14/budget-layout/saved-plan-320.png)
- [Full desktop Budget layout, 1366](../evidence/baseline-audit-2026-11-14/budget-layout/saved-plan-1366.png)
- [Adapted 47-check browser result](../evidence/baseline-audit-2026-11-14/browser-adapted/browser-results.json)

## 14. Owner review / continuation

No application changes made. Audit output files only were added under `docs/reports` and `docs/evidence/baseline-audit-2026-11-14`. Existing handoffs were not overwritten. Services started for the audit remain available on 8081/3000/5000; existing PostgreSQL remains running.

Await owner confirmation of sign-in and approval of **C1-A**. Interactive debug-browser launch was rejected by automatic approval review; no reason beyond the policy block was supplied. Headless isolated checks were available and are explicitly labeled. A normal user-browser sign-in alone does not establish that this environment can inspect that browser session. Do not request/store passwords or fabricate an authenticated acceptance result.
