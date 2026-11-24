# MKT-AI-1 Part 1 — received items investigation (incomplete)

Status: **INCOMPLETE — diagnosis only. No Part 1 fix or acceptance tests have been completed.** No Part 2 or Part 3 work started. No migration, package install, external AI call or service restart was performed.

## Objective and observed ownership
EXECUTED-VERIFIED: a read-only query for offer `a94eb524-8b52-4472-8ae5-3a1fe0c70fce` found status `completed`, listing status `sold`, and two `inventory_item_history` rows with reason `trade`, both at `2026-11-22T01:22:47.833Z`. Item `af2154a8-5b29-4a88-8b65-db32e8361e1c` moved from seller `7d57647f-5a45-4d3c-b5b0-5143b3b9103a` to proposer `896f7feb-bde6-4f33-8a2a-4eb7e40647a6`. Item `847aaa68-ca37-455c-8d6f-aaf4a39b4246` moved in the opposite direction. A read-only query using the same owner predicate as inventory listing returned each item under its current owner, each with one `photo_urls` entry. An authenticated GET /inventory as each actual owner was not performed, so actual HTTP/UI delivery is UNVERIFIED.

## Photos and root cause
EXECUTED-VERIFIED: each item references one `/inventory/photos/<id>` path. Each referenced photo file exists under the previous owner's `private/inventory-photos/<user_id>/` directory and not under the current owner's directory. The listing also has one separate `listing_photos` record with a file on disk; it is not the same as the inventory item photo field.

REVIEWED: `forgemind-backend/src/inventory/inventoryService.ts:140, :163-171` returns `photo_urls` for rows selected by current `user_id`; `src/inventory/inventoryRouter.ts:34-39` exposes this through the authenticated inventory route. `src/inventory/photosRouter.ts:81-85, :110-123` builds the file path from the authenticated user ID, not the item's current owner/history. A current recipient will therefore look in the wrong private folder for these two photo references. This is a confirmed mismatch between recorded file location and endpoint logic; an authenticated photo HTTP request for the real owner accounts has not been made. A third-party denial test is UNVERIFIED.

REVIEWED: `forgemind-mobile/src/screens/cosplayer/OwnedItemDashboard.tsx:35-41` requests a refresh on focus and `OfferDetailScreen.tsx:213-219` refreshes after a confirmation. `OwnedAttireContext.tsx:397-415` fetches server inventory and falls back on network failure; the dashboard shows an offline notice at `OwnedItemDashboard.tsx:117`. A device's actual network/cache behavior is UNVERIFIED. The initial load also contains a local-cache import path (`OwnedAttireContext.tsx:119-161`), which requires separate review to establish whether it can reintroduce stale items. The ownership SQL alone does not prove what the owner saw in the browser.

## Proposed safe implementation — not yet made
Authorize each referenced photo using the item's **current** owner, and resolve its stored uploader directory only after authorization, including transfers and historical transfers. Preserve authenticated pending uploads and prevent a former owner or third party from retrieving a transferred item merely because a file remains in their directory. Review deletion and photo-reference validation paths too; changing only GET would leave inconsistent access and cleanup behavior. For an inventory item with no photo but a listing photo, copy the listing image into protected inventory storage and attach its reference in a way that accounts for database rollback, missing files, and later listing deletion. No schema change has yet been established as necessary. Return received origin and date from `inventory_item_history` without exposing other users' data. Add trade and purchase integration tests covering owner inventory results, image bytes and former/third-party denial.

## Tests, limitations and owner steps
EXECUTED-VERIFIED: database queries and filesystem existence checks described above were read-only. No application tests were run this turn because no fix has been implemented. Existing test and TypeScript baselines remain as reported in `MKT-AI-1-COMPLETION-AUDIT-FIX.md` and `MKT-AI-1-STAGE-1B-1.md`. No restart is useful yet; whether Expo cache clearing will be needed is UNVERIFIED until a fix is made.

Plain language: the trade changed ownership in the database, but the pictures stayed in folders named for their previous owners. The received items are present under the new owners in the inventory query. The access-control and photo-copy changes still need implementation and tests before asking the owner to retry. Do not assume the owner's browser issue is fully explained by the folder mismatch alone.

## Owner-approved implementation — partial progress

Status remains **INCOMPLETE**. The required transfer-time photo copy/rollback/cleanup, offer-party access rules, listing-photo fallback, and PostgreSQL photo authorization tests have not been implemented. Do not use this report as evidence that future transfers preserve photos.

EXECUTED-VERIFIED: the two files were backed up under `forgemind-backend/private/backups/received-trade-a94eb524/`; SHA-256 checks matched both originals before the move and both destinations afterward. Approved repair paths relative to `forgemind-backend/private/inventory-photos/`:

| Item | Before | After |
|---|---|---|
| `af2154a8-5b29-4a88-8b65-db32e8361e1c` | `7d57647f-5a45-4d3c-b5b0-5143b3b9103a/59303be8-5bf0-48d2-b473-a3126d5cfbc5.jpg` | `896f7feb-bde6-4f33-8a2a-4eb7e40647a6/59303be8-5bf0-48d2-b473-a3126d5cfbc5.jpg` |
| `847aaa68-ca37-455c-8d6f-aaf4a39b4246` | `896f7feb-bde6-4f33-8a2a-4eb7e40647a6/e47aefeb-2ef4-4049-908b-04e826fb3b26.jpg` | `7d57647f-5a45-4d3c-b5b0-5143b3b9103a/e47aefeb-2ef4-4049-908b-04e826fb3b26.jpg` |

REVIEWED: the old automatic cache import did not distinguish server-backed items from legacy local-only items. If the server returned an empty list after an item was transferred away, it could import a stale cached item as a new record. Removed the automatic import; offline cache remains. Genuine legacy local-only items no longer import automatically and need a separately designed recovery path. `inventoryService.ts` now returns a received-origin projection on inventory list, restricted by the current owner's inventory query; the My Items card displays it. Actual UI/API behavior is UNVERIFIED.

EXECUTED-VERIFIED: backend `npm run typecheck` passed and `npm run test:rules` passed 18/18. No extended completion test or Expo Web/device test was run. No migration was written or run. The mobile TypeScript count remains UNVERIFIED. No service was restarted; new source changes require a rebuild and restart before they can run. `npx expo start --clear` is not established as necessary.

Next: implement atomic photo staging with rollback cleanup and durable post-commit cleanup, item/offer-party authorization including delete/validation, listing-photo fallback and isolated PostgreSQL/HTTP integration tests. Then report precise restart and owner retest steps. Do not proceed to Part 2.
