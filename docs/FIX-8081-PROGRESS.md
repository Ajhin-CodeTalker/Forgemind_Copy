# FIX-8081-PARSE Progress

**Task**: Fix "Unreadable analysis response" error on reference extraction

**Branch**: task/wig-template @ 453dbf6 (+ new commits)

---

## P0: RECON ✓

**File**: `docs/evidence/fix-8081-parse/P0-RECON.md`

Found error source: `forgemind-mobile/src/utils/referenceReviews.ts:10`

Validation rule: `!['pose', 'fallback'].includes(result.method)`

Service outputs: `method='segmentation'` (forgemind-ai/src/reference_extraction.py:154) when SegFormer model succeeds.

**ROOT CAUSE**: Contract mismatch. Service added 'segmentation' method; app never updated.

## P1: REPRODUCE ✓

**File**: `docs/evidence/fix-8081-parse/P1-REPRODUCE.md`

Captured real Inosuke response: `docs/evidence/fix-8081-parse/response-inosuke.json`

Response: schema_version=1, mode='full', method='segmentation', 6 components, 0 top-level warnings.

Node test (`forgemind-mobile/test-parse-response.mjs`): **FAILED at method validation**.

All other fields valid.

## P2: FIX ✓

**File**: `docs/evidence/fix-8081-parse/P2-FIX.md`

**Change**: Added 'segmentation' to method validator (line 10).

**Before**: `!['pose', 'fallback'].includes(result.method)`  
**After**: `!['pose', 'segmentation', 'fallback'].includes(result.method)`

**Test**: Node test now passes ✅

**Unit tests**: `forgemind-mobile/__tests__/referenceValidation.test.ts` (12 test cases)

**Commit**: 992815b "fix(reference): accept method=segmentation from service"

Validation still strict: wrong schema_version, invalid zones, malformed colors, etc. still rejected.

## P3: VERIFY LIVE - BLOCKED

**Status**: Old Metro (PID 20788) from user's arise still running on 8081. Cannot kill (access denied, needs admin).

New code committed but Metro serves old bundle.

**Options**:
1. Browser hard refresh MAY pick up new code
2. User must restart arise (admin) to load new validation

**NOT RUN**: Browser verification waiting for user action.

## P4: ARISE FIXES ✓ (a,b,c DONE; d NOT APPLIED)

**a) Metro wait**: Changed to 180s with progress messages at 30s intervals.

**b) LAN instructions**: When Tailscale not signed in, show LAN IP + Wi-Fi instructions instead of blank URLs.

**c) Firewall rules**: Documented in `docs/ARISE-TROUBLESHOOTING.md`. Commands for LAN ports (3000, 5055, 8081 with RemoteAddress LocalSubnet, Profile Private). **NOT APPLIED** (admin required).

**d) Check-services health**: Already uses port-check for Flask (api.py has no /health endpoint). No change needed.

**Commit**: 453dbf6 "fix(arise): Metro wait 180s + LAN instructions"

**Docs commit**: PENDING (docs/ARISE-TROUBLESHOOTING.md outside forgemind-mobile repo)

## P5-P10: NOT RUN

Blocked on P3 browser verification.

---

## Next Steps

**USER ACTION NEEDED**:

1. **Test in browser** at http://localhost:8081:
   - Hard refresh (Ctrl+Shift+R)
   - Upload Inosuke reference image
   - Should show 6 component cards, NO "Analysis failed"
   - Screenshot evidence to `docs/evidence/fix-8081-parse/`

2. **If still fails**: Restart arise (admin):
   ```powershell
   cd forgemind-mobile\scripts
   .\stop-all.ps1
   .\start-all.ps1
   ```

3. **Apply firewall rules** (admin PowerShell, one time):
   ```powershell
   New-NetFirewallRule -DisplayName "ForgeMind-Backend-3000-LAN" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow -RemoteAddress LocalSubnet -Profile Private
   New-NetFirewallRule -DisplayName "ForgeMind-Extraction-5055-LAN" -Direction Inbound -LocalPort 5055 -Protocol TCP -Action Allow -RemoteAddress LocalSubnet -Profile Private
   New-NetFirewallRule -DisplayName "ForgeMind-Metro-8081-LAN" -Direction Inbound -LocalPort 8081 -Protocol TCP -Action Allow -RemoteAddress LocalSubnet -Profile Private
   ```

**AGENT RESUME**: After user confirms P3 PASS, continue with P5-P10 (phone code path analysis, tester docs, web checklist, phone testing, regressions, CHANGELOG, final report).
