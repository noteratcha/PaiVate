<#
.SYNOPSIS
  Creates the permanent Google Play upload keystore for PaiVate.

.DESCRIPTION
  Writes to %LOCALAPPDATA%\PaiVate\keystore (outside Google Drive and git):
    paivate-upload.jks               the keystore (BACK IT UP)
    paivate-upload-credentials.txt   alias + passwords (BACK IT UP, keep private)
    paivate-upload.base64.txt        value for the GitHub secret PAIVATE_UPLOAD_KEYSTORE_BASE64
  Refuses to overwrite an existing keystore.
#>
[CmdletBinding()]
param(
  [string]$OutDir = (Join-Path $env:LOCALAPPDATA 'PaiVate\keystore'),
  [string]$Alias = 'paivate-upload'
)
$ErrorActionPreference = 'Stop'

$jks = Join-Path $OutDir 'paivate-upload.jks'
if (Test-Path -LiteralPath $jks) {
  throw "Keystore already exists: $jks (delete it yourself only if you are sure it was never uploaded to Google Play)"
}

# keytool: JAVA_HOME, PATH, or Android Studio's bundled JBR
$keytool = $null
if ($env:JAVA_HOME -and (Test-Path (Join-Path $env:JAVA_HOME 'bin\keytool.exe'))) {
  $keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe'
}
if (-not $keytool) {
  $cmd = Get-Command keytool -ErrorAction SilentlyContinue
  if ($cmd) { $keytool = $cmd.Source }
}
if (-not $keytool) {
  foreach ($p in @("$env:ProgramFiles\Android\Android Studio\jbr\bin\keytool.exe",
                   "$env:LOCALAPPDATA\Programs\Android Studio\jbr\bin\keytool.exe")) {
    if (Test-Path $p) { $keytool = $p; break }
  }
}
if (-not $keytool) { throw 'keytool not found (install a JDK or Android Studio)' }

function New-Secret {
  $bytes = New-Object byte[] 24
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  return ([Convert]::ToBase64String($bytes) -replace '[+/=]', 'x')
}

New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$storePass = New-Secret
$keyPass = $storePass   # PKCS12 keystores use one password for store and key

& $keytool -genkeypair -v -storetype PKCS12 -keystore $jks -alias $Alias `
  -keyalg RSA -keysize 4096 -validity 10000 `
  -storepass $storePass -keypass $keyPass `
  -dname 'CN=PaiVate, O=PaiVate, C=TH' | Out-Null
if ($LASTEXITCODE -ne 0) { throw "keytool failed ($LASTEXITCODE)" }

$creds = @"
PaiVate Google Play upload key — KEEP PRIVATE, BACK UP WITH paivate-upload.jks
Created: $(Get-Date -Format 'yyyy-MM-dd HH:mm')
GitHub secret PAIVATE_UPLOAD_KEY_ALIAS      = $Alias
GitHub secret PAIVATE_UPLOAD_STORE_PASSWORD = $storePass
GitHub secret PAIVATE_UPLOAD_KEY_PASSWORD   = $keyPass
GitHub secret PAIVATE_UPLOAD_KEYSTORE_BASE64 = contents of paivate-upload.base64.txt
"@
Set-Content -LiteralPath (Join-Path $OutDir 'paivate-upload-credentials.txt') -Value $creds -Encoding utf8
[Convert]::ToBase64String([IO.File]::ReadAllBytes($jks)) |
  Set-Content -LiteralPath (Join-Path $OutDir 'paivate-upload.base64.txt') -Encoding ascii -NoNewline

Write-Host "[PaiVate] Upload keystore created in $OutDir"
Write-Host '[PaiVate] Back up paivate-upload.jks + paivate-upload-credentials.txt somewhere safe (not in git).'
