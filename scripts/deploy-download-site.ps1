[CmdletBinding()]
param(
  [string]$IpaPath = "",
  [string]$ApkPath = "",
  [string]$ProjectName = "paivate",
  [string]$StageDir = (Join-Path $env:LOCALAPPDATA "PaiVate\download-site")
)

$ErrorActionPreference = "Stop"

$WorkspaceRoot = Split-Path -Parent $PSScriptRoot
$SourceSiteDir = Join-Path $WorkspaceRoot "download-site"
$ReleasesDir = Join-Path $env:LOCALAPPDATA "PaiVate\releases"

if (-not $IpaPath -and (Test-Path -LiteralPath $ReleasesDir)) {
  $latestIpa = Get-ChildItem -LiteralPath $ReleasesDir -Filter "PaiVate-v*-unsigned.ipa" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($latestIpa) { $IpaPath = $latestIpa.FullName }
}

if (-not $ApkPath -and (Test-Path -LiteralPath $ReleasesDir)) {
  $latestApk = Get-ChildItem -LiteralPath $ReleasesDir -Filter "PaiVate-v*-android.apk" -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($latestApk) { $ApkPath = $latestApk.FullName }
}

if (-not (Test-Path -LiteralPath $SourceSiteDir)) {
  throw "Source directory not found: $SourceSiteDir"
}

Write-Host "Staging PaiVate download site to $StageDir ..." -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path $StageDir | Out-Null
$DownloadsDir = Join-Path $StageDir "downloads"
if (Test-Path -LiteralPath $DownloadsDir) {
  # -LiteralPath does not expand "*", so enumerate files explicitly (BUG-033)
  Get-ChildItem -LiteralPath $DownloadsDir -File -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue
}
New-Item -ItemType Directory -Force -Path $DownloadsDir | Out-Null

# Mirror static site files (preserve .vercel link directory and downloads/)
robocopy $SourceSiteDir $StageDir /MIR /XD ".vercel" "downloads" /NFL /NDL /NJH /NJS /NC /NS | Out-Null
if ($LASTEXITCODE -gt 7) {
  throw "robocopy failed with exit code $LASTEXITCODE"
}

$copiedAny = $false
if ($IpaPath -and (Test-Path -LiteralPath $IpaPath)) {
  $IpaItem = Get-Item -LiteralPath $IpaPath
  Copy-Item -LiteralPath $IpaItem.FullName -Destination (Join-Path $DownloadsDir $IpaItem.Name) -Force
  Write-Host "Copied IPA: $($IpaItem.Name) ($([math]::Round($IpaItem.Length / 1MB, 2)) MB)" -ForegroundColor Green
  $copiedAny = $true
} else {
  Write-Warning "IPA file not found (skipping): $IpaPath"
}

if ($ApkPath -and (Test-Path -LiteralPath $ApkPath)) {
  $ApkItem = Get-Item -LiteralPath $ApkPath
  Copy-Item -LiteralPath $ApkItem.FullName -Destination (Join-Path $DownloadsDir $ApkItem.Name) -Force
  Write-Host "Copied APK: $($ApkItem.Name) ($([math]::Round($ApkItem.Length / 1MB, 2)) MB)" -ForegroundColor Green
  $copiedAny = $true
} else {
  Write-Warning "APK file not found (skipping): $ApkPath"
}

if (-not $copiedAny) {
  throw "Neither IPA nor APK file found to deploy."
}

Push-Location $StageDir
try {
  $prevEap = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  if (-not (Test-Path -LiteralPath (Join-Path $StageDir ".vercel\project.json"))) {
    Write-Host "Linking Vercel project '$ProjectName' ..." -ForegroundColor Cyan
    vercel link --project $ProjectName --scope noteratchas-projects --yes
    if ($LASTEXITCODE -ne 0) {
      throw "vercel link failed with exit code $LASTEXITCODE"
    }
  }

  Write-Host "Deploying to Vercel production ..." -ForegroundColor Cyan
  vercel deploy --prod --scope noteratchas-projects --yes
  $deployExit = $LASTEXITCODE
  $ErrorActionPreference = $prevEap
  if ($deployExit -ne 0) {
    throw "vercel deploy failed with exit code $deployExit"
  }
} finally {
  Pop-Location
}
