#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Restart the ForgeMind backend server
.DESCRIPTION
    Stops the current backend, runs migrations, and starts fresh
#>

param(
    [switch]$SkipMigration
)

Write-Host "🔄 Restarting ForgeMind Backend..." -ForegroundColor Cyan
Write-Host ""

# Stop existing backend
& "$PSScriptRoot\stop-backend.ps1"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to stop backend" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Start backend
if ($SkipMigration) {
    & "$PSScriptRoot\start-backend.ps1" -SkipMigration
} else {
    & "$PSScriptRoot\start-backend.ps1"
}
