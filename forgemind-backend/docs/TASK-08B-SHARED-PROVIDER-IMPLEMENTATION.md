# Task 08B — Shared provider implementation, Backend Batch A

2026-11-11, Asia/Manila. **EXECUTED-AND-VERIFIED: offline checks below.**
Batch A is ready for review. Groq live availability, model capabilities, account
entitlement, billing and response quality are **NOT VERIFIED**. No live inference,
model-discovery request, image upload or paid service was used.

## Files created and modified

Created:

- `src/ai/providers/types.ts`: shared typed request/result, closed failure codes and safe metadata.
- `src/ai/providers/schema.ts`: canonical schema subset, Gemini translation and independent structural validation.
- `src/ai/providers/boundedTransport.ts`: request/stream limits, deadlines, cancellation and abortable retry waits.
- `src/ai/providers/groqProvider.ts`: fixed Groq endpoint, strict JSON schema, validation and bounded attempts.
- `src/ai/providers/geminiProvider.ts`: wrapper around the existing Gemini adapter.
- `src/ai/providerConfig.ts`: backend configuration with fail-closed application selection.
- `src/ai/providerFactory.ts`: shared factory; Groq requires explicit offline purpose and injected transport.
- `tests/task08b-providers.test.ts`: 43 mocked provider/config/schema cases.
- This report.

Modified existing working files:

- `src/ai/planningReasoning.ts`: budget and build operations use the shared factory; existing prompts, consent, enablement flags, owner windows and semantic validators retained.
- `src/ai/costumeAnalysis.ts`: existing costume provider delegates to the shared factory with the original prompt/schema/validator and token/text limits.
- `src/planning/buildAdvice.ts`: accepts and forwards optional cancellation; recommendation/task contract and prompt retained.
- `src/planning/router.ts`: response disconnect cancellation reaches budget/build transport; listeners are removed when handlers finish. Existing financial write handlers retain their behavior.
- `tests/task06-core1.test.ts` and `tests/task06-build-provider.test.ts`: successful Gemini mock envelopes now explicitly include `finishReason: STOP`. Existing assertions remain.

REVIEWED: readiness report, backend AGENTS.md, complete extractable text of the
seven-page learning framework, existing adapters, relevant prompts, schemas,
validators, four-core boundaries and test harnesses. The existing PDF reader
required approved read-only escalation; no dependency was installed.

The backend was already dirty, including untracked Task 06/07 source and tests.
Those files were extended in place. Pre-existing changes to the changelog,
photo route, application mounts, planning engine/repository and migration
candidates were preserved. Git remains on `task/db-2`; no checkout, commit,
merge, push or service restart occurred. The current user instruction to preserve
the branch takes precedence over the older AGENTS.md feature-branch instruction.

## Architecture

`AIProvider.generateStructured(request, signal)` returns a discriminated result.
Requests carry an operation, existing system prompt, minimized input, schema,
semantic validator, output bounds and optional approved in-memory image. They
carry no repository handles, tools, account credentials, endpoint or client model
selection. Metadata records configured provider/model, attempts, elapsed time,
nullable total tokens and unknown cost. Provider error bodies and exception
messages never become public errors.

Canonical schemas use lowercase types, explicit closed objects and nullable
scalar unions. The converter also accepts the existing uppercase Gemini schema
constants, avoiding duplicate business contracts. Unsupported keywords fail
before transport. The Gemini boundary translates back to uppercase/nullable
syntax and removes `additionalProperties` while retaining independent structural
and application validation. Legacy backend contracts with only an object type
remain subject to their supplied semantic validator; full production budget,
build and costume contracts receive structural validation too.

Transport limits are 2 MiB serialized request and 512 KiB streamed HTTP response.
The response reader cancels/relinquishes the stream on completion, oversize or
cancellation. JSON-only injected test doubles also receive a serialized-size
check. Existing stricter final-text limits remain budget 12,000, build 64,000 and
costume 100,000 characters. Deadlines remain 15s/20s/60s respectively. Caller
abort interrupts fetch, streamed reads and default Gemini retry waits. Deadline
racing also returns promptly when an injected transport ignores cancellation;
late results cannot become returned success. Timers/listeners are cleaned up.

## Groq configuration and behavior

- Credential: backend-only `GROQ_API_KEY`.
- Proposed model setting: `FORGEMIND_GROQ_MODEL`; default candidate `qwen/qwen3.8-27b`.
- Selection: `FORGEMIND_AI_PROVIDER=groq`, with `FORGEMIND_GROQ_ENABLED=true`, explicit factory `purpose: offline-test` and an injected transport. No environment file was edited.
- `NODE_ENV=production` rejects Groq. Application-purpose selection rejects Groq even if enabled. Invalid provider selections fail closed.
- Fixed endpoint: `https://api.groq.com/openai/v1/chat/completions`.
- Separate system/user messages, `stream: false`, one completion, bounded output tokens and strict `response_format.json_schema`. No free-prose downgrade, tools, automatic retry, model switching or Gemini fallback.
- One active call and ten total attempts per process by default. Test-local state can be injected.
- Fixed failures cover missing credentials, invalid/unavailable model, authentication, rate limits, unsupported capabilities, network/provider failure, timeout, cancellation, malformed JSON/schema, refusals, truncation and oversized output. Retry-After accepts seconds or HTTP dates without triggering a retry.

REVIEWED official public protocol documentation:
[Groq API reference](https://console.groq.com/docs/api-reference) and
[structured outputs](https://console.groq.com/docs/structured-outputs).
Strict schema support is model-dependent. Reading documentation is not a
verification that this candidate is available to the account or supports this
contract. A 400 response fails as unsupported capability rather than silently
downgrading. No authenticated provider endpoint was probed.

**Image capability is intentionally disabled in Groq Batch A.** Any Groq request
with an image returns `unsupported_capability` before dispatch. Candidate vision
support has not been verified, and current consent only discloses Gemini. The
shared image request shape is ready for a later separately reviewed capability
and consent change; this batch does not claim Groq image analysis works.

## Gemini preservation

`geminiAdapter.ts` and `geminiConfig.json` were not edited. Primary remains
`gemini-3.5-flash`; selectable alternate remains `gemini-3.6-flash`, both
unconfirmed. Existing `FORGEMIND_VLM_API_KEY`, VLM/planning flags, process busy
guard, ten-attempt cap and at most two retries on 429/503 remain authoritative.
There is no added retry loop. Retry waits respect the full provider delay until
the operation deadline aborts them, rather than shortening a wait to the deadline.

The wrapper accepts only final non-thought text, rejects safety blocks,
non-STOP/missing finish reasons and tool content, then validates JSON and the
existing application contract. Success mock envelopes were updated to include
STOP to exercise the real protocol. Legacy photo/resolver flows continue using
their original adapter directly. The costume HTTP response remains Gemini-only,
consistent with the enforced application selection and untouched mobile consent.

## Four-core integration status

| Core | Batch A outcome | Remaining work |
|---|---|---|
| 1 Budget | Existing explanation uses shared provider. Deterministic calculations, confirmed/actual spending and approval/write operations retained. | Requirement-bound price provenance remains outside provider scope. |
| 2 Character/resources | Shared interface includes `resource_explanation`, exercised offline. Existing ranking and resource logic retained. No new AI availability claim, reservation or ownership write. | A safe production explanation needs owner-scoped server inventory loading and foreign/reserved/stale filtering before provider invocation. No resource endpoint is exposed in this batch. |
| 3 Attire/materials | Existing dedicated costume prompt/schema/validator use shared Gemini wrapper. Descriptions, colors/details, materials/alternatives, construction and uncertainty remain intact. Approved-image decoding, consent and review remain unchanged. | Groq vision capability, destination-aware consent and live quality require separate review. |
| 4 Build/tasks | Existing task-generation prompt, graph validator and proposal path use shared provider; disconnect cancellation forwarded. Task preservation/approval behavior retained. | **OWN recommendation contract follow-up:** existing recommendations support MAKE/BUY/ALTER/COMMISSION; OWN remains an input approach only. Extend backend/mobile contracts and preservation acceptance together in a later authorized batch. |

AI has no database capability through this interface. Client inventory summaries
remain user declarations, not fresh backend availability certification. Neither
this interface nor the existing AI prompt can reserve inventory or establish
ownership. A safe resource implementation must verify actual server state;
this report does not describe that follow-up as completed.

## Offline verification

EXECUTED-AND-VERIFIED:

| Command/check | Result |
|---|---|
| `npm.cmd run typecheck` in backend | PASS, no diagnostics |
| `node --import tsx --test tests/task08b-providers.test.ts tests/task06-build-provider.test.ts tests/task06-core1.test.ts tests/task07-costume.test.ts tests/planning-engine.test.ts` | PASS, 120 tests: 43 new provider cases and 77 existing core/planning cases |
| `node --import tsx tests/test_gemini_adapter.mts` | PASS, 12 existing adapter cases |
| `node --import tsx tests/test_photo_route.mts` | PASS, existing offline/local HTTP route suite |
| `node --import tsx tests/test_photo_resolver.mts` | PASS, existing deterministic photo/resolver suite |
| `node --import tsx tests/test_vlm.mts` | PASS, 125 cases |
| Mobile `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json --incremental false --pretty false` | FAIL as expected, **50 diagnostic lines**, matching established baseline count; no mobile edits |
| Backend `git diff --check` | PASS |

The mobile count compares diagnostic count, not an independently reconstructed
line-by-line historical baseline. The PowerShell wrapper printed the count and
completed successfully; the underlying compiler still reports errors.

Provider cases include valid JSON, malformed JSON, missing credentials, invalid
model/configuration, 401/403/404/429/503, validator rejection, schema translation,
request/text/stream byte limits, cancellation before dispatch and during body
reads, hard deadlines, attempt/busy limits, refusals/truncation/tool calls,
credential redaction, Gemini compatibility and disabled application Groq.
Mocks exercise schema/prompt plumbing, not real AI quality.

Initial local attempts encountered sandbox Windows user lookup failures in tsx;
approved escalation ran the offline tests. PowerShell's npm script restriction
was resolved by invoking `npm.cmd`. Intermediate compilation/fixture failures
were corrected before the final checks above.

`planning-ledger.test.ts` was inspected but **NOT RUN**: it connects to PostgreSQL
and executes temporary-table/migration SQL even though it rolls back. This batch
made no database connection or SQL operation. Deterministic ledger/financial
preservation coverage comes from the Core 1 and planning-engine suites above.

## Security and protected scope

REVIEWED and covered by offline tests: provider/model selection stays backend-only;
ordinary application configuration cannot select Groq; error response bodies are
discarded; synthetic credential-bearing exceptions produce fixed redacted errors;
no implicit cross-provider retransmission exists. No logging was introduced.
All tests use mocks or local synthetic HTTP fixtures, never remote AI services.

No packages installed. No mobile/consent/screen edits. No database schema changes,
financial/inventory/project mutations, task rewrites, Migration 031 application
or Migration 032 creation. Existing migration candidates remain untouched.
No reference image was selected for external processing or uploaded. No secrets
were printed, copied into mobile, or stored in the report.

## Limitations and next phase

This is a shared provider/backend preparation batch, not production Groq
enablement or four-core completion. Resource verification and OWN contract work
remain explicit follow-ups. Metadata currently includes total tokens only;
separate input/output tokens, provider request identifiers and fuller rate-limit
telemetry remain future additions. Cost stays unknown. No runtime restart,
database integration, browser/device or live-provider acceptance was performed.

PROPOSED next phase: review this diff and offline evidence first. Separately
authorize account/model/free-only capability checks and a controlled text-only
test plan before any live request. Authorize exact images/destination and review
model vision/schema support before an image test. Review destination-aware
mobile consent, server resource verification and OWN contracts as separate
scopes before normal application Groq enablement. None is authorized by this
report.

**STOP: Backend Batch A complete for review. No live Groq success claim.**
