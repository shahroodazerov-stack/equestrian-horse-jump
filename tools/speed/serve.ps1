# Serves the game to a browser on this computer only, starts the speed test in
# a browser window of its own and writes the report beside the .bat file.
# Nothing is installed and nothing leaves the computer.
param([int]$Port = 47811, [string]$Browser = '', [switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Split-Path -Parent $here
$root = [IO.Path]::GetFullPath((Join-Path $here 'game'))
$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript'; '.css' = 'text/css'; '.json' = 'application/json'; '.wasm' = 'application/wasm'; '.webp' = 'image/webp'; '.png' = 'image/png'; '.woff2' = 'font/woff2'; '.mp3' = 'audio/mpeg'; '.wav' = 'audio/wav'; '.glb' = 'model/gltf-binary'; '.txt' = 'text/plain' }

$server = $null
foreach ($try in $Port..($Port + 20)) {
  $server = New-Object System.Net.HttpListener
  $server.Prefixes.Add("http://localhost:$try/")
  try { $server.Start(); $Port = $try; break } catch { $server = $null }
}
if (-not $server) { Write-Host 'No free port was found on this computer.'; exit 1 }
$url = "http://localhost:$Port/?speed&unlimited"

$folder = Join-Path ([IO.Path]::GetTempPath()) ('last-stride-speed-' + [Guid]::NewGuid().ToString('N'))
$shown = $null
if (-not $NoBrowser) {
  if (-not $Browser) {
    $known = @()
    foreach ($base in @($env:ProgramFiles, ${env:ProgramFiles(x86)}, $env:LOCALAPPDATA)) {
      if ($base) { $known += (Join-Path $base 'Google\Chrome\Application\chrome.exe') }
    }
    foreach ($base in @(${env:ProgramFiles(x86)}, $env:ProgramFiles)) {
      if ($base) { $known += (Join-Path $base 'Microsoft\Edge\Application\msedge.exe') }
    }
    $Browser = $known | Where-Object { Test-Path $_ } | Select-Object -First 1
  }
  if (-not $Browser) { Write-Host 'Please install Microsoft Edge or Google Chrome and start this again.'; $server.Stop(); exit 1 }
  # The limit of the display is lifted, so that a fast card shows how fast it is.
  $flags = @("--user-data-dir=`"$folder`"", '--no-first-run', '--no-default-browser-check', '--start-fullscreen', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--force_high_performance_gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', "--app=$url")
  $shown = Start-Process -FilePath $Browser -ArgumentList $flags -PassThru
}
Write-Host 'The speed test runs in the browser window. It takes about ten minutes.'
Write-Host 'Please plug in a laptop, close other programs and leave the window in front.'
Write-Host 'To stop, close this window.'

$saved = $false
try {
  while (-not $saved) {
    $c = $server.GetContext(); $q = $c.Request; $a = $c.Response
    try {
      if ($q.HttpMethod -eq 'POST' -and $q.Url.AbsolutePath -eq '/report') {
        $reader = New-Object IO.StreamReader($q.InputStream, [Text.Encoding]::UTF8)
        $text = $reader.ReadToEnd()
        $name = 'speed-report-' + (Get-Date -Format 'yyyy-MM-dd-HHmm') + '.txt'
        $file = Join-Path $out $name
        [IO.File]::WriteAllText($file, $text, (New-Object Text.UTF8Encoding($true)))
        $b = [Text.Encoding]::UTF8.GetBytes($name)
        $a.ContentType = 'text/plain; charset=utf-8'; $a.ContentLength64 = $b.Length
        $a.OutputStream.Write($b, 0, $b.Length); $saved = $true
      } else {
        $path = [Uri]::UnescapeDataString($q.Url.AbsolutePath).TrimStart('/')
        if (-not $path) { $path = 'index.html' }
        $file = [IO.Path]::GetFullPath((Join-Path $root $path))
        if ($file.StartsWith($root + [IO.Path]::DirectorySeparatorChar) -and [IO.File]::Exists($file)) {
          $b = [IO.File]::ReadAllBytes($file)
          $type = $types[[IO.Path]::GetExtension($file).ToLower()]
          if (-not $type) { $type = 'application/octet-stream' }
          $a.ContentType = $type; $a.ContentLength64 = $b.Length
          $a.AddHeader('Cache-Control', 'no-store')
          # With these the engine may work on several cores.
          $a.AddHeader('Cross-Origin-Opener-Policy', 'same-origin')
          $a.AddHeader('Cross-Origin-Embedder-Policy', 'require-corp')
          if ($q.HttpMethod -ne 'HEAD') { $a.OutputStream.Write($b, 0, $b.Length) }
        } else { $a.StatusCode = 404 }
      }
    } catch { } finally { try { $a.Close() } catch { } }
  }
} finally { Start-Sleep -Seconds 1; $server.Stop() }
Write-Host ''
Write-Host "Done. The report is $file"
Write-Host 'Please send that file to the project. This window closes when you press a key.'
if (-not $NoBrowser) { Start-Process -FilePath explorer.exe -ArgumentList "/select,`"$file`""; $null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown') }
exit 0
