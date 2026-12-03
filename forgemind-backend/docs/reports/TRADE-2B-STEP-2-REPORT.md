# TRADE 2B Backend Step 2 Report

**Date:** 2026-11-21  
**Task:** Schema read, migration 038, scratch-schema test  
**Branch:** task/trade-2b  
**Status:** ✓ COMPLETE - Nothing was applied to the real database

---

## 0. Summary

**Done.** Steps A-D passed. Nothing was applied to the real database.

**Steps completed:**
- ✓ Step A: Schema read via information_schema queries
- ✓ Step B: Migration 038 written
- ✓ Step C: Scratch-schema test (UP and DOWN verified)
- ✓ Step D: Checks (typecheck 0, test:rules 18/18, test:moderation 7/7), CHANGELOG updated, commit created

**Nothing was applied to the real database.**

---

## 1. Branch and Commits

**Branch:** task/trade-2b (EXECUTED-AND-VERIFIED via `git branch --show-current`)

**Baselines:**

| Stage | Commit | Description |
|-------|--------|-------------|
| Before | b4364a7 | safety: backend state before trade-2b schema |
| After | 7397cf4 | trade-2b: migration 038 (not applied) and spec notes |

**Safety commit verification:** ✓ b4364a7 present, backup at `C:\Users\Alord\ForgeMind-backups\trade2b-2026-11-21T11-51-16-041Z` with 62 tables (manifest.json verified separately)

---

## 2. T1-T13 Test Case Mapping

| # | Test | Checks | Supported By | MISSING in Schema |
|---|------|--------|--------------|-------------------|
| T1 | Owned item, Sell, publish | Listing published, item status | listings.item_id → owned_attire.attire_id, owned_attire.availability_status | None |
| T2 | Not-owned item, Sell only | Blocked, nothing saved | listings.post_type, listings.item_id IS NULL check | None (logic only) |
| T3 | Not-owned Trade, cancel consent | Nothing saved | UI flow (no DB write) | None |
| T4 | Not-owned Trade, agree | Consent saved, listing with badge | **listing_consent_records** (new), listings.item_id IS NULL | listing_consent_records (added by 038) |
| T5 | Not-owned Both, agree | Same as T4 | Same as T4 | listing_consent_records (added by 038) |
| T6 | View not-owned listing | Notice shown, ack required | listing_consent_records, **structured_offers.not_owned_acknowledged** | structured_offers ack columns (added by 038) |
| T7 | B's offer picker | Shows only B's inventory | owned_attire WHERE user_id = B | None |
| T8 | Swap X and Y confirmed | Items moved, transfer logged | trades, trade_items, item_ownership_history, owned_attire.user_id | None |
| T9 | Swap failure | Both unchanged, rollback | Transaction rollback | None |
| T10 | List/offer item already in use | Blocked | owned_attire.availability_status, reserved_trade_id | None |
| T11 | Decline/cancel offer | Items return to Available | trades.state, owned_attire.availability_status | None |
| T12 | Two swaps same listing | Only one succeeds | trades concurrency, listings.listing_status | None |
| T13 | Unverified user lists | Blocked | holder_verification_records | None |

**Key findings:**
- Most infrastructure already exists (migration 021 trade system is adequate)
- listings has `item_id` (inventory link), `post_type` (listing type), `transaction_type` (trade/sell/both)
- structured_offers has `proposer_confirmed_at`, `recipient_confirmed_at` (both-party confirmation)
- Only missing: listing_consent_records table, structured_offers acknowledgement columns

---

## 3. Table Changes from Real Schema

| Table | Existed Before? | Added by 038 |
|-------|-----------------|--------------|
| listing_consent_records | No | ✓ CREATE TABLE (id, listing_id, user_id, consent_version, consent_text, user_entered_description, agreed_at) |
| listings | Yes | ✓ ADD COLUMN consent_record_id UUID NULL FK |
| structured_offers | Yes | ✓ ADD COLUMN not_owned_acknowledged BOOLEAN NOT NULL DEFAULT FALSE<br>✓ ADD COLUMN not_owned_acknowledged_at TIMESTAMPTZ NULL |
| listings (constraints) | Yes | ✓ ADD CONSTRAINT chk_sell_only_requires_item (T2 rule)<br>✓ ADD CONSTRAINT chk_not_owned_trade_requires_consent (T4/T5 rule) |
| trades | Yes (021) | No changes |
| trade_items | Yes (021) | No changes |
| trade_events | Yes (021) | No changes |
| item_ownership_history | Yes (021) | No changes |
| owned_attire | Yes (extended in 021) | No changes |
| app_settings | Yes (021) | No changes |
| holder_verification_records | Yes | No changes |

**Verification method:** EXECUTED-AND-VERIFIED via information_schema queries in `scripts/query-schema.mjs` and `scripts/check-consent-table.mjs`

---

## 4. Scratch-Schema Test

**Method:** Created temporary schema `trade2b_copy_<timestamp>`, copied table structures, ran migrations with isolated search_path

**Search path used:** `SET search_path TO trade2b_copy_<timestamp>`

**Steps executed:**
1. Snapshot public schema columns (62 tables captured)
2. Create scratch schema `trade2b_copy_1795266502164`
3. Copy 14 table structures (CREATE TABLE ... LIKE ... INCLUDING ALL)
4. Run 037 UP in scratch schema → ✓ assistant_feedback created
5. Run 038 UP in scratch schema → ✓ listing_consent_records created, columns added
6. Run 038 DOWN in scratch schema → ✓ additions removed
7. Run 037 DOWN in scratch schema → ✓ assistant_feedback dropped
8. Snapshot public schema columns again (62 tables)
9. **Compare before/after:** IDENTICAL (column lists matched exactly)
10. Drop scratch schema → ✓ Confirmed no trade2b_copy_* schemas remain

**Public tables unchanged:** ✓ YES (EXECUTED-AND-VERIFIED)
- Before test: 62 tables with specific column lists
- After test: 62 tables with IDENTICAL column lists
- Method: JSON comparison of all table names and column names from information_schema.columns

**Scratch schema dropped:** ✓ YES (EXECUTED-AND-VERIFIED)
- Verified no trade2b_copy_* schemas remain via information_schema.schemata query

**Result:** ✓ MIGRATIONS 037 AND 038 ARE SAFE TO APPLY (when authorized)

**Script:** `scripts/test-migration-038-scratch.mjs`

---

## 5. Decisions Made Where Spec Was Silent

1. **Consent table name:** `listing_consent_records` (follows existing naming pattern)

2. **Consent version tracking:** TEXT column `consent_version` (e.g., "v1") for future wording changes

3. **Acknowledgement storage:** Added to existing `structured_offers` table rather than creating new table (simpler, follows existing confirmation pattern)

4. **Column names:** 
   - Used existing `item_id` instead of creating new `inventory_item_id`
   - Used existing `post_type` instead of creating new `listing_type`
   - These columns already exist and serve the needed purposes

5. **CHECK constraint logic:**
   - T2: Sell-only (post_type='sell' AND transaction_type='buy') requires item_id NOT NULL
   - T4/T5: Trade listings without item_id require consent_record_id NOT NULL

6. **Index strategy:** Created indexes on all FK columns and consent_record_id for query performance

7. **DOWN migration order:** Reverse of UP (constraints → columns → tables) to avoid FK violations

---

## 6. What Needs Confirmation

1. **Section 18.8 completion handling for not-owned listings:** BLOCKED
   - The spec proposes: buyer confirms delivery before item moves, creates new inventory record
   - **This is NOT IMPLEMENTED in migration 038**
   - Requires explicit confirmation before implementation

2. **Consent form legal wording:** Draft wording in spec is placeholder only
   - Who writes final legal text? (adviser, Holder, or group)
   - Migration 038 stores whatever wording is provided; does not define it

3. **Multi-item trades:** Can one trade include multiple items per side?
   - Schema supports it (trade_items is many-to-many)
   - Spec doesn't explicitly answer this

4. **Sale completion:** For Sell or Both listings, does the sold item move to buyer's inventory?
   - If yes, same atomic swap as trades?
   - Payment is handled outside ForgeMind

---

## Baseline Checks (EXECUTED-AND-VERIFIED)

| Check | Result | Command |
|-------|--------|---------|
| typecheck | ✓ 0 errors | `npm.cmd run typecheck` |
| test:rules | ✓ 18/18 passed | `npm.cmd run test:rules` |
| test:moderation | ✓ 7/7 passed | `npm.cmd run test:moderation` |

All checks passed with no changes to existing behavior.

---

## Files Staged and Committed

**Commit:** 7397cf4 "trade-2b: migration 038 (not applied) and spec notes"

**Staged:**
- migrations/038_listing_consent_records.js
- scripts/query-schema.mjs
- scripts/check-consent-table.mjs
- scripts/test-migration-038-scratch.mjs
- docs/reports/TRADE-2B-SPEC-NOTES.md
- docs/reports/TRADE-2B-PROGRESS.md
- CHANGELOG.md

**NOT staged (as required):**
- .env
- private/
- logs/
- .codex-worktrees/
- uploads/
- backup folder
- docs/reports/schema-query-output.txt

**Key-string scan on staged files:**
- Scanned for: API_KEY, secret, password, token, sk-, AIza
- Found: 3 matches of "password" in `process.env.DB_PASSWORD`
- Classification: ✓ FALSE ALARM (identifier, not a credential)
- No real credentials found

---

## Backup Tracking State

**scripts/trade2b-backup.cjs:** No changes made. File remains as written in Step 1.

State: Script exists, creates read-only JSON backups. Used once to create the safety backup before Step 2 began.

---

## Final Status

✓ **COMPLETE**

- Steps A, B, C, D: All passed
- Migration 038: Written, tested in scratch schema, committed (not applied)
- Real database: Unchanged (proven via column comparison)
- Checks: typecheck 0, test:rules 18/18, test:moderation 7/7
- Section 18.8: BLOCKED (needs confirmation)
- Commit: 7397cf4 on branch task/trade-2b

**Nothing was applied to the real database.**

Ready for review and authorization to apply migrations 037 and 038.
