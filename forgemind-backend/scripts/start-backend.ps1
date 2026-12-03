#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Start the ForgeMind backend server safely
.DESCRIPTION
    Checks for port conflicts, stops old processes, runs migrations, and starts backend
#>

param(
    [switch]$SkipMigration,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting ForgeMind Backend..." -ForegroundColor Cyan
Write-Host ""

# Check if port 3000 is already in use
$existing = Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue

if ($existing) {
    Write-Host "⚠️  Port 3000 is already in use" -ForegroundColor Yellow
    
    if ($Force) {
        Write-Host "🔄 Force flag set, stopping existing process..." -ForegroundColor Yellow
        & "$PSScriptRoot\stop-backend.ps1"
        if ($LASTEXITCODE -ne 0) {
            Write-Host "❌ Failed to stop existing backend" -ForegroundColor Red
            exit 1
        }
        Start-Sleep -Seconds 2
    } else {
        Write-Host ""
        Write-Host "Options:" -ForegroundColor Cyan
        Write-Host "  1. Stop it manually and try again"
        Write-Host "  2. Run: .\scripts\stop-backend.ps1"
        Write-Host "  3. Run: .\scripts\start-backend.ps1 -Force"
        Write-Host ""
        exit 1
    }
}

# Navigate to backend directory
$backendDir = Split-Path -Parent $PSScriptRoot
Push-Location $backendDir

try {
    # Run migrations unless skipped
    if (-not $SkipMigration) {
        Write-Host "📦 Running database migrations..." -ForegroundColor Cyan
        npm run migrate
        if ($LASTEXITCODE -ne 0) {
            Write-Host "❌ Migration failed" -ForegroundColor Red
            exit 1
        }
        Write-Host "✅ Migrations complete" -ForegroundColor Green
        Write-Host ""
    }

    # Start backend
    Write-Host "🚀 Starting backend server..." -ForegroundColor Cyan
    Write-Host "   Press Ctrl+C to stop" -ForegroundColor Yellow
    Write-Host ""
    
    npm run dev

} finally {
    Pop-Location
}
