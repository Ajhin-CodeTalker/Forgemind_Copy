# Runtime regression investigation and repair — 15 November 2026

Status: local screenshot workflow restored and verified; hosted image analysis remains unresolved. Existing changes and branches were preserved. No migration, dataset import, catalog approval, account change, commit or push.

## Causes established

1. **Missing local extraction service.** `ReferenceExtractionService.ts` sends the screenshot's request to `EXPO_PUBLIC_EXTRACTION_URL=http://localhost:5055`. No service was listening on 5055. The previous session started backend and Expo, omitting this separate Python entrypoint. The existing startup script only started `src/api.py` on 5000, which does not serve `/api/extract-reference`.
2. **Hosted dispatch was deliberately disabled.** Existing `providerEligibility.ts` had `liveDispatchEnabled: false` and always returned ineligible/unknown. Consequently Groq text and vision were blocked even with valid credentials. The earlier provider-connectivity report documented that state; it is historical, not the final state after this repair.
3. **Legacy matcher was also offline.** Nothing was listening on 5000. It is a third backend process, separate from Express 3000 and extraction 5055.
4. **Windows startup parsing.** The Unicode startup script lacked the UTF-8 BOM expected by Windows PowerShell 5.1. Parsing failed at its status-symbol helper. Saving its existing text as UTF-8 with BOM resolves that failure without changing the displayed text.

## Environment and owner confirmation

Inspected the actual mobile and backend `.env`/`.env.local` files using redacted parsing. Mobile extraction URL points to localhost:5055. Backend has nonblank `GROQ_API_KEY`, `FORGEMIND_VLM_API_KEY`, and the unrecognized legacy `UPDATED-GROQ_API_KEY` entry. Original `GROQ_API_KEY` retains precedence; no credentials were copied, replaced, printed, hashed into evidence or edited. No Python root `.env` or OpenAI credential was found in these files. The Python local extractor requires no hosted key.

The owner explicitly answered: **“Yes — free plan, paid usage disabled”** for the selected Groq project. The application now records that owner evidence and permits only selected `GROQ_API_KEY`, development environment, enabled Groq, documented `qwen/qwen3.8-27b` vision and `openai/gpt-oss-120b` text, and the exact Groq completions destination. Transport checks that the Authorization header matches the selected credential. Production, Gemini, alternate credential scope, custom models, arbitrary endpoints, paid/unknown classifications and paid fallback remain blocked. Client fields and permissive environment flags do not expand the allowance.

This is owner-confirmed free-plan classification, **not** an independent billing/project/quota attestation. Existing per-request consent, artwork attestation, timeouts, request limits, JSON/schema/domain validation, and manual fallback remain in place.

## Repairs

- Started `forgemind-ai/.venv/Scripts/python.exe src/reference_api.py` using cached models only; health confirms segmentation, pose and style all loaded.
- Started the legacy matcher on loopback port 5000 without Flask debugger/reloader. Existing rule matching remains unchanged.
- Added `scripts/start-reference.ps1`: explicit `.venv` interpreter, offline cached-model startup, hidden window, idempotent health check and no process killing. Uses IPv4 loopback for reliable Windows health probing.
- Integrated extraction startup into `scripts/start-all.ps1`; retained the separate 5000 matcher. Matcher launch now disables the debugger/reloader. Preserved existing broader stack behavior; did not execute that whole script against running services.
- Added extraction port and model health checks to `scripts/check-services.ps1`.
- Updated `forgemind-backend/src/ai/providerEligibility.ts`, `costumeAvailability.ts`, and `dispatchPolicy.ts` to expose and enforce the narrow owner-confirmed free Groq allowance.
- Updated policy/availability tests to test the newly authorized scope while retaining negative tests for all other scopes.
- Added `forgemind-mobile/scripts/reference-runtime-browser.cjs`: original synthetic artwork, isolated browser/account storage, real local extraction, consent/confirmation/persistence checks. No owner records or photos used.
- Added opt-in `forgemind-backend/scripts/runtime-repair-live.ts` for bounded synthetic diagnostics. It is not part of routine offline tests.

## Current core status

| Core/path | Result from this session | Practical limit |
|---|---|---|
| Core 1 financial guidance | Existing local/controller/backend engine tests pass, including four overspend decisions. One real Groq explanation succeeded in one attempt using 376 tokens. | Live owner-authenticated expense writes were not exercised. |
| Core 2 character/resources | Local cross-core ranking tests pass. Actual legacy matcher health and 18-character catalog work; real `/api/match` with empty synthetic inventory returns HTTP 200 and rule result. Unknown variant returns 404. | Full variant classification, catalog breadth and all owned-item cases remain incomplete/unverified. |
| Core 3 screenshot extraction | Actual browser upload to 5055 returned HTTP 200, results remained unconfirmed until approval, saved confirmed pieces and reloaded without a second upload. All three local models loaded. | Synthetic artwork confirms integration, not recognition accuracy on every user image. |
| Core 3 hosted Groq vision | Dispatch block repaired, but first live response was invalid; one targeted diagnostic then returned HTTP 429. | Stopped further live requests. Exact initial invalid-response cause remains unproven; hosted recognition is not certified restored. |
| Core 3 approved materials | Existing catalog behavior preserved. Prior/current baseline contains 11 draft, zero approved entries and zero reviewers. | Empty approved recommendations are a data/review prerequisite, not a missing-key issue. No entries were approved. |
| Core 4 build/tasks | One real Groq OWN-piece proposal succeeded, producing four validated tasks. Existing local task/replan and protected-work tests pass. | Live result was a proposal only; nothing was applied to owner projects. |
| 3D preview | Local component confirmation reached the existing model view in browser; subsequent review/reload succeeded without page runtime errors. | Native rendering and all asset/fit cases remain unverified. No body controls or assets changed. |

Groq's official rate-limit documentation describes HTTP 429 on exceeded rate limits and `retry-after` handling: https://console.groq.com/docs/rate-limits . The observed diagnostic's HTTP 429 establishes a provider rate-limit response, not proof of exhausted monthly credits or a bad API key. No automatic retries or provider switches were added.

## Verification

- `npm run test:cores` in mobile: **65 mobile/flow + 27 backend checks passed** (92 total), external network blocked for this command.
- Eight selected backend policy/provider/consent test files under `tests/dispatch-no-network.cjs`: **48 passed**, no failures after updating intentional availability expectations.
- Python `-B -m pytest -q tests/test_reference_extraction.py tests/test_reference_models.py tests/test_reference_slot_colors.py`: **35 passed**. One pre-existing cache-write permission warning; application/model tests passed.
- `node scripts/reference-runtime-browser.cjs`: **6 passed**, actual 5055 extraction, one upload, consent before upload, explicit confirmation, saved review/reload, zero page runtime errors.
- Backend `npm run typecheck`: passed after all backend edits. No mobile production TypeScript was changed in this repair; prior unchanged 262-diagnostic baseline was not rerun.
- Windows PowerShell parsing: new extraction launcher, main startup and service checker all report **zero syntax errors**. Idempotent launcher returns “already running” for the actual service.
- Health: Express 3000/database OK; Flask matcher 5000 healthy; extractor 5055 has all three models loaded; existing Expo 8081 remained running.
- Live tests: two successful text operations and two vision attempts total, synthetic inputs only; second vision attempt returned 429, then live testing stopped. Each operation/diagnostic attempt dispatched at most once. No test wrote the live database or applied generated proposals.

Evidence is in `docs/evidence/runtime-repair-2026-11-15/`: `services.json`, `reference-browser-results.json`, `reference-restored.png`, `startup-syntax.json` and `initial-live-command-output.json`. The first diagnostic summaries were preserved from command output because the initial diagnostic filename was reused; the later script separates diagnostic filenames. No successful vision result is claimed.

## User retest

Reload the current app, reopen the failing project's Reference components screen, then choose **Review AI choice and retry**. Local analysis should now reach 5055. Review the detected pieces before confirming. Existing records were not reset.

If extraction is missing after a later shutdown, run `powershell -ExecutionPolicy Bypass -File .\scripts\start-reference.ps1` from the workspace root. It starts only the missing local extractor. Hosted image analysis may still encounter the unresolved provider validation/rate-limit outcomes; do not repeatedly retry it to force acceptance.

Remaining work: inspect a future bounded successful provider response to diagnose the hosted vision validator failure after rate-limit recovery; improve approved catalog coverage; verify actual owner and Android/iOS flows. Do not weaken schema/domain validation or label this a complete four-core acceptance.
