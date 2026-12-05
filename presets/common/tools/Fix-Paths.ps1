<#
  CHURCHCAST path helper.
  Use this ONLY if you did not extract the package into C:\ChurchCast, or HymnFlow is not in C:\HymnFlow.
  It writes a NEW file next to the original (*.local.json) for you to import in OBS.
  It does not change OBS settings, install anything, or use the internet.
#>
param(
  [string]$PackageFolder = (Split-Path -Parent $PSScriptRoot),
  [string]$HymnFlowFolder = 'C:\HymnFlow'
)
$ErrorActionPreference = 'Stop'
$PackageFolder = (Resolve-Path -LiteralPath $PackageFolder).Path.TrimEnd('\')
$source = Get-ChildItem -LiteralPath $PackageFolder -Filter 'ChurchCast-*.json' |
  Where-Object Name -notlike '*.local.json' | Select-Object -First 1
if (-not $source) { throw "No ChurchCast scene collection found in $PackageFolder" }

$text = [IO.File]::ReadAllText($source.FullName)
$default = 'C:/ChurchCast/' + $source.BaseName
$text = $text.Replace($default, $PackageFolder.Replace('\', '/'))
$text = $text.Replace('file:///C:/HymnFlow', 'file:///' + $HymnFlowFolder.TrimEnd('\').Replace('\', '/'))

$out = Join-Path $PackageFolder ($source.BaseName + '.local.json')
[IO.File]::WriteAllText($out, $text, (New-Object Text.UTF8Encoding $false))
Write-Host "Created: $out"
Write-Host 'Now in OBS: Scene Collection > Import, and choose that file.'
if (-not (Test-Path -LiteralPath (Join-Path $HymnFlowFolder 'obs-overlay\index.html'))) {
  Write-Warning "HymnFlow was not found in $HymnFlowFolder. Lyrics scenes stay empty until it is there."
}
