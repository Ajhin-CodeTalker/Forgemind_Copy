# P-LIVE test gates

4 November 2026, Asia/Manila. REVIEWED: User replied `PASS step 4`.
Step 5 is blocked at model verification; it is not ready for acceptance testing.
Do not start step 5 until the user replies `PASS step 4`; do not start step 6
until `PASS step 5`. After step 6, stop for `PASS step 6` and report.
If the user replies FAIL, diagnose their output before changing anything.

## Step 4 — extraction health and matching app port

EXECUTED-AND-VERIFIED: In this session, the real extraction service returned
HTTP 200 with schema_version=1 on port 5055. The app request regression and
effective-configuration gate passed. A shell override to port 5000 was rejected
with `App extraction URL mismatch`. The temporary service was stopped afterward.
REVIEWED: User acceptance received: `PASS step 4`.

REVIEWED: The starting mobile commit already used 5055; no 5000 extraction
default was reproduced. The app and new launcher now share
`src/config/extraction.json`, preventing separate defaults from drifting.
The Python service is the existing read-only AI entrypoint, launched with
bytecode writing disabled and model-network access disabled. This gate sends
no image and makes no Gemini request. Existing cached local models may load.

In PowerShell terminal 1, run these exact commands and leave it open:

```powershell
Set-Location -LiteralPath 'C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\live-photo-outfit'
Write-Output "CWD: $((Get-Location).Path)"
git -c "safe.directory=$((Get-Location).Path.Replace('\', '/'))" rev-parse --show-toplevel
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tools\start-extraction.ps1
```

Expected exact initial output:

```text
CWD: C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\live-photo-outfit
C:/Users/Alord/OneDrive/Documents/School/MOR/Concept/ACCEPTED COSPLAY CONTENTS/CosForge_System - Copy/live-photo-outfit
Extraction URL: http://127.0.0.1:5055
```

Additional model-loading logs, Flask logs, addresses and timestamps vary. Once
startup completes, the Flask output must contain this exact line:

```text
 * Running on http://127.0.0.1:5055
```

If port 5055 is occupied, the launcher stops without killing the existing
service. Send that output as FAIL; do not kill an unknown service.

In PowerShell terminal 2, run these exact commands:

```powershell
Set-Location -LiteralPath 'C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\live-photo-outfit'
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\tools\test-step4.ps1
```

Expected exact output (all eight lines):

```text
CWD: C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\live-photo-outfit
Git root: C:/Users/Alord/OneDrive/Documents/School/MOR/Concept/ACCEPTED COSPLAY CONTENTS/CosForge_System - Copy/live-photo-outfit
PASS: app default POST http://localhost:5055/api/extract-reference
PASS: explicit extraction URL is preserved
PASS: launcher and app share port 5055
PASS: effective app extraction port = 5055
PASS: GET http://127.0.0.1:5055/api/health -> HTTP 200; schema_version=1
STEP 4 GATE PASSED
```

The gate reads the worktree dotenv files and calling-shell extraction URL;
it rejects a remote host, non-HTTP URL, extra URL path, or port other than 5055.
No image is needed. Keep terminal 1 open while checking terminal 2; Ctrl+C in
terminal 1 stops this service when finished.

Reply `PASS step 4` only if all expected checks pass. Otherwise reply FAIL and
paste the complete output. Step 5 has not started.

## Step 5 preflight blocker — not the acceptance gate

EXECUTED-AND-VERIFIED: Key presence was SET. The first network attempt was
unavailable in the sandbox. The required escalated attempt returned
`Model-list HTTP 400`. No retry on that client error, no image sent, no inference.
UNVERIFIED: Cause of HTTP 400, model access, hosted pipeline. The HTTP response
body was not retained; an invalid key is not established by this status alone.

Check the environment key and Gemini API access in Google AI Studio. Do not
paste the key into chat or save it in a file. If replacing it, use this exact
PowerShell command to enter it without displaying it:

```powershell
$env:FORGEMIND_VLM_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'Gemini API key' -AsSecureString)).Password
```

After checking/correcting key/API access, run this manual preflight once:

```powershell
Set-Location -LiteralPath 'C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-backend'
Write-Output "CWD: $((Get-Location).Path)"
git -c "safe.directory=$((Get-Location).Path.Replace('\', '/'))" rev-parse --show-toplevel
node .\scripts\check-gemini-model.mjs
```

Exact expected successful output:

```text
CWD: C:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-backend
C:/Users/Alord/OneDrive/Documents/School/MOR/Concept/ACCEPTED COSPLAY CONTENTS/CosForge_System - Copy/forgemind-backend
Model-list HTTP 200
gemini-2.5-flash generateContent: true
MODEL PREFLIGHT PASSED
```

If HTTP 400 persists, the last two lines are exactly:

```text
Model-list HTTP 400
FAIL: model verification failed; no retry and no image sent.
```

If the key is missing, the helper exits nonzero with exactly:

```text
MISSING_API_KEY: Set FORGEMIND_VLM_API_KEY in this PowerShell session.
```

Send only this sanitized preflight output. This helper does not implement or
verify the clothing pipeline; `PASS step 5` is not appropriate yet. No automatic
retry or alternative-model fallback is performed.

## Remaining acceptance gates — UNVERIFIED, not started

Step 5: one authorized illustration first; raw provider JSON, validation and
resolver output; malformed JSON rejected; missing key fails clearly. Exact
commands and expected output will be added after implementation and before
stopping at that gate. No hand labels or accuracy claim.

Step 6: review screen on the 8081 web app; hosted-processing notice, per-slot
tiers, and Confirm dressing the model; female top remains approximate. Exact
commands and expected UI behavior will be added before stopping at that gate.
