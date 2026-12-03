#Requires -Version 5.1
<#
.SYNOPSIS
    Start ForgeMind stack for remote testing via Tailscale
.DESCRIPTION
    Starts Postgres, backend, Flask AI, and Metro in order.
    All services are started first, then health checks run at the end.
    
    Trigger phrase: "arise"
    Stop phrase: "rest"
#>

param(
    [switch]$SkipHealthChecks
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

# Detect if launched from profile shortcut
$LaunchedFromShortcut = $MyInvocation.Line -match "arise|rest"

# Check if running as Administrator, if not re-launch
$currentPrincipal = New-Object Security.Principal.WindowsPrincipal([Security.Principal.WindowsIdentity]::GetCurrent())
$isAdmin = $currentPrincipal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "Elevating to Administrator..." -ForegroundColor Yellow
    $scriptPath = $MyInvocation.MyCommand.Path
    $arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$scriptPath`""
    if ($SkipHealthChecks) {
        $arguments += " -SkipHealthChecks"
    }
    
    if ($LaunchedFromShortcut) {
        # Launch elevated, wait for completion, then show results
        $process = Start-Process powershell -Verb RunAs -ArgumentList $arguments -PassThru -Wait
        
        # Read and display the log
        $logPath = Join-Path $PSScriptRoot "..\logs\last-run.txt"
        if (Test-Path $logPath) {
            Get-Content $logPath
        }
    } else {
        Start-Process powershell -Verb RunAs -ArgumentList $arguments
    }
    exit
}

# Colors for output
function Write-Step { Write-Host "[>] $args" -ForegroundColor Cyan }
function Write-Success { Write-Host "[OK] $args" -ForegroundColor Green }
function Write-Warn { Write-Host "[!] $args" -ForegroundColor Yellow }
function Write-Fail { Write-Host "[X] $args" -ForegroundColor Red }

# Project paths
$SCRIPT_DIR = $PSScriptRoot
$MOBILE = Split-Path -Parent $SCRIPT_DIR
$ROOT = Split-Path -Parent $MOBILE
$BACKEND = Join-Path $ROOT "forgemind-backend"
$FLASK = Join-Path $ROOT "forgemind-ai"
$LOGS = Join-Path $MOBILE "logs"

# Create logs directory
if (-not (Test-Path $LOGS)) {
    New-Item -ItemType Directory -Path $LOGS -Force | Out-Null
}

# Start transcript for full run log
$runLogPath = Join-Path $LOGS "last-run.txt"
Start-Transcript -Path $runLogPath -Force | Out-Null

Write-Host ""
Write-Host "===================================================" -ForegroundColor Magenta
Write-Host "  ForgeMind Stack Startup" -ForegroundColor Magenta
Write-Host "  Trigger: 'arise'  |  Stop: 'rest'" -ForegroundColor Magenta
Write-Host "===================================================" -ForegroundColor Magenta
Write-Host ""

# -------------------------------------------------------------------------
# 0. Kill stale processes and free ports
# -------------------------------------------------------------------------
Write-Step "Freeing ports 3000, 5000, 5055, 8081..."

$portsToFree = @(3000, 5000, 5055, 8081)
$killedCount = 0

foreach ($port in $portsToFree) {
    $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    foreach ($conn in $connections) {
        $procId = $conn.OwningProcess
        try {
            $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "  Killing PID $procId ($($proc.Name)) on port $port" -ForegroundColor Gray
                Stop-Process -Id $procId -Force -ErrorAction Stop
                $killedCount++
            }
        } catch {
            Write-Warn "Could not kill PID $procId on port $port (may already be dead)"
        }
    }
}

if ($killedCount -gt 0) {
    Write-Success "Freed $killedCount port(s)"
    Start-Sleep -Seconds 2
} else {
    Write-Host "  All ports already free" -ForegroundColor Gray
}

# Also kill any stray node/python processes
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process -Name "python","pythonw" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# -------------------------------------------------------------------------
# 1. Tailscale Check
# -------------------------------------------------------------------------
Write-Step "Checking Tailscale status..."

$usingTailscale = $true
try {
    $tailscaleStatus = & tailscale status 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Warn "Tailscale is not signed in. Will fall back to LAN IP."
        $usingTailscale = $false
    }
    
    if ($usingTailscale) {
        $tailscaleIP = (& tailscale ip -4).Trim()
        if ([string]::IsNullOrWhiteSpace($tailscaleIP)) {
            Write-Warn "Could not get Tailscale IPv4 address"
            $usingTailscale = $false
        } else {
            Write-Success "Tailscale connected: $tailscaleIP"
        }
    }
} catch {
    Write-Warn "Tailscale not installed or not in PATH"
    $usingTailscale = $false
}

if (-not $usingTailscale) {
    # Fallback to LAN IP
    Write-Step "Falling back to LAN IP..."
    $lanIP = Get-NetIPAddress -AddressFamily IPv4 -PrefixOrigin Dhcp,Manual -ErrorAction SilentlyContinue | 
             Where-Object { $_.IPAddress -notlike "169.254.*" -and $_.IPAddress -ne "127.0.0.1" } | 
             Select-Object -First 1 -ExpandProperty IPAddress
    
    if ($lanIP) {
        $tailscaleIP = $lanIP
        Write-Warn "Using LAN IP: $tailscaleIP (Tailscale unavailable)"
    } else {
        Write-Fail "Could not determine IP address"
        Stop-Transcript | Out-Null
        if (-not $LaunchedFromShortcut) {
            Read-Host "Press Enter to exit"
        }
        exit 1
    }
}

# -------------------------------------------------------------------------
# 2. PostgreSQL
# -------------------------------------------------------------------------
Write-Step "Checking PostgreSQL service..."

$pgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $pgService) {
    Write-Fail "PostgreSQL service not found"
    Stop-Transcript | Out-Null
    if (-not $LaunchedFromShortcut) {
        Read-Host "Press Enter to exit"
    }
    exit 1
}

if ($pgService.Status -ne "Running") {
    Write-Warn "PostgreSQL is not running. Starting..."
    Start-Service -Name $pgService.Name
    Start-Sleep -Seconds 2
    $pgService.Refresh()
}

if ($pgService.Status -eq "Running") {
    Write-Success "PostgreSQL is running ($($pgService.Name))"
} else {
    Write-Fail "Failed to start PostgreSQL"
    Stop-Transcript | Out-Null
    if (-not $LaunchedFromShortcut) {
        Read-Host "Press Enter to exit"
    }
    exit 1
}

# -------------------------------------------------------------------------
# 3. Start all services (no health checks yet)
# -------------------------------------------------------------------------

# Backend
Write-Step "Starting forgemind-backend..."

if (-not (Test-Path "$BACKEND\.env")) {
    Write-Fail "$BACKEND\.env not found"
    Stop-Transcript | Out-Null
    if (-not $LaunchedFromShortcut) {
        Read-Host "Press Enter to exit"
    }
    exit 1
}

$backendOutLog = Join-Path $LOGS "backend-out.log"
$backendErrLog = Join-Path $LOGS "backend-err.log"

$backendProc = Start-Process -FilePath "powershell.exe" `
    -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", "Set-Location '$BACKEND'; npm run dev" `
    -WorkingDirectory $BACKEND `
    -RedirectStandardOutput $backendOutLog `
    -RedirectStandardError $backendErrLog `
    -WindowStyle Hidden `
    -PassThru

Write-Success "Backend started (PID: $($backendProc.Id)) -> logs\backend-*.log"

# Flask
Write-Step "Starting forgemind-ai (Flask)..."

if (-not (Test-Path "$FLASK\.venv\Scripts\python.exe")) {
    Write-Fail "Flask venv not found at $FLASK\.venv"
    Write-Host "  Run: cd forgemind-ai ; python -m venv .venv ; .venv\Scripts\pip install -r requirements.txt"
    Stop-Transcript | Out-Null
    if (-not $LaunchedFromShortcut) {
        Read-Host "Press Enter to exit"
    }
    exit 1
}

$flaskOutLog = Join-Path $LOGS "flask-out.log"
$flaskErrLog = Join-Path $LOGS "flask-err.log"

$flaskProc = Start-Process -FilePath "$FLASK\.venv\Scripts\python.exe" `
    -ArgumentList "src\api.py" `
    -WorkingDirectory $FLASK `
    -RedirectStandardOutput $flaskOutLog `
    -RedirectStandardError $flaskErrLog `
    -WindowStyle Hidden `
    -PassThru

Write-Success "Flask started (PID: $($flaskProc.Id)) -> logs\flask-*.log"

# Reference Extraction API
Write-Step "Starting reference extraction service..."

$extractOutLog = Join-Path $LOGS "extraction-out.log"
$extractErrLog = Join-Path $LOGS "extraction-err.log"

$env:EXTRACTION_PORT = "5055"
$extractProc = Start-Process -FilePath "$FLASK\.venv\Scripts\python.exe" `
    -ArgumentList "src\reference_api.py" `
    -WorkingDirectory $FLASK `
    -RedirectStandardOutput $extractOutLog `
    -RedirectStandardError $extractErrLog `
    -WindowStyle Hidden `
    -PassThru

Write-Success "Extraction service started (PID: $($extractProc.Id)) -> logs\extraction-*.log"

# Metro
Write-Step "Starting Metro on $tailscaleIP..."

$metroOutLog = Join-Path $LOGS "metro-out.log"
$metroErrLog = Join-Path $LOGS "metro-err.log"

$metroProc = Start-Process -FilePath "powershell.exe" `
    -ArgumentList "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", "`$env:REACT_NATIVE_PACKAGER_HOSTNAME='$tailscaleIP'; Set-Location '$MOBILE'; npx expo start --clear" `
    -WorkingDirectory $MOBILE `
    -RedirectStandardOutput $metroOutLog `
    -RedirectStandardError $metroErrLog `
    -WindowStyle Hidden `
    -PassThru

Write-Success "Metro started (PID: $($metroProc.Id)) -> logs\metro-*.log"

# -------------------------------------------------------------------------
# 4. Health checks (after all services started)
# -------------------------------------------------------------------------

if (-not $SkipHealthChecks) {
    Write-Host ""
    Write-Step "Waiting for services to respond..."
    
    $backendUp = $false
    $flaskUp = $false
    $extractionUp = $false
    $metroUp = $false
    
    # Backend - retry up to 120s
    Write-Host "  Checking backend..." -NoNewline -ForegroundColor White
    $backendTimeout = 120
    $backendStart = Get-Date
    while (((Get-Date) - $backendStart).TotalSeconds -lt $backendTimeout) {
        try {
            $response = Invoke-WebRequest -Uri "http://127.0.0.1:3000/health" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
            if ($response.StatusCode -eq 200) {
                Write-Host " UP" -ForegroundColor Green
                $backendUp = $true
                break
            }
        } catch { Start-Sleep -Seconds 2 }
    }
    if (-not $backendUp) {
        Write-Host " DOWN (timeout)" -ForegroundColor Red
    }
    
    # Flask (api.py) - no /health endpoint, check port only
    Write-Host "  Checking Flask (api.py)..." -NoNewline -ForegroundColor White
    $flaskListener = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
    if ($flaskListener) {
        Write-Host " UP (port 5000 listening)" -ForegroundColor Green
        $flaskUp = $true
    } else {
        Write-Host " DOWN (port 5000 not listening)" -ForegroundColor Red
    }
    
    # Extraction service - retry up to 180s (model load is slow)
    Write-Host "  Checking extraction service..." -NoNewline -ForegroundColor White
    $extractTimeout = 180
    $extractStart = Get-Date
    while (((Get-Date) - $extractStart).TotalSeconds -lt $extractTimeout) {
        try {
            $response = Invoke-WebRequest -Uri "http://127.0.0.1:5055/api/health" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
            if ($response.StatusCode -eq 200) {
                Write-Host " UP" -ForegroundColor Green
                $extractionUp = $true
                break
            }
        } catch { Start-Sleep -Seconds 3 }
    }
    if (-not $extractionUp) {
        Write-Host " DOWN (timeout after $extractTimeout s)" -ForegroundColor Red
    }
    
    # Metro - check port 8081 with progress (first build is slow)
    Write-Host "  Checking Metro..." -NoNewline -ForegroundColor White
    $metroTimeout = 180
    $metroStart = Get-Date
    $metroShownProgress = $false
    while (((Get-Date) - $metroStart).TotalSeconds -lt $metroTimeout) {
        try {
            $response = Invoke-WebRequest -Uri "http://$tailscaleIP:8081" -TimeoutSec 3 -UseBasicParsing -ErrorAction Stop
            if ($response.StatusCode -eq 200) {
                Write-Host " UP" -ForegroundColor Green
                $metroUp = $true
                break
            }
        } catch {
            $elapsed = [int]((Get-Date) - $metroStart).TotalSeconds
            if ($elapsed -ge 30 -and -not $metroShownProgress) {
                Write-Host ""
                Write-Host "    Metro is still building (first time is slow)..." -ForegroundColor Gray
                $metroShownProgress = $true
            }
            Start-Sleep -Seconds 3
        }
    }
    if (-not $metroUp) {
        Write-Host " DOWN (timeout after $metroTimeout s)" -ForegroundColor Yellow
        Write-Host "    Check logs\metro-*.log for errors" -ForegroundColor Gray
    }
    
    Write-Host ""
}

# -------------------------------------------------------------------------
# Summary
# -------------------------------------------------------------------------
Write-Host ""
Write-Host "===================================================" -ForegroundColor Magenta
Write-Host "  All services started" -ForegroundColor Magenta
Write-Host "===================================================" -ForegroundColor Magenta
Write-Host ""

if ($usingTailscale) {
    Write-Host "Phone Instructions (Tailscale):" -ForegroundColor Cyan
    Write-Host "  1. Install Tailscale on your phone and sign in" -ForegroundColor White
    Write-Host "  2. Turn off Wi-Fi (cellular only)" -ForegroundColor White
    Write-Host "  3. Open Expo Go > Enter URL manually" -ForegroundColor White
    Write-Host "  4. Type: " -NoNewline -ForegroundColor White
    Write-Host "exp://$tailscaleIP:8081" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Test from phone browser:" -ForegroundColor Cyan
    Write-Host "  http://$tailscaleIP:3000/health" -ForegroundColor Yellow
    Write-Host "  http://$tailscaleIP:5055/api/health" -ForegroundColor Yellow
} else {
    Write-Host "Phone Instructions (LAN - same Wi-Fi):" -ForegroundColor Cyan
    Write-Host "  1. Connect phone to SAME Wi-Fi as this computer" -ForegroundColor White
    Write-Host "  2. Open Expo Go > Enter URL manually" -ForegroundColor White
    Write-Host "  3. Type: " -NoNewline -ForegroundColor White
    Write-Host "exp://$tailscaleIP:8081" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Test from phone browser:" -ForegroundColor Cyan
    Write-Host "  http://$tailscaleIP:3000/health" -ForegroundColor Yellow
    Write-Host "  http://$tailscaleIP:5055/api/health" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "WARNING: Firewall rules needed for LAN access (run as admin):" -ForegroundColor Yellow
    Write-Host "  See docs/ARISE-TROUBLESHOOTING.md for firewall commands" -ForegroundColor Gray
}
Write-Host ""
Write-Host "Run check:  " -NoNewline -ForegroundColor Cyan
Write-Host ".\scripts\check-services.ps1" -ForegroundColor White
Write-Host "Stop:       " -NoNewline -ForegroundColor Cyan
Write-Host ".\scripts\stop-all.ps1 or say 'rest'" -ForegroundColor White
Write-Host ""

Stop-Transcript | Out-Null

if (-not $LaunchedFromShortcut) {
    Read-Host "Press Enter to close"
}
