# Groq provider preflight and implementation plan

2026-11-11, Asia/Manila. REVIEWED: scoped provider audit. This is not a completed system audit, connection test, implementation or provider comparison. The attached master directive requires Phase 1 reporting before implementation and review before production provider changes.

## Objective and executed checks

Make Groq the primary development/testing/thesis candidate while preserving Gemini and deterministic operations. Production selection remains unchanged.

EXECUTED-AND-VERIFIED: parsed `forgemind-backend/.env` locally with the existing dotenv dependency and emitted only a key-presence boolean and relevant variable names. `GROQ_API_KEY` is absent. Existing credential/enablement names include `FORGEMIND_VLM_API_KEY` and `FORGEMIND_VLM_ENABLED`. No secret value was emitted. Developer action: add `GROQ_API_KEY` directly to this backend local environment file; never send it in chat or place it in mobile/Expo configuration. No environment file was edited.

EXECUTED-AND-VERIFIED: read-only Git inspection identifies backend branch `task/db-2`, with extensive pre-existing dirty work. No checkout, commit or push. The older backend AGENTS.md branch instruction differs from current Task 06/07 work; preserve this state for this documentation-only preflight.

## Inspected functionality and gaps

REVIEWED: backend AGENTS.md, package.json, progress notes, Gemini adapter/configuration, costume analysis/router, planning reasoning and route/call-site searches; Task 06 Stage 1 and completion report excerpts, Task 07 implementation report excerpts, and the supplied complete Batch 02 report and master directive.

| Core | Existing boundary | Gap for Groq |
|---|---|---|
| 1 Budget | Deterministic engine/feasibility; `explainPlanning` called from planning router | Explanation transport is Gemini-specific; verified price provenance remains unfinished independently of provider |
| 2 Resources | Account-scoped matching and resource evidence described in Batch 02 | No separately verified provider-neutral resource explanation boundary; richer correction controls remain pending |
| 3 Attire | `CostumeVisionProvider`, dedicated prompt/schema, strict independent validator; consent-gated authenticated costume route | Only `geminiCostumeProvider`; router hardcodes Gemini response metadata |
| 4 Build/tasks | `buildAdvice` calls `structuredPlanning`; review/approval and selective preservation described in reports | Structured transport is Gemini-specific; actual live generation acceptance outstanding |

REVIEWED: Gemini uses a shared capped/retrying backend adapter and separately stored model candidates. `structuredPlanning` and budget reasoning directly construct Gemini payloads and parse Gemini responses. The costume interface already provides a useful seam. Financial writes remain separate authenticated deterministic routes. No parallel four-core implementation is needed.

Dependency order remains confirmed costume requirements → reviewed resources → deterministic feasibility → reviewed approach/task proposals. Provider output must never reserve stock, write expenses or apply dependency/task changes directly.

Audit limitations: no claim of inspecting the entire codebase or complete original framework PDF. The local Python executable could not launch during the PDF-reader availability probe; no packages were installed or protections bypassed. Existing reports also document incomplete original PDF extraction. Figma design URL retry returned “not accessible via this tool”; actual frame conformity is NOT VERIFIED. Accessible exports/screenshots remain needed for visual work. No UI change is proposed here.

## Model documentation review

REVIEWED official documentation on this date:

- [Model page](https://console.groq.com/docs/model/qwen/qwen3.8-27b): requested `qwen/qwen3.8-27b` is listed with text/image capability. Listing does not establish account entitlement or successful image analysis.
- [Structured outputs](https://console.groq.com/docs/structured-outputs): model is listed for strict and best-effort schema modes. Existing Gemini uppercase schema types and nullable syntax need an explicit JSON Schema translation; independent application validators must remain authoritative. Combined vision/schema operation must pass a live test.
- [Rate limits](https://console.groq.com/docs/rate-limits): published free-plan table lists 30 RPM, 1,000 RPD, 8,000 TPM and 200,000 TPD for this candidate. Account limits may differ and must be checked; no unlimited-use assumption.
- [Vision documentation](https://console.groq.com/docs/vision): endpoint constraints need confirmation before constructing requests. No numeric provider image limit or price is asserted in this preflight.

Account availability, authentication, actual quotas, paid/free billing status and token cost are NOT VERIFIED. Missing key prevents authenticated model discovery. No external reference upload or AI inference occurred.

## Proposed implementation batch after audit review

1. Introduce one backend structured-generation interface with `GroqProvider` and `GeminiProvider`, normalized result/error/usage/model metadata, injected transport, bounded timeouts/cancellation and bounded response parsing. Use existing Node fetch and dependencies; no package installation.
2. Keep provider/model selection in backend controlled configuration. Use explicit development selection for Groq; preserve current production defaults and Gemini configuration. Missing/invalid selection fails closed. Gemini remains selectable for comparison/fallback; cross-provider image retransmission must require consent covering the destination rather than automatic silent failover.
3. Reuse existing costume and planning prompts, contracts and validators. Translate schemas at transport boundaries; route metadata must identify the provider/model actually used. Preserve refusal, truncation, invalid JSON and oversized-output rejection.
4. Wire Core 1/4 existing explanation/proposal boundaries to that interface. Add a minimized read-only Core 2 explanation contract using existing resource evidence, with no inventory write authority. Preserve all deterministic calculations, account checks and approval/preservation rules.
5. Add offline contract/route tests and a separate explicit opt-in connection/comparison runner. No server restart or production enablement is needed for offline evaluation.

## Required testing and comparison plan

All Groq tests below are PROPOSED, NOT RUN in this session.

| Required test | Method and acceptance |
|---|---|
| Authentication | Authenticated model discovery; redact credentials and raw error bodies |
| Text-only | Small bounded non-sensitive request; record success/model/latency |
| Image analysis | Exact approved fictional artwork only, after provenance/consent checks |
| Costume components | Existing costume prompt/schema; compare with reviewed expected visible pieces |
| Clothing description | Review observable details separately from inference |
| Materials | Review suitability and explicit uncertainty; no invented measurements/prices |
| Alternatives | Review useful alternatives and explanations against same reference |
| Structured JSON | Test actual vision plus schema operation; run independent strict validator |
| Invalid response | Offline malformed/extra/missing fields, refusal, truncation and non-null cost fixtures |
| Timeout | Offline abort and bounded deadline; no mutation or late acceptance |
| Unavailable | Offline network/5xx/missing model; preserve manual workflow |
| Rate limit | Offline 429/Retry-After and local caps; do not exhaust live quota deliberately |
| Image restrictions | Local byte/MIME/decode/dimension boundaries, plus confirmed provider envelope limits |
| Consent | Route tests prove zero outbound requests on missing/declined consent or artwork attestation |

Use identical approved image bytes, prompt text, skill/tool context and semantic schemas for Gemini/Groq comparison. Record differing generation parameters explicitly. For each case capture sanitized model, prompt/input hash, attempts, status, schema validity, elapsed time, usage and account-limit metadata. Score accuracy, completeness and material suitability against the same reviewed checklist; do not substitute model self-scores for human labels. Human reviewer sharing remains separately approval-gated. Report failure count and denominator. Estimate cost only from verified model pricing and actual usage; otherwise record unknown. Verify free-only account constraints before inference; do not upgrade or incur paid usage.

Existing backend costume/Core 1/build-provider/planning suites and relevant mobile regressions should be rerun after implementation; compare mobile diagnostics with the established 50-error baseline. Historical passing counts are not current-session test results. No regression suite, browser or physical device acceptance was run for this documentation-only batch. Android/iPhone: NOT RUN.

## Changes, impact and review point

Only this new report was created. No application code, API contract, schema, migration, dependency, production provider setting or environment file changed. Existing dirty files are not attributed to this work. No connection/testing report can honestly claim success yet.

Next phase: review this scoped audit/plan, complete missing source/framework inspection as needed, then implement the isolated shared-provider batch and run offline tests. Before live tests, supply the backend-local key, confirm free-only account settings, and identify exact approved image files plus provider upload permission. Historical P-LIVE image authorization is not assumed to cover Groq. Review actual comparison results before any broader provider/configuration change.
