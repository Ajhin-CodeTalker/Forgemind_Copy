# MKT-AI-1 Step 1 — work in progress

## Approved migration 040: SQL and rollback

Owner approved the status-only migration on 2026-11-22. UP:

```sql
ALTER TABLE structured_offers DROP CONSTRAINT structured_offers_status_check;
ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check
  CHECK (status IN ('pending', 'accepted', 'awaiting_confirmation', 'completed', 'declined', 'withdrawn', 'cancelled'));
```

DOWN (fails while cancelled offers exist; reconcile them without falsifying history before rollback):

```sql
ALTER TABLE structured_offers DROP CONSTRAINT structured_offers_status_check;
ALTER TABLE structured_offers ADD CONSTRAINT structured_offers_status_check
  CHECK (status IN ('pending', 'accepted', 'awaiting_confirmation', 'completed', 'declined', 'withdrawn'));
```

The planned lifecycle migration is now 041; it remains separately gated. No seed run is authorized.

## Status and evidence

- **EXECUTED-VERIFIED:** The configured target and connected server were development, `127.0.0.1`, `forgemind_dev`. A fresh custom-format backup was created at `forgemind-backend/private/backups/pre-040-2026-11-22T02-05-54-820Z.dump` (573,873 bytes); `pg_restore -l` succeeded. A full restore has not been tested.
- **EXECUTED-VERIFIED:** `npm run migrate:status` identified only 040; `npm run migrate:up` applied it. A read-only query confirmed `pgmigrations` contains `040_offer_cancelled_status` and the live CHECK includes `cancelled`.
- **EXECUTED-VERIFIED:** `npm run typecheck` passed and `npm run test:rules` passed 18/18 during an intermediate implementation. That implementation was subsequently removed and these checks do not validate the requested cancellation flow.
- **REVIEWED:** Current removal, offer creation, chat creation and confirmation paths need coordinated transaction/lock ordering to ensure an offer or chat cannot be created while a listing is removed, and a confirmation cannot transfer an item during removal. No updated removal implementation is retained.
- **UNVERIFIED / NOT DONE:** removal and concurrency tests; all seven cancellations; browse verification; Step 1 inventory-first implementation; device and browser behavior. No inventory, offer, listing, or chat rows were changed by this work.

## Files changed in this work

- `forgemind-backend/migrations/040_offer_cancelled_status.js`: approved status CHECK migration and down SQL.
- `docs/reports/MKT-AI-1-STAGE-1A-DESIGN.md`: identifies planned lifecycle migration as 041 while preserving historical references.
- `docs/evidence/pre-step1-forgemind-backend.patch`, `pre-step1-forgemind-mobile.patch`, and `pre-step1-backend-untracked-test.patch`: baseline snapshots of pre-existing changes.
- This report and the private database backup described above.

## Seed and remaining work

**REVIEWED:** `src/scripts/seed.ts` uses an upsert that sets `listing_status = EXCLUDED.listing_status`, so an existing matching seed listing can be reactivated. Proposed change: insert demo listing rows with `ON CONFLICT (listing_id) DO NOTHING`. Do not run the seed. Specific current listing IDs have not been matched to seed IDs.

Implement and test atomic removal, then have the owner restart the backend before performing the approved cancellations through the endpoint. Complete the inventory-first work and its checks before declaring Step 1 complete. No restart is useful yet because the removal path has not been implemented. The work supports marketplace resource management; it produces no evaluation data or AI accuracy evidence.
