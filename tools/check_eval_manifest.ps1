[CmdletBinding()]
param([string]$WorkspaceRoot)

$ErrorActionPreference = 'Stop'
if (!$WorkspaceRoot) { $WorkspaceRoot = Split-Path -Parent $MyInvocation.MyCommand.Path | Split-Path -Parent }
$root = (Resolve-Path -LiteralPath $WorkspaceRoot).Path
$source = Join-Path $root 'forgemind-ai\chracters_datasets'
$evalRoot = Join-Path $root 'eval_images'
$pool = Join-Path $evalRoot 'test_pool'
$extensions = @('.jpg','.jpeg','.png','.webp','.bmp','.gif','.tif','.tiff','.avif','.heic')
function IsImage($file) { return $extensions -contains $file.Extension.ToLowerInvariant() }
function CharacterKey([string]$name) {
    # Ignore punctuation/case and optional series suffix when comparing characters.
    return (($name -split '\s+-\s+', 2)[0].ToLowerInvariant() -replace '[^\p{L}\p{Nd}]','')
}
function IsBodyName([string]$name) {
    return $name -match '(?i)(female_3d_model|male_3d_model|3d[_ -]?model|mannequin|(?:male|female)[_ -]model)'
}
if (!(Test-Path -LiteralPath $source -PathType Container)) { throw "Missing source folder: $source" }
New-Item -ItemType Directory -Path $evalRoot -Force | Out-Null
New-Item -ItemType Directory -Path $pool -Force | Out-Null
$problems = New-Object 'System.Collections.Generic.List[string]'
$rows = New-Object 'System.Collections.Generic.List[object]'
$identities = @{}
$devOnly = @('luck','luckvoltia','gojo','gojosatoru')
$denyFile = Join-Path $evalRoot 'dev_only_characters.txt'
if (Test-Path -LiteralPath $denyFile) {
    $devOnly += @(Get-Content -LiteralPath $denyFile | Where-Object { $_.Trim() -and !$_.Trim().StartsWith('#') } | ForEach-Object { CharacterKey $_.Trim() })
}
# Also reject renamed copies of known body-model images by content hash.
$bodyHashes = @{}
foreach ($folder in @('Female_3D_Model','Male_3D_Model')) {
    $bodyPath = Join-Path $source $folder
    if (Test-Path -LiteralPath $bodyPath) {
        Get-ChildItem -LiteralPath $bodyPath -Recurse -File | Where-Object { IsImage $_ } | ForEach-Object {
            $bodyHashes[(Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash] = $true
        }
    }
}
function AddImage($file, [string]$base, [string]$type, [string]$split, [string]$prefix) {
    $relative = $file.FullName.Substring($base.Length + 1).Replace('\','/')
    $parts = $relative.Split('/')
    if ($parts.Count -lt 2) {
        $problems.Add("Image needs a character folder: $($file.FullName)")
        return
    }
    $character = $parts[0]
    $key = CharacterKey $character
    if (!$key) { $problems.Add("Empty character identity: $relative"); return }
    $hash = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
    if ((IsBodyName $relative) -or $bodyHashes.ContainsKey($hash)) {
        $problems.Add("Body-model image excluded: $($file.FullName)")
        return
    }
    if ($split -eq 'test' -and $devOnly -contains $key) {
        $problems.Add("Dev-only character cannot enter test: $character")
        return
    }
    $filename = "$prefix/$relative"
    $rows.Add([PSCustomObject][ordered]@{ filename=$filename; path=$file.FullName; type=$type; split=$split })
    $identities[$filename] = [PSCustomObject]@{ key=$key; character=$character }
}
# Every original outfit image is development data; Luck never moves into test.
foreach ($type in @('character_images','cosplay_matches','custom_variant_refs')) {
    $base = Join-Path $source $type
    if (Test-Path -LiteralPath $base) {
        foreach ($file in Get-ChildItem -LiteralPath $base -Recurse -File | Where-Object { IsImage $_ } | Sort-Object FullName) {
            AddImage $file $base $type 'dev' $type
        }
    }
}
foreach ($file in Get-ChildItem -LiteralPath $pool -Recurse -File | Where-Object { IsImage $_ } | Sort-Object FullName) {
    AddImage $file $pool 'test_pool' 'test' 'test_pool'
}
$manifest = Join-Path $evalRoot 'manifest.csv'
$labels = Join-Path $evalRoot 'labels_template.csv'
if ($rows.Count) {
    $rows | Export-Csv -LiteralPath $manifest -NoTypeInformation -Encoding UTF8
    $rows | ForEach-Object { [PSCustomObject][ordered]@{filename=$_.filename;slot='';color='';style=''} } |
        Export-Csv -LiteralPath $labels -NoTypeInformation -Encoding UTF8
} else {
    '"filename","path","type","split"' | Set-Content -LiteralPath $manifest -Encoding UTF8
    '"filename","slot","color","style"' | Set-Content -LiteralPath $labels -Encoding UTF8
}
$table = @($rows | Group-Object { "$($identities[$_.filename].key)|$($_.type)|$($_.split)" } | ForEach-Object {
    $first = $_.Group[0]
    [PSCustomObject][ordered]@{ character=$identities[$first.filename].character; image_count=$_.Count; type=$first.type; split=$first.split }
})
Write-Host ($table | Format-Table -AutoSize | Out-String)
$testRows = @($rows | Where-Object { $_.split -eq 'test' })
$testKeys = @($testRows | ForEach-Object { $identities[$_.filename].key } | Sort-Object -Unique)
foreach ($group in $rows | Group-Object { $identities[$_.filename].key }) {
    if (@($group.Group.split | Sort-Object -Unique).Count -gt 1) {
        $problems.Add("Character appears in both splits: $($identities[$group.Group[0].filename].character)")
    }
}
if ($testKeys.Count -lt 2) { $problems.Add("Test requires at least 2 characters; found $($testKeys.Count).") }
if ($testRows.Count -lt 6) { $problems.Add("Test requires at least 6 images; found $($testRows.Count).") }
Write-Host "Regenerated manifest and EMPTY labels: $($rows.Count) images; test=$($testRows.Count), test characters=$($testKeys.Count)."
Write-Host 'Phase 3: NOT RUN. No labels filled and no evaluation performed.'
if ($problems.Count) {
    Write-Host ('FAILED:' + [Environment]::NewLine + ($problems -join [Environment]::NewLine)) -ForegroundColor Red
    exit 1
}
Write-Host 'PASS: manifest checks satisfied. Manual labels and evaluation are still required.'
exit 0
