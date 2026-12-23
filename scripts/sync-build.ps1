<#
.SYNOPSIS
  Syncs PaiVate source files and assets from Google Drive to the local build cache
  (%LOCALAPPDATA%\PaiVate\build) and optionally installs deps, runs TypeScript check,
  runs Expo Doctor, or starts the Expo dev server.

.EXAMPLE
  .\scripts\sync-build.ps1 -Check
  .\scripts\sync-build.ps1 -Doctor
  .\scripts\sync-build.ps1 -Start
  .\scripts\sync-build.ps1 -Start -Clear -Tunnel
#>
[CmdletBinding()]
param(
  [switch]$Install,
  [switch]$Check,
  [switch]$Doctor,
  [switch]$Start,
  [switch]$Clear,
  [switch]$Tunnel,
  [string]$BuildDir = (Join-Path $env:LOCALAPPDATA "PaiVate\build")
)

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
New-Item -ItemType Directory -Force -Path $BuildDir | Out-Null

Write-Host "[PaiVate] Syncing workspace -> $BuildDir" -ForegroundColor Cyan

# 1. Copy root config and entry files
$RootFiles = @(
  "App.tsx",
  "index.ts",
  "app.json",
  "app.config.js",
  "app.config.ts",
  "react-native.config.js",
  "eas.json",
  "package.json",
  "tsconfig.json",
  "babel.config.js",
  "metro.config.js"
)

foreach ($file in $RootFiles) {
  $srcPath = Join-Path $ProjectRoot $file
  if (Test-Path -LiteralPath $srcPath) {
    Copy-Item -LiteralPath $srcPath -Destination (Join-Path $BuildDir $file) -Force
  }
}

# 2. Mirror source and asset directories (excluding Windows/macOS metadata)
function Sync-Directory {
  param(
    [Parameter(Mandatory = $true)][string]$RelativeName
  )
  $srcDir = Join-Path $ProjectRoot $RelativeName
  $dstDir = Join-Path $BuildDir $RelativeName

  if (-not (Test-Path -LiteralPath $srcDir)) {
    return
  }

  New-Item -ItemType Directory -Force -Path $dstDir | Out-Null
  & robocopy $srcDir $dstDir /MIR /R:2 /W:1 /NFL /NDL /NJH /NJS /NC /NS /XF desktop.ini Thumbs.db .DS_Store | Out-Null
  if ($LASTEXITCODE -ge 8) {
    throw "Robocopy failed while syncing '$RelativeName' (exit code: $LASTEXITCODE)"
  }
}

Sync-Directory -RelativeName "src"
Sync-Directory -RelativeName "assets"
Sync-Directory -RelativeName "plugins"
Sync-Directory -RelativeName "modules"
Sync-Directory -RelativeName "tests"

Write-Host "[PaiVate] Sync complete." -ForegroundColor Green

Push-Location $BuildDir
try {
  $hasNodeModules = Test-Path -LiteralPath (Join-Path $BuildDir "node_modules")
  if ($Install -or (-not $hasNodeModules)) {
    Write-Host "[PaiVate] Running npm install in local build cache..." -ForegroundColor Cyan
    npm install
    if ($LASTEXITCODE -ne 0) {
      exit $LASTEXITCODE
    }
  }

  if ($Check) {
    Write-Host "[PaiVate] Running TypeScript check (npx tsc --noEmit)..." -ForegroundColor Cyan
    npx tsc --noEmit
    if ($LASTEXITCODE -ne 0) {
      Write-Host "[PaiVate] TypeScript check failed!" -ForegroundColor Red
      exit $LASTEXITCODE
    }
    Write-Host "[PaiVate] TypeScript check passed (0 errors)." -ForegroundColor Green
  }

  if ($Doctor) {
    Write-Host "[PaiVate] Running Expo Doctor..." -ForegroundColor Cyan
    npx --yes expo-doctor
    if ($LASTEXITCODE -ne 0) {
      exit $LASTEXITCODE
    }
  }

  if ($Start) {
    $expoArgs = @("expo", "start")
    if ($Clear) { $expoArgs += "--clear" }
    if ($Tunnel) { $expoArgs += "--tunnel" }
    Write-Host "[PaiVate] Starting Expo dev server: npx $($expoArgs -join ' ')" -ForegroundColor Cyan
    & npx @expoArgs
    exit $LASTEXITCODE
  }
} finally {
  Pop-Location
}
