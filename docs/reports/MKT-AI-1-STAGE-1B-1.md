# MKT-AI-1 Stage 1b-1 — early marketplace fixes

Status: **INCOMPLETE — Expo Web acceptance and final mobile TypeScript diagnostics are unverified.** Stop before Stage 1b-2. The running owner backend was not restarted and therefore may still be serving its prior compiled code.

## Objective and changes
- `forgemind-backend/src/marketplace/offersRouter.ts`: lock listing then offer, recheck pending status, actor and listing inside the transaction, conditionally update pending status, and condition decline/withdraw writes so they cannot overwrite a concurrent acceptance.
- `forgemind-backend/src/trades/tradesRouter.ts`: authenticated new legacy trade proposals return 410 with a plain direction to marketplace offers. Existing read and transition endpoints remain available.
- `forgemind-mobile/src/services/OffersApi.ts` and `src/contexts/OffersContext.tsx`: propagate returned status and response timestamp rather than guessing accepted. Existing working-tree changes were preserved.
- `docs/reports/MKT-AI-1-STAGE-1A-DESIGN.md`: apply owner-requested 040 draft revisions and record preflight. That draft is not a migration file and has not been run.

## Migration and preflight
EXECUTED-VERIFIED: user explicitly approved migration 039. Database safety guard confirmed host 127.0.0.1, development and `_dev`. Before changes, 036–038 were recorded and 039 was the only migration file not recorded. One accepted purchase, zero awaiting-confirmation offers, and zero legacy inventory reservations were found. The offer did not match tested synthetic email patterns; whether it is test data is UNVERIFIED. No deadline was assigned.

A fresh `pg_dump -Fc --no-owner --no-acl` backup is `forgemind-backend/private/backups/pre-039-2026-11-22T01-03-10-226Z.dump` (572,813 bytes); `pg_restore --list` returned 0. `node scripts/migrate.mjs up` applied only `039_fix_offered_item_fkey`; a subsequent read-only query found it recorded in `pgmigrations` and the FK pointing to `owned_attire(attire_id)` with `NOT VALID`. No other migration was run. A successful listing of the backup is not a restore test. 039 down may fail once valid inventory offers exist; plan data reconciliation before any rollback.

## Tests and evidence
- EXECUTED-VERIFIED: backend `npm run typecheck` passed; `npm run test:rules` 18 passed, 0 failed (same as baseline).
- EXECUTED-VERIFIED: isolated schema-only PostgreSQL clone and separate source server with three fresh synthetic accounts and marketplace registrations: competing accept requests returned 200/409 with `awaiting_confirmation`; repeat accept returned 409; non-seller returned 403; new `/trades` proposal returned 410. The synthetic fixture listing and offers were inserted in the isolated DB; this was not an Expo Web test. Both temporary processes stopped after the test.
- EXECUTED-VERIFIED: an isolated mocked-transport execution of actual `OffersApi.acceptOffer` returned the server's `awaiting_confirmation` state and timestamp. It does not verify the React UI.
- EXECUTED-VERIFIED: `npm run test:cores`: 84 passed / 8 failed, matching baseline; `npm run test:pure`: 183 passed / 1 failed, matching baseline.
- UNVERIFIED: Expo Web with fresh accounts. Automatic command review rejected starting an isolated Metro server; no user server was restarted. No claim about device acceptance.
- UNVERIFIED: mobile full TypeScript post-change count and no-new-diagnostics comparison. Baseline from Stage 1a: 570 total, 20 in src. The Stage 1b-1 check did not finish before this report.
- REVIEWED: current offer accept code still does not reserve a listing or inventory. This is Stage 1b-2 scope; do not interpret the race fix as a complete marketplace lifecycle. Commission milestones remain local and ratings do not yet exist (Stage 1b-3).

## Temporary files and safety
The owner approved removal of the Stage 1a temporary dump, SQL restore, copied backend and restored cluster. Automatic command review rejected both the guarded cleanup and a literal file-only cleanup command as blocked by policy. They therefore remain under `%TEMP%` using the `forgemind_mkt_ai_1a_` prefix and contain sensitive copied account data. The separate Stage 1b-1 test cluster/server under `%TEMP%/forgemind_mkt_1b1_*` used schema and non-user reference rows plus synthetic accounts only; its processes are stopped. No package installation, external AI call, or owner-service restart occurred.

## Thesis alignment and next action
The work addresses safe acceptance of marketplace offers and prevents new proposals in the legacy trade path. It does not establish a completed transaction lifecycle, physical handover, payment, user outcomes, or AI accuracy. Once the owner can run the Expo Web acceptance and outstanding TypeScript comparison is available, review Stage 1b-1; only then start Stage 1b-2. Migration 040 on development requires separate approval. The already-dirty mobile changelog was not edited, to preserve the owner's pre-existing changes.

## Inventory exchange check — added for owner test

- REVIEWED: `forgemind-mobile/src/screens/cosplayer/CreateListingScreen.tsx:301, :631` sends the selected `item_id` and presents the seller's inventory picker.
- REVIEWED: `forgemind-mobile/src/screens/cosplayer/MakeOfferScreen.tsx:181, :228, :398` requires a buyer-owned inventory selection and sends `offered_item_id`. `src/types/offers.ts:57` now declares that field.
- REVIEWED: `src/screens/cosplayer/OfferDetailScreen.tsx:106-108, :382-426` gives either participant a confirmation action while awaiting confirmation. `OfferLogScreen.tsx:136` now directs participants to open the offer to confirm; the log is a link to the action, not a second confirmation button.
- REVIEWED: `src/services/OffersApi.ts:39-40, :72-73` now retains the two confirmation timestamps. `OfferDetailScreen.tsx:218` refreshes the current user's inventory after confirming; `OwnedItemDashboard.tsx:35-41` now refreshes when My Items receives focus, including for the party who confirmed first. Completion messaging uses the returned status. Existing backend completion code moves linked inventory only after both confirmations (`forgemind-backend/src/marketplace/offersRouter.ts:668-705, :734-874`).
- EXECUTED-VERIFIED: a mocked-transport execution of the real OffersApi functions preserved both confirmation timestamps and the completed status. `npm run test:cores` remained 84 passed / 8 failed; `npm run test:pure` remained 183 passed / 1 failed. `git diff --check` passed for the changed mobile files. UNVERIFIED: Expo Web and physical-device exchange, and full post-change mobile TypeScript diagnostics.

## Proposed backend rebuild and restart — awaiting owner OK

Run in PowerShell from the workspace after confirming the port-3000 listener is the ForgeMind backend. Build first; proceed to stop/start only if it succeeds. The stop script may force-stop the process on port 3000. Starting `node dist/index.js` does not run a migration.

```powershell
Set-Location -LiteralPath 'C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-backend'
npm run build
```

If the build succeeds:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\stop-backend.ps1
node .\dist\index.js
```

Keep the last command's terminal open. These commands were not run in this step. Expo/Metro must also serve the current mobile source; reload the app after the backend is ready. Restarting the owner's backend requires their explicit OK.

## Owner test: inventory-for-inventory exchange

All results below are **UNVERIFIED** until the owner runs them. Use two verified marketplace accounts and two clearly named test items that the owner is willing to exchange in the app. The app records agreement and cannot verify a physical handover. The present 1b-1 implementation does not reserve the listing or items on acceptance, so avoid other offers, edits or trades involving these two test items during this check.

1. After the approved backend restart and app reload, sign in as seller A. In **My Items**, add or select one free item, A. Expected: A appears in seller A's inventory.
2. In **Marketplace**, create a **Trade** listing, choose item A under **Choose from your inventory**, enter the requested item and required listing details, then submit. Expected: an active listing for A appears; it is linked to A.
3. Sign in as buyer B on a second device or separate browser session. In **My Items**, add or select a different free item, B. Expected: B appears in buyer B's inventory.
4. Open A's listing, choose **Make Offer → Trade**, describe B, choose its condition and select B under **Select Item from Inventory**, then submit. Expected: buyer B sees a pending sent offer and seller A sees a pending received offer.
5. As seller A, open **Offers → Received**, open the offer and accept it. Expected: the offer displays **Awaiting Confirmation**; no item has moved yet.
6. As either party, open the offer and choose **Confirm Deal** or **Confirm Transfer**, then confirm in the dialog. Expected: that party shows confirmed; the other still needs to confirm; both inventory items remain with their original owners.
7. As the other party, refresh/open the offer and confirm. Expected: the offer becomes **Completed** and its linked listing becomes sold. The completion message reports the exchange completed.
8. Open **My Items** as each account, allowing the screen to refresh. Expected: seller A now sees B and no longer sees A; buyer B sees A and no longer sees B. If the first account remains open, leave and return to My Items to trigger its refresh. If either result differs, stop and record the error/status rather than repeating the exchange blindly.
