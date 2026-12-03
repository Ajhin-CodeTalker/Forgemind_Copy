# Photo Categorization Test Script
# Tests /api/ai/categorize-photo endpoint with 3 sample photos

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "STEP 4 - PHOTO CATEGORIZATION TESTS" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

$baseDir = "c:\Users\Alord\OneDrive\Documents\School\MOR\Concept\ACCEPTED COSPLAY CONTENTS\CosForge_System - Copy\forgemind-ai\test_photos"

# Test 1: Blue wig
Write-Host "TEST 1: BLUE WIG" -ForegroundColor Yellow
Write-Host "Filename: test_blue_wig.jpg" -ForegroundColor Gray
cd $baseDir
$response1 = curl.exe -X POST -F "photo=@test_blue_wig.jpg" http://localhost:5000/api/ai/categorize-photo
Write-Host $response1
Write-Host ""

# Test 2: Red jacket
Write-Host "TEST 2: RED JACKET" -ForegroundColor Yellow
Write-Host "Filename: test_red_jacket.jpg" -ForegroundColor Gray
$response2 = curl.exe -X POST -F "photo=@test_red_jacket.jpg" http://localhost:5000/api/ai/categorize-photo
Write-Host $response2
Write-Host ""

# Test 3: Black shoes
Write-Host "TEST 3: BLACK SHOES" -ForegroundColor Yellow
Write-Host "Filename: test_black_shoes.jpg" -ForegroundColor Gray
$response3 = curl.exe -X POST -F "photo=@test_black_shoes.jpg" http://localhost:5000/api/ai/categorize-photo
Write-Host $response3
Write-Host ""

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "ALL TESTS COMPLETE" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
