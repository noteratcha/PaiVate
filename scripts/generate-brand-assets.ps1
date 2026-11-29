<#
.SYNOPSIS
  Generates PaiVate official high-resolution brand icons and splash assets
  for iOS, Android Adaptive Icons, Web favicon, and the Vercel download site.
#>
[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing

$WorkspaceRoot = Split-Path -Parent $PSScriptRoot
$AssetsDir = Join-Path $WorkspaceRoot "assets"
$DownloadSiteDir = Join-Path $WorkspaceRoot "download-site"

function New-RoundedRectPath {
  param(
    [float]$X, [float]$Y, [float]$W, [float]$H, [float]$R
  )
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $R * 2
  $path.AddArc($X, $Y, $d, $d, 180, 90)
  $path.AddArc($X + $W - $d, $Y, $d, $d, 270, 90)
  $path.AddArc($X + $W - $d, $Y + $H - $d, $d, $d, 0, 90)
  $path.AddArc($X, $Y + $H - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-PaiVateBackground {
  param(
    [System.Drawing.Graphics]$Graphics,
    [int]$Size
  )
  $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.Point(0, 0)),
    (New-Object System.Drawing.Point($Size, $Size)),
    [System.Drawing.Color]::FromArgb(255, 11, 17, 32),
    [System.Drawing.Color]::FromArgb(255, 23, 37, 66)
  )
  $Graphics.FillRectangle($bgBrush, 0, 0, $Size, $Size)
  $bgBrush.Dispose()

  # Subtle emerald radial glow
  $glowPath = New-Object System.Drawing.Drawing2D.GraphicsPath
  $glowPad = [int]($Size * 0.08)
  $glowPath.AddEllipse($glowPad, $glowPad, $Size - ($glowPad * 2), $Size - ($glowPad * 2))
  $glowBrush = New-Object System.Drawing.Drawing2D.PathGradientBrush($glowPath)
  $glowBrush.CenterColor = [System.Drawing.Color]::FromArgb(52, 34, 197, 94)
  $glowBrush.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 34, 197, 94))
  $Graphics.FillPath($glowBrush, $glowPath)
  $glowBrush.Dispose()
  $glowPath.Dispose()
}

function Draw-PaiVateEmblem {
  param(
    [System.Drawing.Graphics]$Graphics,
    [int]$Size,
    [float]$Scale = 1.0,
    [switch]$Monochrome,
    [switch]$DrawCardFill
  )

  $cx = $Size / 2.0
  $cy = $Size / 2.0
  $cardSize = $Size * 0.78 * $Scale
  $cardX = $cx - ($cardSize / 2.0)
  $cardY = $cy - ($cardSize / 2.0)
  $cardRadius = $cardSize * 0.24

  $cardPath = New-RoundedRectPath -X $cardX -Y $cardY -W $cardSize -H $cardSize -R $cardRadius

  if ($DrawCardFill -and -not $Monochrome) {
    $pt1 = New-Object System.Drawing.PointF([float]$cardX, [float]$cardY)
    $pt2 = New-Object System.Drawing.PointF([float]($cardX + $cardSize), [float]($cardY + $cardSize))
    $cardBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
      $pt1,
      $pt2,
      [System.Drawing.Color]::FromArgb(255, 15, 23, 42),
      [System.Drawing.Color]::FromArgb(255, 30, 41, 59)
    )
    $Graphics.FillPath($cardBrush, $cardPath)
    $cardBrush.Dispose()
  }

  $ringWidth = [Math]::Max(3.0, $Size * 0.022 * $Scale)
  $ringColor = if ($Monochrome) {
    [System.Drawing.Color]::FromArgb(230, 255, 255, 255)
  } else {
    [System.Drawing.Color]::FromArgb(140, 34, 197, 94)
  }
  $ringPen = New-Object System.Drawing.Pen($ringColor, $ringWidth)
  $Graphics.DrawPath($ringPen, $cardPath)
  $ringPen.Dispose()
  $cardPath.Dispose()

  # Crisp dual-tone "P" (white) + "V" (emerald) typography
  $fontSize = $Size * 0.35 * $Scale
  $font = New-Object System.Drawing.Font("Segoe UI", $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $sf = [System.Drawing.StringFormat]::GenericTypographic
  $sf.FormatFlags = $sf.FormatFlags -bor [System.Drawing.StringFormatFlags]::MeasureTrailingSpaces

  $pSize = $Graphics.MeasureString("P", $font, 2000, $sf)
  $vSize = $Graphics.MeasureString("V", $font, 2000, $sf)
  $kerning = -$Size * 0.014 * $Scale
  $totalW = $pSize.Width + $vSize.Width + $kerning
  $startX = $cx - ($totalW / 2.0)
  $textY = $cy - ($pSize.Height / 2.0) - ($Size * 0.025 * $Scale)

  $pColor = [System.Drawing.Color]::FromArgb(255, 248, 250, 252)
  $vColor = if ($Monochrome) {
    [System.Drawing.Color]::FromArgb(255, 255, 255, 255)
  } else {
    [System.Drawing.Color]::FromArgb(255, 34, 197, 94)
  }

  $pBrush = New-Object System.Drawing.SolidBrush($pColor)
  $vBrush = New-Object System.Drawing.SolidBrush($vColor)

  $Graphics.DrawString("P", $font, $pBrush, $startX, $textY, $sf)
  $Graphics.DrawString("V", $font, $vBrush, ($startX + $pSize.Width + $kerning), $textY, $sf)

  # Minimalist emerald privacy accent pill below monogram
  $barW = $cardSize * 0.30
  $barH = [Math]::Max(3.0, $Size * 0.024 * $Scale)
  $barX = $cx - ($barW / 2.0)
  $barY = $cy + ($cardSize * 0.27)
  $barPath = New-RoundedRectPath -X $barX -Y $barY -W $barW -H $barH -R ($barH / 2.0)
  $barColor = if ($Monochrome) {
    [System.Drawing.Color]::FromArgb(220, 255, 255, 255)
  } else {
    [System.Drawing.Color]::FromArgb(235, 34, 197, 94)
  }
  $barBrush = New-Object System.Drawing.SolidBrush($barColor)
  $Graphics.FillPath($barBrush, $barPath)

  $barBrush.Dispose()
  $barPath.Dispose()
  $pBrush.Dispose()
  $vBrush.Dispose()
  $font.Dispose()
}

function Save-IconAsset {
  param(
    [string]$Path,
    [int]$Size,
    [float]$Scale = 1.0,
    [switch]$WithBackground,
    [switch]$Monochrome,
    [switch]$DrawCardFill
  )
  $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

  if ($WithBackground) {
    Draw-PaiVateBackground -Graphics $g -Size $Size
  } else {
    $g.Clear([System.Drawing.Color]::Transparent)
  }

  Draw-PaiVateEmblem -Graphics $g -Size $Size -Scale $Scale -Monochrome:$Monochrome -DrawCardFill:$DrawCardFill

  $bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
  Write-Host "  [OK] $Path ($((Get-Item $Path).Length) bytes)" -ForegroundColor Green
}

Write-Host "[PaiVate] Generating official brand icons & splash assets..." -ForegroundColor Cyan

# 1. iOS & Main App Icon (1024x1024 opaque — App Store compliant)
Save-IconAsset -Path (Join-Path $AssetsDir "icon.png") -Size 1024 -Scale 1.0 -WithBackground

# 2. Splash Screen Icon (1024x1024 transparent with card emblem)
Save-IconAsset -Path (Join-Path $AssetsDir "splash-icon.png") -Size 1024 -Scale 0.72 -DrawCardFill

# 3. Android Adaptive Icon Foreground (1024x1024 transparent, 66% safe zone)
Save-IconAsset -Path (Join-Path $AssetsDir "android-icon-foreground.png") -Size 1024 -Scale 0.64

# 4. Android Adaptive Icon Background (1024x1024 opaque gradient)
$bgBmp = New-Object System.Drawing.Bitmap(1024, 1024, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bgG = [System.Drawing.Graphics]::FromImage($bgBmp)
$bgG.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
Draw-PaiVateBackground -Graphics $bgG -Size 1024
$androidBgPath = Join-Path $AssetsDir "android-icon-background.png"
$bgBmp.Save($androidBgPath, [System.Drawing.Imaging.ImageFormat]::Png)
$bgG.Dispose()
$bgBmp.Dispose()
Write-Host "  [OK] $androidBgPath ($((Get-Item $androidBgPath).Length) bytes)" -ForegroundColor Green

# 5. Android Monochrome Icon (1024x1024 white on transparent, 66% safe zone)
Save-IconAsset -Path (Join-Path $AssetsDir "android-icon-monochrome.png") -Size 1024 -Scale 0.64 -Monochrome

# 6. Web Favicon (64x64)
Save-IconAsset -Path (Join-Path $AssetsDir "favicon.png") -Size 64 -Scale 1.0 -WithBackground

# 7. Sync matching 512x512 icon to Vercel download-site
if (Test-Path $DownloadSiteDir) {
  Save-IconAsset -Path (Join-Path $DownloadSiteDir "icon.png") -Size 512 -Scale 1.0 -WithBackground
}

Write-Host "[PaiVate] All brand assets generated cleanly." -ForegroundColor Cyan
