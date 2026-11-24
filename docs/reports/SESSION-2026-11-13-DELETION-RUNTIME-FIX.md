# Project deletion runtime failure investigation

November 13, 2026. Current status: VERIFIED COMPLETE for authenticated local browser deletion from My Projects and Project Dashboard, with direct PostgreSQL confirmation. The owner signed in to the dedicated Expo 8081 window using an existing account. Android/iOS device acceptance remains untested.

## Exact observed failure

The process serving the configured backend port 3000 was PID 10280, started at 11:08:02, before the deletion/context implementation was loaded. Source contained the route but the live application did not. The original compiled `dist/index.js` also lacked the new context route. The protected process's launch command and live stdout were not readable, so its exact launch command is not asserted.

Observed wire responses at 04:34 UTC:

```
GET /health -> 200 {"status":"ok","db":"ok",...,"aiProvider":"groq"}
GET /project-context/deleted/list -> 404 {"error":"not_found","message":"No such endpoint"}
DELETE /project-context/disposable-route-probe -> 404 {"error":"not_found","message":"No such endpoint"}
```

The DELETE probe used a disposable alias and no bearer token; it could not modify any project. Returning terminal `not_found`, rather than `invalid_session` or `project_not_found`, establishes that routing failed before authentication, ownership lookup, transaction, archive or tombstone SQL. This matches the client error: its previous implementation collapsed this 404 into the generic server-unavailable message. The original owner's historical browser request was not available for capture, and its project/token are not inferred.

## Running backend fix

Windows denied stopping PID 10280. The owner's first stop attempt left it active; the new launch recorded `EADDRINUSE`. After the owner ended that exact PID, current source started successfully on the same backend URL and port. No alternate backend port, API URL change, authentication bypass or forced database deletion was used.

Observed at 04:37:59 UTC after restart:

```
GET /health -> 200, including current photoProvider metadata
GET /project-context/deleted/list -> 401 invalid_session
DELETE /project-context/disposable-route-probe -> 401 invalid_session
```

The real route now exists and rejects unauthenticated mutation. Current startup log: backend `docs/reports/deletion-current-backend-running.log`. Earlier failed launch: `deletion-current-backend.log`. Before/after HTTP evidence: `deletion-runtime-probes.json`. Old on-disk log files were historical October logs, not the protected running process's current stdout; no fictional SQL log is attributed to the original failure.

## Source changes

- Backend `package.json`: `dev` now runs existing `tsx watch src/index.ts`; added `prestart: npm run build` so `npm start` cannot silently reuse an old compiled app. No packages installed.
- Backend `src/planning/connectedContext.ts`: unexpected failures log operation and safe SQLSTATE only. Client response remains a safe 503, without SQL text, credentials, project contents or parameters.
- Mobile `src/services/ProjectDeletionService.ts`: preserves HTTP status and a bounded error code, logs sanitized diagnostics, distinguishes a missing runtime endpoint from invalid authentication/account changes. All non-success responses still reject; local deletion still waits for server confirmation. No menu or confirmation-modal changes.
- Tests/tools: mobile `scripts/test-deletion-request.mjs`, `deletion-auth-window.cjs`, `deletion-authenticated-browser.cjs`; backend `scripts/deletion-runtime-probe.cjs`, `deletion-database-proof.cjs`, `tests/project-context-error.test.ts`.

## Request, ownership and transaction audit

The client uses the shared configured API base and sends:

```
DELETE http://localhost:3000/project-context/<local project alias>
Authorization: Bearer <real session token>
Content-Type: application/json
{"confirm":true,"owner_user_id":"<authenticated UUID>","local_only":false,"project_id":"<canonical backend UUID>"}
```

The alias is intentionally distinct from the canonical database UUID. Connected-context sync stores that alias on the owner-filtered project row. Legacy canonical IDs are accepted only for the same owner when the row lacks a different client alias. Authentication hashes the bearer token and resolves an unexpired database session; no frontend owner field is trusted as authentication.

Deletion verifies expected owner, takes the same advisory lock as context sync, inserts an immutable owner/alias tombstone, archives the selected project and associated plans, and releases unreserved committed inventory. It preserves immutable task/component/context/ledger history. The shared transaction rolls back every effect on error. Delayed synchronization and plan creation reject tombstoned aliases; archived project/plan reads stay hidden. No transaction/FK error was reached in the original 404 failure.

## Tests completed

- Backend build and typecheck pass.
- Nine PostgreSQL/HTTP deletion checks pass, covering authorization, cancellation, wrong owner, missing project, completed tasks/components/expenses, immutable history, idempotence, local-only alias, stale synchronization, unrelated projects/catalogs and injected transaction rollback. All writes rolled back.
- Nine connected-context PostgreSQL checks pass, including authentication, expected identity and stale writes. All writes rolled back.
- Six client request tests pass: correct URL/alias/backend ID/owner/bearer shape, stale runtime 404, 401, 403, 503, account mismatch, missing session and network failure. Failure never reports success or performs local writes.
- Unexpected database error logging test passes: SQLSTATE retained, private error text absent, safe 503 returned.
- Web export passes. Full mobile diagnostic comparison: 262 before, 262 after; no new diagnostic signatures.
- Read-only database preflight: 11 DRAFT materials, zero approved, zero reviewers. No permissions or existing accounts changed. No migration or production operation performed.

## Authenticated browser acceptance

Dedicated visible test window uses the normal Expo frontend at `http://localhost:8081/projects` and existing API `http://localhost:3000`. The earlier static preview at 8891 is outside the existing CORS allowlist, so it was unsuitable for actual authenticated testing. CORS was not relaxed; Expo was restored on its existing 8081 port.

The owner agreed to sign in with an existing account. No account was created, no password was requested/logged, no session was fabricated, and an existing important project will not be deleted.

Prepared acceptance script creates two new synthetic contexts through the authenticated API, associates them with the actual signed-in owner and canonical/alias IDs, and adds only their local copies. It then exercises My Projects and Dashboard deletion; checks cancellation, a deliberately failed request, persistence after failure, real successful DELETE, duplicate requests, hidden archived reads, rejected stale synchronization and reload. Only the dedicated failure response is intercepted; successful DELETEs go to the real backend.

The read-only DB proof tool records original project/task/ledger/catalog/reviewer digests before testing, then verifies each synthetic row's owner/alias, archived flag and one tombstone, plus unchanged original data. Test-created archived records and audit tombstones are retained; immutable records are not force-purged.

Executed after owner sign-in: **17 authenticated browser checks passed**. Two synthetic projects were created through the real authenticated context API, then deleted through the actual My Projects and Project Dashboard menus and confirmation modals. Successful DELETEs reached the running backend and returned HTTP 204. No success response was intercepted or fabricated. The deliberately failed HTTP 503 response is isolated to the explicit failure test.

Verified for both origins: Cancel retains project; failed request retains server and UI data; successful deletion removes the card and dashboard returns to My Projects; archived context reads return null; duplicate deletion returns 204; delayed synchronization returns 410; reload does not resurrect. Missing bearer returned 401 and owner mismatch returned 409.

The read-only database proof passed: both synthetic rows have the expected authenticated owner, matching local aliases, archived timestamps and exactly one tombstone. Each completed synthetic task is retained as audit data. Hashes/counts for all four original projects, eight original tasks, 31 original ledger entries, 11 catalog entries and zero reviewers are unchanged.

Evidence: root docs/reports/deletion-authenticated-browser.txt (17 passes); mobile docs/evidence/deletion-authenticated/browser-results.json and disposable-project-manifest.json; backend docs/reports/deletion-authenticated-database-proof.json. The test window closed after acceptance. The updated backend remains on port 3000 and Expo on 8081. No account creation, permission changes, original project deletion or UI redesign occurred.

## Run instructions

Backend: `npm run dev` (current source with watch) or `npm start` (build then compiled start). Use the same configured port 3000. If occupied, stop the actual listener; do not start a second backend or redirect the API. Check `node scripts/deletion-runtime-probe.cjs`; the unauthenticated deletion route must return 401, not terminal 404.

Tests: backend `npx tsx tests/project-deletion.test.ts`, `npx tsx tests/connected-context.test.ts`, `npx tsx --test tests/project-context-error.test.ts`; mobile `node scripts/test-deletion-request.mjs`.

Actual acceptance: keep Expo on 8081 and current backend on 3000; open the dedicated window with mobile `node scripts/deletion-auth-window.cjs`, sign in manually with an existing account, record baseline via backend `node scripts/deletion-database-proof.cjs --before`, then mobile `node scripts/deletion-authenticated-browser.cjs` and backend `node scripts/deletion-database-proof.cjs`. Do not substitute an intercepted fixture suite for this check.
