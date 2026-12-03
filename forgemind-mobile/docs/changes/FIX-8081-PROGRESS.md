# FIX-8081-READY Progress

## F0: WHICH CODE DOES 8081 SERVE? ✓

**Branch:** task/wig-template  
**HEAD:** bcc812e (docs(wigs): record WIG-APP-WIRING delivery and limitations)  
**Port 8081:** NOT IN USE (available)  
**Port 5055:** NOT IN USE (available)  

**Conclusion:** No Expo process running on 8081. Port is available for fresh start. This repo on task/wig-template is ready to serve.

**Unrelated dirty files preserved:**
- Deleted: tools/diag_offshoulder.mjs
- Untracked: tools/diag1/, tools/diag2/, various evidence files
- AI repo: ai_config.json, src/api.py, src/transcriber.py (modified, preserved)

---

## F1: EXTRACTION URL FIX ✓ (CORRECTED TO PORT 5000)

**Changes:**
- ReferenceExtractionService.ts: localhost:**5000** fallback for web, platform-aware error messages
- .env created with localhost:5000 (gitignored)
- .env.example updated to 5000
- scripts/dev-start.ps1: web mode (auto-start service) and phone mode (detect LAN IP + Expo --lan)
- scripts/dev-start.config.json: port 5000
- package.json: npm scripts dev:web and dev:phone

**Discovery:** Service runs on **port 5000**, not 5055 as initially assumed.

## F2: VERIFY ON 8081, WEB — PARTIAL ⚠️

**Expo:** Running on 8081, bundle complete (HTTP 200)  
**Service:** Port 5000, health check OK (HTTP 200)  
**Reference extraction:** NOT TESTED (manual browser test required)

**Next:** User opens http://localhost:8081, tests Reference extraction, then F3 wigs
