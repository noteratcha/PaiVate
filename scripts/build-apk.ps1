<#
.SYNOPSIS
  Syncs PaiVate to %LOCALAPPDATA%\PaiVate\build, verifies TypeScript,
  and triggers a FREE Android APK cloud build via EAS Build
  (ready to install on Android phones or AION V CarPlay AI Box).

.EXAMPLE
  .\scripts\build-apk.ps1
#>
[CmdletBinding(PositionalBinding = $false)]
param(
  [ValidateSet("preview", "development")]
  [string]$Profile = "preview",
  [string]$BuildDir = (Join-Path $env:LOCALAPPDATA "PaiVate\build")
)

$ErrorActionPreference = "Stop"
$SyncScript = Join-Path $PSScriptRoot "sync-build.ps1"

# 1. Sync latest files and verify zero TypeScript errors
& $SyncScript -Check -BuildDir $BuildDir
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

# 2. Trigger EAS Android APK build in local build cache
Push-Location $BuildDir
try {
  Write-Host "[PaiVate] Starting FREE Android APK build (profile: $Profile)..." -ForegroundColor Cyan
  Write-Host "[PaiVate] If prompted, log in to your free Expo account (expo.dev)." -ForegroundColor Yellow
  npx --yes eas-cli build --platform android --profile $Profile
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
