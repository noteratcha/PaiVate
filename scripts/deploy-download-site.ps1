[CmdletBinding()]
param(
  [string]$IpaPath = (Join-Path $env:LOCALAPPDATA "PaiVate\releases\PaiVate-v1.0.0-unsigned.ipa"),
  [string]$ApkPath = (Join-Path $env:LOCALAPPDATA "PaiVate\releases\PaiVate-v1.0.0-android.apk"),
  [string]$ProjectName = "paivate",
  [string]$StageDir = (Join-Path $env:LOCALAPPDATA "PaiVate\download-site")
)

$ErrorActionPreference = "Stop"

$WorkspaceRoot = Split-Path -Parent $PSScriptRoot
$SourceSiteDir = Join-Path $WorkspaceRoot "download-site"

if (-not (Test-Path -LiteralPath $SourceSiteDir)) {
  throw "Source directory not found: $SourceSiteDir"
}

Write-Host "Staging PaiVate download site to $StageDir ..." -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path $StageDir | Out-Null
$DownloadsDir = Join-Path $StageDir "downloads"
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
  if (-not (Test-Path -LiteralPath (Join-Path $StageDir ".vercel\project.json"))) {
    Write-Host "Linking Vercel project '$ProjectName' ..." -ForegroundColor Cyan
    vercel link --project $ProjectName --yes
    if ($LASTEXITCODE -ne 0) {
      throw "vercel link failed with exit code $LASTEXITCODE"
    }
  }

  Write-Host "Deploying to Vercel production ..." -ForegroundColor Cyan
  vercel deploy --prod --yes
  if ($LASTEXITCODE -ne 0) {
    throw "vercel deploy failed with exit code $LASTEXITCODE"
  }
} finally {
  Pop-Location
}
