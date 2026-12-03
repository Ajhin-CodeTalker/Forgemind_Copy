param([switch]$CheckOnly)
$ErrorActionPreference = 'Stop'
$liveRoot = Split-Path $PSScriptRoot -Parent
$config = Get-Content -Raw -LiteralPath (Join-Path $liveRoot 'src/config/extraction.json') | ConvertFrom-Json
if ($config.port -ne 5055) { throw 'Step 4 requires extraction port 5055.' }
$aiRoot = Join-Path (Split-Path $liveRoot -Parent) 'forgemind-ai'
$python = Join-Path $aiRoot '.venv/Scripts/python.exe'
if (-not (Test-Path -LiteralPath $python)) { throw 'Missing existing forgemind-ai Python environment; no installation attempted.' }
Write-Output "Extraction URL: http://$($config.bindHost):$($config.port)"
if ($CheckOnly) { return }
$probe = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Parse($config.bindHost), [int]$config.port)
$probe.ExclusiveAddressUse = $true
try { $probe.Start() } catch { throw 'Port 5055 is occupied. Existing service left untouched; use the health check to inspect it.' } finally { $probe.Stop() }
$settings = @{
    EXTRACTION_PORT = [string]$config.port
    PYTHONDONTWRITEBYTECODE = '1'
    HF_HUB_OFFLINE = '1'
    TRANSFORMERS_OFFLINE = '1'
    HF_HUB_DISABLE_TELEMETRY = '1'
    FORGEMIND_VOCAB_DIR = (Join-Path $liveRoot 'src/data')
    OMP_NUM_THREADS = '4'
    MKL_NUM_THREADS = '4'
}
$prior = @{}
try {
    foreach ($name in $settings.Keys) {
        $prior[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
        [Environment]::SetEnvironmentVariable($name, $settings[$name], 'Process')
    }
    Push-Location -LiteralPath $liveRoot
    try {
        & $python -B -u (Join-Path $aiRoot 'src/reference_api.py')
        if ($LASTEXITCODE -ne 0) { throw "Extraction service exited with code $LASTEXITCODE." }
    } finally { Pop-Location }
} finally {
    foreach ($name in $prior.Keys) { [Environment]::SetEnvironmentVariable($name, $prior[$name], 'Process') }
}
