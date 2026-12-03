# Parse TypeScript diagnostics
$lines = Get-Content "docs/tsc-t1.txt" -Raw
$pattern = '(?m)^(.+?)\.tsx?\((\d+),(\d+)\): error (TS\d+): (.+?)$'
$matches = [regex]::Matches($lines, $pattern)

$diagnostics = @()
$byFolder = @{}
$byFile = @{}
$byCode = @{}

foreach ($m in $matches) {
    $file = $m.Groups[1].Value + $(if ($m.Value -match '\.tsx\(') { '.tsx' } else { '.ts' })
    $lineNo = $m.Groups[2].Value
    $col = $m.Groups[3].Value
    $code = $m.Groups[4].Value
    $message = $m.Groups[5].Value
    
    # Determine folder
    $folder = 'other'
    if ($file -match '^__tests__/') { $folder = '__tests__' }
    elseif ($file -match '^tests/') { $folder = 'tests' }
    elseif ($file -match '^src/') { $folder = 'src' }
    elseif ($file -match '^docs/evidence/') { $folder = 'docs/evidence' }
    elseif ($file -match '^scripts-backup/') { $folder = 'scripts-backup' }
    elseif ($file -match '^tools/') { $folder = 'tools' }
    
    # Unique key: file + code + message
    $key = "$file|$code|$message"
    
    if (-not $byFolder.ContainsKey($folder)) {
        $byFolder[$folder] = @{}
    }
    $byFolder[$folder][$key] = $true
    
    if (-not $byFile.ContainsKey($file)) {
        $byFile[$file] = 0
    }
    $byFile[$file]++
    
    if (-not $byCode.ContainsKey($code)) {
        $byCode[$code] = 0
    }
    $byCode[$code]++
    
    $diagnostics += @{
        file = $file
        line = $lineNo
        col = $col
        code = $code
        message = $message
        folder = $folder
    }
}

Write-Output "=== T1 TypeScript Diagnostic Analysis ==="
Write-Output ""
Write-Output "Total diagnostic lines: $($diagnostics.Count)"
Write-Output ""
Write-Output "Unique diagnostics by folder:"

$folderOrder = @('src', '__tests__', 'tests', 'docs/evidence', 'scripts-backup', 'tools', 'other')
$totalUnique = 0
foreach ($folder in $folderOrder) {
    if ($byFolder.ContainsKey($folder)) {
        $count = $byFolder[$folder].Count
        $totalUnique += $count
        Write-Output ("  {0,-20} {1,4}" -f "${folder}:", $count)
    }
}
Write-Output ("  {0,-20} {1,4}" -f "TOTAL:", $totalUnique)

Write-Output ""
Write-Output "Top 10 error codes:"
$byCode.GetEnumerator() | Sort-Object -Property Value -Descending | Select-Object -First 10 | ForEach-Object {
    Write-Output ("  {0,-8} {1,4}" -f "$($_.Key):", $_.Value)
}

Write-Output ""
Write-Output "Top 10 files by error count:"
$byFile.GetEnumerator() | Sort-Object -Property Value -Descending | Select-Object -First 10 | ForEach-Object {
    Write-Output ("  {0,-60} {1,3}" -f $_.Key, $_.Value)
}
