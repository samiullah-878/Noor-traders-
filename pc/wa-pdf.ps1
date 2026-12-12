# wa-pdf.ps1 v1.0 (12 Dec 2026) - WhatsApp se aayi PDF ke safhe A4 ke liye JPEG mein (Windows ka apna PDF reader: Windows.Data.Pdf).
#   powershell -File wa-pdf.ps1 -Pdf <file.pdf> -Base <out base> [-Limit 30]
#   Output lines:  N <safhe>  |  OK <jpg path> (har safha)  |  ERR MANY  |  ERR PASS  |  ERR <wajah>
#   Sirf parhna: PDF ko nahi badalta, internet nahi, printer / spooler nahi chhoota (chhapai a4-print.js karta hai).
param([string]$Pdf = '', [string]$Base = '', [int]$Limit = 30, [int]$Wide = 1654)
$ErrorActionPreference = 'Stop'
function Get-NtInner($e) { while ($e -and $e.InnerException) { $e = $e.InnerException }; return $e }
try {
  if (-not $Pdf -or -not (Test-Path -LiteralPath $Pdf)) { Write-Output 'ERR file nahi mili'; exit 0 }
  Add-Type -AssemblyName System.Runtime.WindowsRuntime
  Add-Type -AssemblyName System.Drawing
  $null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
  $null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]
  $rasType = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
  $optType = [Windows.Data.Pdf.PdfPageRenderOptions, Windows.Data.Pdf, ContentType = WindowsRuntime]
  $asTasks = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
  $opMethod = $asTasks | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
  $actMethod = $asTasks | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1
  if (-not $opMethod -or -not $actMethod) { Write-Output 'ERR Windows ka PDF reader nahi mila'; exit 0 }
  function Wait-NtPdfOp($op, $resType) {
    $task = $opMethod.MakeGenericMethod($resType).Invoke($null, @($op))
    if (-not $task.Wait(60000)) { throw 'waqt khatam (60 s)' }
    return $task.Result
  }
  function Wait-NtPdfAct($act) {
    $task = $actMethod.Invoke($null, @($act))
    if (-not $task.Wait(60000)) { throw 'waqt khatam (60 s)' }
  }
  $full = (Resolve-Path -LiteralPath $Pdf).Path
  $file = Wait-NtPdfOp ([Windows.Storage.StorageFile]::GetFileFromPathAsync($full)) ([Windows.Storage.StorageFile])
  $doc = $null
  try { $doc = Wait-NtPdfOp ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument]) }
  catch {
    $ie = Get-NtInner $_.Exception
    $msg = [string]$ie.Message
    if (($ie.HResult -eq -2147023573) -or ($msg -match 'password')) { Write-Output 'ERR PASS'; exit 0 }
    Write-Output ('ERR PDF nahi khuli: ' + $msg.Substring(0, [Math]::Min(120, $msg.Length))); exit 0
  }
  if ($doc.IsPasswordProtected) { Write-Output 'ERR PASS'; exit 0 }
  $count = [int]$doc.PageCount
  Write-Output ('N ' + $count)
  if ($count -lt 1) { Write-Output 'ERR PDF khali hai'; exit 0 }
  if ($count -gt $Limit) { Write-Output 'ERR MANY'; exit 0 }
  $jpgCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
  for ($i = 0; $i -lt $count; $i++) {
    $page = $doc.GetPage([uint32]$i)
    $psz = $page.Size
    $lying = ([double]$psz.Width) -gt (([double]$psz.Height) * 1.05)
    $done = $false
    foreach ($step in @(@($Wide, 82), @($Wide, 66), @(1240, 62), @(1000, 55))) {
      $pxWide = [int]$step[0]; $qual = [int]$step[1]
      if ($lying) { $pxWide = [int]($pxWide * 1.414) }
      $opt = $optType::new()
      $opt.DestinationWidth = [uint32]$pxWide
      $ras = $rasType::new()
      Wait-NtPdfAct ($page.RenderToStreamAsync($ras, $opt))
      $net = [System.IO.WindowsRuntimeStreamExtensions]::AsStream($ras)
      $src = New-Object System.Drawing.Bitmap($net)
      $flat = New-Object System.Drawing.Bitmap($src.Width, $src.Height, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
      $gfx = [System.Drawing.Graphics]::FromImage($flat)
      $gfx.Clear([System.Drawing.Color]::White)
      $gfx.DrawImage($src, 0, 0, $src.Width, $src.Height)
      $gfx.Dispose(); $src.Dispose()
      try { $net.Dispose() } catch { }
      try { $ras.Dispose() } catch { }
      if ($lying) { $flat.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone) }
      $outFile = '{0}-p{1:D2}.jpg' -f $Base, ($i + 1)
      $encPars = New-Object System.Drawing.Imaging.EncoderParameters(1)
      $encPars.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$qual)
      $flat.Save($outFile, $jpgCodec, $encPars)
      $flat.Dispose()
      if ((Get-Item -LiteralPath $outFile).Length -le 690000) { $done = $true; break }
    }
    try { $page.Dispose() } catch { }
    if (-not $done) { Write-Output ('ERR safha ' + ($i + 1) + ' bohat bara'); exit 0 }
    Write-Output ('OK ' + $outFile)
  }
} catch {
  $ie2 = Get-NtInner $_.Exception
  $msg2 = [string]$ie2.Message
  Write-Output ('ERR ' + $msg2.Substring(0, [Math]::Min(140, $msg2.Length)))
}
