# PLAN-2 progress

## Step 0 — EXECUTED-AND-VERIFIED
- Clean `task/plan-1-engine`; created `task/plan-2-ledger`; no push.
- Baseline: planning 43/43; typecheck 0 errors.
- Migrations: numbered JavaScript `up`/`down` via node-pg-migrate, `migrations/`.
- Existing `projects(project_id UUID, user_id UUID)` supports a nullable FK; creation will check project ownership.
- Express router factory mounted at `/planning`; reuse `requireSession(req,res)` and its server-resolved `user_id`.
- Existing PostgreSQL tests use temporary shadow tables inside rollback-only transactions. Use the same approach with injected transaction clients.
- Ledger JSON snapshots are the state source; amounts remain integer centavos, with BIGINT total/contingency summary columns and currency on the plan. Version starts at 1 for create. Plan row locks serialize optimistic append checks.
- Explicit confirmed deletion is the sole application path that deletes history (via plan cascade); ordinary changes and undo only append.
- Database migrations will not run without confirming a local development target.
- PLAN-3 will supply code-built display amounts to the explainer; `guardAiNumbers` remains unchanged.

## Framework prerequisite
- Read all seven framework pages using existing Python 3.13 standard-library PDF stream decoding; no installs.

## Part A ? tests first
- Added four correction tests and ran them before implementation: expected TypeScript failures for absent appliers/config fields.
- Implemented 75% maximum unknown donor reduction (configurable), none/limited policy, raise-total and overspend appliers. Nested AI allowlist key `slots.accepted_overspend` controls the optional flag. Guard unchanged.

### Part A validation — EXECUTED-AND-VERIFIED
- Planning 47/47 (43 existing + 4 new), typecheck 0 errors.
- Existing suites: moderation 7, moderation-data 8, rules 18, image 18, extractor 9, resolver 55, VLM 125, Gemini adapter 12, photo-route 55, photo-resolver 26, health 36, learning 18; all pass.
- tsx initially blocked by sandbox Windows user lookup (uv_os_get_passwd ENOMEM); requested and received approved execution and reran successfully. Tests use stubs; no AI/Gemini calls.
- Chat scripts audit: write to real tables and require a running/rebuilt backend; not yet run.

## Part B — REVIEWED, execution pending
- Added reversible 030 migration, append/load/create transaction repository, row-lock concurrency, compensating undo and explicit confirmed cascade deletion.
- Snapshot business state restored on undo; ledger_version advances (documented exception to literal snapshot equality).

## Part C — REVIEWED, execution pending
- Added owner-filtered router with existing session auth, validated UUIDs/amounts/slots/versions, sanitized errors, and server-only recomputation of accepted options.

## Part D — tests written, UNVERIFIED pending execution
- Added rollback-only PostgreSQL integration tests for migration up/down, repository and HTTP routes: create, project ownership, spend, proposal, all accepts, undo, concurrent stale callers, owner isolation, input rejection, confirmed cascade deletion.
- Tests refuse non-loopback hosts, non-development mode and databases without `_dev`/`_test` suffix. Inspected configuration: `127.0.0.1/forgemind_dev`, development, SSL false.
- Production migration remains not run. Only temporary shadow tables will be created for tests.

### Integration execution — EXECUTED-AND-VERIFIED
- `npm.cmd run test:planning-ledger`: 19/19 passed against `127.0.0.1/forgemind_dev`, temporary tables in an outer transaction, rolled back.
- Migration up/down/up executed only against temporary shadow tables; permanent migration not applied.
- Concurrent same-version requests verified using a queued single test client; true simultaneous PostgreSQL sessions remain UNVERIFIED.
- Reviewing edge cases and documentation before final checks/commit.

### Edge checks — EXECUTED-AND-VERIFIED
- Expanded planning tests: 50/50 (43 existing + 7 new), covering known-cost donor floors, exact limited-policy shortfalls, nested AI flag omission and mixed protected/editable raise-total demand.
- Expanded repository/HTTP tests: 22/22, adding database constraint rollback, corrupt persisted snapshot rejection and sanitized storage errors.
- Typecheck: 0 errors versus baseline 0.
- Get metadata uses explicit selected columns; BIGINT plan summaries stay internal and state comes from validated snapshots.

## Part E — REVIEWED
- Added `docs/PLAN-2-LEDGER.md`: schema, money representation, API contracts, owner isolation, concurrency, undo, policy defaults and test execution/limits.
- Updating changelog and performing final verification before the requested local commit; no push.

## Final verification — EXECUTED-AND-VERIFIED
- Final commands: `npm.cmd run test:planning` 50 passed; `npm.cmd run test:planning-ledger` 22 passed; `npm.cmd run typecheck` 0 errors versus baseline 0; `git diff --check` passed after removing trailing blank line.
- Reran all 12 other offline existing suites after implementation: moderation 7, moderation-data 8, rules 18, image 18, extractor 9, resolver 55, VLM 125, Gemini adapter 12, photo-route 55, photo-resolver 26, health 36, learning 18. Total 387/387; approved execution for tsx's sandbox user-lookup limitation.
- Total: 459 passed = 430 existing (including 43 PLAN-1 planning tests) + 29 new (7 engine + 22 ledger/API). No pre-existing failures observed among executed suites.
- Compared `guardAiNumbers` source to PLAN-1 HEAD: byte-equivalent after line-ending normalization.
- No dependency installs, hosted AI calls, permanent migration, push, merge, or edits outside forgemind-backend.
- UNVERIFIED/unrun: permanent migration deployment; real-session planning HTTP flow; simultaneous independent PostgreSQL connections; existing chat suites (real-table writes/service rebuild); separate existing learning PostgreSQL script.
- Local delivery: all PLAN-2 files committed together on `task/plan-2-ledger`; commit identity available in git log/final report. Final branch/status check follows commit.
