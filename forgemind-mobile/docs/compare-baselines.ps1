# Compare baseline with T1 output
param(
    [string]$BaselineFile = "docs/baselines/tsc-2026-11-07.txt",
    [string]$CurrentFile = "docs/tsc-t1.txt"
)

function Parse-TscOutput {
    param([string]$Content)
    
    $pattern = '(?m)^(.+?)\((\d+),(\d+)\): error (TS\d+): (.+?)$'
    $matches = [regex]::Matches($Content, $pattern)
    
    $result = @{}
    foreach ($m in $matches) {
        $file = $m.Groups[1].Value
        $line = $m.Groups[2].Value
        $code = $m.Groups[4].Value
        $message = $m.Groups[5].Value
        
        $key = "$file|$code"
        $result[$key] = @{
            file = $file
            line = $line
            code = $code
            message = $message
        }
    }
    
    return $result, $matches.Count
}

# Read files using .NET to avoid Get-Content permission issues
$baselineContent = [System.IO.File]::ReadAllText($BaselineFile)
$currentContent = [System.IO.File]::ReadAllText($CurrentFile)

$baselineErrors, $baselineCount = Parse-TscOutput $baselineContent
$currentErrors, $currentCount = Parse-TscOutput $currentContent

# Find new errors
$newErrors = @()
foreach ($key in $currentErrors.Keys) {
    if (-not $baselineErrors.ContainsKey($key)) {
        $err = $currentErrors[$key]
        $newErrors += [PSCustomObject]@{
            file = $err.file
            line = $err.line
            code = $err.code
            message = $err.message
        }
    }
}

Write-Output "=== Baseline vs T1 Comparison ==="
Write-Output ""
Write-Output ("Baseline (2026-11-07): {0,3} diagnostics" -f $baselineCount)
Write-Output ("Current (T1):          {0,3} diagnostics" -f $currentCount)
$diff = $currentCount - $baselineCount
Write-Output ("Difference:             {0}" -f $(if ($diff -gt 0) { "+$diff" } else { "$diff" }))
Write-Output ""
Write-Output "New errors (file+code pairs not in baseline): $($newErrors.Count)"
Write-Output ""

if ($newErrors.Count -gt 0) {
    Write-Output "New errors by file:"
    $grouped = $newErrors | Group-Object -Property file | Sort-Object Count -Descending
    foreach ($group in $grouped) {
        $fileName = if ($group.Name) { $group.Name } else { "(empty filename)" }
        Write-Output "  $fileName : $($group.Count) new"
        $group.Group | Select-Object -First 3 | ForEach-Object {
            $msg = $_.message
            if ($msg.Length -gt 70) { $msg = $msg.Substring(0,67) + "..." }
            Write-Output ("    Line {0,4}: {1}: {2}" -f $_.line, $_.code, $msg)
        }
        if ($group.Count -gt 3) {
            Write-Output "    ... and $($group.Count - 3) more"
        }
    }
}
