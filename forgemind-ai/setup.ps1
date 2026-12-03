# ForgeMind AI - Automated Setup Script
# Installs Python dependencies and verifies the environment

param(
    [switch]$SkipTests
)

$ErrorActionPreference = "Stop"

Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  ForgeMind AI - Environment Setup" -ForegroundColor White
Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Check Python version
Write-Host "Checking Python version..." -ForegroundColor Yellow
try {
    $pythonVersion = & python --version 2>&1
    if ($pythonVersion -match "Python (\d+)\.(\d+)\.(\d+)") {
        $major = [int]$matches[1]
        $minor = [int]$matches[2]
        Write-Host "  Found: $pythonVersion" -ForegroundColor Green
        
        if ($major -lt 3 -or ($major -eq 3 -and $minor -lt 10)) {
            Write-Host "  ERROR: Python 3.10 or newer is required" -ForegroundColor Red
            Write-Host "  Please install Python 3.10+ from https://www.python.org/downloads/" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "  ERROR: Could not determine Python version" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "  ERROR: Python not found in PATH" -ForegroundColor Red
    Write-Host "  Please install Python 3.10+ from https://www.python.org/downloads/" -ForegroundColor Red
    exit 1
}

# Create virtual environment
Write-Host ""
Write-Host "Setting up virtual environment..." -ForegroundColor Yellow
if (Test-Path ".venv") {
    Write-Host "  Virtual environment already exists" -ForegroundColor Green
} else {
    Write-Host "  Creating .venv..." -ForegroundColor Gray
    & python -m venv .venv
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ERROR: Failed to create virtual environment" -ForegroundColor Red
        exit 1
    }
    Write-Host "  Created: .venv" -ForegroundColor Green
}

# Upgrade pip
Write-Host ""
Write-Host "Upgrading pip..." -ForegroundColor Yellow
& .\.venv\Scripts\python.exe -m pip install --upgrade pip -q
if ($LASTEXITCODE -ne 0) {
    Write-Host "  ERROR: Failed to upgrade pip" -ForegroundColor Red
    exit 1
}
$pipVersion = & .\.venv\Scripts\python.exe -m pip --version
Write-Host "  $pipVersion" -ForegroundColor Green

# Install dependencies
Write-Host ""
Write-Host "Installing dependencies..." -ForegroundColor Yellow
Write-Host "  Installing requirements.txt..." -ForegroundColor Gray
& .\.venv\Scripts\python.exe -m pip install -r requirements.txt -q
if ($LASTEXITCODE -ne 0) {
    Write-Host "  ERROR: Failed to install requirements.txt" -ForegroundColor Red
    exit 1
}

Write-Host "  Installing requirements-dev.txt..." -ForegroundColor Gray
& .\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt -q
if ($LASTEXITCODE -ne 0) {
    Write-Host "  ERROR: Failed to install requirements-dev.txt" -ForegroundColor Red
    exit 1
}
Write-Host "  All packages installed successfully" -ForegroundColor Green

# Import check
if (-not $SkipTests) {
    Write-Host ""
    Write-Host "Verifying imports..." -ForegroundColor Yellow
    
    $imports = @(
        @{ Name = "Flask"; Package = "Flask" }
        @{ Name = "flask_cors"; Package = "flask-cors" }
        @{ Name = "numpy"; Package = "numpy" }
        @{ Name = "pandas"; Package = "pandas" }
        @{ Name = "sklearn"; Package = "scikit-learn" }
        @{ Name = "joblib"; Package = "joblib" }
        @{ Name = "openpyxl"; Package = "openpyxl" }
        @{ Name = "pytest"; Package = "pytest" }
    )
    
    $failed = @()
    foreach ($import in $imports) {
        $result = & .\.venv\Scripts\python.exe -c "import $($import.Name); print('OK')" 2>&1
        if ($result -match "OK") {
            Write-Host "  ✓ $($import.Package)" -ForegroundColor Green
        } else {
            Write-Host "  ✗ $($import.Package)" -ForegroundColor Red
            $failed += $import.Package
        }
    }
    
    if ($failed.Count -gt 0) {
        Write-Host ""
        Write-Host "  ERROR: Some imports failed: $($failed -join ', ')" -ForegroundColor Red
        exit 1
    }
}

# Done
Write-Host ""
Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "=" -NoNewline -ForegroundColor Cyan
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To start the API server, run:" -ForegroundColor White
Write-Host "  .\start_api.ps1" -ForegroundColor Cyan
Write-Host ""
