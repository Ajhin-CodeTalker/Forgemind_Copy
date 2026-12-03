# Task 04A — migration design, safety and dry-run review

**2026-11-10 — READY FOR REVIEW. Development migration NOT APPLIED.**

Backup and restore are demonstrated. The exact candidate migration passed **34 checks** in a rollback-only transaction on `forgemind_task04a_clone_20261109`. Both disposable databases retain the original baseline: **53 public tables and 943 records**. Final read-only comparisons also confirm that development schema and table-content signatures still match the source snapshot.

This completes Task 04A validation, not Task 04 application integration or AI acceptance. Wait for explicit approval before applying the candidate to `forgemind_dev`.

## A. Exact migration and supporting files

Candidate files in the existing backend repository:

- [031_connected_projects.js](../../forgemind-backend/migrations/031_connected_projects.js): existing node-pg-migrate convention; loads the following exact SQL files.
- [031_connected_projects.up.sql](../../forgemind-backend/migrations/sql/031_connected_projects.up.sql)
- [031_connected_projects.down.sql](../../forgemind-backend/migrations/sql/031_connected_projects.down.sql)

SHA256 of the SQL actually tested:

| File | SHA256 |
|---|---|
| up | `0ec8672898f002e68fd379cdd9b26382179865862d3f404dfd6667e24bafee37` |
| down | `af58a9f527af42caa0da9a3cb91fe6cdbeef7bc60cacd723bd74781c131f8aed` |

No existing migration was rewritten. The normal migration command was not invoked: its configured target remains development. The clone harness explicitly wraps candidate SQL in transactions and leaves no migration bookkeeping entry.

Backend helpers are `scripts/task04a-backup.cjs`, `task04a-inspect-copy.cjs`, `task04a-prove-backup.cjs`, `task04a-test-migration.cjs` and `task04a-final-audit.cjs`. They respectively create the guarded source copy, inspect comparison differences, prove the independent restore, test candidate SQL, and perform final read-only verification. Backup/restore helpers refuse populated targets; do not rerun them against the populated disposable databases.

Branches remain mobile `task/part1-wire-1` and backend `task/db-2`. Existing work was preserved; no reset, checkout, commit, service action or environment edit occurred.

## B. Exact database design

| Area | Candidate behavior |
|---|---|
| Existing projects | Retain UUID, owner, existing budget/skill/date/event values. Allow nullable catalog links; retain FKs and enforce variant/character pairing. Add owner-scoped client alias and positive revision. Identity/owner are immutable; alias can be assigned once. |
| Linked brief | New `project_briefs`, one per project, separate brief UUID, owner/project composite FK, owner-scoped client alias, character name/description, tools/resources/preferences, optional reference metadata and versioned review metadata. Budget, skill and deadline remain canonical on projects. |
| Reviewed components | New `project_components` with stable UUIDs independent of catalog components, project-scoped alias, name/description/category, owned/missing, MAKE/BUY/ALTER/COMMISSION, materials/tools, corrections, review state, revision and soft removal. Components have one authoritative representation. |
| Existing tasks | Preserve existing UUIDs, statuses and fields. Add 11 columns for alias, component association, origin, task type, due date, resources/tools, supersession, history and revision. Unknown legacy provenance remains legacy. Generated tasks require a component in the same project. |
| Dependencies | New `project_task_dependencies` with same-project foreign keys, no self-dependency and cycle rejection. |
| Decisions | New immutable `project_change_decisions`: unique proposal alias per project, owner-validated actor, affected IDs, before/proposed snapshots, reason, base revision, accepted/rejected and time. |
| Existing planning | Reuse `planning_plans` and `planning_ledger`. Enforce one non-null canonical project link and matching owner through a composite FK. No ledger rewrite or duplicate budget store. |

Aliases are bounded and pattern checked. Composite uniqueness/FKs prevent cross-project component/task references and cross-owner brief/budget attachment. Child writes lock/version the parent; child updates increment their revision. History and corrections cannot rewrite existing prefixes. Hard deletion of reviewed children is rejected; removal and supersession preserve history.

JSON is validated by bounded SQL helpers, rather than unrestricted storage. Lists are bounded to 64 KiB, corrections to 256 entries/256 KiB, task history to 1,024 entries/256 KiB, reference metadata to 4 KiB and decision snapshots to 1 MiB each. Timestamps and required fields are checked. Exact constraints and indexes are in the linked SQL.

Reference metadata allows schema version, none/device-only storage and bounded MIME/dimensions/byte length/SHA256. It does not store image bytes or device URIs. Name-only, description-only, metadata-only and combined briefs are supported without inventing catalog rows.

`connected_project_snapshot` returns deterministic project/brief/component/task/dependency business state with UTC timestamp serialization. It excludes automatic created/updated timestamps; revisions and histories remain included. Decision insertion locks the project and checks its base revision and exact previous snapshot. A deferred constraint verifies the final accepted snapshot or unchanged rejected state. Affected IDs must match the actual diff; completed/manual/legacy task replacement is refused. Duplicate proposal acceptance and partial accepted writes fail.

## C. Existing-record preservation and conflicts

Baseline records include users 95, characters 4, variants 12, projects 2, tasks 8, planning plans 3 and ledger entries 15. Every table's count and sorted-row content digest is retained in the backup proof. Preservation tests compare existing columns and records through migration, then compare the complete original schema and records after rollback.

Actual preflight conflict counts are all **zero**: duplicate canonical budget links, foreign budget links, mismatched catalog pairs and ambiguous local correlations. Separate fixtures prove migration refusal for invalid canonical links and preservation of ambiguous local correlations. No relationship is selected by label/date and no local alias is cast to UUID.

Existing financial snapshots, tasks and catalog rows are preserved. No bulk local import, task regeneration, invented history, image upload or development data conversion occurred. All test fixtures were rolled back.

## D. Identity and ownership

Existing backend project UUID is canonical. Brief UUID is distinct; component UUIDs identify the account's reviewed project components rather than catalog definitions. Client aliases retain local identities with owner/project-scoped uniqueness. Ownership checks use composite project/owner relationships.

Future authenticated API code must derive the actor from the real session; these constraints do not themselves implement session authentication or RLS. Device keys alone cannot establish ownership. Application migration/import remains separate work requiring verified catalog and historical budget correlations.

## E. Backup and independent restore evidence

Initial checks verified that both user-created databases exist, are owned by `forgemind_app`, permit connection/schema creation and were empty. PostgreSQL server and tools are 18.6. The application role still has neither CREATEDB nor superuser privileges. No grants were added.

The source was accessed through a guarded read-only connection and a repeatable-read, read-only transaction exporting a consistent snapshot. `pg_dump --format=custom --snapshot=...` copied development into a local archive. `pg_restore --exit-on-error --single-transaction --no-owner --no-acl` populated the empty clone. The verified clone was then backed up with `pg_dump --format=custom`, its archive listing checked with `pg_restore --list`, and restored into the separate empty restore database with the same guarded restore flags. No clean/drop/reset option was used.

Credentials were loaded programmatically and passed to PostgreSQL tools only in process environment, never command arguments, report or evidence.

Private archives remain outside the repository and OneDrive at:

`C:\Users\Alord\AppData\Local\Temp\forgemind-task04a-6eLNjM`

Files: `development-baseline.dump` and `clone-backup.dump`. Clone backup size: **283,308 bytes**. SHA256:

`ab6da34ed8e5f2101dc932a0238d09d2209da7d82c7a64da12cc638cbc92a4f2`

The initial source/clone comparator reported differences and writes stopped for inspection. All row counts/digests already matched. PostgreSQL restore compacts dropped-column ordinal gaps and re-deparses equivalent varchar-array-to-text-array CHECK expressions. The corrected logical comparison omits physical ordinal numbers while retaining column order, and narrowly normalizes those equivalent array casts. It does not omit columns or constraints. The same cast normalization accounts for an existing partial index definition.

Source-to-clone logical schema/content comparisons pass. Clone-to-restore schema, constraints and content comparisons pass **exactly**, without normalization. Final metadata checks cover 217 indexes, one sequence, and zero public functions/triggers/views at baseline; clone/restore sequence states match. Archive SHA256 remains unchanged.

The archive contains sensitive development records and is unencrypted. Its inherited local ACL is recorded in final evidence; it is not an exclusive single-user ACL. These application-role backups do not prove recovery of cluster roles or original ownership/grants because restoration deliberately uses no-owner/no-acl.

## F. Migration tests and results

Executed from backend:

- `node scripts/task04a-test-migration.cjs`: **34 PASS, zero final failures**, exact SQL above, clone-only outer transaction ending ROLLBACK.
- `node scripts/task04a-final-audit.cjs`: **six PASS** read-only comparison/role/archive checks.
- Node syntax checks for the helpers and migration wrapper passed.

The 34 individual assertions are recorded verbatim in [migration test evidence](evidence/task04a-migration-tests.json). Coverage includes:

- Failed migration transaction recovery; duplicate/mismatched/foreign legacy-link refusal; ambiguous-correlation preservation; all original records and financial history.
- Nullable original-character projects; owner-scoped aliases; invalid catalog rejection; distinct brief IDs; description-only, name-only and optional-image metadata; one-brief and JSON limits.
- Custom component approaches/corrections; same-project tasks; dependency cycles; supersession/history validation; preservation of completed/manual/unrelated work and resource/due-date fields.
- Accepted decisions without their writes failing; rejected decisions preserving state; stale/foreign/hidden references failing; protected task replacement failing; stable component edits; duplicate decisions and history rewriting failing.
- Approved unfinished-task supersession with history and a new BUY task; exact owner/alias budget linking without ledger rewrite; populated rollback refusal; unused rollback restoring the original schema; final clone and independent restore preservation.

An intermediate supersession test exposed timezone-dependent snapshot serialization. The candidate snapshot function was corrected to explicit UTC and the complete suite rerun successfully. Final hashes identify the corrected SQL. Historical failed comparison evidence is retained rather than relabelled as a pass.

This does not claim live API/mobile acceptance, a committed development migration, sustained load or independent concurrent-session acceptance. No application typecheck was needed for these SQL/helper/report changes; prior application failures are not relabelled as resolved.

## G. Rollback safety

The exact down SQL successfully restores the original schema and records when the candidate is unused. It refuses before destructive removal if new domain records, manual nullable-catalog projects, aliases, revision changes or task metadata would be lost. Populated refusal was tested.

Candidate DDL and all fixtures were inside an outer clone transaction, ultimately rolled back. Both disposable databases remain populated with the original restored baseline; neither was deleted or reset. Development was never a write target. Future populated rollback requires reviewed export/remediation rather than automatic deletion of new work.

## H. Remaining risks and rollout requirements

Future API transactions must lock the parent first, bind actor identity to the session, insert the reviewed decision before its writes and use exact server snapshots/revisions. Revisions advance per child mutation. Full-snapshot deferred validation practically requires one accepted proposal per project per transaction. Legacy child-first callers could deadlock against parent-first updates; PostgreSQL aborts safely, but consistent lock ordering and API retry behavior still need implementation and concurrent-session tests.

Snapshot size limits can reject large projects and require visible handling. This design does not synchronize raw reference images across devices. No automatic mapping from owned state to a task approach is invented.

Before any approved development application: recheck migration numbering/hash, obtain a fresh backup, repeat conflict preflight, schedule the bounded locks, and review existing consumers of newly nullable catalog fields. The tested clone snapshot is evidence, not a substitute for a current backup at rollout time.

## I. Scope and evidence

No dependencies were added or upgraded. Application/backend routes, AI, consent, 3D, environment configuration and running services were unchanged. No role privilege change, development schema write, production operation, commit or push occurred.

Evidence retained:

- [Initial stop report](evidence/task04a-initial-stop-report.md) and [original preflight](evidence/task04a-preflight.json): historical prerequisite failure before the user created the databases.
- [Resume ownership/copy checks](evidence/task04a-resume-backup.json): initial guarded copy and strict-comparison stop.
- [Copy difference inspection](evidence/task04a-copy-differences.json): metadata differences and matching content.
- [Backup/restore proof and complete baseline](evidence/task04a-backup-proof.json).
- [34 migration checks, SQL hashes and conflict counts](evidence/task04a-migration-tests.json).
- [Final source/disposable comparisons, privileges and archive ACL](evidence/task04a-final-audit.json).

Evidence contains metadata, counts and digests rather than exported private rows or credentials. Private dump archives were not published.

## J. Recommendation and approval gate

Review the exact up/down SQL and the API/locking/image boundaries above. Task 04A's backup/restore and clone-only migration validation are complete. **Wait for explicit approval before applying migration 031 to development.** Task 04 integration repairs and AI Budget Guidance acceptance remain outstanding.
