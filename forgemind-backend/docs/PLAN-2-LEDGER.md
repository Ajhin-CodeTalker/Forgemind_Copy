# PLAN-2 budget ledger

Backend only. No UI or AI/provider calls. The existing planning engine computes every amount; routes and SQL do not duplicate budget arithmetic.

## Storage

Additive migration: `migrations/030_planning_ledger.js`, using the existing node-pg-migrate runner. Down drops only the two new tables, ledger first. It does not alter any existing table.

| Table | Columns and constraints |
| --- | --- |
| `planning_plans` | `id UUID` PK; `owner_user_id UUID` FK to `users.user_id`; nullable `project_id UUID` FK to existing `projects.project_id` (`ON DELETE SET NULL`); `currency VARCHAR(3)`; `budget_total BIGINT`; `contingency BIGINT`; `created_at`, `updated_at` timestamps |
| `planning_ledger` | `plan_id UUID` FK with delete cascade; `version BIGINT`; `kind`; nullable `before_state JSONB` (null only for create); `after_state JSONB`; `reason TEXT`; `actor_user_id UUID` FK; `created_at`; composite PK `(plan_id, version)` |

Kinds: `create`, `spend`, `plan_edit`, `rebalance_accept`, `raise_total`, `accept_overspend`, `undo`. The create entry must have version 1 and no before snapshot; every subsequent entry requires a before snapshot. Owner and project foreign keys reuse the audited backend schema. Creating a linked plan checks `projects.user_id` server-side.

The latest ledger `after_state`, validated by `validateState`, is the source of current state. Plan money columns are BIGINT summaries, never the source for rebuilding state. Snapshot monetary fields are JSON integer centavos accompanied by the state's currency; no decimal-peso or floating-point money columns are introduced. JavaScript/API amounts are nonnegative safe integers (at most `Number.MAX_SAFE_INTEGER`). The engine uses BigInt for exact intermediate allocation math. Database versions are converted from PostgreSQL BIGINT strings only after safe-integer validation.

`src/planning/repository.ts` exposes create/get/append/undo/remove, with an injected transaction runner. The application uses existing `withTransaction`. The repository contains no ledger UPDATE or DELETE statements. Normal mutation and undo append; explicit owner-confirmed plan deletion is the exception and removes ledger rows through the FK cascade. User deletion also cascades. SQL administrators can still change rows; the schema does not install an immutability trigger.

## Routes

Mounted in `src/index.ts` at `/planning`, following the existing Express router-factory style. Every route reuses `requireSession`; it takes the owner from the resolved server session, never from the body. Another user's plan returns 404. Currency currently comes from engine config (`PHP`).

`Loaded` responses are `{ plan, state, version, history }`. Plan contains id, owner_user_id, project_id, currency and timestamps. History entries contain plan_id, version, kind, before_state, after_state, reason, actor_user_id and created_at. GET history returns `{ version, history }`. All mutation bodies may include a nonempty string `reason`; otherwise a descriptive operation default is stored.

| Method | Path | Auth | Body | Success |
| --- | --- | --- | --- | --- |
| POST | `/planning` | Session; linked project owner | `budget_total`, `currency`, `resources: {skill, deadline}`, optional `owned: [slot_id]`, `locks: {slot_id: cap}`, nullable `project_id` | 201 Loaded, version 1 |
| GET | `/planning/:id` | Session + plan owner | — | 200 Loaded |
| GET | `/planning/:id/history` | Session + plan owner | — | 200 `{version, history}` |
| POST | `/planning/:id/spend` | Session + plan owner | `expected_version`, `slot_id`, `amount`, optional boolean `bought` (default false) | 200 Loaded |
| POST | `/planning/:id/plan_edit` | Session + plan owner | `expected_version`, `slot_id`, `amount` (replacement planned cost) | 200 Loaded |
| GET | `/planning/:id/rebalance` | Session + plan owner | — | 200 `{version, proposal}`; no entry saved |
| POST | `/planning/:id/accept` | Session + plan owner | `expected_version`, `kind: rebalance / raise_total / accept_overspend`; `slot_id` required for accept_overspend | 200 Loaded |
| POST | `/planning/:id/undo` | Session + plan owner | `expected_version`, `target_version` | 200 Loaded |
| DELETE | `/planning/:id` | Session + plan owner | `expected_version`, `confirm: true` (JSON boolean) | 204, plan and ledger removed |

IDs are UUIDs; slot IDs must be keys in `config.slotWeights`. Amounts reject negatives, fractions, strings, non-finite and unsafe integers. `resources.skill` uses configured codes, and deadline is null or a real ISO calendar date. Owned IDs and locks must reference configured slots. No client snapshot is accepted: `/accept` ignores supplied state and recomputes from the locked current ledger state.

Errors are JSON `{error: code}`: 400 invalid input, version, operation, confirmation, unknown undo target or create undo; 401 missing/expired session; 403 banned account (existing auth); 404 missing/non-owned plan or project; 409 version conflict or impossible rebalance; 503 planning storage unavailable. Error responses do not expose database errors, submitted data, paths or stacks. Existing global JSON parsing/error middleware handles malformed JSON. Unknown routes use the existing 404 handler.

## Concurrency and undo

Each repository operation runs in one transaction. The owner-filtered parent SELECT uses `FOR UPDATE`, followed by reading the ledger. Mutations compare the supplied positive integer `expected_version` with the latest version while holding this lock. A mismatch throws `version_conflict` and rolls back without writing an entry or changing metadata. The unique composite key adds a database constraint against duplicate versions.

Create starts at version 1. Each successful mutation, including a repeated/no-op acceptance, appends exactly one entry and increments version. Pure engine appliers are idempotent; the API intentionally records each accepted request with a fresh expected version.

Undo selects the specified earlier entry in this plan and restores its `before_state` as a compensating `undo` entry. All business fields match that snapshot; `ledger_version` is necessarily the new current version, rather than the historical number. History remains intact, including the target. Undo of create is refused. Undoing an undo is allowed; selecting an older target can replace changes made since that target, so clients should show the target clearly. It does not delete individual historical entries.

## Engine policies

`src/planning/engine/config.json` validates `maxDonorReductionPercent` (integer 0–100; default 75) and `unknownCostDonation` (`none` / `limited`; default limited). An unknown planned-cost donor can give at most floor(cap × percent / 100) centavos and can never cross its spent floor. `none` disallows unknown-cost donation entirely. Known-cost donors retain max(spent, planned). Bought and locked slots do not donate or change caps. The policy applies to the current snapshot's caps for each proposal.

`applyRaiseTotal` adds exactly uncovered editable demand and uncovered protected overrun. Editable over-caps rise; protected overruns are reserved in contingency, with protected caps retained. Existing reserved funds are not counted twice. Caps plus contingency equal the new total. `acceptOverspend` sets the validated optional slot flag without changing monetary values or hiding over-status. `buildAiContext` includes it only when both `slots` and the nested allowlist key `slots.accepted_overspend` are selected.

`guardAiNumbers` is unchanged. PLAN-3 will supply code-built display amounts to the explainer.

## Tests and migration status

From `forgemind-backend` on Windows (use npm.cmd when PowerShell script policy blocks npm.ps1):

```powershell
npm.cmd run test:planning
npm.cmd run test:planning-ledger
npm.cmd run typecheck
```

The ledger runner refuses non-loopback database hosts, non-development mode and database names without `_dev`/`_test` suffixes. It uses existing `.env` credentials without printing secrets. It creates temporary shadow users/projects and planning tables, runs migration up/down/up against those temporary tables only, and rolls back the outer transaction. Each repository operation uses a savepoint; expected errors roll back independently. HTTP tests run on an ephemeral loopback port using injected fixture auth and the real PostgreSQL repository. Actual application mounting reuses the unchanged real session helper.

EXECUTED-AND-VERIFIED: planning 50/50 (43 existing + 7 new), ledger/API 22/22 new, source typecheck zero errors versus baseline zero. All 387 other offline existing tests passed after Part A. Migration up/down/up ran only against temporary tables on `127.0.0.1/forgemind_dev`; no permanent migration applied.

UNVERIFIED: simultaneous independent PostgreSQL connections (concurrent-call fixture queues one rollback-only client); live-session planning HTTP test; permanent migration deployment. Existing `test:chat` and `test:chat:e2e` remain unrun because they write real tables and require a running/rebuilt service, unlike rollback-only tests. The separate existing `tests/test_learning_postgres.mts` script was not run; the packaged learning suite passed all 18 tests.

Do not run the migration wrapper until independently checking that the selected target is the local development database. No migration or test is authorized here against a remote database.
