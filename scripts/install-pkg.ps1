<#
.SYNOPSIS
  Safely installs Expo or npm dependencies inside %LOCALAPPDATA%\PaiVate\build
  (avoiding Google Drive TAR_ENTRY_ERROR) and copies the updated package.json back
  to the Google Drive workspace.

.EXAMPLE
  .\scripts\install-pkg.ps1 expo-file-system
  .\scripts\install-pkg.ps1 -Dev vitest @types/node
#>
[CmdletBinding(PositionalBinding = $false)]
param(
  [switch]$Dev,
  [Parameter(Mandatory = $true, Position = 0, ValueFromRemainingArguments = $true)]
  [string[]]$Packages,
  [string]$BuildDir = (Join-Path $env:LOCALAPPDATA "PaiVate\build")
)

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$SyncScript = Join-Path $PSScriptRoot "sync-build.ps1"

# Ensure local cache exists and has latest package.json / app.json
& $SyncScript -BuildDir $BuildDir

Push-Location $BuildDir
try {
  if ($Dev) {
    Write-Host "[PaiVate] Installing devDependencies: $($Packages -join ', ')" -ForegroundColor Cyan
    npm install --save-dev @Packages
  } else {
    Write-Host "[PaiVate] Installing Expo-compatible dependencies: $($Packages -join ', ')" -ForegroundColor Cyan
    npx expo install @Packages
  }

  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }

  Copy-Item -LiteralPath (Join-Path $BuildDir "package.json") -Destination (Join-Path $ProjectRoot "package.json") -Force
  Write-Host "[PaiVate] Updated package.json synced back to workspace." -ForegroundColor Green
} finally {
  Pop-Location
}
