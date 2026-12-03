# Refresh only the verified Node listener; never invokes migrations or package installation.
$ErrorActionPreference = 'Stop'
$taskBackendRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$taskConnections = @(Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)
$taskProcessIds = @($taskConnections | Select-Object -ExpandProperty OwningProcess -Unique)
if ($taskProcessIds.Count -gt 1) { throw 'Multiple listeners; refusing restart.' }
if ($taskProcessIds.Count -eq 1) {
  $taskProcess = Get-CimInstance Win32_Process -Filter "ProcessId=$($taskProcessIds[0])"
  $taskHealth = Invoke-RestMethod -Uri 'http://127.0.0.1:3000/health' -TimeoutSec 5
  if ($taskProcess.Name -ne 'node.exe' -or $taskHealth.db -ne 'ok' -or $taskHealth.status -ne 'ok' -or $null -eq $taskHealth.vlmKeyConfigured -or $null -eq $taskHealth.vlmEnabled) { throw 'Unrecognized listener; refusing restart.' }
  Stop-Process -Id $taskProcessIds[0]
  Start-Sleep -Seconds 2
}
$taskNode = (Get-Command node.exe).Source
Start-Process -FilePath $taskNode -ArgumentList @('-r','ts-node/register','src/index.ts') -WorkingDirectory $taskBackendRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $taskBackendRoot 'docs/task06-server.stdout.log') -RedirectStandardError (Join-Path $taskBackendRoot 'docs/task06-server.stderr.log')
Write-Output 'Started current source backend; no migration command was invoked.'
