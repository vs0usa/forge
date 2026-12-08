# Cold-start benchmark (Android). Usage: scripts/bench-startup.ps1 -Label before -Runs 12
# - TTID: time to initial display (first frame = splash), from ActivityTaskManager "Displayed".
# - TTFC: process start -> first frame with real content (the "[perf] first-content" mark, src/lib/perf.ts).
# Cold start = force-stop, then the standard Android launch measurement (am start -W).
# (agent-device cannot relaunch a non-debuggable release build: it needs run-as access.)
param(
  [string]$Label = 'run',
  [int]$Runs = 12,
  [string]$Package = 'dev.sousa.forge',
  [string]$Out = "$PSScriptRoot\..\bench"
)
$ErrorActionPreference = 'Stop'
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
New-Item -ItemType Directory -Force $Out | Out-Null

function Get-Ms([string]$line) {
  # threadtime: "12-07 23:10:01.123  pid  tid I Tag: msg"
  $t = [regex]::Match($line, '^\d\d-\d\d (\d\d):(\d\d):(\d\d)\.(\d\d\d)')
  if (-not $t.Success) { return $null }
  return ((([int]$t.Groups[1].Value * 60 + [int]$t.Groups[2].Value) * 60 + [int]$t.Groups[3].Value) * 1000 + [int]$t.Groups[4].Value)
}

function Get-Stats($values) {
  $s = @($values | Sort-Object)
  $n = $s.Count
  $median = if ($n % 2) { $s[[math]::Floor($n / 2)] } else { ($s[$n / 2 - 1] + $s[$n / 2]) / 2 }
  [pscustomobject]@{ median = $median; p90 = $s[[math]::Min($n - 1, [math]::Ceiling($n * 0.9) - 1)]; min = $s[0]; max = $s[-1] }
}

$rows = @()
for ($i = 0; $i -le $Runs; $i++) {
  & $adb shell am force-stop $Package
  & $adb logcat -c
  & $adb shell am start -W -n "$Package/.MainActivity" | Out-Null
  Start-Sleep -Seconds 5
  $log = & $adb logcat -d -v threadtime
  $start = $log | Select-String "Start proc \d+:$Package" | Select-Object -Last 1
  $shown = $log | Select-String "Displayed $Package/[^:]+: \+(?:(\d+)s)?(\d+)ms" | Select-Object -Last 1
  $mark = $log | Select-String '\[perf\] first-content' | Select-Object -Last 1
  if (-not ($start -and $shown -and $mark)) { Write-Warning "run $i incomplete"; continue }
  $m = [regex]::Match($shown.Line, '\+(?:(\d+)s)?(\d+)ms')
  $ttid = [int]$m.Groups[2].Value + 1000 * [int]('0' + $m.Groups[1].Value)
  $ttfc = (Get-Ms $mark.Line) - (Get-Ms $start.Line)
  if ($i -eq 0) { Write-Host "warm-up: ttid=$ttid ttfc=$ttfc"; continue } # first run warms the page cache
  Write-Host "run $i : ttid=$ttid ms  ttfc=$ttfc ms"
  $rows += [pscustomobject]@{ label = $Label; run = $i; ttid = $ttid; ttfc = $ttfc }
}

$rows | Export-Csv "$Out\$Label.csv" -NoTypeInformation
$a = Get-Stats $rows.ttid
$b = Get-Stats $rows.ttfc
Write-Host "$Label  TTID median=$($a.median) p90=$($a.p90)  |  TTFC median=$($b.median) p90=$($b.p90)  (n=$($rows.Count))"
