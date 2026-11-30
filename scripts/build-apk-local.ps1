<#
.SYNOPSIS
  Builds a standalone Android Release .apk locally in %LOCALAPPDATA%\PaiVate\build
  using the installed Android SDK & Android Studio JBR (never touches Google Drive
  with node_modules or android/gradle files), and optionally installs + launches
  it on a connected ADB device.

  Uses a Gradle init script (`androidComponents.finalizeDsl`) to redirect CMake's
  `buildStagingDirectory` into `%USERPROFILE%\.c\<short-name>` so deep
  `node_modules/react-native-worklets` object paths stay well below Windows'
  260-character MAX_PATH limit in Ninja (BUG-021).

.EXAMPLE
  .\scripts\build-apk-local.ps1
  .\scripts\build-apk-local.ps1 -Install -Device "192.168.1.180:34831"
#>
[CmdletBinding()]
param(
  [switch]$Install,
  [switch]$CleanPrebuild,
  [string]$Device = "",
  [string]$BuildDir = (Join-Path $env:LOCALAPPDATA "PaiVate\build"),
  [string]$OutDir = (Join-Path $env:LOCALAPPDATA "PaiVate\dist-apk")
)

$ErrorActionPreference = "Stop"

# 1. Locate JDK (Android Studio JBR or JAVA_HOME)
$javaCandidates = @(
  $env:JAVA_HOME,
  "C:\Program Files\Android\Android Studio\jbr",
  "C:\Program Files\Eclipse Adoptium\jdk-17*",
  "C:\Program Files\Microsoft\jdk-17*"
) | Where-Object { $_ } | ForEach-Object { Resolve-Path $_ -ErrorAction SilentlyContinue } | Select-Object -ExpandProperty Path

$JavaHome = $javaCandidates | Where-Object { Test-Path (Join-Path $_ "bin\java.exe") } | Select-Object -First 1
if (-not $JavaHome) {
  throw "JDK not found. Install Android Studio or JDK 17 and set JAVA_HOME."
}

# 2. Locate Android SDK
$SdkCandidates = @(
  $env:ANDROID_HOME,
  $env:ANDROID_SDK_ROOT,
  (Join-Path $env:LOCALAPPDATA "Android\Sdk")
) | Where-Object { $_ -and (Test-Path $_) }
$AndroidHome = $SdkCandidates | Select-Object -First 1
if (-not $AndroidHome) {
  throw "Android SDK not found. Set ANDROID_HOME."
}

$env:JAVA_HOME = $JavaHome
$env:ANDROID_HOME = $AndroidHome
$env:ANDROID_SDK_ROOT = $AndroidHome
$env:PATH = "$(Join-Path $JavaHome 'bin');$(Join-Path $AndroidHome 'platform-tools');$env:PATH"

Write-Host "[PaiVate] JAVA_HOME    = $JavaHome" -ForegroundColor Cyan
Write-Host "[PaiVate] ANDROID_HOME = $AndroidHome" -ForegroundColor Cyan

# 3. Sync workspace + run TypeScript check
$SyncScript = Join-Path $PSScriptRoot "sync-build.ps1"
& $SyncScript -Check -BuildDir $BuildDir
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$AppCfg = Get-Content (Join-Path $ProjectRoot "app.json") -Raw | ConvertFrom-Json
$Version = if ($AppCfg.expo.version) { $AppCfg.expo.version } else { "1.0.0" }
$PackageId = $AppCfg.expo.android.package

Push-Location $BuildDir
try {
  if ($CleanPrebuild -or (-not (Test-Path (Join-Path $BuildDir "android\gradlew.bat")))) {
    Write-Host "[PaiVate] Running npx expo prebuild --platform android --clean ..." -ForegroundColor Cyan
    npx expo prebuild --platform android --clean
    if ($LASTEXITCODE -ne 0) {
      exit $LASTEXITCODE
    }
  }

  $AndroidDir = Join-Path $BuildDir "android"
  $LocalProps = Join-Path $AndroidDir "local.properties"
  $EscapedSdk = $AndroidHome.Replace("\", "\\")
  Set-Content -Path $LocalProps -Value "sdk.dir=$EscapedSdk" -Encoding ASCII

  # Write Gradle init script that shortens CMake buildStagingDirectory on Windows (BUG-021)
  $InitGradle = Join-Path $AndroidDir "paivate-short-cxx.init.gradle"
  $InitScriptContent = @'
allprojects { proj ->
  ['com.android.library', 'com.android.application'].each { pluginId ->
    proj.plugins.withId(pluginId) {
      def comps = proj.extensions.findByName('androidComponents')
      if (comps != null) {
        comps.finalizeDsl { ext ->
          def cmake = ext.externalNativeBuild?.cmake
          if (cmake != null && cmake.path != null) {
            def shortName = proj.name.replace('react-native-', 'rn-').replace('expo-modules-', 'em-')
            def shortDir = new File(System.getProperty('user.home'), ".c/${shortName}")
            cmake.buildStagingDirectory = shortDir
            println "[PaiVate] Short CMake staging for ${proj.name} -> ${shortDir}"
          }
        }
      }
    }
  }
}
'@
  Set-Content -Path $InitGradle -Value $InitScriptContent -Encoding ASCII

  Write-Host "[PaiVate] Building Release APK via Gradle (assembleRelease)..." -ForegroundColor Cyan
  Push-Location $AndroidDir
  try {
    & .\gradlew.bat --init-script $InitGradle assembleRelease --no-daemon -PreactNativeArchitectures=arm64-v8a
    if ($LASTEXITCODE -ne 0) {
      exit $LASTEXITCODE
    }
  } finally {
    Pop-Location
  }

  $BuiltApk = Join-Path $AndroidDir "app\build\outputs\apk\release\app-release.apk"
  if (-not (Test-Path -LiteralPath $BuiltApk)) {
    throw "Release APK not found at $BuiltApk"
  }

  New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
  $OutApk = Join-Path $OutDir "PaiVate-v$Version-android.apk"
  Copy-Item -LiteralPath $BuiltApk -Destination $OutApk -Force

  $fi = Get-Item -LiteralPath $OutApk
  $sha = (Get-FileHash -LiteralPath $OutApk -Algorithm SHA256).Hash.ToLower()
  Write-Host "[PaiVate] Built APK: $OutApk ($([math]::Round($fi.Length / 1MB, 2)) MB)" -ForegroundColor Green
  Write-Host "[PaiVate] SHA-256: $sha" -ForegroundColor Green

  if ($Install) {
    $adb = Join-Path $AndroidHome "platform-tools\adb.exe"
    $adbArgs = @()
    if ($Device) { $adbArgs += @("-s", $Device) }

    Write-Host "[PaiVate] Installing APK to Android device..." -ForegroundColor Cyan
    & $adb @adbArgs install -r -g $OutApk
    if ($LASTEXITCODE -ne 0) {
      exit $LASTEXITCODE
    }
    Write-Host "[PaiVate] Launching $PackageId ..." -ForegroundColor Cyan
    & $adb @adbArgs shell monkey -p $PackageId -c android.intent.category.LAUNCHER 1
  }
} finally {
  Pop-Location
}
