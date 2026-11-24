# V2 Migration Verification Script
# Checks if V2 models are properly installed and configured

$ErrorActionPreference = "Continue"

Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   ForgeMind V2 Model Migration Verification" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

$projectRoot = $PSScriptRoot
$issues = @()
$warnings = @()
$passed = 0
$total = 0

function Test-Check {
    param(
        [string]$Name,
        [bool]$Condition,
        [string]$FailMessage,
        [bool]$IsWarning = $false
    )
    
    $script:total++
    
    if ($Condition) {
        Write-Host "  ✓ $Name" -ForegroundColor Green
        $script:passed++
    } else {
        if ($IsWarning) {
            Write-Host "  ⚠ $Name" -ForegroundColor Yellow
            $script:warnings += $FailMessage
        } else {
            Write-Host "  ✗ $Name" -ForegroundColor Red
            $script:issues += $FailMessage
        }
    }
}

# Check 1: V2 Blend files exist
Write-Host "📁 Checking V2 Blender Source Files..." -ForegroundColor Cyan
$femaleV2Blend = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.blend"
$maleV2Blend = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.blend"

Test-Check "Female V2 .blend exists" (Test-Path $femaleV2Blend) "Missing: $femaleV2Blend"
Test-Check "Male V2 .blend exists" (Test-Path $maleV2Blend) "Missing: $maleV2Blend"
Write-Host ""

# Check 2: V2 GLB exports exist
Write-Host "📦 Checking V2 GLB Exports..." -ForegroundColor Cyan
$femaleV2GLB = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V2.glb"
$maleV2GLB = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V2.glb"

Test-Check "Female V2 .glb exists" (Test-Path $femaleV2GLB) "Not exported yet: $femaleV2GLB - Run Blender export first"
Test-Check "Male V2 .glb exists" (Test-Path $maleV2GLB) "Not exported yet: $maleV2GLB - Run Blender export first"
Write-Host ""

# Check 3: Active GLB files (should be V2 after migration)
Write-Host "🎯 Checking Active GLB Files..." -ForegroundColor Cyan
$femaleActiveAI = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female.glb"
$maleActiveAI = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male.glb"
$femaleActiveMobile = Join-Path $projectRoot "forgemind-mobile\assets\models\3D_Model_Female.glb"
$maleActiveMobile = Join-Path $projectRoot "forgemind-mobile\assets\models\3D_Model_Male.glb"

Test-Check "Female AI model exists" (Test-Path $femaleActiveAI) "Missing: $femaleActiveAI"
Test-Check "Male AI model exists" (Test-Path $maleActiveAI) "Missing: $maleActiveAI"
Test-Check "Female mobile model exists" (Test-Path $femaleActiveMobile) "Missing: $femaleActiveMobile"
Test-Check "Male mobile model exists" (Test-Path $maleActiveMobile) "Missing: $maleActiveMobile"
Write-Host ""

# Check 4: Verify file sizes are reasonable
Write-Host "📊 Checking File Sizes..." -ForegroundColor Cyan
if (Test-Path $femaleActiveMobile) {
    $femaleSize = (Get-Item $femaleActiveMobile).Length / 1MB
    $sizeOk = $femaleSize -gt 0.5 -and $femaleSize -lt 5
    Test-Check "Female model size reasonable ($([math]::Round($femaleSize, 2)) MB)" $sizeOk "Female model size unusual: $([math]::Round($femaleSize, 2)) MB (expect 1-2 MB)" $true
}

if (Test-Path $maleActiveMobile) {
    $maleSize = (Get-Item $maleActiveMobile).Length / 1MB
    $sizeOk = $maleSize -gt 0.5 -and $maleSize -lt 5
    Test-Check "Male model size reasonable ($([math]::Round($maleSize, 2)) MB)" $sizeOk "Male model size unusual: $([math]::Round($maleSize, 2)) MB (expect 1-2 MB)" $true
}
Write-Host ""

# Check 5: Verify backups exist (if migration was run)
Write-Host "💾 Checking V1 Backups..." -ForegroundColor Cyan
$femaleBackupAI = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Female_3D_Model\3D_Model_Female_V1_backup.glb"
$maleBackupAI = Join-Path $projectRoot "forgemind-ai\chracters_datasets\Male_3D_Model\3D_Model_Male_V1_backup.glb"
$femaleBackupMobile = Join-Path $projectRoot "forgemind-mobile\assets\models\3D_Model_Female_V1_backup.glb"
$maleBackupMobile = Join-Path $projectRoot "forgemind-mobile\assets\models\3D_Model_Male_V1_backup.glb"

$hasBackups = (Test-Path $femaleBackupAI) -or (Test-Path $maleBackupAI) -or (Test-Path $femaleBackupMobile) -or (Test-Path $maleBackupMobile)

if ($hasBackups) {
    Test-Check "Female AI backup exists" (Test-Path $femaleBackupAI) "Missing backup (migration may not have run)" $true
    Test-Check "Male AI backup exists" (Test-Path $maleBackupAI) "Missing backup (migration may not have run)" $true
    Test-Check "Female mobile backup exists" (Test-Path $femaleBackupMobile) "Missing backup (migration may not have run)" $true
    Test-Check "Male mobile backup exists" (Test-Path $maleBackupMobile) "Missing backup (migration may not have run)" $true
} else {
    Write-Host "  ℹ No backups found (migration not run yet or fresh install)" -ForegroundColor Gray
}
Write-Host ""

# Check 6: Verify file timestamps match (AI and mobile should be in sync)
Write-Host "🔄 Checking File Synchronization..." -ForegroundColor Cyan
if ((Test-Path $femaleActiveAI) -and (Test-Path $femaleActiveMobile)) {
    $femaleAITime = (Get-Item $femaleActiveAI).LastWriteTime
    $femaleMobileTime = (Get-Item $femaleActiveMobile).LastWriteTime
    $timeDiff = [Math]::Abs(($femaleAITime - $femaleMobileTime).TotalMinutes)
    $inSync = $timeDiff -lt 5
    Test-Check "Female models synchronized (within 5 min)" $inSync "Female AI and mobile models have different timestamps - may be out of sync" $true
}

if ((Test-Path $maleActiveAI) -and (Test-Path $maleActiveMobile)) {
    $maleAITime = (Get-Item $maleActiveAI).LastWriteTime
    $maleMobileTime = (Get-Item $maleActiveMobile).LastWriteTime
    $timeDiff = [Math]::Abs(($maleAITime - $maleMobileTime).TotalMinutes)
    $inSync = $timeDiff -lt 5
    Test-Check "Male models synchronized (within 5 min)" $inSync "Male AI and mobile models have different timestamps - may be out of sync" $true
}
Write-Host ""

# Check 7: Code references (spot check)
Write-Host "💻 Checking Code References..." -ForegroundColor Cyan
$bodyModelFile = Join-Path $projectRoot "forgemind-mobile\src\components\BodyModel.tsx"
if (Test-Path $bodyModelFile) {
    $content = Get-Content $bodyModelFile -Raw
    $hasMaleRef = $content -match "3D_Model_Male\.glb"
    $hasFemaleRef = $content -match "3D_Model_Female\.glb"
    Test-Check "BodyModel.tsx references correct filenames" ($hasMaleRef -and $hasFemaleRef) "BodyModel.tsx may have incorrect model references"
} else {
    Test-Check "BodyModel.tsx exists" $false "Missing: $bodyModelFile"
}
Write-Host ""

# Check 8: NPM dependencies (for inspection script)
Write-Host "📦 Checking Node Dependencies..." -ForegroundColor Cyan
$packageJson = Join-Path $projectRoot "forgemind-mobile\package.json"
if (Test-Path $packageJson) {
    Test-Check "package.json exists" $true ""
    
    $nodeModules = Join-Path $projectRoot "forgemind-mobile\node_modules"
    Test-Check "node_modules installed" (Test-Path $nodeModules) "Run npm install in forgemind-mobile" $true
} else {
    Test-Check "package.json exists" $false "Missing: $packageJson"
}
Write-Host ""

# Summary
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "   Verification Summary" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "Passed: $passed / $total checks" -ForegroundColor $(if ($passed -eq $total) { "Green" } else { "Yellow" })
Write-Host ""

if ($issues.Count -gt 0) {
    Write-Host "❌ Issues Found ($($issues.Count)):" -ForegroundColor Red
    foreach ($issue in $issues) {
        Write-Host "   • $issue" -ForegroundColor Red
    }
    Write-Host ""
}

if ($warnings.Count -gt 0) {
    Write-Host "⚠️  Warnings ($($warnings.Count)):" -ForegroundColor Yellow
    foreach ($warning in $warnings) {
        Write-Host "   • $warning" -ForegroundColor Yellow
    }
    Write-Host ""
}

if ($issues.Count -eq 0 -and $warnings.Count -eq 0) {
    Write-Host "✅ All checks passed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Run inspection script: cd forgemind-mobile; node scripts/glb_inspect.js" -ForegroundColor White
    Write-Host "2. Start the app: npm start" -ForegroundColor White
    Write-Host "3. Test 3D rendering and garment fitting" -ForegroundColor White
} elseif ($issues.Count -gt 0) {
    Write-Host "❌ Critical issues found - resolve before proceeding" -ForegroundColor Red
    Write-Host ""
    Write-Host "Common fixes:" -ForegroundColor Cyan
    Write-Host "• Export V2 .blend files: See MODEL_V2_MIGRATION_GUIDE.md" -ForegroundColor White
    Write-Host "• Run migration: .\migrate-to-v2-models.ps1" -ForegroundColor White
    Write-Host "• Install dependencies: cd forgemind-mobile; npm install" -ForegroundColor White
} else {
    Write-Host "⚠️  Some warnings found - review but not blocking" -ForegroundColor Yellow
    Write-Host "You can proceed with testing" -ForegroundColor White
}

Write-Host ""
