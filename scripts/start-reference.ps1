param([int]$WaitSeconds = 45)
$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$aiRoot = Join-Path $workspace 'forgemind-ai'
$healthUrl = 'http://127.0.0.1:5055/api/health'
try {
    $health = Invoke-RestMethod $healthUrl -TimeoutSec 5
    if ($health.schema_version -eq 1) { Write-Output 'Reference extraction is already running on 5055.'; return }
} catch { }
if (Get-NetTCPConnection -LocalPort 5055 -State Listen -ErrorAction SilentlyContinue) {
    throw 'Port 5055 is occupied but reference health is unavailable. Inspect the existing service; no process was stopped.'
}
$python = Join-Path $aiRoot '.venv/Scripts/python.exe'
if (-not (Test-Path -LiteralPath $python)) { throw 'Reference extraction requires forgemind-ai/.venv/Scripts/python.exe.' }
$oldOffline = $env:HF_HUB_OFFLINE
$oldTransformers = $env:TRANSFORMERS_OFFLINE
$oldPort = $env:EXTRACTION_PORT
try {
    $env:HF_HUB_OFFLINE = '1'; $env:TRANSFORMERS_OFFLINE = '1'; $env:EXTRACTION_PORT = '5055'
    $process = Start-Process -FilePath $python -ArgumentList @('-u', 'src/reference_api.py') -WorkingDirectory $aiRoot -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $aiRoot 'reference_out.log') -RedirectStandardError (Join-Path $aiRoot 'reference_err.log')
} finally {
    $env:HF_HUB_OFFLINE = $oldOffline; $env:TRANSFORMERS_OFFLINE = $oldTransformers; $env:EXTRACTION_PORT = $oldPort
}
Write-Output "Started local reference extraction (PID $($process.Id)). Models load from the existing local cache."
$until = [DateTime]::UtcNow.AddSeconds([Math]::Min(55, [Math]::Max(0, $WaitSeconds)))
do {
    try {
        $health = Invoke-RestMethod $healthUrl -TimeoutSec 5
        if ($health.schema_version -eq 1) {
            Write-Output "Reference extraction ready: segmentation=$($health.segmentation_loaded), pose=$($health.pose_loaded), style=$($health.style_loaded)."
            return
        }
    } catch { }
    if ($process.HasExited) { throw 'Reference service exited. Check forgemind-ai/reference_err.log.' }
    Start-Sleep -Milliseconds 500
} while ([DateTime]::UtcNow -lt $until)
Write-Output 'Reference service is still loading. Check http://localhost:5055/api/health and forgemind-ai/reference_err.log.'
