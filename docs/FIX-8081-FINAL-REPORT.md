# FIX-8081-STACK Final Report

**Task**: Make everything in consolidated report work on http://localhost:8081 (web AND phone)  
**Branch**: task/wig-template  
**Status**: INCOMPLETE - blocked at S3  
**Commits**: 2 new (port fix, arise extensions)

---

## Summary

**COMPLETED**:
- S0: Read-only recon ✓
- S1: Fixed app port (5000→5055 reversion) ✓
- S2: Extended arise scripts ✓

**BLOCKED**: S3-S8 require arise to run with admin rights. User canceled elevation.

---

## Port Table (when arise succeeds)

| Port | Program | Purpose | Health Check |
|------|---------|---------|--------------|
| 3000 | forgemind-backend (npm run dev) | Express API, database | GET /health |
| 5000 | forgemind-ai api.py | Main AI service | Port listen only |
| 5055 | forgemind-ai reference_api.py | Reference extraction | GET /api/health |
| 8081 | Metro (npx expo start) | Expo dev server | Port 8081 responds |

**All ports FREE** when last checked (no services running).

---

## What Was Done

### Commit 5785572: Port Fix
Reverted previous agent's wrong 5000→5055 changes in:
- ReferenceExtractionService.ts (fallback + error hints)
- .env.example (docs for web/phone)
- .env (user's local file, gitignored)

### Commit [HEAD]: Arise Extensions
**start-all.ps1**:
- Backend: `npm run dev` (ts-node src), not `npm start` (dist was 3 days stale)
- Start reference_api.py with EXTRACTION_PORT=5055, hidden, logs/extraction-*.log
- Port cleanup: added 5055
- Health checks: retry loops (backend 120s, extraction 180s, Metro 120s) not fixed 15s
- Flask: port check only (api.py has no /health)

**check-services.ps1**: added 5055 checks, extraction firewall rule check  
**stop-all.ps1**: added 5055 to cleanup  
**dev-start.ps1**: retired (prints "Use arise", exits 0)  
**package.json**: dev:web/dev:phone retired (echo message)

**Firewall rule NOT APPLIED** (manual command below).

---

## What Was NOT Done

### S3: Cold-Start Proof - NOT RUN
Cannot run arise without admin. Need to verify:
- All 4 services start correctly
- http://localhost:8081 serves web app
- Reference extraction reachable at :5055 from browser
- No CORS errors, no connection refused

### S4: Web Checklist - NOT RUN
Wigs (template/bob/long_straight, recolor, sway, two_tone, spiky/ponytail blocked, fallback),
garments (16 ready load, 16 blocked fallback), samples (Luck/D.MON/Anya/jacket/Inosuke),
target look, reference components + Luck fixtures.

### S5: Phone - NOT RUN

### S6: Tester Documents - NOT RUN
- TEST-REPORT-8081.md
- PHONE-TEST-CHECKLIST.md
- ARISE-TROUBLESHOOTING.md

### S7: Regressions - NOT RUN

### S8: Docs + Commits - NOT RUN
CHANGELOG, FORGE-WIGS-D-REPORT.md

---

## Blocker Details

User must:

1. **Create firewall rule** (admin PowerShell):
   ```powershell
   New-NetFirewallRule -DisplayName ForgeMind-Extraction-5055 -Direction Inbound -LocalPort 5055 -Protocol TCP -Action Allow -RemoteAddress 100.64.0.0/10 -Profile Any
   ```

2. **Run arise** (admin):
   ```powershell
   cd forgemind-mobile
   .\scripts\start-all.ps1
   ```
   Wait for 4 health checks to pass.

3. **Verify** http://localhost:8081 in Chrome:
   - Reference review uploads Inosuke image
   - Request goes to :5055, HTTP 200, components appear
   - No CORS or port errors

Then resume S4-S8.

---

## Git State

**Branch**: task/wig-template  
**HEAD**: [2 commits ahead of 390d664]  
**Backend uncommitted** (preserved): .env.example, src/index.ts, docs/evidence/, scripts/verify-preview-cors.mjs  
**forgemind-ai uncommitted** (preserved): ai_config.json, src/api.py, src/transcriber.py, garment_catalog/, docs/evidence/audit-review/

---

## Evidence Files

- docs/evidence/fix-8081/ports.json
- docs/FIX-8081-PROGRESS.md (S0-S2 details)
- docs/FIX-8081-HANDOFF.md (resume instructions)

---

**Tester Documents Location** (when done): docs/TEST-REPORT-8081.md, docs/PHONE-TEST-CHECKLIST.md, docs/ARISE-TROUBLESHOOTING.md
