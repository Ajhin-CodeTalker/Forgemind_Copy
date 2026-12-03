# AI-ENV-1 — 7 November 2026

EXECUTED-VERIFIED: backend and mobile were clean before this task; both now use branch `task/ai-env-1`. No push, merge, migration, schema change, or system-setting change was performed. The AI folder was read only: no backup was needed because nothing there was edited. Its existing environments and cached weights were reused.

## Current evidence

EXECUTED-VERIFIED follow-up: full offline regression results are recorded in `AI-ENV-1-CHECKS.md` with raw output in `AI-ENV-1-backend-offline.txt` and `AI-ENV-1-python-tests.txt`: backend baseline 437/437, supplemental identity/guard 21/21 and cleanup scenarios 2/2, Python 81/81. Mobile typecheck completed with 50 errors (exit 2), saved to `../forgemind-mobile/docs/baselines/tsc-2026-11-07.txt`. This does not claim a passing mobile typecheck. Model provenance/limits are in `LICENSE-REGISTER.md`; the backend `.env.example` contains setting names and comments with blank values only.

| Status | Observation |
| --- | --- |
| EXECUTED-VERIFIED | Node 24.19.0, npm 11.17.0, Python 3.14.7, backend TypeScript 5.9.3, mobile TypeScript 6.0.3, Expo 58.0.17 are installed. Both `npm.cmd ls --depth=0` commands succeeded; mobile also lists extraneous browser automation packages, which were left alone. |
| EXECUTED-VERIFIED | `.env` is ignored in both repos. Key values were never printed. Initially key and enabled flag were absent. After the user saved them locally, a fresh dotenv process confirmed both present/enabled. The existing server on port 3000 still reports both AI flags false; it has not reloaded the file. |
| EXECUTED-VERIFIED | `node scripts/check-ai-env-photo.mjs` sent only a generated 256×256 block figure to the existing backend route. Result: HTTP 503, `vlm_not_configured`. |
| EXECUTED-VERIFIED | After local credential setup, `node scripts/check-gemini-model.mjs` returned the real synthetic answer `OK` through the backend adapter on `gemini-3.5-flash`, in one attempt. The sandbox attempt failed generically; the authorized network-enabled execution passed. |
| EXECUTED-VERIFIED | `node scripts/check-ai-env-photo.mjs --isolated` mounts the existing production router on loopback without loading index.ts, DB or maintenance jobs. A diagnostic run observed provider HTTP 503 on all three attempts, followed by backend HTTP 503 `service_busy`. Only status codes were logged; provider error bodies were discarded. |
| UNVERIFIED | Successful hosted image analysis and the full app flow. Primary model text support is proven; image support is not. Candidate `gemini-3.6-flash` was not tested. The configuration's existing unconfirmed status was preserved because it is not image-verified. |
| EXECUTED-VERIFIED | Backend typecheck and all 12 offline Gemini adapter tests pass. These mock tests are not proof of a hosted answer. Mobile missing-configuration, busy and rate-limit message checks pass. |
| EXECUTED-VERIFIED | The database guard passed in the backend directory. A client with `default_transaction_read_only=on` returned `SELECT 1 = 1`. No other database command was run by this task. |
| EXECUTED-VERIFIED | Port 5055 is listening on `0.0.0.0`. Both `http://127.0.0.1:5055/api/health` and `http://192.168.254.168:5055/api/health` return all three models loaded. |
| EXECUTED-VERIFIED | Mobile `.env` sets `EXPO_PUBLIC_EXTRACTION_URL=http://localhost:5055`. The service uses that value directly. This is a phone addressing defect: localhost refers to the phone, not this PC. |
| UNVERIFIED | Reachability from another machine, firewall blocking, Wi-Fi isolation, or a successful phone request. No device tests were performed. |
| EXECUTED-VERIFIED | `.venv` passes `pip check`; `fetch_models.py --check-only` verifies every size and SHA-256 in `models.lock`. No weights were downloaded. |
| EXECUTED-VERIFIED | Runtime imports pass for Flask, CORS, NumPy, pandas, scikit-learn, SciPy, joblib, Pillow, torch, torchvision, transformers, MediaPipe, requests and openpyxl. No missing required runtime package was found. |

## Why the app says busy

EXECUTED-VERIFIED: `src/ai/photoRouter.ts` returns 503 `vlm_not_configured` when either the enabled flag or key is missing. Mobile previously translated every 503 to busy. The small mobile change now names missing configuration separately. The actual failing HTTP request above confirms this path in this session.

EXECUTED-VERIFIED: `geminiAdapter.ts` also returns busy on concurrent requests, ten total provider attempts per process, or exhausted 429/503 retries. The cap never resets in that process, and retries consume attempts. Tests confirm those behaviors. They were preserved because changing them is not necessary to diagnose this failure.

EXECUTED-VERIFIED: after credentials were saved, the isolated image test reproduced actual provider HTTP 503 three times. A fresh isolated process ruled out prior lifetime-cap exhaustion or concurrent application requests for that test. The provider's internal reason for those 503 responses is UNVERIFIED. Text inference nevertheless succeeded, satisfying the requested one-real-answer proof.

## Reproduce the environment from zero on this PC

UNVERIFIED: the following clean-install sequence has not been executed in a new environment. Installed versions and existing runtime artifacts were checked; a version inventory is not proof that upstream packages remain downloadable. Do not blindly use the existing AI requirements files: they conflict (for example torch 2.6.0 versus 2.15.0 and Pillow 11.1.0 versus 13.0.0). Use the captured environment instead.

UNVERIFIED: install Node 24.19.0 and Python 3.14.7 with their Windows installers if absent, then run these commands from the workspace root. `npm.cmd` avoids the PowerShell execution-policy block without changing policy. Backend install scripts are disabled here to prevent implicit actions; mobile's existing postinstall applies its checked-in patches.

```powershell
Set-Location .\forgemind-backend
npm.cmd ci --ignore-scripts
npm.cmd run typecheck
Set-Location ..\forgemind-mobile
npm.cmd ci
Set-Location ..
& 'C:\Users\Alord\AppData\Local\Python\pythoncore-3.14-64\python.exe' -m venv .\forgemind-ai\.venv
& .\forgemind-ai\.venv\Scripts\python.exe -m pip install -r .\forgemind-backend\docs\AI-ENV-1-python-freeze.txt
& .\forgemind-ai\.venv\Scripts\python.exe -m pip check
& .\forgemind-ai\.venv\Scripts\python.exe -B .\forgemind-ai\scripts\fetch_models.py
& .\forgemind-ai\.venv\Scripts\python.exe -B .\forgemind-ai\scripts\fetch_models.py --check-only
```

EXECUTED-VERIFIED: `AI-ENV-1-python-freeze.txt` records the existing `.venv` packages, including transitive dependencies. Backend and mobile package-lock files record their JS dependency trees. No Gemini SDK is needed: the backend uses Node's built-in fetch. No local Gemini weights or image-to-3D tools are loaded by this path.

EXECUTED-VERIFIED: the backend AGENTS.md required reading the full framework PDF. A temporary documentation tool, pypdf 7.0.0, was installed in workspace `.ai-env-tools` and all seven framework pages were read. This is not an AI runtime dependency. The existing environment already supplied all checked AI runtime packages, so none were reinstalled or upgraded. The user's new task scope and branch requirements superseded the older P-LIVE task scope in AGENTS.md. The mobile-required Expo v57 documentation was read before its code edit; no Expo package change was made.

EXECUTED-VERIFIED: extraction loads only these locked reference models from `forgemind-ai/models/reference`: MediaPipe pose_landmarker_lite float16/1, CLIP `openai/clip-vit-base-patch32` revision `3d74acf9a28c67741b2f4f2ea7635f0aaf6f0268`, and SegFormer `mattmdjaga/segformer_b2_clothes` revision `584abc1e1d260e23c0fc627c5217a09b2b461046`. `models.lock` supplies URLs, hashes and sizes; the existing fetch script verifies them. No additional planned framework models are needed.

EXECUTED-VERIFIED: `ai_config.json` selects rule-based attire matching and words-only screening. The optional learned matcher is not selected. Legacy photo/voice paths have provider fallbacks; `openai` is not installed in this environment. Installing it and claiming those optional hosted features work would require separate configuration and verification; neither is needed for Gemini.

UNVERIFIED: to start extraction on a clean setup, from the workspace root run:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\forgemind-mobile\tools\start-extraction.ps1
```

UNVERIFIED: this invokes the existing launcher in a child process; its execution-policy override applies only to that process. Do not run it while the current service owns port 5055. The launcher's bindHost is used for its port probe/display; `reference_api.py` actually binds `0.0.0.0`.

## Complete the hosted proof securely

EXECUTED-VERIFIED: the user saved `FORGEMIND_VLM_API_KEY` and `FORGEMIND_VLM_ENABLED=true` in the ignored backend `.env`; the following preflight passed. Never put the key in commands, chat, screenshots, or committed examples. From the backend directory:

```powershell
node scripts/check-gemini-model.mjs
```

EXECUTED-VERIFIED: this loaded `.env` and called the real backend Gemini adapter with the synthetic text “Reply with the single word OK.” It printed success metadata and the expected word, never arbitrary provider bodies or keys. This proves the backend adapter and primary model text inference. The HTTP photo flow remains UNVERIFIED for success.

EXECUTED-VERIFIED: the database-free HTTP diagnostic was run with:

```powershell
node scripts/check-ai-env-photo.mjs --isolated
```

EXECUTED-VERIFIED: this fresh process used the saved credentials and generated image, logged only provider HTTP status codes, and closed its local listener afterward. Result: provider 503 on all three attempts. No full backend restart was performed.

UNVERIFIED: restart the backend using the existing launch procedure after configuring its environment, then run:

```powershell
node scripts/check-ai-env-photo.mjs
```

UNVERIFIED: this posts generated pixels to `http://127.0.0.1:3000/api/outfit/fromphoto`. HTTP 200 with resolved slots is the stronger proof of hosted image processing through the real backend. It never starts backend maintenance jobs or accesses user images. The diagnostic scripts have no database dependency. Do not restart the full server as part of a read-only database check: normal application startup may run existing maintenance jobs.

## PC-only network configuration and optional firewall command

UNVERIFIED: change the mobile ignored `.env` locally to `EXPO_PUBLIC_EXTRACTION_URL=http://192.168.254.168:5055`, then restart Expo with `npm.cmd start` from mobile so it bundles the new value. The IP was observed on Wi-Fi in this session and may change with DHCP. No device testing is required here.

UNVERIFIED: if an inbound allowance is needed, the following exact command is for you to run in Administrator PowerShell. It permits inbound TCP 5055 from the local subnet on the Private profile only. This task did not execute it or establish that a firewall change is necessary:

```powershell
New-NetFirewallRule -DisplayName 'ForgeMind extraction 5055 Private LAN' -Direction Inbound -Action Allow -Protocol TCP -LocalPort 5055 -Profile Private -RemoteAddress LocalSubnet
```

UNVERIFIED: undo that named rule, if you created it, with:

```powershell
Remove-NetFirewallRule -DisplayName 'ForgeMind extraction 5055 Private LAN'
```

EXECUTED-VERIFIED: no firewall or network-profile settings were changed. Backend/mobile branches contain only diagnostic/setup documentation and the minimal error-message fix; planning arithmetic was untouched.
