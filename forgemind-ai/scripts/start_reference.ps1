$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
$env:HF_HUB_OFFLINE = '1'
$env:TRANSFORMERS_OFFLINE = '1'
& '.\.venv\Scripts\python.exe' 'scripts\fetch_models.py' --check-only
if ($LASTEXITCODE -ne 0) { Write-Warning 'Some cached models are missing/invalid. Starting warned fallback; run scripts\fetch_models.py once with network access to repair.' }
& '.\.venv\Scripts\python.exe' 'src\reference_api.py'
