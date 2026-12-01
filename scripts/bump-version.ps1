[CmdletBinding()]
param(
  [string]$SetVersion = "",
  # Kept for backwards compatibility with older docs/commands; timestamp format is now always used unless -SetVersion is supplied.
  [ValidateSet("timestamp", "patch", "minor", "major")]
  [string]$Type = "timestamp"
)

$ErrorActionPreference = "Stop"

$WorkspaceRoot = Split-Path -Parent $PSScriptRoot
$AppJsonPath = Join-Path $WorkspaceRoot "app.json"
$PkgJsonPath = Join-Path $WorkspaceRoot "package.json"

$appText = Get-Content -LiteralPath $AppJsonPath -Raw -Encoding UTF8
$pkgText = Get-Content -LiteralPath $PkgJsonPath -Raw -Encoding UTF8
$appObj = $appText | ConvertFrom-Json
$pkgObj = $pkgText | ConvertFrom-Json

$currentVersion = [string]$appObj.expo.version
if ($SetVersion) {
  if ($SetVersion -notmatch '^\d{4}\.\d{4}\.\d{4}$') {
    throw "SetVersion must follow YYYY.MMDD.HHmm (0000.0000.0000), got '$SetVersion'"
  }
  $nextVersion = $SetVersion
} else {
  $now = Get-Date
  $nextVersion = $now.ToString("yyyy.MMdd.HHmm")
  if ($nextVersion -eq $currentVersion) {
    # Ensure consecutive runs within the same minute still advance deterministically
    $nextVersion = $now.AddMinutes(1).ToString("yyyy.MMdd.HHmm")
  }
}

$currentVersionCode = [int]$appObj.expo.android.versionCode
$nextVersionCode = $currentVersionCode + 1

$currentBuildNumber = [int]$appObj.expo.ios.buildNumber
$nextBuildNumber = $currentBuildNumber + 1

# Preserve clean 2-space JSON formatting with braced capture group ${1} so numeric values never collide with $1
$updatedAppText = $appText `
  -replace '("version"\s*:\s*)"[^"]+"', "`${1}`"$nextVersion`"" `
  -replace '("buildNumber"\s*:\s*)"\d+"', "`${1}`"$nextBuildNumber`"" `
  -replace '("versionCode"\s*:\s*)\d+', "`${1}$nextVersionCode"

$updatedPkgText = $pkgText `
  -replace '(?m)^(\s*"version"\s*:\s*)"[^"]+"', "`${1}`"$nextVersion`""

# Validate JSON integrity before writing to disk
$null = $updatedAppText | ConvertFrom-Json
$null = $updatedPkgText | ConvertFrom-Json

# Write UTF-8 without BOM
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($AppJsonPath, $updatedAppText, $utf8NoBom)
[System.IO.File]::WriteAllText($PkgJsonPath, $updatedPkgText, $utf8NoBom)

Write-Host "[PaiVate] Version bumped: $currentVersion -> $nextVersion (YYYY.MMDD.HHmm)" -ForegroundColor Green
Write-Host "[PaiVate] Android versionCode: $currentVersionCode -> $nextVersionCode" -ForegroundColor Cyan
Write-Host "[PaiVate] iOS buildNumber: $currentBuildNumber -> $nextBuildNumber" -ForegroundColor Cyan
