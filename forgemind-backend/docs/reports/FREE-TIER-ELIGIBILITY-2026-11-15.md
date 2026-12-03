# Free-tier-only provider preparation — 15 November 2026

Status: **EXECUTED-AND-VERIFIED: implementation and local/mock verification. Live dispatch remains disabled.** This report does not claim verified project eligibility or restored live connectivity.

## 1. Provider, project, model and billing findings

| Item | Evidence/status |
| --- | --- |
| Provider | Existing Groq integration; free Developer tier confirmed by owner on 15 November 2026. No dashboard or API verification performed. |
| Project | Project ID and key-to-project mapping unknown; project eligibility NOT VERIFIED. |
| Vision model | Existing `qwen/qwen3.8-27b`; historical accepted vision results and current mocked image serialization/validation confirmed. Present account/model entitlement NOT VERIFIED. |
| Billing | Free-only development policy approved by owner. Project/model billing eligibility remains `unknown`; no paid or pay-as-you-go authorization. |
| Credential selection | Original `GROQ_API_KEY` retains precedence. Updated alias cannot inherit the original key's eligibility scope. No values are reported or copied. |
| Organization limits | Owner-supplied 30 RPM, 1,000 RPD, 8,000 TPM, 200,000 TPD; recorded as organization evidence only. |
| Project limits/current usage | Unknown. Approximately 74.9K tokens over 30 days establishes neither exhaustion nor current remaining quota. |

The owner confirmation is recorded as evidence of tier and intent. It is deliberately separate from verification of the particular project, model and credential scope. No external requests were made to fill those gaps.

## 2. Original architecture, blocker and smallest safe correction

REVIEWED: The November 11–13 architecture, image adapter, JSON validation, call-window recovery and original models are preserved as documented in `PROVIDER-CONNECTIVITY-2026-11-15.md`. The original Groq chat-completions vision request remains intact. Slice 1's unknown-billing classification, followed by C3-A's availability response, blocks dispatch before fetch and disables online analysis in the UI. Credentials were not the cause of that source-path block.

Implemented preparation connects a server-owned provider/model eligibility registry to both cloud dispatch and costume availability. It retains unknown billing while evidence is pending. There is a separate, immutable `liveDispatchEnabled: false` policy lock, with no environment or request-field unlock. Paid dispatch is now categorically rejected by the backend assertion, even when all legacy paid flags are true and approval-required is false. No provider fallback was added.

The registry is a **pending eligibility configuration**, not an active free entitlement. Its evaluator intentionally cannot return eligible/free in this preparation release. Changing registry booleans or setting environment flags cannot activate it. This avoids implementing an unreviewed activation path before the requested stop point.

## 3. Exact implementation changes

1. `src/ai/providerEligibility.ts` (new): immutable free-only policy; pending Groq vision record bound to the original credential-source name; owner evidence/date, absent project identity/verification, absent billing verification, request approval false, no verification/expiry dates, organization limits with provenance, project limits null and quota enforcement unverified. Existing Groq text and Gemini candidate models are also recorded as unapproved; Gemini names derive from the existing JSON configuration. Fixed Groq endpoint plus parsed model can narrow a registry lookup but cannot authorize a request. Other destinations remain unclassified and blocked.
2. `src/ai/dispatchPolicy.ts`: cloud transport consults the registry before the existing billing assertion and before fetch. The independent activation lock remains closed. Paid and unknown classifications are rejected regardless of legacy flags. Existing flag parsing remains available for compatibility; it no longer grants paid dispatch. Redirect protection remains intact.
3. `src/ai/costumeAvailability.ts`: consults the same registry using the selected configured model. Public state remains `billing_blocked`, billing `unknown`, `canAnalyze: false`. No project identifiers or credential values are exposed. Existing disabled/missing-provider/model checks remain intact.
4. `tests/dispatch-policy.test.ts`: changed the old permitted-paid assertion to require rejection under the owner-approved free-only policy.
5. `tests/task-g1-groq-vision.test.ts`: replaced obsolete arbitrary vision model with the documented existing qwen model, retained the custom text-model selection test, and asserted the actual serialized model names through injected mocks. C3-A's rejection of unverified vision models is preserved.
6. `tests/free-tier-eligibility.test.ts` (new): seven cases cover evidence separation, immutability, inability of key/model/flags to approve eligibility, credential-source scope, unregistered models/providers, unconditional paid rejection and zero fetches while locked.
7. `tests/free-tier-loopback-only.cjs` (new): test-only harness allowing literal loopback HTTP and Windows loader IPC while blocking external sockets/fetch and redirects. Used only for existing mocked HTTP route suites. It is not imported by application code.

## 4. Limits and activation prerequisites

EXECUTED-AND-VERIFIED: this release permits zero live dispatches, so no cloud quota or credit was consumed. It does **not** claim to implement an organization-wide quota service or an approved live rate limiter. Organization numbers have not been substituted for project-specific limits.

Before any live activation implementation, obtain non-secret evidence of the project ID, mapping of the selected original credential to that project, free Developer plan, model entitlement, absence of paid/overage access for that scope, and effective organization/project limits. Evidence must have a review date and expiry/revalidation policy. Do not submit or replace any API key.

An activation change must then implement and mock-test the shared eligibility predicate, explicit operation/request approval, and atomic RPM/RPD/TPM/TPD reservation at the actual transport boundary, including retries. Account/project sharing across processes and external users must be considered; a process-local counter cannot prove organization-wide remaining allowance. Unknown token reservations must block. Preserve upstream 429/Retry-After handling and do not switch provider/model on exhaustion.

The original vision fixture uses a 16,384 output-token ceiling. A conservative reservation for that ceiling alone would exceed the supplied 8,000 TPM organization figure. Before live acceptance, bound the complete image/input/output reservation to the verified effective allowance; do not assume that the existing call-count window enforces token or daily limits. The adapter ceiling was left unchanged in this preparation task to avoid an unverified behavior change.

Only after that implementation and local/mock verification can the owner review the verified provider/project/model/billing report and separately approve activation and the first live acceptance test. This task does not authorize either step. No live-enable environment variable was added.

## 5. Local/mock verification

EXECUTED-AND-VERIFIED:

- `npm run typecheck`: passed; `tsc --noEmit`, no compiled output updated. Evidence: `free-tier-typecheck.txt`.
- `node --require ./tests/dispatch-no-network.cjs --import tsx --test tests/free-tier-eligibility.test.ts tests/dispatch-policy.test.ts tests/c3a-groq-availability.test.ts tests/task-g1-groq-vision.test.ts tests/four-core-provider-regression.test.ts tests/nov13-vision-regression.test.ts tests/final-vision-remediation.test.ts tests/task-c1-consent-guard.test.ts tests/task08b-providers.test.ts tests/task06-build-provider.test.ts`: **95 passed, 0 failed**, strict network-denial preload. Evidence: `free-tier-mock-tests.txt`.
- `node --require ./tests/free-tier-loopback-only.cjs --import tsx --test tests/c3a-reliability.test.ts tests/task07-costume.test.ts`: **8 passed, 0 failed**; disposable loopback Express servers, synthetic fixtures and injected providers, no real backend or DB. Evidence: `free-tier-loopback-tests.txt`.
- `../forgemind-ai/.venv/Scripts/python.exe -B tests/test_dispatch_policy.py`: **6 passed**; AST/mocks only, no Flask/model startup, bytecode disabled. Evidence: `free-tier-python-tests.txt`. Windows PowerShell rendered Python unittest stderr as a NativeCommandError wrapper in redirected output; unittest completed `OK`.

The first combined Node run used the strict no-network preload for all suites: 101 passed, two loopback HTTP tests were blocked by that harness before their fixture requests. These were test-runner restrictions, not provider failures. Splitting provider tests from local HTTP tests under the loopback-only harness produced the passing results above without weakening the provider-test network boundary. No provider API calls occurred.

Total final passing checks: **103 Node tests, 6 Python tests, backend typecheck**. Mock mode remains the existing explicitly injected transport/provider path; no public mock-success or unauthenticated injection endpoint was added. These checks do not establish live connectivity or end-to-end acceptance of every core.

## 6. Preservation evidence and branch exception

`free-tier-preparation-baseline.json` recorded SHA-256 hashes of 400 existing backend source/test/dist/migration/config files before edits. It contains no credential values or credential hashes. `free-tier-preservation.json` confirms that only the four intended existing files changed: availability, dispatch policy and their two existing tests. All other compared files, including compiled output, migrations, package metadata, environment example and changelog, are unchanged. The three new implementation/test files are listed above. Credential-file size and modification times are unchanged; their contents were never written by this task. This metadata check is not described as a credential-content hash comparison.

No edits were made to `groqCredentials.ts`, `providerFactory.ts`, `applicationProvider.ts`, any provider adapter, Gemini model JSON, Python/mobile repositories, financial infrastructure, or any database. No credential replacement/generation, dependency installation, DB connection/migration/seed, build, service restart, plan upgrade, commit or push occurred. C1-A, Slice 1, C2-A, C3-A, manual analysis and the existing four cores remain in place. The modified backend policy strengthens Slice 1's paid block. Python cloud paths retain their existing unknown-billing block; no Python paid path was enabled.

The backend started on `task/db-2`. `AGENTS.md` requests `feature/forgemind-learning-outfit`; a normal `git switch` was attempted and Git refused because it would overwrite eight existing dirty files. No stash/reset/force was used. Owner instructions to preserve existing work took precedence; implementation remains in the original working tree and branch. No pre-existing edits were discarded.

The prior seven-page framework had already been read in the preceding diagnostic turn; it was not copied or modified. Stale sibling worktrees were not audited as current implementations.

Generated evidence/report files: this report, `free-tier-preparation-baseline.json`, `free-tier-preservation.json`, `free-tier-mock-tests.txt`, `free-tier-loopback-tests.txt`, `free-tier-typecheck.txt`, and `free-tier-python-tests.txt`. The preceding connectivity report is unchanged.

## 7. Remaining limitations and stop point

Project-specific billing/model eligibility and quota remain unverified. The running process's environment, cwd and loaded source/dist version were not inspected or attested in this turn. Compiled output and service processes were deliberately not updated. Historical model availability was not refreshed online. No device/browser/account-data acceptance was performed.

**Live connectivity is not activated or claimed restored. Preparation is complete; stop pending explicit owner review/approval.** The next required input is non-secret project/billing/limit evidence, not replacement credentials. No first live acceptance test may be run without a separate explicit approval.
