[CmdletBinding()]
param(
  [ValidateSet("patch", "minor", "major")]
  [string]$Type = "patch",
  [string]$SetVersion = ""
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
  if ($SetVersion -notmatch '^\d+\.\d+\.\d+$') {
    throw "SetVersion must follow SemVer X.Y.Z (got '$SetVersion')"
  }
  $nextVersion = $SetVersion
} else {
  $parts = $currentVersion.Split('.')
  if ($parts.Count -ne 3) {
    throw "Current app.json version '$currentVersion' is not X.Y.Z"
  }
  $major = [int]$parts[0]
  $minor = [int]$parts[1]
  $patch = [int]$parts[2]
  switch ($Type) {
    "major" { $major += 1; $minor = 0; $patch = 0 }
    "minor" { $minor += 1; $patch = 0 }
    default { $patch += 1 }
  }
  $nextVersion = "$major.$minor.$patch"
}

$currentVersionCode = [int]$appObj.expo.android.versionCode
$nextVersionCode = $currentVersionCode + 1

$currentBuildNumber = [int]$appObj.expo.ios.buildNumber
$nextBuildNumber = $currentBuildNumber + 1

# Preserve clean 2-space JSON formatting with targeted replacements
$updatedAppText = $appText `
  -replace '("version"\s*:\s*)"[^"]+"', "`$1`"$nextVersion`"" `
  -replace '("buildNumber"\s*:\s*)"\d+"', "`$1`"$nextBuildNumber`"" `
  -replace '("versionCode"\s*:\s*)\d+', "`$1$nextVersionCode"

$updatedPkgText = $pkgText `
  -replace '(?m)^(\s*"version"\s*:\s*)"[^"]+"', "`$1`"$nextVersion`""

# Write UTF-8 without BOM
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($AppJsonPath, $updatedAppText, $utf8NoBom)
[System.IO.File]::WriteAllText($PkgJsonPath, $updatedPkgText, $utf8NoBom)

Write-Host "[PaiVate] Version bumped: $currentVersion -> $nextVersion" -ForegroundColor Green
Write-Host "[PaiVate] Android versionCode: $currentVersionCode -> $nextVersionCode" -ForegroundColor Cyan
Write-Host "[PaiVate] iOS buildNumber: $currentBuildNumber -> $nextBuildNumber" -ForegroundColor Cyan
