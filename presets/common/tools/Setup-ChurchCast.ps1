<#
  CHURCHCAST setup assistant (Windows PowerShell 5.1 or newer).

  What it does, with your OK at each step:
    1. Checks that OBS is closed and (optionally) that HymnFlow is in place.
    2. Copies the scene collection into OBS (what Scene Collection > Import does),
       with its file paths pointing at where you really put this folder.
    3. Copies the streaming profile(s) you choose into OBS (what Profile > Import does).
    4. Optionally adds the HymnFlow control panel to OBS as a dock.

  What it never does: use the internet, install programs, touch stream keys, change
  your existing scenes or profiles (an existing item is skipped unless you pass
  -Replace, and then a backup is made first), or run anything in the background.
  Everything it adds is listed in a receipt, so  -Undo  can remove it again.

  Options:
    -DryRun            show what would happen, change nothing
    -Yes               accept the default answer to every question
    -StreamingProfile  limited | standard | high | all   (default: your wizard choice, else standard)
    -HymnFlowFolder    where HymnFlow is  (default C:\HymnFlow)
    -NoDock            do not add the HymnFlow dock
    -Customise         ask for your church name, logo, colour and countdown (asked by default
                       when you run it by hand; skipped for a package the Setup Wizard already customised)
    -NoCustomise       do not ask; install the package as it is
    -ChurchName, -ServiceTitle, -SpeakerName, -SpeakerRole, -Contact, -ScriptureReference,
    -Accent '#RRGGBB', -LogoPath 'C:\path\logo.png', -CountdownMinutes 10, -NoiseSuppression
                       give your details on the command line instead of being asked
    -Replace           replace a ChurchCast item that is already in OBS (backup first)
    -Undo              remove what this assistant added earlier
    -ObsConfigDir      OBS settings folder (default %APPDATA%\obs-studio; for testing or portable OBS)
#>
[CmdletBinding()]
param(
  [string]$PackageFolder = '',
  [string]$HymnFlowFolder = 'C:\HymnFlow',
  [string]$ObsConfigDir = (Join-Path $env:APPDATA 'obs-studio'),
  [ValidateSet('', 'limited', 'standard', 'high', 'all')][string]$StreamingProfile = '',
  [switch]$NoDock,
  [switch]$Replace,
  [switch]$DryRun,
  [switch]$Undo,
  [switch]$Yes,
  [switch]$Customise,
  [switch]$NoCustomise,
  [string]$ChurchName = '',
  [string]$ServiceTitle = '',
  [string]$SpeakerName = '',
  [string]$SpeakerRole = '',
  [string]$Contact = '',
  [string]$ScriptureReference = '',
  [string]$Accent = '',
  [string]$LogoPath = '',
  [int]$CountdownMinutes = 0,
  [switch]$NoiseSuppression
)
$ErrorActionPreference = 'Stop'
if ($PackageFolder -eq '') { $PackageFolder = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path) }
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$customConfig = $PSBoundParameters.ContainsKey('ObsConfigDir')
$utf8 = New-Object System.Text.UTF8Encoding $false
$script:changes = 0

function Say($text, $colour = 'Gray') { Write-Host $text -ForegroundColor $colour }
function Step($text) { Write-Host ''; Write-Host $text -ForegroundColor Cyan }
function Ask($question, [bool]$default = $true) {
  if ($Yes) { return $default }
  $hint = if ($default) { 'Y/n' } else { 'y/N' }
  while ($true) {
    $a = (Read-Host "$question [$hint]").Trim().ToLower()
    if ($a -eq '') { return $default }
    if ($a -in @('y', 'yes')) { return $true }
    if ($a -in @('n', 'no')) { return $false }
  }
}
function Fail($text) { Write-Host ''; Write-Host "STOPPED: $text" -ForegroundColor Red; Write-Host 'Nothing was changed after this point.' -ForegroundColor Red; exit 1 }
function Act($what) { $script:changes++; if ($DryRun) { Say "  (dry run) would $what" Yellow; return $false }; Say "  $what" Green; return $true }

function Test-ObsRunning {
  if ($customConfig) { return $false }
  return [bool](Get-Process -Name 'obs64' -ErrorAction SilentlyContinue)
}

function Get-DockEntries($line) {
  # the line is  ExtraBrowserDocks=[{...}, {...}]
  $json = $line.Substring($line.IndexOf('=') + 1).Trim()
  try { $parsed = $json | ConvertFrom-Json } catch { return $null }
  $list = New-Object System.Collections.ArrayList
  foreach ($p in $parsed) { foreach ($q in @($p)) { [void]$list.Add($q) } }   # PowerShell 5.1 may nest the array
  return ,$list.ToArray()
}

function Read-Value($label, $default) {
  $shown = if ($default -ne '') { " [$default]" } else { '' }
  $v = (Read-Host "  $label$shown").Trim()
  if ($v -eq '') { return $default }
  return $v
}
function ConvertTo-ObsColour($hex) {
  # OBS stores colours as ABGR integers (same rule as the Setup Wizard)
  $n = [Convert]::ToInt64($hex.TrimStart('#'), 16)
  $r = ($n -shr 16) -band 255; $g = ($n -shr 8) -band 255; $b = $n -band 255
  return [int64](4278190080 + ($b * 65536) + ($g * 256) + $r)
}
function Get-AccentWarning($hex) {
  $lum = {
    param($h)
    $n = [Convert]::ToInt64($h.TrimStart('#'), 16)
    $v = @((($n -shr 16) -band 255), (($n -shr 8) -band 255), ($n -band 255)) | ForEach-Object { $c = $_ / 255.0; if ($c -le 0.03928) { $c / 12.92 } else { [Math]::Pow(($c + 0.055) / 1.055, 2.4) } }
    return 0.2126 * $v[0] + 0.7152 * $v[1] + 0.0722 * $v[2]
  }
  $a = & $lum $hex; $b = & $lum '#0b1426'
  $hi = [Math]::Max($a, $b); $lo = [Math]::Min($a, $b)
  if ((($hi + 0.05) / ($lo + 0.05)) -lt 4.5) { return 'This accent colour is dark, so small accent-coloured text will be hard to read on the dark background. Pick a brighter colour.' }
  return $null
}
function Convert-Logo($from, $to) {
  # Fit the picture inside a transparent 512x512 square so it is not stretched.
  Add-Type -AssemblyName System.Drawing
  $img = [System.Drawing.Image]::FromFile($from)
  try {
    $size = 512
    $bmp = New-Object System.Drawing.Bitmap $size, $size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    $scale = [Math]::Min($size / $img.Width, $size / $img.Height)
    $w = [int]($img.Width * $scale); $h = [int]($img.Height * $scale)
    $g.DrawImage($img, [int](($size - $w) / 2), [int](($size - $h) / 2), $w, $h)
    $g.Dispose()
    New-Item -ItemType Directory -Path (Split-Path -Parent $to) -Force | Out-Null
    $bmp.Save($to, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
  } finally { $img.Dispose() }
}
function Find-CollectionByName($dir, $name) {
  # OBS saves an imported collection under a cleaned-up file name (spaces become underscores),
  # so match on the collection's own name, which is the first key of the file.
  if (-not (Test-Path -LiteralPath $dir)) { return $null }
  foreach ($f in Get-ChildItem -LiteralPath $dir -Filter '*.json' -File -ErrorAction SilentlyContinue) {
    $text = [IO.File]::ReadAllText($f.FullName)
    $m = [regex]::Match($text, '\A\uFEFF?\s*\{\s*"name"\s*:\s*"([^"]*)"')   # "name" is the first key in OBS collection files
    if ($m.Success -and $m.Groups[1].Value -eq $name) { return $f.FullName }
  }
  return $null
}
function Find-ProfileByName($dir, $name) {
  if (-not (Test-Path -LiteralPath $dir)) { return $null }
  foreach ($d in Get-ChildItem -LiteralPath $dir -Directory -ErrorAction SilentlyContinue) {
    $ini = Join-Path $d.FullName 'basic.ini'
    if (Test-Path -LiteralPath $ini) {
      $m = [regex]::Match([IO.File]::ReadAllText($ini), '(?m)^Name=(.*?)\r?$')
      if ($m.Success -and $m.Groups[1].Value -eq $name) { return $d.FullName }
    }
  }
  return $null
}

# ---------------------------------------------------------------- undo
$receiptPath = Join-Path $ObsConfigDir 'churchcast-install.json'
if ($Undo) {
  Step 'Undo: remove what the ChurchCast setup assistant added'
  if (Test-ObsRunning) { Fail 'OBS is running. Close OBS (also from the system tray) and run this again.' }
  if (-not (Test-Path -LiteralPath $receiptPath)) { Fail "No receipt found at $receiptPath. Nothing to undo." }
  $r = Get-Content -LiteralPath $receiptPath -Raw | ConvertFrom-Json
  $items = @()
  foreach ($f in @($r.files)) { $items += $f }
  foreach ($d in @($r.folders)) { $items += $d }
  foreach ($i in $items) { Say "  $i" }
  if ($r.dockUuid) { Say '  the HymnFlow dock entry in user.ini' }
  if (-not (Ask 'Remove these items from OBS?' $true)) { Say 'Left everything as it is.'; exit 0 }
  foreach ($f in @($r.files)) { if (Test-Path -LiteralPath $f) { if (Act "remove $f") { Remove-Item -LiteralPath $f -Force } } }
  foreach ($d in @($r.folders)) { if (Test-Path -LiteralPath $d) { if (Act "remove folder $d") { Remove-Item -LiteralPath $d -Recurse -Force } } }
  if ($r.dockUuid) {
    $ini = Join-Path $ObsConfigDir 'user.ini'
    if (Test-Path -LiteralPath $ini) {
      $lines = [IO.File]::ReadAllLines($ini)
      $out = @()
      foreach ($l in $lines) {
        if ($l.StartsWith('ExtraBrowserDocks=')) {
          $all = Get-DockEntries $l
          $keep = @($all | Where-Object { $_.uuid -ne $r.dockUuid })
          $parts = foreach ($k in $keep) { '{"title": "' + $k.title + '", "url": "' + $k.url + '", "uuid": "' + $k.uuid + '"}' }
          $l = 'ExtraBrowserDocks=[' + ($parts -join ', ') + ']'
        }
        $out += $l
      }
      if (Act 'remove the HymnFlow dock entry from user.ini') {
        Copy-Item -LiteralPath $ini -Destination "$ini.churchcast-undo-$stamp" -Force
        [IO.File]::WriteAllLines($ini, $out, $utf8)
      }
    }
  }
  if (-not $DryRun) { Remove-Item -LiteralPath $receiptPath -Force }
  Say ''
  Say 'Done. Backups you may want to delete are named *.churchcast-*.' Green
  exit 0
}

# ---------------------------------------------------------------- checks
Write-Host ''
Write-Host 'CHURCHCAST setup assistant' -ForegroundColor White
if ($DryRun) { Say 'DRY RUN: nothing will be changed.' Yellow }

Step '1. Checking your computer'
$PackageFolder = (Resolve-Path -LiteralPath $PackageFolder).Path.TrimEnd('\')
$source = Get-ChildItem -LiteralPath $PackageFolder -Filter 'ChurchCast-*.json' -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -notlike '*.local.json' } | Select-Object -First 1
if (-not $source) { Fail "No ChurchCast scene collection found in $PackageFolder. Run this from inside the extracted package." }
Say "  Package:  $PackageFolder"

if (Test-ObsRunning) { Fail 'OBS is open. Close OBS completely (also from the system tray), then run this again. OBS would overwrite the changes otherwise.' }
if (-not (Test-Path -LiteralPath $ObsConfigDir)) {
  if ($customConfig) { New-Item -ItemType Directory -Path $ObsConfigDir -Force | Out-Null }
  else { Fail "OBS has not been opened on this computer yet ($ObsConfigDir is missing). Install OBS, open it once, close it, then run this again." }
}
$obsExe = @("$env:ProgramFiles\obs-studio\bin\64bit\obs64.exe", "${env:ProgramFiles(x86)}\obs-studio\bin\64bit\obs64.exe") | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if ($obsExe) { Say '  OBS Studio: found' } elseif (-not $customConfig) { Say '  OBS Studio: not found in the usual place (settings folder exists, so continuing)' Yellow }
Say "  OBS settings folder: $ObsConfigDir"

$HymnFlowFolder = $HymnFlowFolder.TrimEnd('\')
$hfOk = Test-Path -LiteralPath (Join-Path $HymnFlowFolder 'obs-overlay\index.html')
if (-not $hfOk -and (Test-Path -LiteralPath $HymnFlowFolder)) {
  $inner = Get-ChildItem -LiteralPath $HymnFlowFolder -Directory | Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'obs-overlay\index.html') } | Select-Object -First 1
  if ($inner) {
    Say "  HymnFlow is one folder too deep: $($inner.FullName)" Yellow
    if (Ask "Move its contents up into $HymnFlowFolder now?" $true) {
      if (Act "move HymnFlow files up into $HymnFlowFolder") {
        Get-ChildItem -LiteralPath $inner.FullName -Force | ForEach-Object { Move-Item -LiteralPath $_.FullName -Destination $HymnFlowFolder }
        Remove-Item -LiteralPath $inner.FullName -Force
      }
      $hfOk = -not $DryRun
    }
  }
}
if ($hfOk) { Say "  HymnFlow: found in $HymnFlowFolder" }
else { Say "  HymnFlow: not found in $HymnFlowFolder. Lyrics and verses stay empty until it is there (the rest works)." Yellow }

# ---------------------------------------------------------------- scene collection
Step '2. Scene collection'
$text = [IO.File]::ReadAllText($source.FullName)
$defaultRoot = 'C:/ChurchCast/' + $source.BaseName
$actualRoot = $PackageFolder.Replace('\', '/')
if ($actualRoot -ne $defaultRoot) { Say "  Pointing file paths at $PackageFolder"; $text = $text.Replace($defaultRoot, $actualRoot) }
$hfUrl = 'file:///' + $HymnFlowFolder.Replace('\', '/')
if ($hfUrl -ne 'file:///C:/HymnFlow') { Say "  Pointing HymnFlow at $HymnFlowFolder"; $text = $text.Replace('file:///C:/HymnFlow', $hfUrl) }
try { $collection = $text | ConvertFrom-Json } catch { Fail "The scene collection file is damaged: $($source.Name). Download the package again." }
$scenesDir = Join-Path $ObsConfigDir 'basic\scenes'
$target = Join-Path $scenesDir ($source.BaseName + '.json')
$found = Find-CollectionByName $scenesDir $collection.name
if ($found) { $target = $found }
$createdFiles = @(); $createdFolders = @()
$doCollection = $true
if (Test-Path -LiteralPath $target) {
  if (-not $Replace) { Say "  A collection named '$($collection.name)' is already in OBS ($target). Left it alone. Use -Replace to replace it (a backup is made)." Yellow; $doCollection = $false }
  else {
    $bak = "$target.churchcast-backup-$stamp"
    if (Act "back up the existing collection to $bak") { Copy-Item -LiteralPath $target -Destination $bak }
  }
}
$outText = $text
if ($doCollection) {
  # ---- your details (church name, colour, countdown, logo)
  $given = ($ChurchName -ne '') -or ($ServiceTitle -ne '') -or ($SpeakerName -ne '') -or ($SpeakerRole -ne '') -or ($Contact -ne '') -or ($ScriptureReference -ne '') -or ($Accent -ne '') -or ($LogoPath -ne '') -or ($CountdownMinutes -ne 0) -or $NoiseSuppression
  $wizardMade = Test-Path -LiteralPath (Join-Path $PackageFolder 'wizard-choices.json')
  $ask = (-not $Yes) -and (-not $NoCustomise) -and (-not $given) -and ($Customise -or -not $wizardMade)
  if ($ask) {
    Say '  You can put your own details on the scenes now. Press Enter to keep the shown value.'
    if (-not (Ask '  Add your church name, logo and colours?' $true)) { $ask = $false }
  }
  if ($ask) {
    $ChurchName = Read-Value 'Church name' 'Your Church Name'
    $ServiceTitle = Read-Value 'Service title' 'Sunday Worship Service'
    $SpeakerName = Read-Value "Speaker's name" 'Pastor Name'
    $SpeakerRole = Read-Value 'Speaker title' 'Senior Pastor'
    $Contact = Read-Value 'Website, phone or social handle' ''
    $ScriptureReference = Read-Value 'Opening scripture reference (optional)' ''
    $m = Read-Value 'Countdown minutes before the service' '10'
    if ($m -match '^\d+$') { $CountdownMinutes = [int]$m }
    $Accent = Read-Value 'Accent colour as #RRGGBB (changes text and lines; background pictures keep their gold)' '#f5b83d'
    $LogoPath = Read-Value 'Logo file (PNG or JPG; drag the file here, or Enter to keep the sample logo)' ''
    $NoiseSuppression = [switch](Ask '  Switch on noise suppression? (use it for a single microphone; leave off for a mixer)' $false)
  }
  $edited = $false
  $names = @{ 'TXT Church Name' = $ChurchName; 'TXT Service Title' = $ServiceTitle; 'TXT Speaker Name' = $SpeakerName; 'TXT Speaker Role' = $SpeakerRole; 'TXT Contact' = $Contact; 'TXT Scripture Reference' = $ScriptureReference }
  foreach ($s in $collection.sources) {
    if ($names.ContainsKey($s.name) -and $names[$s.name] -ne '' -and $s.settings.PSObject.Properties['text']) {
      if ($s.settings.text -ne $names[$s.name]) { $s.settings.text = $names[$s.name]; $edited = $true }
    }
  }
  if ($ChurchName -ne '' -and $ChurchName -ne 'Your Church Name') { Say "  Church name: $ChurchName" }
  if ($CountdownMinutes -ge 1) {
    if ($CountdownMinutes -gt 180) { $CountdownMinutes = 180 }
    foreach ($s in $collection.sources) {
      if ($s.name -eq 'Countdown Timer' -and $s.settings.url) { $s.settings.url = ($s.settings.url -replace 'minutes=\d+', "minutes=$CountdownMinutes"); $edited = $true }
    }
    Say "  Countdown: $CountdownMinutes minutes"
  }
  if ($Accent -ne '') {
    if ($Accent -notmatch '^#?[0-9a-fA-F]{6}$') { Say "  '$Accent' is not a colour like #F5B83D, so the accent colour was kept." Yellow }
    else {
      $hex = '#' + $Accent.TrimStart('#')
      $oldColour = ConvertTo-ObsColour '#f5b83d'; $newColour = ConvertTo-ObsColour $hex
      if ($oldColour -ne $newColour) {
        foreach ($s in $collection.sources) { if ($s.settings.PSObject.Properties['color'] -and [int64]$s.settings.color -eq $oldColour) { $s.settings.color = $newColour; $edited = $true } }
        Say "  Accent colour: $hex"
        $warn = Get-AccentWarning $hex
        if ($warn) { Say "  $warn" Yellow }
      }
    }
  }
  if ($NoiseSuppression) {
    foreach ($s in $collection.sources) {
      if ($s.name -eq 'Church Audio Input (assign device)') { foreach ($f in @($s.filters)) { if ($f.name -like 'Noise Suppression*') { $f.enabled = $true; $edited = $true } } }
    }
    Say '  Noise suppression: on'
  }
  if ($LogoPath -ne '') {
    $LogoPath = $LogoPath.Trim().Trim('"').Trim("'")
    $logoOut = Join-Path $PackageFolder 'media\logo-custom.png'
    if (-not (Test-Path -LiteralPath $LogoPath -PathType Leaf)) { Say "  Logo file not found: $LogoPath. The sample logo was kept." Yellow }
    elseif ($DryRun) { Say "  (dry run) would convert $LogoPath to $logoOut and use it as the logo" Yellow }
    else {
      try {
        Convert-Logo $LogoPath $logoOut
        $logoUrl = ($PackageFolder.Replace('\', '/')) + '/media/logo-custom.png'
        foreach ($s in $collection.sources) {
          if ($s.settings.PSObject.Properties['file'] -and ([string]$s.settings.file) -match '/media/logo\.png$') { $s.settings.file = $logoUrl; $edited = $true }
        }
        Say "  Logo: $LogoPath (square 512x512 copy saved as $logoOut)"
        $createdFiles += $logoOut
      } catch { Say "  The logo file could not be read as a picture ($($_.Exception.Message)). The sample logo was kept." Yellow }
    }
  }
  if ($edited) { $outText = $collection | ConvertTo-Json -Depth 100 }
  if (Act "add scene collection '$($collection.name)' ($(@($collection.scene_order).Count) scenes)") {
    New-Item -ItemType Directory -Path $scenesDir -Force | Out-Null
    [IO.File]::WriteAllText($target, $outText, $utf8)
    $createdFiles += $target
  }
}

# ---------------------------------------------------------------- profiles
Step '3. Streaming profile'
$profileRoot = Join-Path $PackageFolder 'profiles'
$map = [ordered]@{ limited = 'ChurchCast-Limited-Bandwidth'; standard = 'ChurchCast-Standard-Broadband'; high = 'ChurchCast-High-Speed' }
$desc = @{ limited = 'Limited: 852x480, 1.5 Mbps (weak internet, upload under 3 Mbps)'; standard = 'Standard: 1280x720, 4 Mbps (most churches, upload 6 Mbps or more)'; high = 'High: 1920x1080, 6 Mbps (strong internet, upload 10 Mbps or more)' }
$choice = $StreamingProfile
if ($choice -eq '') {
  $wc = Join-Path $PackageFolder 'wizard-choices.json'
  if (Test-Path -LiteralPath $wc) { try { $w = Get-Content -LiteralPath $wc -Raw | ConvertFrom-Json; if ($map.Contains([string]$w.profile)) { $choice = [string]$w.profile; Say "  Using the profile from your wizard answers: $choice" } } catch { } }
}
if ($choice -eq '') {
  if ($Yes) { $choice = 'standard' }
  else {
    Say '  Which streaming profile do you want to add? (You can run this again later for another.)'
    Say "   1) $($desc.limited)"; Say "   2) $($desc.standard)"; Say "   3) $($desc.high)"; Say '   4) All three'
    $n = (Read-Host '  Number [2]').Trim()
    $choice = switch ($n) { '1' { 'limited' } '3' { 'high' } '4' { 'all' } default { 'standard' } }
  }
}
$wanted = if ($choice -eq 'all') { @($map.Keys) } else { @($choice) }
foreach ($id in $wanted) {
  $from = Join-Path $profileRoot $map[$id]
  if (-not (Test-Path -LiteralPath $from)) { Say "  Profile folder missing in this package: $($map[$id]). Skipped." Yellow; continue }
  $to = Join-Path $ObsConfigDir ('basic\profiles\' + $map[$id])
  $profileName = [regex]::Match([IO.File]::ReadAllText((Join-Path $from 'basic.ini')), '(?m)^Name=(.*?)\r?$').Groups[1].Value
  $foundProfile = Find-ProfileByName (Join-Path $ObsConfigDir 'basic\profiles') $profileName
  if ($foundProfile) { $to = $foundProfile }
  if (Test-Path -LiteralPath $to) {
    if (-not $Replace) { Say "  Profile $($map[$id]) is already in OBS. Left it alone." Yellow; continue }
    $bak = "$to.churchcast-backup-$stamp"
    if (Act "back up the existing profile to $bak") { Copy-Item -LiteralPath $to -Destination $bak -Recurse; Remove-Item -LiteralPath $to -Recurse -Force }
  }
  if (Act "add profile '$($map[$id])'") {
    New-Item -ItemType Directory -Path (Split-Path -Parent $to) -Force | Out-Null
    Copy-Item -LiteralPath $from -Destination $to -Recurse
    $createdFolders += $to
  }
}
Say '  Stream keys are never included. You paste your own key in OBS (Settings > Stream).'

# ---------------------------------------------------------------- dock
Step '4. HymnFlow control panel (dock)'
$dockUuid = $null
if ($NoDock) { Say '  Skipped (-NoDock).' }
elseif (-not $hfOk) { Say '  Skipped: HymnFlow was not found.' Yellow }
else {
  $dockUrl = $hfUrl.Replace(' ', '%20') + '/obs-dock/index.html'
  $ini = Join-Path $ObsConfigDir 'user.ini'
  $lines = if (Test-Path -LiteralPath $ini) { [IO.File]::ReadAllLines($ini) } else { @() }
  $idx = -1; for ($i = 0; $i -lt $lines.Count; $i++) { if ($lines[$i].StartsWith('ExtraBrowserDocks=')) { $idx = $i; break } }
  $existing = @()
  if ($idx -ge 0) { $existing = Get-DockEntries $lines[$idx] }
  if ($null -eq $existing) { Say '  The dock list in user.ini could not be read, so it was left alone. Add the dock by hand (see the HymnFlow guide).' Yellow }
  elseif (@($existing | Where-Object { $_.url -eq $dockUrl -or ($_.url -match 'obs-dock/index\.html' -and $_.title -match '(?i)hymn') }).Count -gt 0) { Say '  A HymnFlow dock is already in OBS. Left it alone.' Yellow }
  elseif (Ask 'Add the HymnFlow control panel to OBS as a dock?' $true) {
    $dockUuid = [guid]::NewGuid().ToString('N')
    $entry = '{"title": "HymnFlow Control", "url": "' + $dockUrl + '", "uuid": "' + $dockUuid + '"}'
    if (Act "add the HymnFlow dock ($dockUrl)") {
      if (Test-Path -LiteralPath $ini) { Copy-Item -LiteralPath $ini -Destination "$ini.churchcast-backup-$stamp" }
      $out = New-Object System.Collections.Generic.List[string]
      if ($idx -ge 0) {
        $cur = $lines[$idx].Substring($lines[$idx].IndexOf('=') + 1).Trim()
        $new = if (@($existing).Count -eq 0) { '[' + $entry + ']' } else { $cur.Substring(0, $cur.LastIndexOf(']')) + ', ' + $entry + ']' }
        for ($i = 0; $i -lt $lines.Count; $i++) { if ($i -eq $idx) { $out.Add('ExtraBrowserDocks=' + $new) } else { $out.Add($lines[$i]) } }
      } else {
        $placed = $false
        foreach ($l in $lines) { $out.Add($l); if (-not $placed -and $l.Trim() -eq '[BasicWindow]') { $out.Add('ExtraBrowserDocks=[' + $entry + ']'); $placed = $true } }
        if (-not $placed) { $out.Add('[BasicWindow]'); $out.Add('ExtraBrowserDocks=[' + $entry + ']') }
      }
      [IO.File]::WriteAllLines($ini, $out.ToArray(), $utf8)
    } else { $dockUuid = $null }
  } else { Say '  Skipped.' }
}

# ---------------------------------------------------------------- receipt and summary
if (-not $DryRun -and ($createdFiles.Count -gt 0 -or $createdFolders.Count -gt 0 -or $dockUuid)) {
  $prev = $null
  if (Test-Path -LiteralPath $receiptPath) { try { $prev = Get-Content -LiteralPath $receiptPath -Raw | ConvertFrom-Json } catch { } }
  $files = @($createdFiles); $folders = @($createdFolders); $uuid = $dockUuid
  if ($prev) { $files = @($prev.files) + $files; $folders = @($prev.folders) + $folders; if (-not $uuid) { $uuid = $prev.dockUuid } }
  $receipt = [ordered]@{ tool = 'CHURCHCAST setup assistant'; created = $stamp; files = @($files | Select-Object -Unique); folders = @($folders | Select-Object -Unique); dockUuid = $uuid }
  [IO.File]::WriteAllText($receiptPath, ($receipt | ConvertTo-Json), $utf8)
}

Step 'Done'
if ($DryRun) { Say "  Dry run finished. $($script:changes) change(s) would be made." Yellow; exit 0 }
Say "  $($script:changes) change(s) made." Green
Write-Host ''
Write-Host 'Next, in OBS:' -ForegroundColor White
Say "  1. Scene Collection menu > choose '$($collection.name)'."
Say '  2. Profile menu > choose the ChurchCast profile you added.'
Say '  3. Open each scene starting with [SRC] and pick your camera or audio device.'
Say '  4. Follow guides\operations-manual.html.'
Say 'To remove everything this assistant added: run it again with -Undo.'
