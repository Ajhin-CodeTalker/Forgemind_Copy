# Stop ForgeMind Backend
# Finds and stops the Node.js process running on port 3000

Write-Host "Stopping ForgeMind Backend..." -ForegroundColor Yellow
Write-Host ""

# Find process using port 3000
$connection = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue

if ($null -eq $connection) {
    Write-Host "No backend process running on port 3000" -ForegroundColor Green
    exit 0
}

$processId = $connection.OwningProcess
$process = Get-Process -Id $processId -ErrorAction SilentlyContinue

if ($null -eq $process) {
    Write-Host "Process already stopped" -ForegroundColor Green
    exit 0
}

Write-Host "Found backend process:" -ForegroundColor Cyan
Write-Host "   PID: $processId"
Write-Host "   Name: $($process.ProcessName)"
Write-Host ""

# Try graceful stop first
Write-Host "Attempting graceful shutdown..." -ForegroundColor Yellow
try {
    $process.CloseMainWindow() | Out-Null
    Start-Sleep -Seconds 2
    
    # Check if still running
    $stillRunning = Get-Process -Id $processId -ErrorAction SilentlyContinue
    if ($null -eq $stillRunning) {
        Write-Host "Backend stopped gracefully" -ForegroundColor Green
        exit 0
    }
} catch {
    Write-Host "Graceful shutdown failed, forcing stop..." -ForegroundColor Yellow
}

# Force stop if graceful did not work
try {
    Stop-Process -Id $processId -Force
    Start-Sleep -Seconds 1
    
    # Verify stopped
    $verify = Get-Process -Id $processId -ErrorAction SilentlyContinue
    if ($null -eq $verify) {
        Write-Host "Backend stopped successfully" -ForegroundColor Green
    } else {
        Write-Host "Failed to stop backend process" -ForegroundColor Red
        Write-Host "Please close it manually from Task Manager" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "Error stopping process: $_" -ForegroundColor Red
    Write-Host "You may need to run PowerShell as Administrator" -ForegroundColor Yellow
    exit 1
}
