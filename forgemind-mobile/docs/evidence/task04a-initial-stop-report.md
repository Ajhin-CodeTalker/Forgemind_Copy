# Task 04A — migration safety preflight

**BLOCKED at the backup/restore gate. No migration has been executed, and no exact migration file has been prepared yet.**

Task 04A §4 explicitly says: “If a reliable backup and restore cannot be demonstrated, STOP.” The configured application role cannot create the required disposable databases, none currently exists, and the available password file contains only the application-role connection to `forgemind_dev`. A noninteractive administrator connection check failed without a password. No password was guessed, printed, requested in chat or changed. This is an environment prerequisite, not another request to approve the architecture already approved in principle.

## A. Exact migration files

**NOT PREPARED** because the explicit backup/restore stop was reached first. Existing migrations are `001` through `030`; the next available number is currently `031`, to be rechecked when work resumes. No existing migration was modified. No placeholder migration was added that could accidentally be picked up by `npm run migrate`.

Artifacts added for this preflight:

- Backend `scripts/task04a-preflight.cjs`: guarded loopback-development metadata check using `BEGIN READ ONLY` and `ROLLBACK`.
- [Preflight evidence](evidence/task04a-preflight.json): PostgreSQL version, role capabilities, database names/owners and complete existing migration inventory. No credentials, user rows or image data.
- This report.

Verified branches remain mobile `task/part1-wire-1` and backend `task/db-2`. All existing Task 02/03/04 modified and untracked files were preserved. No checkout, reset, commit, service action, environment edit or application-source edit occurred.

## B. Database changes

**NONE APPLIED.** The approved Task 04 architecture and Task 04A's additional component requirements remain the design inputs for exact SQL after the safety prerequisite is available:

| Area | Required design to validate next |
|---|---|
| Existing projects | Keep canonical UUID, owner and existing budget/dates/event links; nullable catalog FKs with valid character/variant pairing; owner-scoped client alias uniqueness and positive project revision. |
| New linked brief | Separate brief UUID, one current brief per project, client alias, name/description, bounded tools/resources/preferences JSONB, optional reference metadata and versioned review metadata; no duplicate canonical budget/date/skill. |
| Reviewed project components | Stable custom identity associated with the owner's project, distinct from catalog component IDs; name/description/category, owned/missing, MAKE/BUY/ALTER/COMMISSION, bounded materials/tools/corrections, review status and positive revision. Components must have one authoritative representation, rather than editable duplicates in a brief JSON blob and another table. |
| Existing tasks | Preserve task UUID/status and rows; add safe client alias/component association, manual/generated origin, due date, dependencies, materials/tools, supersession and history. Existing unknown component relationships remain unresolved. |
| Proposal decisions | Unique proposal identity per project, authenticated actor, affected IDs, previous/proposed values, reason/base revision, accepted/rejected and timestamp. Exact transaction/constraint design must prevent duplicate acceptance and partial accepted writes; rejected decisions must not alter project state. |
| Existing budget ledger | Reuse both existing tables; verify owner/canonical-project mapping and inspect duplicate or ambiguous correlations before adding uniqueness/link constraints. Never attach by name/date. |

Table/column names beyond the existing schema, constraint bodies, indexes, transaction enforcement and reversible SQL have **not** been finalized or validated. This report is not approval-ready exact migration SQL.

## C. Existing data protection

EXECUTED-AND-VERIFIED — Only connection/role/database metadata was queried. No existing project, task, user or financial record was changed or exported. No schema statement was issued to `forgemind_dev`, `postgres` or any other database. No clone, reset, seed, conversion, fake character or budget remapping was attempted.

The later migration must preserve current project/task UUIDs, catalog FKs and every ledger version. Conflicts must be reported and left unresolved. No inferred completed tasks or relationships may be backfilled. Foreign-key and record preservation tests remain **BLOCKED**, not passed by inspection.

## D. ID strategy

REVIEWED — Existing backend project/task UUIDs remain canonical. Local `proj-*`, `brief-*` and generated task IDs become immutable owner/project-scoped client aliases, never UUID casts. Brief UUID differs from project UUID. Reviewed component identity is project-specific and survives edits and approach changes; it must not reuse catalog component identity. Proposal IDs require uniqueness so retries cannot accept twice.

Exact alias lengths, uniqueness constraints, legacy null handling and composite project/component foreign keys still require migration implementation and disposable-database testing. No local records have been converted.

## E. Backup and restore

### Actual results

| Check | Status | Evidence |
|---|---|---|
| Existing tooling | PASS | `pg_dump` and `pg_restore` are already installed, version 18.6. No installation. |
| Database version | PASS | PostgreSQL 18.6, obtained through the existing application connection. |
| Application role capability | BLOCKED | `forgemind_app`: `rolcreatedb=false`, `rolsuper=false`. |
| Existing disposable database | BLOCKED | Only non-template databases are `forgemind_dev` and `postgres`, both owned by `postgres`. Neither is a disposable clone. |
| Available configured credentials | BLOCKED | Password-file metadata identifies only `forgemind_app` for `forgemind_dev`; no PostgreSQL connection environment variables were set. Password values were never printed. |
| Existing administrator connection | BLOCKED | `psql -X -w -h 127.0.0.1 -p 5432 -U postgres -d postgres ...` failed: `fe_sendauth: no password supplied`. |
| Existing backup procedure | NOT FOUND in searched scripts/docs | Search found prior JSON row-export references, not a demonstrated whole-database dump/restore workflow. |
| Backup of disposable clone | NOT TESTED | No disposable clone can currently be created using the configured role. |
| Archive validity and restore to second database | NOT TESTED | No archive was created and no restoration performed. |
| Restored tables/records match baseline | NOT TESTED | No restored database exists. |

No backup file is claimed valid based on a filename, dump exit status alone, or `pg_restore --list` alone. Successful restore and record/constraint verification are still required.

### Concrete setup needed to resume

An administrator can create **two new empty disposable databases**, owned by the existing application role, in an existing trusted local administrator SQL session:

```sql
CREATE DATABASE forgemind_task04a_clone_20261109 OWNER forgemind_app;
CREATE DATABASE forgemind_task04a_restore_20261109 OWNER forgemind_app;
```

These commands are **PROPOSED, NOT EXECUTED**. Do not run them against an unintended PostgreSQL instance. If either name already exists, inspect it; do not drop, reset or reuse it blindly. Do not grant CREATEDB or superuser to the application role merely for this task. Do not send passwords in chat or place them in command arguments.

Alternatively, make an existing authorized local administrative connection available to the clone-creation process. This does not authorize migration of the real development database.

### Planned backup/restore workflow once available

1. Verify both named targets are empty, disposable, on the expected local PostgreSQL instance and distinct from `forgemind_dev`/`postgres`/template databases.
2. Use installed `pg_dump --format=custom` to read the development baseline and restore that baseline **only into the empty clone**, with `pg_restore --exit-on-error --single-transaction --no-owner --no-acl`. Connection passwords remain process-environment-only; do not overwrite `.env` or broaden the password file. A baseline dump may contain private data and must be stored outside tracked/OneDrive evidence in a protected local temporary location.
3. Create the required backup **of that disposable clone** with the same installed `pg_dump`, record its hash and tool version, inspect archive contents, then restore into the separate empty restore database with the same strict restore flags.
4. Compare expected existing table/constraint inventory and deterministic per-table row counts/content signatures between clone and restored database. Use a consistent baseline snapshot and retain only sanitized results in reports.
5. Only after backup/restore is proven, execute exact candidate migration SQL on the disposable clone. Never invoke the current default migration wrapper without explicit target guards: it otherwise derives its connection from the development `.env`.

No step in this proposed workflow was executed after the stop condition.

## F. Dry-run results

**BLOCKED — no migration dry run performed.** Existing-project/task/budget preservation, original-character projects, briefs, multiple custom components, task/component references, proposals, duplicate prevention, catalog ambiguity, financial links and failed-migration recovery are all unverified for the new design.

Executed commands from backend:

```powershell
node scripts/task04a-preflight.cjs
pg_dump --version
pg_restore --version
psql -X -w -h 127.0.0.1 -p 5432 -U postgres -d postgres -At -c "SELECT current_user,rolcreatedb FROM pg_roles WHERE rolname=current_user"
```

The metadata helper exits 0 when its read-only audit succeeds; its saved report explicitly says BLOCKED. That exit code is **not** a successful backup or migration test. The administrator probe exited 1. Git branch/status and migration inventory were checked without changing Git configuration or branch state.

## G. Migration rollback

NOT TESTED — no exact migration exists and none was executed. After backup verification, test transactional DDL failure on the clone and assert original schema/data remain intact. Test a non-destructive down path on an unpopulated candidate schema, and require a populated down path to refuse rather than discard briefs, components, manual projects, tasks or decisions. Existing financial rows must survive either path. The restore database must remain available as an independently verified pre-migration baseline.

## H. Risks

- Backup/restore capability is not demonstrated; this is the current mandatory stop.
- Existing app credentials cannot create disposable databases; no administrative credential is configured for this work.
- Source dumps can contain private records/password hashes; they must not be committed or printed.
- Component modeling now explicitly includes ALTER and COMMISSION and must avoid competing editable representations.
- Legacy catalog/client-ID mappings and duplicate budget correlations still need sanitized preflight and fixtures on the clone; none may be guessed or silently repaired.
- Atomic accepted decisions and same-project task/component dependencies need exact database enforcement and concurrency tests, not only API intentions.
- Catalog nullability and populated rollback must preserve legitimate original-character data.
- Raw image bytes remain device-only under the approved initial boundary; no upload or new server retention policy is introduced here.

## I. Libraries

None installed, changed or removed. Existing PostgreSQL 18.6 utilities, `pg` and `node-pg-migrate` remain the available tools. No mobile screen, backend API, route registration, service, AI or 3D feature changed.

## J. Recommendation

**Do not apply a migration to development.** First provide the two empty disposable databases above or an authorized clone-creation connection. Then resume Task 04A, prove backup/restore, prepare exact migration files, run failure/rollback/concurrency/preservation tests on disposable databases, and submit the completed review. The architecture remains approved in principle; its migration is neither implemented nor validated yet. No AI development has started.
