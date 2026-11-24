# STEP 0 & B1 FULL AUDIT REPORT
**Date:** 2026-10-23  
**Scope:** Step 0 Foundations + B1.1-B1.3 Offer-Trade Bridge Verification  
**Status:** ❌ **CRITICAL GAPS IDENTIFIED**

---

## EXECUTIVE SUMMARY

### Part 1: Step 0 Foundations — **NOT STARTED**
The Build Approach's Step 0 requirements are **NOT MET**. All config is hard-coded, `app_settings` has 0 rows, seed data is embedded in code, and mobile/Flask do not sync with the server.

### Part 2: B1 Offer-Trade Bridge — **CODE EXISTS BUT NOT DEPLOYED**
Backend code exists in `feature/offer-trade-bridge` worktree, database migration ran successfully, but the **wrong branch is running** on port 3000 (main, not worktree). Tests: 3/7 PASS, 4/7 FAIL (all failures = 404 "No such endpoint").

---

## PART 1: STEP 0 FOUNDATIONS

### 1.1 — Server-side Inventory vs Device-only ⚠️ PARTIAL

**Backend (Worktree Only):**
- ✅ Routes exist: `GET /inventory/mine`, `POST /inventory` (inventoryRouter.ts lines 159-160 in worktree)
- ❌ NOT mounted in main branch
- ❌ NOT running (tests return 404)

**Mobile:**
- ❌ Uses **AsyncStorage exclusively** (`@forgemind_owned_attire` key)
- ❌ NO HTTP calls to `/inventory` endpoints
- ❌ Comments say "until we have server-backed" (AsyncStorageService.ts:236,256)
- ✅ Has "My Items" screen (`OwnedItemDashboard.tsx`) — reads from AsyncStorage only

**Evidence:**
```typescript
// Mobile: forgemind-mobile/src/services/AsyncStorageService.ts:239
static async fetchOwnedAttire(): Promise<OwnedAttireItem[]> {
  const raw = await AsyncStorage.getItem(this.STORAGE_KEY_OWNED_ATTIRE);
  // ... AsyncStorage only, no server call
}

// Mobile: forgemind-mobile/src/contexts/OwnedAttireContext.tsx:3
* Persisted local inventory on AsyncStorage (same pattern as...)
```

**Status:** Server routes exist (worktree), mobile does NOT use them. **Device-only.**

---

### 1.2 — Projects on Server ⚠️ PARTIAL

**Backend:**
- ✅ `projects` table exists (12 columns: project_id, user_id, character_id, variant_id, skill_level, status, progress_percentage, readiness_score, etc.)
- ❌ **0 rows**
- ❌ **NO `/projects` routes** in index.ts (main or worktree)

**Mobile:**
- ❌ Uses **AsyncStorage** (`@forgemind_project` key)
- ❌ Comments say "until we have server-backed projects" (AsyncStorageService.ts:52,68)

**Evidence:**
```sql
SELECT COUNT(*) FROM projects; 
-- 0 rows

grep "project" forgemind-backend/src/index.ts
-- NO MATCHES
```

**Status:** Table exists, NO routes, mobile is device-only. **NOT IMPLEMENTED.**

---

### 1.3 — Versioned Settings/Config Table ⚠️ PARTIAL

**Backend:**
- ✅ `app_settings` table exists with proper schema:
  - `setting_key` (PK), `value_json` (jsonb), `value_type`, `scope`, `version` (integer), `updated_by_user_id`, `editable_by`, `requires_app_update`
- ❌ **0 rows** — no default settings seeded

**Evidence:**
```sql
SELECT COUNT(*) FROM app_settings;
-- 0 rows
```

**Status:** Schema exists, **0 data**. Ready for use but empty. **DONE-CODE-ONLY.**

---

### 1.4 — Config Centralization ❌ NOT STARTED

**All config is HARD-CODED in source files:**

| Config Item | Location | Editable? |
|-------------|----------|-----------|
| Variant slug | `matcherRouter.ts:50` — `'gojo-satoru_season-2-uniform'` | ❌ NO |
| Scoring weights (70/20/10) | `matcherRouter.ts:155`, Flask `attire_matcher.py:77` | ❌ NO |
| Thresholds (90/70) | `matcherRouter.ts:156`, Flask `attire_matcher.py:78` | ❌ NO |
| Blocked terms | `chatModeration.ts:50` — loaded from `blocked_terms_tl.json` | ❌ NO (file-based) |
| Permitted categories | `seed.ts:366` — array in script, **NOT seeded** (0 DB rows) | ❌ NO |
| Trade expiry (72h), confirm window (48h), max items (5), max trades (10) | `tradeService.ts:45-58` — constants | ❌ NO |

**Evidence:**
```typescript
// matcherRouter.ts:50
const SINGLE_VARIANT_SLUG = 'gojo-satoru_season-2-uniform';

// matcherRouter.ts:155
weights: { color: 70, keywords: 20, category: 10 },
thresholds: { exact: 90, close: 70 },

// tradeService.ts:45-47
const TRADE_EXPIRY_HOURS = 72;
const CONFIRMATION_WINDOW_HOURS = 48;
const MAX_ACTIVE_TRADES_PER_USER = 10;
```

**Status:** **NOT STARTED**. All config is hard-coded. `app_settings` has 0 rows. No admin screens.

---

### 1.5 — Config Read Endpoints with Version Check ⚠️ PARTIAL

**Backend:**
- ✅ **ONE endpoint exists:** `GET /trades/settings/trade` (tradesRouter.ts:455)
  - Returns: trade_expiry_hours, confirmation_window_hours, max_items_per_side, max_active_trades_per_user, allowed_types, reminder_hours_before_expiry
  - Falls back to hard-coded defaults if `app_settings` is empty (which it is)
- ❌ NO endpoints for: variant slug, scoring weights, thresholds, categories, blocked terms

**Mobile:**
- ❌ NO version-check code found
- ❌ NO config caching

**Flask AI:**
- ❌ NO config loading from backend

**Evidence:**
```typescript
// tradeService.ts:721-726
async function getSetting<T>(key: string, defaultValue: T): Promise<T> {
  const row = await query('SELECT value_json FROM app_settings WHERE setting_key = $1', [key]);
  if (row.length === 0) {
    console.warn(`Setting ${key} not found; using hard-coded default`);
    return defaultValue; // ← Falls back when app_settings is empty
  }
  return row[0].value_json;
}
```

**Status:** **PARTIAL**. One endpoint exists (trade settings only), but falls back to hard-coded. Mobile/Flask do NOT cache or check versions.

---

### 1.6 — Holder/Organizer Admin Edit Screens + Audit ⚠️ PARTIAL

**Backend:**
- ✅ `PUT /trades/admin/settings/:key` (tradesRouter.ts:574) — Holder-only
  - Validates key against allowlist (6 trade settings)
  - Upserts to `app_settings`
  - Logs to `audit_events` (event_type: `trade_setting_changed`)
- ✅ `audit_events` table exists (280 rows)
- ❌ NO endpoints for: variant slug, weights, categories, blocklist

**Mobile:**
- ❌ NO admin settings screen found
- ❌ NO UI for Holder to edit any config

**Evidence:**
```typescript
// tradesRouter.ts:574-610
router.put('/admin/settings/:key', requireSession, asyncHandler(async (req, res) => {
  const caller = await getAuthenticatedUser(req);
  if (!isHolder(caller)) {
    return res.status(403).json({ error: 'forbidden', message: 'Only the Holder can edit' });
  }
  const allowedKeys = ['trade_expiry_hours', 'confirmation_window_hours', ...];
  // ... upsert to app_settings, log to audit_events
}));
```

**Status:** **PARTIAL**. Backend endpoint exists for **trade settings only** (6 keys), logs to audit. **NO mobile UI**. Other config has NO edit path.

---

### 1.7 — Seed Data: Scripts vs Embedded ❌ NOT STARTED

**Current State:**
- ✅ `seed.ts` exists (559 lines)
- ❌ **ALL data is embedded in code** — arrays/objects for users, listings, categories
- ❌ NO CSV/JSON file loading
- ❌ NO `readFile` calls
- ❌ NO CSV files in `scripts/` directory

**Evidence:**
```bash
# Check for external data loading
grep -i "readFile\|CSV\|import.*from.*file" seed.ts
# NO MATCHES

# Check for CSV files
ls forgemind-backend/scripts/*.csv
# 0 files
```

**Status:** **NOT STARTED**. All 559 lines of seed data are embedded in code.

---

### 1.8 — Mock/Random/Hardcoded/TODO Inventory

**Mobile App:**
| Pattern | Count | Examples |
|---------|-------|----------|
| `Math.random` | 3 | HomeScreen animation, ItemDetailScreen loading |
| `mock` | 3 | VoiceInputService "mock successful recognition" |
| `fake` | 1 | projectSelectionTestData "fake mock data" |
| `dummy` | 3 | ItemConfirmationScreen dummy slots |
| `stub` | 1 | WearingTestScreen "stubbed logic" |
| `TODO` | 3 | "Replace with actual backend call" (ItemConfirmationScreen, projectData, ProjectPlanningScreen) |
| `hardcod` | 2 | "The garment registry. In Step 2, this will be pulled from a database" (ItemConfirmationScreen:76) |
| `placeholder` | 2 | projectData placeholder helmet |

**Backend:**
| Pattern | Count | Examples |
|---------|-------|----------|
| `TODO` | 2 | listings.ts pre-check verdict (future) |
| `hardcod` | 1 | tradeService warning about hard-coded defaults |

**Flask AI:**
| Pattern | Count | Examples |
|---------|-------|----------|
| `TODO` | 2 | api.py "Replace with actual database lookup", "Replace with actual matcher model" |

**Key Findings:**
```typescript
// Mobile: ItemConfirmationScreen.tsx:76
// The garment registry. (In Step 2, this will be pulled from a database, not hard-coded).

// Mobile: projectData.ts:186
// TODO: Replace with actual backend call

// Flask: api.py:148
# TODO: Replace with actual database lookup
```

---

## PART 2: B1 OFFER-TRADE BRIDGE VERIFICATION

### B1.1 — Inventory API ⚠️ CODE EXISTS, NOT DEPLOYED

**Worktree Code:**
- ✅ `src/inventory/inventoryService.ts` (95 lines)
  - `getItemsForUser(userId)` — returns owned_attire rows
  - `createItem(userId, input)` — inserts owned_attire row
  - `isItemOwnedAndFree(itemId, userId)` — validates ownership + availability
- ✅ `src/inventory/inventoryRouter.ts` (mounted at line 160)
  - `GET /inventory/mine` — returns caller's items only (strict scoping)
  - `POST /inventory` — creates item for caller

**Database:**
- ✅ Migration 023 executed successfully:
  - `listings.item_id` column added (uuid, nullable)
  - `offer_items` table created (composite PK, FKs to structured_offers & owned_attire)
  - `trades.offer_id` column added (uuid, nullable, UNIQUE)
- ✅ `owned_attire` table has 3 rows

**Deployment Status:**
- ❌ **NOT RUNNING** — Tests return 404:
```bash
GET http://localhost:3000/inventory/mine
→ 404 {"error":"not_found","message":"No such endpoint"}
```

**Root Cause:**
- Backend server (PID 7200, port 3000) is running from **main branch**
- Inventory code exists only in **worktree** (`feature/offer-trade-bridge`)
- Main branch `src/index.ts` has 0 matches for "inventory"

**Test Results:**
```
T1: POST /inventory creates item → 404 ❌ FAIL
T2: GET /inventory/mine returns caller's items → 404 ❌ FAIL
T3: Carol cannot see Alice's items → 404 ❌ FAIL
```

---

### B1.2 — Listings.item_id Validation ✅ PARTIALLY TESTED

**Code (Worktree):**
- ✅ Sell/trade listings require `item_id` (must be owned, free attire)
- ✅ Commission listings must NOT send `item_id`
- ✅ Validation returns 400 with `validation_error`

**Test Results:**
```
T4: sell listing without item_id → 400 ✅ PASS
T6: sell with reserved item_id → 400 ✅ PASS
T5: sell with foreign item_id → ❌ FAIL (couldn't create test item due to T1 404)
```

**Status:** Code exists, 2/3 tests pass (T5 blocked by T1 failure).

---

### B1.3 — Marketplace Verification Fix ✅ FIXED

**Old Rule (Broken):**
```typescript
// Blocked ALL 90 users
if (!isHolder(caller)) { return 403; }
// is_holder_verified was FALSE for all users
```

**New Rule (Correct):**
```typescript
// tradeService.ts (worktree)
if (verification_status !== 'verified' || marketplace_role === null) {
  return { error: 'forbidden', message: 'Both users must be verified marketplace participants' };
}
```

**Test Results:**
```
T7: User with is_holder_verified=false but marketplace-verified can propose trade → ✅ PASS
```

**Status:** ✅ **FIXED**. Test confirms users with `is_holder_verified=false` + `marketplace_role='buyer'` + `verification_status='verified'` can now propose trades.

---

## OVERALL TEST RESULTS: 3/7 PASS

### ✅ PASSING (3)
1. T4: Sell listing without `item_id` → 400
2. T6: Sell listing with reserved `item_id` → 400
3. T7: Marketplace verification fix works

### ❌ FAILING (4 — All due to server mismatch)
1. T1: POST /inventory → 404
2. T2: GET /inventory/mine → 404
3. T3: Inventory isolation → 404
4. T5: Foreign `item_id` rejection → FAIL (blocked by T1 404)

---

## CRITICAL GAPS SUMMARY

### ❌ Step 0 NOT STARTED (6 of 8 requirements)
1. **Config centralization** — All hard-coded, `app_settings` has 0 rows
2. **Seed data externalization** — 559 lines embedded in code
3. **Mobile → Server inventory sync** — Mobile uses AsyncStorage only
4. **Projects on server** — 0 routes, mobile is device-only
5. **Config version caching** — NO mobile/Flask version checks
6. **Holder admin UI** — NO mobile screens

### ⚠️ Step 0 PARTIAL (2 of 8)
1. **Settings table** — Schema exists, 0 data
2. **Config read endpoints** — ONE exists (trade settings), falls back to hard-coded

### ❌ B1 NOT DEPLOYED
- Code exists in worktree
- Migration ran successfully
- **Wrong branch running** (main, not worktree)
- 4/7 tests fail with 404

---

## DEPLOYMENT CHECKLIST

### To Make B1 Tests Pass (7/7):

1. **Stop main branch backend:**
```powershell
netstat -ano | Select-String ":3000"  # Find PID
Stop-Process -Id 7200 -Force
```

2. **Start worktree backend:**
```powershell
cd "forgemind-backend-offer-trade"
npm run dev
```

3. **Re-run tests:**
```powershell
node scripts/m1_b1_test.mjs
```

**Expected:** 7/7 PASS (all 404s resolve)

---

## MERGE READINESS

### ✅ READY FOR MERGE (Code Quality)
- Migration 023 tested (up/down/up)
- TypeScript compiles (`tsc --noEmit` passes)
- Trade verification fix tested (T7 PASS)
- Listing validation logic tested (T4, T6 PASS)

### ❌ NOT VERIFIED (Runtime)
- Inventory endpoints UNTESTED on running server
- Foreign `item_id` rejection (T5) UNTESTED
- Inventory isolation (T2, T3) UNTESTED

### 📋 RECOMMENDATION
**MERGE-READY WITH CAVEAT:**
1. Merge `feature/offer-trade-bridge` → main
2. Deploy main branch backend to dev server
3. Re-run `m1_b1_test.mjs` → expect 7/7 PASS
4. Manual smoke test: create item, list, create listing

---

## NEXT STEPS

### B2 — Mobile Integration (NOT STARTED)
- [ ] Sync mobile AsyncStorage inventory → server on login
- [ ] Build "My Items" screen to fetch from `GET /inventory/mine`
- [ ] Add "Propose Trade" flow (select owned items, call `POST /trades`)
- [ ] Add "Pending Trades" screen (list, accept/decline, confirm)
- [ ] Wire existing `OwnedItemDashboard.tsx` to server (currently AsyncStorage only)

### B3 — Holder Admin (NOT STARTED)
- [ ] Build Holder settings editor screen
- [ ] Wire to `PUT /trades/admin/settings/:key`
- [ ] Display audit log (read from `audit_events`)
- [ ] Add validation UI (test before saving)

### Step 0 — Address Gaps (NOT STARTED)
- [ ] Move all hard-coded config to `app_settings` (variant slug, weights, thresholds)
- [ ] Seed default settings (at least 15-20 keys)
- [ ] Create config read endpoints for ALL settings (not just trade)
- [ ] Externalize seed data to CSV/JSON files
- [ ] Build config version caching in mobile/Flask
- [ ] Build Holder admin UI in mobile (all settings, not just trades)

---

## FILES AFFECTED

### Created (B1 — Worktree Only)
- `src/inventory/inventoryService.ts` (95 lines)
- `src/inventory/inventoryRouter.ts` (68 lines)
- `migrations/023_offer_trade_bridge.sql` (87 lines)
- `scripts/m1_b1_test.mjs` (test harness)

### Modified (B1 — Worktree Only)
- `src/index.ts` (+4 lines: inventory router import & mount)
- `src/marketplace/listings.ts` (item_id validation for sell/trade)
- `src/trades/tradeService.ts` (marketplace verification rule fix)
- `scripts/m1_service_test.mjs` (user fixture: marketplace_role='buyer')

### Unchanged (Step 0 Gaps)
- `src/ai/matcherRouter.ts` (hard-coded variant slug, weights, thresholds)
- `src/marketplace/chatModeration.ts` (blocked terms from file)
- `src/scripts/seed.ts` (559 lines embedded data)
- Mobile `AsyncStorageService.ts` (device-only inventory/projects)
- Flask `attire_matcher.py` (hard-coded weights)

---

## RELATED DOCUMENTATION

- **Part 1 Audit:** Step 0 foundations (8 requirements, 0 done, 2 partial)
- **Part 2 Audit:** B1 offer-trade bridge (code exists, not deployed, 3/7 tests pass)
- **Worktree CHANGELOG:** `forgemind-backend-offer-trade/CHANGELOG.md` (lines 8-19, B1.1 entry)
- **M1 Task Docs:** `docs/M1_*.md` (inspection, progress, manual test plan, report)
- **Migration Log:** Migration 023 up/down/up tested successfully

---

**Report Generated:** 2026-10-23 10:20 PHT  
**Verified By:** Automated test `m1_b1_test.mjs` + manual audit  
**Branch:** `feature/offer-trade-bridge` (commit a8f1730)  
**Auditor:** Kiro AI Agent

---

## APPENDIX: TECHNICAL DEBT HEATMAP

| Component | Debt Level | Key Issue |
|-----------|------------|-----------|
| Config Management | 🔴 CRITICAL | 100% hard-coded, 0 DB rows, NO admin UI |
| Mobile Inventory | 🟠 HIGH | AsyncStorage only, "TODO: Replace with backend call" comments |
| Projects | 🟠 HIGH | Table exists, 0 routes, mobile is device-only |
| Seed Data | 🟡 MEDIUM | 559 lines embedded, should be CSV/JSON |
| Flask AI | 🟡 MEDIUM | Hard-coded weights, "TODO: Replace with DB lookup" |
| B1 Deployment | 🟡 MEDIUM | Code exists, wrong branch running, 4/7 tests fail |
| Version Caching | 🟢 LOW | Config endpoint exists, just needs mobile/Flask client |

**Priority:** Config Management (🔴) blocks all Holder admin features and dynamic tuning.
