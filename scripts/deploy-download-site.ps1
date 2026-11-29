[CmdletBinding()]
param(
  [string]$IpaPath = "C:\Users\AomNote\Desktop\อัปโหลด\PaiVate-iOS-v1.0.0-unsigned-ipa\PaiVate-v1.0.0-unsigned.ipa",
  [string]$ProjectName = "paivate",
  [string]$StageDir = (Join-Path $env:LOCALAPPDATA "PaiVate\download-site")
)

$ErrorActionPreference = "Stop"

$WorkspaceRoot = Split-Path -Parent $PSScriptRoot
$SourceSiteDir = Join-Path $WorkspaceRoot "download-site"

if (-not (Test-Path -LiteralPath $SourceSiteDir)) {
  throw "Source directory not found: $SourceSiteDir"
}

if (-not (Test-Path -LiteralPath $IpaPath)) {
  throw "IPA file not found: $IpaPath"
}

$IpaItem = Get-Item -LiteralPath $IpaPath
Write-Host "Staging PaiVate download site to $StageDir ..." -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path $StageDir | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $StageDir "downloads") | Out-Null

# Mirror static site files (preserve .vercel link directory in StageDir)
robocopy $SourceSiteDir $StageDir /MIR /XD ".vercel" "downloads" /NFL /NDL /NJH /NJS /NC /NS | Out-Null
if ($LASTEXITCODE -gt 7) {
  throw "robocopy failed with exit code $LASTEXITCODE"
}

$TargetIpa = Join-Path (Join-Path $StageDir "downloads") $IpaItem.Name
Copy-Item -LiteralPath $IpaItem.FullName -Destination $TargetIpa -Force
Write-Host "Copied IPA: $($IpaItem.Name) ($([math]::Round($IpaItem.Length / 1MB, 2)) MB)" -ForegroundColor Green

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
