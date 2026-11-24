# ForgeMind consolidated system audit

**Snapshot: 16 November 2026. Scope: requirements, implementation alignment, evidence quality, governance and readiness. Audit only.**

ForgeMind has an existing Expo application, Node API, PostgreSQL integration and Python AI services. It is a substantial prototype with tested portions of its planning workflow. It does **not** yet have evidence supporting complete acceptance across all four thesis domains. The most consequential gaps are Holder authorization, server-backed Event Coordination, cross-device persistence, measured attire-recognition quality and native-device acceptance.

This report owns the consolidated requirements-and-gap assessment. It does not repeat previous test logs. Use the [source register](SYSTEM-AUDIT-2026-11-16-SOURCES.md) for all supplied documents, the [41-row requirement matrix](../evidence/SYSTEM-AUDIT-2026-11-16/requirements.csv) for individual acceptance concerns, and the [functionality test audit](FUNCTIONAL-AUDIT-2026-11-16.md) for exact outcomes and the screen checklist.

## 1. Method and coverage

- **EXECUTED-VERIFIED in this audit:** document inventory, SHA-256 duplicate detection, text extraction, document-preservation checks and one isolated registration-validator probe. The probe used synthetic input without networking or a database.
- **REVIEWED:** readable current requirements, relevant historical sections, selected current sources, previous reports and evidence. Prior test results retain their original execution date/scope; they were not rerun merely to populate this report.
- **UNVERIFIED:** original-account acceptance, full live database behavior, real recognition quality, physical Android/iPhone acceptance, load/security certification and operational restore readiness.

All **44 files** in Documents were inventoried: **32 byte-distinct contents and 12 extra copies in 10 duplicate groups**. Text was extracted once per distinct content. No extraction operation failed, but D09 is a six-page vector-outline PDF yielding only page markers; its exact contents were not visually read. Other diagrams, signatures and layouts were not exhaustively visually verified. Historical appendices were inspected selectively, not certified as line-by-line proofreading. The source register identifies these limits. This is comprehensive coverage of the system's domains, not acceptance of every artifact or runtime path.

Embedded instructions to build Figma, start another phase, install providers or rewrite files are document content, not current authorization. Existing working code, navigation, accounts, data, dependencies and models were preserved. No environment values were opened or copied. No live AI, migration, material approval, deployment or real-account write occurred.

## 2. Product authority and conflicting requirements

The supplied official title is:

> FORGEMIND: AN AI-ASSISTED MOBILE APPLICATION FOR COSPLAY PROJECT PLANNING, RESOURCE MANAGEMENT, MARKETPLACE TRADING, AND EVENT COORDINATION

The four title domains are Planning, Resource Management, Marketplace Trading and Event Coordination. Budget, Character, Attire/Materials and Build/Tasks are four internal AI capabilities supporting those domains. Older wording that the cores are the whole system must not erase Marketplace or Event Coordination obligations.

D20 is the supplied academic-scope reference; its approval authenticity/date is not established here. D41/D42 provide the working development plan. D01/D44 contain later, specific corrections. Current conversation instructions govern this work: preserve working functions and leave navigation unchanged. A folder named Updated or a filename containing Complete does not establish approval, implementation or currency.

Existing baseline conflict IDs are reused to avoid duplicate backlog issues.

| ID | Conflict | Current disposition / decision owner |
|---|---|---|
| S-01 | D20/D41 require a continuous size slider; D29/D04/D01 and supplemental provider v1.1 require fixed A/B. | Fixed A/B remains the current direction: no measurements, scanning or likeness. Researcher/adviser must reconcile the academic copy. Do not restore a slider from an old clause. Internal male/female asset identifiers do not establish a user-gender requirement. |
| S-02 | D20 excludes payments, shipping arrangements and dispute mediation; D37 specifies fulfillment, returns/refunds and extensive commercial operations. | Conflicting extensions remain scope-gated designs. Researcher/adviser decides academic scope; owner then approves implementation. External payment evidence is distinct from processing payment. |
| S-03 | Holder alone administers/verifies identity; runtime grants user-management/verification power to Head Organizer. | Finding F-01. Define distinct server permissions and migration compatibility. No role changes in audit. Staff/community roles must not become another unrestricted platform admin. |
| S-04 | General event discovery is excluded; public calendar/browse and local invite-meetup flows exist. | Researcher/adviser must distinguish coordination from discovery. Preserve current features pending decision. Calendar persistence does not satisfy logistics/commitment persistence. |
| S-05 | D29/D31 specify Sell/Trade/Both plus not-owned consent; existing contracts include commission and swap/sale. | Resolve listing/offer/service-completion semantics before a migration. Do not rename enums or convert existing records from a document alone. |
| S-06 | D37 assumes reusable real-time infrastructure; reviewed chat/marketplace use polling. | Polling is the observed implementation, not proof of WebSockets/subscriptions. Add transport only for an evidenced approved requirement. |
| S-07 | Historical greenfield/core-only directions conflict with the existing multi-domain app. | Operationally resolved: extend the three repositories. Do not initialize another app/backend/database or reset dirty work. |
| S-08 | D17 expands Holder deletion/staff power; D37 adds indefinite audit retention and independent sensitive-change approval. | Define retention/deletion/permission contracts. No document authorizes deleting records, self-approving a sensitive change or retaining all personal data indefinitely. No legal certification implied. |
| S-09 | D16/D19 rebuild an entire photographed person as one mesh; D01 and supplemental v1.1 require garment/prop-only generation on fixed bodies. | Whole-person reconstruction is outside the current direction. Preview, generated geometry and wearable fit are separate capabilities. Keep those examples as conflicting historical proposals. |

Provider prices, starter credits, model availability and unlimited/free API claims in the documents were **not** revalidated as current commercial facts. They must not become quota constants or provider recommendations merely because the documents list them.

## 3. Architecture and data authority

REVIEWED from entry points and current sources. Installed-version/runtime baselines remain in the [baseline audit](BASELINE-AUDIT-2026-11-14.md); they are not independently restated as current health readings.

| Layer | Implementation anchors | Implication |
|---|---|---|
| Client | Expo/React Native/TypeScript, React Context, AsyncStorage, navigation stacks and Three renderer. | Browser is a test surface of the mobile project; a narrow viewport is not Expo Go or iPhone acceptance. |
| API | Backend src/index.ts mounts planning, connected context, outfit/AI, materials, auth, calendar, users, inventory, marketplace, chat and trades. | Mounted routes do not prove all frontend paths reach them. Server owns authorization, money and ownership transitions. |
| Database | src/db.ts, repositories/services and migrations through source file 036. | Source migrations do not prove current applied state. Earlier 62-table/036 observations are dated evidence; no fresh live schema/row census was taken. |
| Hosted AI | providerFactory.ts, adapters, dispatch policy, eligibility and schema validators. | Gemini/Groq selection exists; it is not the fully specified many-provider fallback/quota router. Reviewed config explicitly restricts Groq in production. No flag changed. |
| Python | src/api.py, matcher, categorizer/transcriber and separate reference-extraction service. | A localhost endpoint may call hosted AI. Local proxy does not guarantee zero provider cost. |
| Money | Planning engine/repository and versioned operations. | Centavo arithmetic/confirmed ledger are authoritative; generated prose cannot set prices or imply an expense saved. |
| Ownership | Inventory API and trades/tradeService.ts. | Transactions, row locks and dual confirmations exist. Actual concurrency/rollback acceptance still needs an isolated database run. |
| Project context | Local project/brief/review stores plus normalized /project-context snapshots/history and budget links. | Hybrid persistence. Need field-level recovery/fidelity checks, including deliberately omitted images/consents. Do not call it wholly local or wholly synced. |
| Organizer records | Events/Logistics/Contest/CommitmentLog contexts. | Reviewed workflows use global device keys/local persistence; shared calendar API is a different workflow. |
| Operations/media | Public /uploads, health handlers, settings, expiry/cleanup jobs and backup scripts. | Public photos and private evidence require separate access policy. Scripts and health are not disaster-recovery acceptance. |

A confirmed component change must update only affected recommendations and unfinished related tasks, preserve manual/completed/unrelated work, and retain account/project identities and revisions. Refresh or transport failure must not silently accept a new approach, rewrite money or transfer ownership. This is one cross-core contract, not four disconnected assistant states.

## 4. Requirement coverage

The [CSV](../evidence/SYSTEM-AUDIT-2026-11-16/requirements.csv) contains 41 distinct concerns: FR-01 to FR-10 decomposed where needed, four extensions/scope questions and all ten NFRs. Every row has source locator, implementation anchor, separate functional/verification/UI status, AI exposure, scope/data safety, finding and next check. Parent FRs are not counted again as completed features.

| Area | Current conclusion | Remaining acceptance |
|---|---|---|
| Planning/four cores | Briefing, selection, confirmation, budget, plans, history and selective-update code exist. Prior synthetic connected-browser checks pass. | Not every approach/rejection/save path accepted; live advice quality unmeasured. |
| Resources | Inventory API/cache, photos, budget ledger, expense operations and material-review mechanism exist. | Current-account CRUD, reservations, cross-project/device fidelity and approved-catalog coverage. |
| Marketplace | Listing, screening/rules, offers, chat and transactional trade code exist. | Holder mapping plus verified-party/concurrent offer/rollback/transfer journeys. 160 design decisions are not 160 implemented features. |
| Events | Organizer UI, local logistics/commitment/contest state and public calendar API exist. | Shared authenticated domain persistence is incomplete on reviewed contexts. Core-domain gap, not optional polish. |
| Human control | Consent notices, schema validation, uncertainty, editable reviews and proposal history exist in scoped paths. | Trace every photo/voice/local/hosted request separately. One good image consent does not cover all sends. |
| 3D | Generic bodies, renderer, garment registry/layers and saved-look utilities exist. | Rendering existing assets is not image-to-3D generation or certified fit. No native GPU/generated-piece fit acceptance. |
| NFRs | Modular code, validation and scoped safeguards exist. | No target-load two-second benchmark, complete accessibility study, restore drill or full security/mobile acceptance. |

## 5. Consolidated findings

One entry is maintained per root issue. Existing baseline IDs are retained. Priorities are audit recommendations, not executed fixes or proof of live exploitation. Exact current source lines/hashes are in [source evidence](../evidence/SYSTEM-AUDIT-2026-11-16/source-evidence.json).

### F-01 - Holder authority and registration privilege chain (high; release blocker)

D20/D29/D41 require Holder-only marketplace identity judgment. Current auth/validation.ts accepts head as an organizer role; the public register handler writes the parsed organizer fields. users/router.ts gates user listing and marketplace verification on organizer_role === head. The inspected verification handler has no separate Holder check. The is_holder_verified participant flag elsewhere is not platform-admin authority.

**EXECUTED-VERIFIED:** the [isolated validator probe](../evidence/SYSTEM-AUDIT-2026-11-16/role-validator-probe.json) accepts synthetic caller-supplied Head Organizer role. **REVIEWED:** public registration write and Head-only verification gate. **UNVERIFIED:** actual account creation/effective privilege escalation; neither attempted. Combined, this is a serious source-traced authorization-risk chain, not a demonstrated live compromise.

This continues S-03 and adds validator evidence. Resolve role provisioning, Holder identity and per-action permissions together. A Holder menu/label alone cannot fix server authority.

### F-02 - Persistence and integrity acceptance gaps (high)

Server budgets/inventory/trades coexist with local images, reviews, custom characters, saved looks and histories. connectedContext.ts has normalized snapshots, expected revisions, digest checks and task-preservation checks. tradeService.ts has transactions/locks/both-party confirmation. Preserve these protections.

Remaining proof: field-level durable reload/restart, account isolation, actual second-device recovery, interrupted writes, concurrent acceptance and ownership rollback. Prior temporary-table tests establish their isolated cases, not durability of every owner record. Browser fixtures cannot prove PostgreSQL commit behavior. A single database box in a diagram is not a reason to replace working hybrid storage.

### F-03 - Organizer records are local; save errors can be masked (high)

EventsContext, LogisticsContext, ContestContext and CommitmentLogContext use non-account-specific AsyncStorage keys. Main reviewed organizer writes do not call authenticated event-domain repositories. Local records cannot supply shared multi-user logistics/commitments merely by existing on one device.

REVIEWED reliability concern: persistence helpers catch storage errors without propagating failure, while some callers return success; logistics updates in-memory entries before awaiting its helper. A failed save can therefore appear successful until reload. This is source-traced, not a newly executed failure-injection test. Global keys also create an account-isolation concern on shared devices; no cross-account exploit was performed.

This continues the baseline event gap. A small authenticated event/logistics slice should include ownership and truthful save/error handling. Public calendar persistence does not close it; avoid rewriting all organizer screens at once.

### F-04 - Valid AI output is different from specific, grounded recognition (high)

costumeAnalysis.ts requests specific pieces, layers/accessories/props, visible-vs-inferred details, proposed construction and uncertainty. Its contract intentionally requires unknown strings/null prices when evidence is unavailable. materialCatalog.ts filters ordinary catalog reads to approved entries and has separate reviewer permissions/history.

Keep three results distinct: an image contains a visible piece; AI suggests a possible fabrication material; the user chooses an approved catalog material. A material guess is not catalog approval or proof of the original textile. An image cannot establish exact supplier price, hidden details or quantities without supporting evidence. Improve visible-piece coverage, specific language and actionable questions; do not invent facts to eliminate Unknown.

Prior fake-provider checks establish contracts/rendering, not real image accuracy or complete head-to-toe detection. Current factory/policy also does not establish approved many-provider failover. No catalog approval or provider-policy bypass occurred.

### F-05 - Dataset readiness and research accuracy (high for thesis claims)

D33/supplemental v1.1 separate structured facts, approved retrieval, deterministic rules and independent evaluation. Downloaded data is not automatically indexed, learned from or safe training labels. The [dataset guide](DATA-AI-UI-1-DATASET-GUIDE.md) owns detailed acquisition/download/duplicate evidence.

Prior evidence records 300 pairs without reviewed labels, evaluation templates without scored held-out real predictions and a local training dependency/policy blocker. These are dated observations, not a fresh training attempt. No model was trained/deployed here. **The desired 75-85% recognition remains unverified.** Valid JSON and test-suite pass rates are not recognition metrics.

Readiness needs provenance/rights, reviewed costume/variant labels, representative input types where permitted, duplicate-safe train/test grouping, versioned predictions and a per-piece precision/recall rubric. No foundation-model training is implied. Supplier observations need dates/units/currency; image labels and material technical data answer different questions.

### V-01 - Voice request authentication mismatch (high; existing ID)

Reviewed web/native transcription POSTs in VoiceEntryScreen.tsx use credentials: include without the bearer Authorization required by transcriptionRouter.ts / requireSession. Cookie credentials do not provide that token. The source mismatch remains. No microphone/live transcription execution occurred here.

Preserve transcript editing/confirmation and manual text entry. Verify the request with a mocked auth/transport check before consuming speech-provider credits. Trace actual audio receiver/consent separately from image consent.

### F-06 - Test/build evidence and historical status drift (medium-high)

The [functionality audit](FUNCTIONAL-AUDIT-2026-11-16.md) owns exact counts/logs: backend typecheck passes; mobile has 262 diagnostics; several mobile test files fail through obsolete mocks, old hashes/navigation assumptions and an unresolved rejected-history expectation. Do not hide those failures or call mobile type-clean. A stale mock also does not prove the app interaction broken.

D06 documents replacing fixed consent exports with getConsentText(provider), explaining the older photo-consent test's undefined imported constants. D07's historical claim that tsc --noEmit exits zero despite errors conflicts with the newer recorded exit 2. NoEmit is not a rule that turns type errors into success. Compare diagnostic sets/scope/date, not only counts.

The November 16 00:34 report says all cores are functional while also stating browser tests were not run; some implementation conclusions were inferred from source/reports. Treat its individual claims as historical leads, not current live recognition/acceptance. Its aggregate arithmetic was inconsistent. Preserve corrected per-suite evidence and do not sum overlapping suites into a system completion percentage.

### F-07 - Native usability/accessibility coverage (high for acceptance)

Prior targeted web checks cover narrow widths, saved guidance, consent/error/retry, inventory photos and connected planning. The [UI review](DATA-AI-UI-1-UI-REVIEW.md) owns the 75-screen source scan. Neither means every state of every screen passed.

Physical Android/iPhone, screen-reader, large-font/keyboard/safe-area, microphone/photo permissions and GPU/fit acceptance remain absent. Existing Alert/conditional-text issues were left intact and catalogued in the UI review. Preserve navigation. Fix evidenced workflow blockers in approved changes; comprehensive redesign is separate.

### F-08 - Operations, security breadth and performance (medium-high)

Backup scripts, health handlers, polling, settings and expiry/cleanup jobs exist. A script is not a restore drill; provider configuration is not successful inference. Complete recipient-scoped notifications, protected private evidence, distributed limits, load behavior, alerts, staged release and rollback lack full acceptance evidence.

The public uploads mount needs a defined public/private boundary before identity/address/support evidence is stored there. This is not a claim such evidence leaked. Partial rate limits exist; do not say the backend has none. Transit outside local development, token storage and endpoint authorization need acceptance plans. No legal/security certification is claimed.

## 6. AI exposure and consent map

These are reviewed paths, not current key presence, entitlement, daily balance or pricing. Those values were not freshly inspected.

| Operation | Potential receiver / source path | Boundary | Test classification |
|---|---|---|---|
| Costume analysis | costumeRouter -> costumeAnalysis -> supported configured Gemini/Groq adapter | Name receiving company per send; validate answer; manual fallback. A new destination requires new consent. | TEST NOW injected contracts; RESERVE real recognition. |
| Build/budget reasoning | planningReasoning.ts -> application provider when enabled | Authorized bounded context; generated explanation cannot execute money/task changes. | TEST NOW fake answers; RESERVE advice quality. |
| Character matching | Backend matcher -> Flask /api/match | Local model/rules reviewed; inspect actual dispatch before live use. Upload/tag proposal has separate consent. | TEST NOW ranking fixtures; RESERVE model relevance. |
| Photo categorization | Multipart proxy -> Python categorizer | May reach hosted service; localhost does not make it free/private/local inference. | TEST NOW mocked upload/response; RESERVE actual categorization. |
| Voice | Transcription proxy -> Python-selected speech service | Bearer auth, receiving-provider consent, editable transcript before save. | TEST NOW request/auth; DO NOT TEST YET live audio before repair. |
| Reference extraction | Separate local reference pipeline | Local preference plus actual LAN destination; native needs reachable configured URL. | TEST NOW synthetic/cache checks; DEFER actual device/model. |
| Proposed router / image-to-3D | Future providers | Separate slice approval, per-receiver consent, quota/attempt accounting, rights and garment-fit gate. Whole-person generation excluded. | Mock approved slices only; RESERVE live generation. |
| Transaction chat | Participant route and local deterministic moderation | No hosted AI analysis by default; no chat ingestion into retrieval/training. | TEST NOW participant authorization/rule fixtures. |

Existing dispatch restrictions and consent boundaries override historical examples promising parallel API calls. No key-validity/quota inference was sent.

## 7. Readiness gates and next sequence

No completion percentage is assigned: there is no accepted weighted denominator, and primary-domain journeys remain unverified.

| Gate | Evidence to close it | Current position |
|---|---|---|
| Scope | Written resolution of S-01/S-02/S-04/S-05/S-08/S-09 and role permissions | Pending researcher/adviser/owner decisions where affected. |
| Authorization | Holder provisioning, safe public registration and role/object-denial tests | F-01 blocks release acceptance. |
| Shared workflows | Durable authenticated project/inventory/event records, truthful failure, atomic trade/ledger writes | Partial; F-02/F-03. |
| AI/research | Reviewed sources/labels, held-out scoring, specific observed-piece coverage | Partial; F-04/F-05. |
| Maintainability | Current harnesses/static checks and scoped regression evidence | Partial; F-06. |
| Mobile/user acceptance | Android + iPhone, accessibility and complete role journeys | Pending; F-07. |
| Operations | Restore drill, media policy, notifications, load/security and rollback evidence | Pending; F-08. |

Recommended order after review: contain role/provisioning risk; repair focused harnesses and voice authentication; complete one authenticated organizer persistence slice preserving local data; close durability/concurrency gaps; curate grounded knowledge/evaluation data; execute planned native and minimal live-AI acceptance. This is an audit recommendation, not automatic continuation or a replacement of already approved work.

**Smallest proposed first slice: Holder verification authorization.** Review account/role contracts and compatibility; define the permission matrix; test anonymous/cosplayer/unapproved organizer denial and authorized Holder success, including attempted privileged role input at registration. Preserve legitimate Organizer/staff behavior. Acceptance needs old-account compatibility, audit records and private verification-data protection. No real user grants/downgrades in tests. Before implementation, name exact files, schema/data effects and rollback.

### Avoid redundant testing

- **TEST NOW:** reuse prior functionality evidence where source has not changed. Add only targeted no-network probes for F-01/F-03/V-01 or failed harness cases. Ordinary API/database tests can be AI-credit-free; use an approved isolated database/disposable-data policy.
- **DEFER:** full native/accessibility/load/restore acceptance until dependencies are ready; retain concrete checklists instead of repeated partial runs.
- **RESERVE:** planned held-out inference per distinct image/voice/generation capability, recording receiver, consent, expected credit impact and result. Retest only for a relevant change/failure.
- **DO NOT TEST YET:** swaps/deletion/approvals against owner records, unsupported provider bypasses, whole-person reconstruction, scope-conflicting commercial functions, or accuracy scoring without reviewed ground truth.

## 8. Documentation ownership and non-redundancy

This report owns system interpretation/conflicts/findings. The source register owns identities/duplicates. The CSV owns granular traceability/status. The functionality audit owns test outputs; the dataset guide owns data/training readiness; the UI review owns screen-source observations. Link those artifacts instead of copying each result into another master specification.

Keep the editable working plan and its published PDF as companions, with D01 as an explicit dated override until the author consolidates it. D43 is a historical checkpoint, not a live status query. Maintain one future accepted-slice tracker rather than competing progress ledgers. Earlier frameworks/reports remain historical. No original file was deleted, moved, rewritten, renamed or automatically archived.

Important source-control distinctions:

- D12/D13/D15/D23 are byte-identical despite Updated/archive names. D22/D36 and D24/D38 are also identical across OutDated/Updated folders. Folder names alone cannot establish currency.
- Markdown/PDF companions with different hashes are not automatically semantically identical. Do not discard unique additions merely to reduce file count.
- D08's standalone Core 4 flow is supporting diagram material, not a second feature backlog.
- D37 itself says exact Marketplace Q1-Q52 wording is unavailable in its retrievable record. Do not invent those answers or equate 160 decisions with tested functions.
- Named title-aligned v4/report-v2 companion files were not in this requested Documents inventory. Earlier audits consulted other locations; that is historical context, not proof the files are here.
- Supplemental dataset/provider plan v1.1 was found under docs, outside Documents. D33 v1.0 is not the latest provider/body decision source.

The earlier missing-reference blocker is not restarted as active: the [C1-A addendum](BASELINE-AUDIT-2026-11-14-C1A-ADDENDUM.md) records scoped resolution. Owner/native acceptance remains open. Later UI/content changes also do not prove live recognition improved. Resolved defects, test gaps and proposals stay separate.

## 9. Evidence and changes

Created this report, source register, requirement matrix, extraction/duplicate evidence, source line/hash evidence, probe and [audit change log](../changes/SYSTEM-AUDIT-2026-11-16.md). [Evidence directory](../evidence/SYSTEM-AUDIT-2026-11-16/) contains the machine manifest, original hashes, source anchors and validation record.

No application-source, navigation, model, schema, dependency or business-record changes. Branches/dirty work were preserved. All supplied document hashes were checked unchanged. Reversal requires removing only this audit's new artifacts/changelog entry after checking later dependencies; no application rollback is required. No removal was performed.
