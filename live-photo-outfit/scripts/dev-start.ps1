#Requires -Version 5.1
<#
.SYNOPSIS
    RETIRED: Use arise (start-all.ps1) instead
.DESCRIPTION
    This script is retired. The "arise" automation (scripts/start-all.ps1)
    now handles all startup including the extraction service on port 5055.
    
    To start all services: Type "arise" or run scripts\start-all.ps1
    To stop all services: Type "rest" or run scripts\stop-all.ps1
#>

Write-Host ""
Write-Host "===============================================" -ForegroundColor Yellow
Write-Host "  This script is retired" -ForegroundColor Yellow
Write-Host "===============================================" -ForegroundColor Yellow
Write-Host ""
Write-Host "Use the 'arise' automation instead:" -ForegroundColor Cyan
Write-Host "  Start: " -NoNewline -ForegroundColor White
Write-Host "arise " -ForegroundColor Green -NoNewline
Write-Host "or " -ForegroundColor White -NoNewline
Write-Host ".\scripts\start-all.ps1" -ForegroundColor Green
Write-Host "  Stop:  " -NoNewline -ForegroundColor White
Write-Host "rest " -ForegroundColor Green -NoNewline
Write-Host "or " -ForegroundColor White -NoNewline
Write-Host ".\scripts\stop-all.ps1" -ForegroundColor Green
Write-Host ""

exit 0
