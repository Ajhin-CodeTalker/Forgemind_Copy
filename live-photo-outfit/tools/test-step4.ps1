$ErrorActionPreference = 'Stop'
$liveRoot = Split-Path $PSScriptRoot -Parent
Write-Output "CWD: $((Get-Location).Path)"
$gitRoot = & git -c "safe.directory=$($liveRoot.Replace('\', '/'))" -C $liveRoot rev-parse --show-toplevel
if ($LASTEXITCODE -ne 0) { throw 'Cannot determine live worktree Git root.' }
Write-Output "Git root: $gitRoot"
& node (Join-Path $liveRoot 'scripts/test-extraction-port.cjs')
if ($LASTEXITCODE -ne 0) { throw 'App port regression failed.' }
$config = Get-Content -Raw -LiteralPath (Join-Path $liveRoot 'src/config/extraction.json') | ConvertFrom-Json
# Expo development dotenv precedence, followed by the calling shell override.
$configuredUrl = "http://localhost:$($config.port)"
foreach ($file in @('.env', '.env.development', '.env.local', '.env.development.local')) {
    $candidate = Join-Path $liveRoot $file
    if (Test-Path -LiteralPath $candidate) {
        foreach ($line in Get-Content -LiteralPath $candidate) {
            if ($line -match '^\s*(?:export\s+)?EXPO_PUBLIC_EXTRACTION_URL\s*=\s*(.*?)\s*$') {
                $value = $Matches[1].Trim().Trim([char]34).Trim([char]39)
                if ($value) { $configuredUrl = $value } else { $configuredUrl = "http://localhost:$($config.port)" }
            }
        }
    }
}
if ($env:EXPO_PUBLIC_EXTRACTION_URL) { $configuredUrl = $env:EXPO_PUBLIC_EXTRACTION_URL }
try { $appUri = [uri]$configuredUrl } catch { throw 'Invalid EXPO_PUBLIC_EXTRACTION_URL; use http://localhost:5055 for this gate.' }
if (-not $appUri.IsAbsoluteUri -or $appUri.Scheme -ne 'http' -or $appUri.Host -notin @('localhost', '127.0.0.1') -or $appUri.Port -ne 5055 -or $appUri.AbsolutePath -ne '/' -or $appUri.Query -or $appUri.Fragment -or $appUri.UserInfo) {
    throw 'App extraction URL mismatch. Step 4 requires http://localhost:5055 or http://127.0.0.1:5055; check shell and worktree dotenv overrides.'
}
Write-Output 'PASS: effective app extraction port = 5055'
$health = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:5055/api/health' -TimeoutSec 10
$body = $health.Content | ConvertFrom-Json
if ($health.StatusCode -ne 200 -or $body.schema_version -ne 1) { throw 'Extraction health response failed: expected HTTP 200 and schema_version=1.' }
Write-Output 'PASS: GET http://127.0.0.1:5055/api/health -> HTTP 200; schema_version=1'
Write-Output 'STEP 4 GATE PASSED'
