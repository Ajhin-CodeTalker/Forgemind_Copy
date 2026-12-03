# ForgeMind AI API Startup Script
# Run this to start the AI matching server

Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  ForgeMind AI - Attire Matching Server" -ForegroundColor White
Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

# Activate virtual environment
Write-Host "Activating Python environment..." -ForegroundColor Yellow
& .\venv\Scripts\Activate.ps1

# Start Flask server
Write-Host "Starting Flask API server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Server will be available at:" -ForegroundColor Green
Write-Host "  http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "Endpoints:" -ForegroundColor Green
Write-Host "  GET  /health           - Health check" -ForegroundColor White
Write-Host "  POST /api/match        - Match attire to character" -ForegroundColor White
Write-Host "  GET  /api/characters   - List available characters" -ForegroundColor White
Write-Host "  GET  /api/test         - Test with mock data" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

python src/api.py
