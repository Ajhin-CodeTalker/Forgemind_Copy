# Slice 1 — strict AI provider-dispatch protection

Date: 14 November 2026, Asia/Manila.

**IMPLEMENTED AND VERIFIED / EXECUTED-AND-VERIFIED: source-level dispatch protection under local/mock tests. Runtime deployment and live-provider acceptance are NOT VERIFIED. Awaiting owner review; no next slice started.**

## Authorization and boundary

The current attached master instruction, sections 17 and 19, explicitly authorizes only strict provider-dispatch protection with local/mock tests. It supersedes the reference tracker's older Core 2-audit sequencing and backend AGENTS.md's historical P-LIVE branch/scope. Existing branches were retained; no branch switch, commit, push, service restart, dependency install, database access, migration, UI change or live AI request occurred.

This slice supports all four domains and the existing four AI cores. It does not change their deterministic decisions, financial totals, catalog/ranking, tasks, ownership, permissions or persistence.

## Baseline inspection and preservation

| Repository | Branch retained | Initial state |
|---|---|---|
| forgemind-backend | task/db-2 | Dirty, including provider source, planning source, compiled dist and untracked migrations/tests |
| forgemind-mobile | task/planning-generation | Dirty, including C1-A and prior core/UI work |
| forgemind-ai | task/sys-spec-1 | Dirty api.py/config and untracked transcriber.py |

Full before/after status records, exact pre-edit copies and SHA-256 checks are in [the evidence directory](../evidence/slice1-dispatch-2026-11-14/). A check across 3,717 existing repository files found only the eight intended source/config edits listed below, with no missing files. Mobile and generated dist hashes were unchanged. Dependency/runtime/dataset trees and actual .env files were excluded from hash inventory. Actual .env files were read only for variable-name/presence checks and were never written or copied into evidence.

Important: compare the [task-only patch](../evidence/slice1-dispatch-2026-11-14/slice1-only.patch) against the preserved dirty working copies, not HEAD. HEAD diffs include substantial earlier work. The patch also includes this slice's five new policy/test files; report/tracker additions are separate.

## Reference review and conflicts

Updated_Context was recursively enumerated: 30 reference files, including 16 PDFs, Markdown specifications/plans and two DOCX files. PDFs were text-extracted locally with the already-present .ai-env-tools/pypdf package; nothing was installed. Originals and reference folder organization were untouched. Extraction is not a claim of full substantive review of every archived/reference document.

Reviewed governing content includes the supplied instruction, v1.1 tracker and development-policy/credit/approval sections of the master plan, concept-checklist DOCX, Agent Framework v2, Flowcharts v2, dataset plan, relevant Master System Framework v2 content, Learning Outfit Framework, both specialized 3D PDFs, and relevant baseline/C1-A reports. Some large combined document reads were truncated; a complete broader-system document audit is not claimed by this narrowly scoped slice. No file was inaccessible during enumeration/extraction. The specifically named title-aligned v4 PDF was not present in Updated_Context or the inspected Documents/Progression_Files filenames; historical baseline claims of having found another copy are not new verification.

| Conflict | Treatment in this slice |
|---|---|
| Reference tracker says Core 2 audit is next; current request says dispatch protection first | Current explicit authorization governs; Core 2 not started |
| Historical AGENTS.md restricts work to another backend branch/P-LIVE | Current authorization governs required backend/Python dispatch edits; branches unchanged |
| Agent Framework/Flowcharts specify fixed bodies/no slider; current request and concept checklist specify continuous slider | No visualization changes; reconciliation remains pending before affected work |
| 3D PDFs propose person/body reconstruction, API trials and AI budget allocation | No 3D work or live requests; no expansion beyond attire-only thesis limitations or deterministic financial arithmetic |
| Framework labels Holder as a Marketplace participant while current concept makes Holder sole administrator; Marketplace expansion conflicts with excluded payment/shipping/dispute functions | No role/Marketplace changes; separate scope decision required before affected implementation |
| Older documents claim free tiers, available models and trial credits | These claims do not verify the configured account/model's current billing. No cloud path is classified free |

This is a slice-specific compatibility record, not a completed Marketplace implementation audit.

## Credential findings — presence only

The actual backend .env contains a nonblank GROQ_API_KEY plus provider-selection/enable and planning-enable variables. FORGEMIND_VLM_API_KEY was not present in that file. forgemind-ai/.env does not exist. No values were printed, no provider authentication was tested, and process-manager/OS-injected credentials were not audited. Credential presence proves neither validity nor permission to spend. Unconfigured providers were not added; no local model availability is claimed.

## Exact application/config changes

| File | Change |
|---|---|
| New src/ai/dispatchPolicy.ts | Server-owned billing policy and sole backend live-cloud fetch boundary; unknown billing always blocks; strict flag parsing; redirect rejection |
| src/ai/geminiAdapter.ts | Configured legacy Gemini transport uses guarded cloud transport |
| src/ai/applicationProvider.ts | Default selected Groq application transport uses guarded cloud transport |
| src/ai/providerFactory.ts | Factory live transports guarded; offline-test now requires injection for Gemini as well as Groq |
| src/ai/providers/boundedTransport.ts | Direct provider construction's default transport also guarded |
| .env.example | Appended placeholder/default policy settings; retained prior content |
| ../forgemind-ai/src/dispatch_policy.py (new) | Matching fail-closed Python billing policy |
| ../forgemind-ai/src/photo_categorizer.py | Guard immediately before legacy OpenAI vision request |
| ../forgemind-ai/src/api.py | Guard immediately before legacy Whisper HTTP request |
| ../forgemind-ai/src/transcriber.py | Guard immediately before legacy Whisper SDK request |

No endpoint paths, request/response schemas, database definitions or migrations changed. Existing generic unavailable/error responses remain in use. Python photo categorization retains its local baseline fallback; speech retains typed-entry/empty-baseline fallback. No fake production AI result was added.

Defaults, without editing actual .env:

```dotenv
AI_ALLOW_PAID_PROVIDERS=false
AI_ALLOW_PAID_FALLBACK=false
AI_PAID_REQUESTS_REQUIRE_APPROVAL=true
```

Only exact `true` enables paid/fallback flags; approval is required unless exactly `false`. Unknown classifications cannot be enabled by any flag combination. A server-classified paid request would additionally require paid enablement, fallback enablement when applicable, and explicit disabling of the approval-required configuration; no per-request approval mechanism was introduced. Existing live cloud paths deliberately pass `unknown`, so even permissive flags cannot activate them. No HTTP request field can set a trusted billing classification.

The policy is deliberately restrictive: **all currently implemented live cloud calls are blocked until a later reviewed change establishes a verified billing classification/approved dispatch path.** It does not claim that Gemini, Groq or OpenAI can never offer free usage. Their existing adapters and mock-injection paths remain intact.

## Tests and evidence

All tests are **A LOCAL/AUTOMATED or B MOCK — TEST NOW**, zero external AI calls/credits. No free-cloud, paid, 3D, database, browser or native-device acceptance was attempted.

| Check | Exact result | Evidence |
|---|---|---|
| New dispatch tests plus seven existing provider/core regression files | 74 passed, 0 failed | [provider-tests.txt](../evidence/slice1-dispatch-2026-11-14/provider-tests.txt) |
| Existing Gemini adapter retry/limits/redaction suite | 12 passed | [adapter-tests.txt](../evidence/slice1-dispatch-2026-11-14/adapter-tests.txt) |
| New Python policy and three legacy cloud-boundary tests | 6 passed | [python-tests.txt](../evidence/slice1-dispatch-2026-11-14/python-tests.txt) |
| Backend TypeScript no-emit check | Exit 0, no diagnostics | [typecheck.txt](../evidence/slice1-dispatch-2026-11-14/typecheck.txt) |
| Changed Python source syntax | 4/4 parsed without service/model startup | [python-syntax.txt](../evidence/slice1-dispatch-2026-11-14/python-syntax.txt) |
| Existing source preservation | 3,717 checked; 8 intended source/config changes; 0 missing; mobile/dist unchanged | [preservation-source.json](../evidence/slice1-dispatch-2026-11-14/preservation-source.json) |

Final total: **92 tests passed**, plus typecheck/syntax/preservation checks. This is the focused slice total, not a claim that the entire application suite passed. New tests: 5 TypeScript + 6 Python. Existing regression tests: 81. New test files: tests/dispatch-policy.test.ts, tests/test_dispatch_policy.py; network-denial preload: tests/dispatch-no-network.cjs.

The backend suites use a network-denial preload; unexpected fetch/HTTP/HTTPS/TCP attempts fail the process. The new tests separately replace fetch with a counting sentinel and verify zero calls across configured Gemini, selected Groq, factory, direct provider and planning paths, including permissive flags/repeated attempts. Existing mocked retries and semantic validation still pass. Python tests execute production function/class ASTs with fake requests/SDK modules; Flask/model initialization is intentionally excluded. They establish boundary behavior, not full service startup.

Two final-harness attempts reported 74 successful assertions but eight file-level failures because the preload rejected tsx's local Windows IPC pipe. Corrected only the harness to permit local named pipes while retaining network denial. Initial logs are retained as *-harness-initial.txt and *-harness-second.txt; final logs above exit 0. A shell append initially used the wrong working-directory-relative path and wrote nothing; it was corrected. No product failure is hidden by the final counts.

Backend git diff --check passed. Python whole-HEAD diff --check reports pre-existing trailing whitespace in the previously uncommitted Whisper endpoint. Task-only patch inspection found zero newly added trailing-whitespace lines; unrelated whitespace was preserved.

## Practical limits and acceptance

- **Not deployed:** generated dist and running services were not rebuilt/restarted. An already-running process or `node dist/index.js` can still execute old code. The source changes must be deliberately loaded before treating a runtime as protected. No runtime protection claim is made.
- Live account/model billing, free quota, health, response quality and key validity remain unverified. No pricing claims are made from old PDFs. Future free-provider activation needs current provider documentation and account-specific evidence; key presence or an environment value saying free is insufficient.
- No gateway registry, provider provisioning, caching, quota telemetry, billing approval UI, new provider integration or local-model installation was added. These are separate slices.
- Policy refusal is mapped through existing generic error contracts; some existing attempt counters count an attempted transport invocation even when the guard blocks before network. They are not billable-request/credit counters.
- Injected transports remain trusted server/test dependencies. Arbitrary developer-supplied transports are outside the live-default boundary; untrusted HTTP clients cannot supply them. This guard is not an OS/network firewall or a restriction on separate diagnostic scripts, stale worktrees or old running processes.
- No C1-A retest was needed: mobile source and financial logic were untouched. Existing native/original-owner acceptance and global baseline failures remain outside this verification.
- **Owner testing: wait for review and deliberate runtime loading.** No reason to spend AI credits testing current refusals. Reserve live acceptance until approved billing/routing is established.

## Progress, rollback and next action

The read-only reference tracker is unchanged. [DEVELOPMENT-PROGRESS.md](../DEVELOPMENT-PROGRESS.md), docs/PROGRESS.md, docs/HANDOFF.md and CHANGELOG.md record this checkpoint in the development repository, preserving earlier text.

Rollback: review/reverse only slice1-only.patch hunks against current files, using exact pre-edit copies under evidence/before/ as comparison. Never reset or restore whole files from HEAD: provider/Python files already contained owner changes, including an entirely untracked transcriber. Do not remove that pre-existing file. Newly introduced policy/test files can be retired only after removing their new imports. Preserve all reports/evidence and later user edits. No database rollback exists because none was touched.

**Next action: owner reviews this report and patch. No further implementation is authorized by this completion.** A proposed next slice would establish one account/model's verified free billing and safe runtime activation, with local/mock tests first and separately approved live acceptance; the owner may instead choose the reference roadmap's Core 2 audit.
