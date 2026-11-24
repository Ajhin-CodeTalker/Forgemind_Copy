# Model V2 Migration Script
# This script backs up V1 models and replaces them with V2 exports
# Run this AFTER exporting V2 .blend files to .glb in Blender

param(
    [switch]$DryRun = $false,
    [switch]$Rollback = $false
)

$ErrorActionPreference = "Stop"

# Define paths
$projectRoot = $PSScriptRoot
$aiDatasets = Join-Path $projectRoot "forgemind-ai\chracters_datasets"
$mobileAssets = Join-Path $projectRoot "forgemind-mobile\assets\models"

$femaleAISource = Join-Path $aiDatasets "Female_3D_Model\3D_Model_Female.glb"
$femaleAIV2 = Join-Path $aiDatasets "Female_3D_Model\3D_Model_Female_V2.glb"
$femaleAIBackup = Join-Path $aiDatasets "Female_3D_Model\3D_Model_Female_V1_backup.glb"
$femaleMobileTarget = Join-Path $mobileAssets "3D_Model_Female.glb"
$femaleMobileBackup = Join-Path $mobileAssets "3D_Model_Female_V1_backup.glb"

$maleAISource = Join-Path $aiDatasets "Male_3D_Model\3D_Model_Male.glb"
$maleAIV2 = Join-Path $aiDatasets "Male_3D_Model\3D_Model_Male_V2.glb"
$maleAIBackup = Join-Path $aiDatasets "Male_3D_Model\3D_Model_Male_V1_backup.glb"
$maleMobileTarget = Join-Path $mobileAssets "3D_Model_Male.glb"
$maleMobileBackup = Join-Path $mobileAssets "3D_Model_Male_V1_backup.glb"

Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   ForgeMind Model V2 Migration Script" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

if ($Rollback) {
    Write-Host "🔄 ROLLBACK MODE: Restoring V1 models from backup" -ForegroundColor Yellow
    Write-Host ""
    
    # Check if backups exist
    $backupsExist = $true
    if (-not (Test-Path $femaleAIBackup)) {
        Write-Host "❌ Female AI backup not found: $femaleAIBackup" -ForegroundColor Red
        $backupsExist = $false
    }
    if (-not (Test-Path $femaleMobileBackup)) {
        Write-Host "❌ Female mobile backup not found: $femaleMobileBackup" -ForegroundColor Red
        $backupsExist = $false
    }
    if (-not (Test-Path $maleAIBackup)) {
        Write-Host "❌ Male AI backup not found: $maleAIBackup" -ForegroundColor Red
        $backupsExist = $false
    }
    if (-not (Test-Path $maleMobileBackup)) {
        Write-Host "❌ Male mobile backup not found: $maleMobileBackup" -ForegroundColor Red
        $backupsExist = $false
    }
    
    if (-not $backupsExist) {
        Write-Host ""
        Write-Host "Cannot rollback - backups are missing!" -ForegroundColor Red
        exit 1
    }
    
    if (-not $DryRun) {
        # Restore from backups
        Copy-Item $femaleAIBackup $femaleAISource -Force
        Copy-Item $femaleMobileBackup $femaleMobileTarget -Force
        Copy-Item $maleAIBackup $maleAISource -Force
        Copy-Item $maleMobileBackup $maleMobileTarget -Force
        
        Write-Host "✅ V1 models restored successfully" -ForegroundColor Green
    } else {
        Write-Host "[DRY RUN] Would restore V1 models from backups" -ForegroundColor Yellow
    }
    
    exit 0
}

# Normal migration flow
Write-Host "📋 Pre-flight checks..." -ForegroundColor Cyan
Write-Host ""

# Check if V2 exports exist
$v2Exists = $true
if (-not (Test-Path $femaleAIV2)) {
    Write-Host "❌ Female V2 GLB not found: $femaleAIV2" -ForegroundColor Red
    Write-Host "   Please export 3D_Model_Female_V2.blend to GLB first" -ForegroundColor Yellow
    $v2Exists = $false
}
if (-not (Test-Path $maleAIV2)) {
    Write-Host "❌ Male V2 GLB not found: $maleAIV2" -ForegroundColor Red
    Write-Host "   Please export 3D_Model_Male_V2.blend to GLB first" -ForegroundColor Yellow
    $v2Exists = $false
}

if (-not $v2Exists) {
    Write-Host ""
    Write-Host "Cannot proceed - V2 GLB files missing!" -ForegroundColor Red
    Write-Host "See MODEL_V2_MIGRATION_GUIDE.md for export instructions" -ForegroundColor Yellow
    exit 1
}

# Check if V1 files exist
if (Test-Path $femaleAISource) {
    $femaleV1Size = (Get-Item $femaleAISource).Length / 1KB
    Write-Host "✅ Female V1 found: $([math]::Round($femaleV1Size, 2)) KB" -ForegroundColor Green
} else {
    Write-Host "⚠️  Female V1 not found (fresh install?)" -ForegroundColor Yellow
}

if (Test-Path $maleAISource) {
    $maleV1Size = (Get-Item $maleAISource).Length / 1KB
    Write-Host "✅ Male V1 found: $([math]::Round($maleV1Size, 2)) KB" -ForegroundColor Green
} else {
    Write-Host "⚠️  Male V1 not found (fresh install?)" -ForegroundColor Yellow
}

# Check V2 file sizes
$femaleV2Size = (Get-Item $femaleAIV2).Length / 1KB
$maleV2Size = (Get-Item $maleAIV2).Length / 1KB
Write-Host "✅ Female V2 ready: $([math]::Round($femaleV2Size, 2)) KB" -ForegroundColor Green
Write-Host "✅ Male V2 ready: $([math]::Round($maleV2Size, 2)) KB" -ForegroundColor Green

Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   Migration Plan" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Step 1: Backup V1 models" -ForegroundColor White
Write-Host "  → $femaleAIBackup" -ForegroundColor Gray
Write-Host "  → $femaleMobileBackup" -ForegroundColor Gray
Write-Host "  → $maleAIBackup" -ForegroundColor Gray
Write-Host "  → $maleMobileBackup" -ForegroundColor Gray
Write-Host ""
Write-Host "Step 2: Replace with V2 models" -ForegroundColor White
Write-Host "  → $femaleAISource" -ForegroundColor Gray
Write-Host "  → $femaleMobileTarget" -ForegroundColor Gray
Write-Host "  → $maleAISource" -ForegroundColor Gray
Write-Host "  → $maleMobileTarget" -ForegroundColor Gray
Write-Host ""

if ($DryRun) {
    Write-Host "🔍 DRY RUN MODE - No files will be modified" -ForegroundColor Yellow
    Write-Host ""
    exit 0
}

# Prompt for confirmation
Write-Host "⚠️  This will REPLACE the current body models with V2" -ForegroundColor Yellow
Write-Host "   V1 models will be backed up with _V1_backup.glb suffix" -ForegroundColor Yellow
Write-Host ""
$confirmation = Read-Host "Continue? (yes/no)"

if ($confirmation -ne "yes") {
    Write-Host "❌ Migration cancelled" -ForegroundColor Red
    exit 0
}

Write-Host ""
Write-Host "🚀 Starting migration..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Backup V1 models
Write-Host "[1/2] Backing up V1 models..." -ForegroundColor Cyan

if (Test-Path $femaleAISource) {
    Copy-Item $femaleAISource $femaleAIBackup -Force
    Write-Host "  ✓ Female AI backup created" -ForegroundColor Green
}

if (Test-Path $femaleMobileTarget) {
    Copy-Item $femaleMobileTarget $femaleMobileBackup -Force
    Write-Host "  ✓ Female mobile backup created" -ForegroundColor Green
}

if (Test-Path $maleAISource) {
    Copy-Item $maleAISource $maleAIBackup -Force
    Write-Host "  ✓ Male AI backup created" -ForegroundColor Green
}

if (Test-Path $maleMobileTarget) {
    Copy-Item $maleMobileTarget $maleMobileBackup -Force
    Write-Host "  ✓ Male mobile backup created" -ForegroundColor Green
}

Write-Host ""

# Step 2: Copy V2 models to active locations
Write-Host "[2/2] Installing V2 models..." -ForegroundColor Cyan

Copy-Item $femaleAIV2 $femaleAISource -Force
Write-Host "  ✓ Female AI model updated" -ForegroundColor Green

Copy-Item $femaleAIV2 $femaleMobileTarget -Force
Write-Host "  ✓ Female mobile model updated" -ForegroundColor Green

Copy-Item $maleAIV2 $maleAISource -Force
Write-Host "  ✓ Male AI model updated" -ForegroundColor Green

Copy-Item $maleAIV2 $maleMobileTarget -Force
Write-Host "  ✓ Male mobile model updated" -ForegroundColor Green

Write-Host ""
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   ✅ Migration Complete!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Run: cd forgemind-mobile; node scripts/glb_inspect.js" -ForegroundColor White
Write-Host "2. Verify model properties match expectations" -ForegroundColor White
Write-Host "3. Start app and test 3D rendering" -ForegroundColor White
Write-Host "4. Test existing garments on both body types" -ForegroundColor White
Write-Host ""
Write-Host "To rollback: .\migrate-to-v2-models.ps1 -Rollback" -ForegroundColor Yellow
Write-Host ""
