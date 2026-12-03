# ForgeMind provider connectivity investigation ? 15 November 2026

Status: REVIEWED architecture and historical evidence; EXECUTED-AND-VERIFIED local/mock tests. Live connectivity NOT VERIFIED and NOT RESTORED. No live API call, external lookup, quota probe, database connection, installation, restart, build, migration, or credential edit was performed. Existing pre-task modifications remain in place.

1. Original versus current provider architecture

REVIEWED: November 11 G1 changelog records removal of unconditional image rejection from GroqProvider. Vision uses OpenAI chat-completions messages with text plus image_url data URLs, model qwen/qwen3.8-27b; text uses openai/gpt-oss-120b. November 12 selected-provider readiness decoupled planning, budget explanations and costume analysis from Gemini credentials. November 13 repaired lifetime call-window exhaustion, partial-piece validation, uncertainty and low-resolution artwork handling. Final remediation retained both validators while moving costume vision from strict json_schema generation to json_object with the exact schema in the prompt; text kept strict json_schema. Historical SESSION-2026-11-13-FINAL-REMEDIATION.md records one accepted HTTP 200 vision output. This is historical evidence, not a present-session API verification.

The pre-Slice-1 providerFactory snapshot directly used fetch for enabled application Groq calls and read GROQ_API_KEY. Current source retains the adapter, endpoint, models and validation but calls cloudTransport. dispatchPolicy.ts always supplies billing unknown to assertDispatchAllowed immediately before fetch. The bounded transport default also uses that guard. Unknown cannot be enabled by paid flags. No verified account/project/model billing registry exists. Provider registry is the gemini/groq allowlist in providerConfig.ts; model registry consists of Groq environment overrides/defaults, geminiConfig.json candidates and the C3-A compatibility helper. Groq vision qwen is historically documented; gpt-oss vision is unsupported; other models are unverified.

C3-A adds original-key-first credential resolution and model compatibility protection. costumeAvailability.ts reports billing_blocked, canAnalyze false for configured compatible Groq. health.ts publishes aiCostumeAnalysis. Mobile AiProviderService validates that response and CostumeIntelligencePanel disables Analyze attire while preserving manual entry. Current frontend requires free billing for online availability. No automatic cross-provider fallback is present.

Separate Python configuration ai_config.json selects OpenAI gpt-4-vision-preview for photo categorization and whisper-1 for transcription, with existing baseline fallbacks. photo_categorizer.py, api.py and transcriber.py read OPENAI_API_KEY; their cloud paths call the Python unknown-billing guard. Local matching/segmentation/reference paths remain separate from Core 3 Groq costume analysis. No Python Groq adapter or automatic backend .env loading was found in these source paths.

2. Existing credential availability

EXECUTED-AND-VERIFIED by redacted dotenv parsing, without importing application startup:

| Backend .env entry | Status | Recognition |
| --- | --- | --- |
| GROQ_API_KEY | Nonblank | Selected first by current source |
| FORGEMIND_GROQ_UPDATED_API_KEY | Absent | Recognized fallback only if original blank/missing |
| UPDATED-GROQ_API_KEY | Nonblank | No recognition in current credential resolver; preserved unchanged |
| FORGEMIND_VLM_API_KEY | Nonblank | Existing Gemini adapter |
| OPENAI_API_KEY | Absent in audited backend/Python env files and this tool process | Python reads its own process environment |

Configured means present and nonblank; validity, entitlement and billing are unverified. No credential values, prefixes or credential hashes are reported. Backend flags FORGEMIND_AI_PROVIDER=groq, FORGEMIND_GROQ_ENABLED=true, FORGEMIND_VLM_ENABLED=true and FORGEMIND_PLANNING_AI_ENABLED=true are present. No Groq model overrides or AI paid-policy flags were found in that .env. Thus source startup from backend cwd selects default qwen vision and gpt-oss text, paid false, paid fallback false, approval required. Groq production prohibition remains independent.

No .env files were found at the Python repository root. Inherited credentials/policy flags checked in this diagnostic process were absent. This does not prove another process has no credentials. config.ts calls dotenv loadEnv() with default cwd resolution and no override: pre-existing process variables win over .env; .env.local is not loaded there. The checked start script changes cwd to backend, then runs source development mode. npm start builds then runs dist. Neither was executed.

Listeners were observed on 3000 (node PID 12120) and 5000 (python PID 11568), but Windows withheld their command lines and executable paths. Their environment, cwd, source/dist version and actual selected credential source could not be verified. Consequently original-key selection is verified for current source plus parsed local configuration, NOT attested for the running process. No process-memory inspection or restart was attempted.

3. Exact root cause of blocked vision route

REVIEWED source and EXECUTED-AND-VERIFIED mock tests: Slice 1 introduced unconditional unknown-billing dispatch classification. For the local configured source path, credentials/enablement/model compatibility pass, availability returns billing_blocked and UI prevents Send. Direct application calls reach cloudTransport, which throws ai_dispatch_blocked before fetch; costumeAnalysis returns dispatch_blocked and costumeRouter maps it to controlled 503. The original image-capable adapter is still functional with an injected mock. Replacing keys or adapters would not repair this policy block. This finding does not establish the exact code loaded by the inaccessible running process.

4. Groq project-limit findings

Owner-supplied organization limits: 30 RPM, 1,000 RPD, 8,000 TPM, 200,000 TPD for qwen/qwen3.8-27b. Approximately 74.9K tokens over 30 days is not proof of exhaustion of any minute/day/project limit. Existing November 13 records include rate-limited outcomes and accepted outputs, without establishing current project-specific remaining allowance. Project ID, key-to-project mapping, project restrictions, current counters/reset times, account plan and billing eligibility are NOT VERIFIED. Organization limits alone prove neither a free billing classification nor that this key/project can send now. No new dashboard access or API request was made, honoring local/mock-only scope.

5. Exact proposed corrections ? PROPOSED, not applied

Retain GROQ_API_KEY precedence, both existing credential entries, current models, original Groq image adapter, manual analysis and all billing guards. Do not rename/copy UPDATED-GROQ_API_KEY merely to activate a newer credential.

After owner supplies non-secret project/account billing evidence, add a server-owned reviewed eligibility record scoped to provider, model and project/credential selection, with provenance and validity. Resolve that same record in dispatch and availability; keep unknown/missing/mismatched/expired records blocked. A model name, key presence, request field, organization limit or permissive env flag must never establish free eligibility. If evidence establishes free usage for the existing selected route, use that verified classification at the existing transport boundary and report available only when enablement, credentials and vision compatibility also pass. Keep per-request checks and all paid-provider/approval/fallback protections. A paid classification is not authorized for activation by this task. No fallback provider should be added. This is a design proposal requiring evidence and owner review, not a claim that a free entitlement exists.

Update the older G1.f test to select documented qwen vision and assert actual mock request model selection. Keep a separate assertion that arbitrary vision models are rejected without transport invocation, as C3-A already tests. The test currently expects vision-model-456 to instantiate GroqProvider, contrary to C3-A. Do not weaken compatibility protection to satisfy this obsolete expectation.

Before any deployment, verify the actual runtime startup/cwd and selected credential-source NAME using secret-free in-process diagnostics. Do not use the current restart defaults: inspected scripts run migrations unless SkipMigration is passed. No runtime changes were made here.

6. Files changed

Only this report: docs/reports/PROVIDER-CONNECTIVITY-2026-11-15.md. No source, test, environment, model, financial, UI, database or compiled file was edited. Backend branch observed task/db-2, whereas AGENTS.md specifies feature/forgemind-learning-outfit for changes; no branch switch or application correction was attempted in the dirty tree. Stale sibling worktrees were excluded from the current-code audit.

7. Local/mock results ? EXECUTED-AND-VERIFIED

- npm run typecheck: passed (no emit).
- Python .venv interpreter with -B tests/test_dispatch_policy.py: 6 passed; AST/mocks only, no Flask/model startup.
- node --require ./tests/dispatch-no-network.cjs --import tsx --test tests/dispatch-policy.test.ts tests/c3a-groq-availability.test.ts tests/task-g1-groq-vision.test.ts tests/four-core-provider-regression.test.ts tests/nov13-vision-regression.test.ts tests/final-vision-remediation.test.ts tests/task-c1-consent-guard.test.ts: 40 total, 39 passed, 1 failed (G1.f obsolete arbitrary vision-model expectation described above). Network-denial preload was active; no unexpected-network-attempt report. Synthetic adapter output, credential precedence/alias, paid guards, unknown blocking, consent, planning/budget selected provider, window recovery, JSON validation and manual fallback were exercised.

8. Preservation evidence

All session actions before report creation were reads or the stated no-emit/mock checks. No database tooling or application startup was run. Existing dirty/untracked work was observed and preserved; no git reset/checkout/commit/merge/push occurred. C1-A, Slice 1, C2-A, C3-A, four-core source, financial infrastructure, credentials and UI received no edits. Database-record preservation is supported by no database access in this session, not a row/hash comparison; existing records were deliberately not queried. This is not new end-to-end acceptance of every core. Report-writing verification compared backend src/tests/dist, .env/.env.example/package.json/CHANGELOG.md byte hashes immediately before and after writing; only the aggregate result is emitted, never credential hashes.

9. Remaining limitations and stop point

Cloud connectivity is intentionally still blocked because verified billing/project eligibility is unavailable. Current credential validity, current project quota and running-process environment remain unverified. Full UI/device/database acceptance was outside local/mock scope. Historical model capability and successful requests do not prove current provider availability. No external documentation was refreshed. Owner review and project-specific non-secret evidence are required before activation work. Stop here pending owner approval; no further rollout or live tests.
