# Analyze attire response-contract repair — 15 November 2026, 23:09 Manila

Status: application contract repair implemented and locally verified. Live acceptance of the changed generation format remains blocked by provider responses; do not claim full live restoration.

## Findings

The screenshot's wording maps to `invalid_response`. It can originate from a backend provider-response rejection (HTTP 502) or the final client validator. The historical failed response from the owner's image was not retained, so its exact offending field cannot be established from the screenshot alone.

A current bounded probe with original synthetic artwork returned HTTP 200 and three components. Both backend and mobile validators accepted that payload. The actual Planning UI also renders it successfully when replayed through the real frontend request/consent/review code in an isolated browser. This rules out a blanket inability to parse every Groq response; it does not establish the content of the owner's earlier failure.

The generation/acceptance contract had a concrete inconsistency:

- Vision requested `response_format: {type: 'json_object'}`. This constrains JSON syntax, not required costume fields or types.
- The application requires a closed schema and separate domain validation. Valid JSON with a missing/extra field, wrong type, invalid enum or numeric costume price is rejected as `invalid_response`.
- The generation schema allowed a numeric `estimated_cost`, while both application validators require exactly null. That is a reproducible source of generation passing one contract and failing the next.
- Prompt guidance did not explicitly state the existing nonempty-string and collection-length limits. Detailed results could exceed those limits and still satisfy the former schema/prompt.

Groq's current official documentation lists `qwen/qwen3.8-27b` as supporting strict structured output and explicitly distinguishes JSON-object mode from schema enforcement. [Groq structured outputs](https://console.groq.com/docs/structured-outputs). Historical November 13 JSON-object remediation remains historical; the new change has its own verification limits below.

## Changes

1. `forgemind-backend/src/ai/providers/groqProvider.ts`: use strict `json_schema` generation for costume vision as well as existing text requests. Both downstream validators remain mandatory. No automatic retry, cross-provider switch or output acceptance shortcut.
2. `forgemind-backend/src/ai/costumeAnalysis.ts`: constrain generated `estimated_cost` to null with an enum; spell out existing nonempty-string, UNKNOWN, string-length, component/detail/material limits in the prompt. These constraints guide generation; domain rules still reject unsafe or unsupported output.
3. Bound costume output to 4,096 tokens instead of 16,384 to leave more headroom for instructions/schema/image within the documented free model's token allowance. This is a request budget, not a guaranteed total-token calculation. Live probes identified token-per-minute throttling, but did not prove the output reservation was its sole cause.
4. Log only operation, generation format and rejection stage (`json`, `schema`, `contract`) when a response fails validation. No image, generated descriptions, request text, credentials or raw exception text is logged.
5. `tests/final-vision-remediation.test.ts`: updated generation-mode expectation and added null-price, bounded-output and sanitized-rejection-diagnostic regressions.
6. `tests/c3a-reliability.test.ts`: existing blanket-refusal test now uses the unapproved alternate credential scope. The original credential was explicitly authorized free-only in the previous session; the test must not expect it to remain globally disabled.
7. `forgemind-mobile/scripts/attire-contract-browser.cjs`: isolated Planning acceptance test replays a real, current synthetic Groq result. It first reproduces HTTP 502/invalid_response, checks preservation and fresh retry consent, then verifies successful display and explicit draft approval. All owner API writes are intercepted; no real account/session/project is used.
8. `forgemind-mobile/scripts/test-costume-analysis.mjs`: repaired one stale resource fixture by declaring its actual `fabric` category. Existing category-mismatch protections were preserved; no production resource matching was relaxed.
9. `scripts/runtime-repair-live.ts`: diagnostic metadata now distinguishes provider error codes, token-limit windows and request output limits without exposing account/key identifiers or raw error messages.

No mobile production TypeScript, credentials, database schema, accounts, catalog approvals, body controls or financial records changed. Existing dirty/untracked files and branches were preserved. No commits or pushes.

## Verification

| Check | Current result |
|---|---|
| Backend typecheck | Passed after source edits |
| Focused backend vision/HTTP/consent/free-policy group | 33 passed |
| Existing `npm run test:cores` | 65 mobile/flow + 27 backend checks passed |
| Mobile costume contracts | 10 passed; client/server validator files still byte-identical |
| Actual Planning browser flow with replayed live output | 8 checks passed, no page runtime errors |
| Live before changing JSON-only generation | HTTP 200, three components, JSON/schema/domain checks passed |
| Live after changing generation | Token-per-minute HTTP 429 responses, then HTTP 503; no accepted changed-format live result |

These test groups overlap; do not sum them as unique test cases. An initial broad test run used an all-network-denial preload against HTTP-loopback tests, causing harness failures. The corrected final run uses the existing guard that permits local fixture HTTP and blocks external/database connections. An older credential-scope expectation and the missing-category fixture were corrected as described above.

The browser test verifies: no upload before consent; screenshot error is recoverable with no automatic replay; failed analysis preserves confirmed pieces; retry requires a fresh artwork declaration; actual valid output renders; one dispatch per explicit consent; adding proposals preserves the original component and leaves the review unconfirmed; no page runtime errors. The browser's response replay is not a claim of authenticated owner/live-provider acceptance after the format change.

Evidence: `docs/evidence/attire-fix-2026-11-15/initial-live-probe.json`, `valid-live-analysis.json`, `latest-live-probe.json`, `browser-results.json`, `attire.png`, and `last-screen.txt`. The initial live output is synthetic artwork only. Five bounded diagnostic invocations were made in this session, one request each: one initial HTTP 200, three HTTP 429 outcomes, and one HTTP 503. No automatic retries or owner's image uploads. Stopped live probing after the unavailable response.

## Remaining limitation

The code-level contract mismatch is repaired. The exact rejected field in the owner's screenshot remains unproven because that response was not captured. Final end-to-end live acceptance is still required when Groq can serve a request; the latest post-change live response was HTTP 503. Do not weaken validators to hide this, replace provider failures with invented components, or claim that every image now succeeds.

Refresh Planning before retesting Analyze attire. Each send still requires consent. If the provider remains throttled/unavailable, use the existing manual review path rather than repeated automatic requests. Further live testing should be bounded and inspect the new structural failure stage if output is rejected.
