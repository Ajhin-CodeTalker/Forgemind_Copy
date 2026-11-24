# Marketplace completion audit fix — 2026-11-22

## Objective
Fix the audit insert that rolled back the owner's trade completion; retain the same pending offer so the owner can retry after rebuilding and restarting.

## Evidence
- EXECUTED-VERIFIED: `information_schema.columns` for `public.audit_events`: `audit_event_id uuid NOT NULL DEFAULT gen_random_uuid()`, `actor_user_id uuid NULL`, `entity_type varchar NOT NULL`, `entity_id uuid NULL`, `action varchar NOT NULL`, `details jsonb NULL`, `created_at timestamptz NOT NULL DEFAULT now()`. `complete` is allowed by the action check. No migration is needed.
- REVIEWED: current source inserts occur at `forgemind-backend/src/marketplace/offersRouter.ts:869`, `src/trades/tradesRouter.ts:434`, and `src/trades/tradeService.ts:718`. Only the marketplace completion insert used nonexistent `user_id` and `timestamp` columns; both trade inserts use valid columns. The stale compiled `dist/marketplace/offersRouter.js:622` still has the old insert until rebuilt; compiled trade inserts use valid columns.
- EXECUTED-VERIFIED: read-only query of trade offer `a94eb524-8b52-4472-8ae5-3a1fe0c70fce`: `awaiting_confirmation`, proposer confirmation `2026-11-22T01:16:16.144Z`, recipient confirmation null, listing active. Listing item owner is seller and offered item owner is proposer. `inventory_item_history` has zero rows for this offer. This establishes the observed state after the failure, not a comparison with an independently captured prior snapshot.

## Changes
- `src/marketplace/offersRouter.ts`: use `actor_user_id`/`created_at`, and record the actual second confirmer as actor.
- `tests/marketplace-completion-postgres.test.mts`: real Express confirmation endpoints and PostgreSQL test for trade and purchase, guarded to a dedicated local test database. It verifies first-confirmation no transfer, both-confirmation completion, item owners, history, sold listing and audit row.
- `forgemind-mobile/src/services/OffersApi.ts`: propagate server-provided messages for error responses, including HTTP 500, to OfferDetail's existing error dialog.

## Tests
- EXECUTED-VERIFIED: `npm run typecheck` passed; `npm run test:rules` 18 passed / 0 failed.
- EXECUTED-VERIFIED: with `NODE_ENV=development`, `DB_HOST=127.0.0.1`, `DB_PORT=55440`, `DB_NAME=forgemind_mkt_test`, `DB_USER=forgemind_app`, `DB_PASSWORD=test-only`, run `npx tsx tests/marketplace-completion-postgres.test.mts`: trade and purchase both passed. The database was an isolated schema-only test cluster from the earlier stage; its server was stopped afterward. No production rows were written by this test.
- EXECUTED-VERIFIED: isolated mocked response test returned the HTTP 500 server message to the Offer API caller.
- UNVERIFIED: browser/device retry and full mobile typecheck; no claim of device acceptance.

## Restart and retry
No migration was written or run, and the owner's backend was not restarted. After the owner rebuilds and restarts the backend, reopen the same offer and retry seller confirmation. The stored proposer confirmation should remain; successful completion should mark the offer completed and listing sold and swap the two inventory owners. Inspect My Items on each account after refresh.
