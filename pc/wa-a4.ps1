# =========================================================
#  wa-a4.ps1  v1.3 (2026-11-09) - wa-parchi.js ka A4 PACKING page (System.Drawing) + chhoti tasveer (thumb)
#    v1.12 (24 Dec 2026): -Mode pur mein wholesale % carton aur piece ALAG (wls = upar ke dabbe; row wc / wp / wcm / wpm = item ke neeche) - pur-wa v1.6
#    v1.11 (22 Dec 2026): -Mode gate mein TRANSFER NOTE bhi (th tn = neela, bina gahak / bina 1-2), b = chhoti goli (godam mein baqi / pehle diya), p = packet size line, wr = laal warning - gate-pic v1.1
#    v1.10 (22 Dec 2026): -Mode gate -Spec <json> -Out <prefix> -> GATE PASS Urdu mein (bara Urdu naam, English neeche, tadad ka laal dabba, 1 / 2) <prefix>-N.jpg - gate-pic v1.0
#    v1.9 (22 Dec 2026): -Mode ws ki qatar mein h = sar-khi patti (BILL #..), red 1 = laal qatar (wapsi wali item) - rt-wa v1.0
#    v1.8 (22 Dec 2026): -Mode ws -Spec <json> -Out <prefix> -> WHOLESALE bill (bari likhai, sab kuch tasveer ke andar) <prefix>-N.jpg - ws-wa v1.1
#          + -Mode bill: $fH (font) aur $FH (oonchai) PowerShell mein EK naam the (bare / chhote harf ka farq nahi) - $FH ab $footH
#    v1.6: -Mode pur -Spec <json> -Out <prefix> -> rangeen PURCHASE bill (Khareed + Bechna + Nafa % chip, TABDEELI, DHYAN) <prefix>-N.jpg - pur-wa v1.5
#    v1.7 (16 Dec 2026, malik: 'carton rate chhota, piece rate bara'): carton wale item par upar BARA '1 pc' rate, neeche chhota grey 'ctn' rate
#    v1.5: -Mode gahak -Spec <json> -Out <prefix> -> gahak ki khata parchi <prefix>-1.jpg (naam, raqam, sabqa / ab baqaya) - pos-khata-sync aa
#    v1.4: -Mode daily -Spec <json> -Out <prefix> -> Daily Sale ka hisaab <prefix>-1.jpg (tiles + Wasooli / Akhrajat list) - raat-report v2.8
#    v1.3: -Mode bill -Spec <json> -Out <prefix> -> gahak ka BILL (POS ki asal list) <prefix>-1.jpg ... (har safha ek line "OK <path>")
#          900 chaura, navy patti, # | Item | Tadad | Rate | Raqam, aakhri safhe par Kul. Spec: {W,q,fonts.la,title,sub,cnt,tot,farq,thanks,pages:[{rows:[{no,n,q,r,a}]}]}
#    v1.1: -Mode thlist -Spec <json> -Out <bin>  -> thermal (512 dots) 'parchi jaisi likhi': har line ke SHURU mein khaali dabba (tick ke liye),
#          Urdu = daayein dabba + Urdu font, English = baayein dabba. Ek BMP (24 bit) <bin> mein; 1-bit raster node banata hai. "OK <path>".
#    v1.2: "OK <path> H:<h1>,<h2>,..." - har line ki unchai (node line-war kaat kar beech mein likhai ke tukde rakhta hai).
#    -Mode page  -Spec <json> -Out <prefix>  -> <prefix>-1.jpg, <prefix>-2.jpg ... ; har safhe par ek line "OK <path>"
#    -Mode thumb -In <jpg> -Out <jpg> -Max 360 -Q 60
#  Ghalti = "ERR:<wajah>". AI NAHI. Sirf tasveer banata hai - chhapna a4-print.js (a4Jobs) karta hai.
#  File sirf ASCII (Urdu likhai JSON se aati hai).
# =========================================================
param([string]$Mode = 'page', [string]$Spec = '', [string]$Out = '', [string]$In = '', [int]$Max = 360, [int]$Q = 80)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function Get-JpegCodec { foreach ($c in [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()) { if ($c.MimeType -eq 'image/jpeg') { return $c } }; return $null }
function Save-Jpeg($bmp, [string]$path, [int]$quality) {
  $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
  $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$quality)
  $bmp.Save($path, (Get-JpegCodec), $ep)
}
function Pick-Font([string]$list, [string]$fallback) {
  $inst = New-Object System.Drawing.Text.InstalledFontCollection
  $names = @{}; foreach ($f in $inst.Families) { $names[$f.Name.ToLower()] = $f.Name }
  foreach ($n in ($list -split ',')) { $key = $n.Trim().ToLower(); if ($key -and $names.ContainsKey($key)) { return $names[$key] } }
  return $fallback
}
function Is-Ur([string]$s) { return ($s -match '[\u0600-\u06FF]') }

try {
  # ---------------- chhoti tasveer ----------------
  if ($Mode -eq 'thumb') {
    $im = [System.Drawing.Image]::FromFile($In)
    try {
      $sc = [math]::Min(1.0, $Max / [double][math]::Max($im.Width, $im.Height))
      $w = [math]::Max(1, [int]($im.Width * $sc)); $h = [math]::Max(1, [int]($im.Height * $sc))
      $b = New-Object System.Drawing.Bitmap($w, $h)
      $g = [System.Drawing.Graphics]::FromImage($b)
      $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $g.DrawImage($im, 0, 0, $w, $h); $g.Dispose()
      Save-Jpeg $b $Out $Q; $b.Dispose()
    } finally { $im.Dispose() }
    Write-Output ('OK ' + $Out); exit 0
  }

  # ---------------- v1.1: thermal 'jaisi likhi' list (malik: "lafz same waise hi, shuru mein tick ka box, simple") ----------------
  if ($Mode -eq 'thlist') {
    $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
    $W = 512; $la = Pick-Font ([string]$o.fonts.la) 'Arial'; $urf = Pick-Font ([string]$o.fonts.ur) $la
    $pxU = [float]$o.pxU; if ($pxU -lt 20) { $pxU = 36 }; $pxL = [float]$o.pxL; if ($pxL -lt 18) { $pxL = 28 }
    $fU = New-Object System.Drawing.Font($urf, $pxU, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fL = New-Object System.Drawing.Font($la, $pxL, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $BX = 28; $GAP = 14; $TW = $W - $BX - $GAP - 6
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::Black, [float]3)
    $sfU2 = New-Object System.Drawing.StringFormat; $sfU2.FormatFlags = [System.Drawing.StringFormatFlags]::DirectionRightToLeft
    $sfL2 = New-Object System.Drawing.StringFormat
    # pehle naap (har line ki unchai), phir ek lambi tasveer - 1-bit raster node (wa-parchi bmpRaster) banata hai (PowerShell loop dheema)
    $rows = New-Object System.Collections.ArrayList
    $b0 = New-Object System.Drawing.Bitmap(10, 10); $g0 = [System.Drawing.Graphics]::FromImage($b0)
    foreach ($ln in @($o.lines)) {
      $t = [string]$ln.t; if (-not $t) { continue }
      $ur = Is-Ur $t; $f = $fL; $sf = $sfL2; if ($ur) { $f = $fU; $sf = $sfU2 }
      $h = [int][math]::Ceiling($g0.MeasureString($t, $f, $TW, $sf).Height); $lh = [int][math]::Ceiling($f.GetHeight($g0))
      [void]$rows.Add(@{ t = $t; ur = $ur; f = $f; sf = $sf; h = ([math]::Max($h, $BX) + 16); lh = $lh })
    }
    $g0.Dispose(); $b0.Dispose()
    if ($rows.Count -eq 0) { Write-Output 'ERR:khali'; exit 1 }
    $TH = 0; foreach ($r in $rows) { $TH += [int]$r.h }
    $bmp = New-Object System.Drawing.Bitmap($W, $TH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::White); $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $y = 0
    foreach ($r in $rows) {
      $by = $y + 8 + [int][math]::Max(0, ([int]$r.lh - $BX) / 2)
      if ($r.ur) {
        $g.DrawRectangle($pen, ($W - $BX - 4), $by, $BX, $BX)
        $g.DrawString([string]$r.t, $r.f, [System.Drawing.Brushes]::Black, (New-Object System.Drawing.RectangleF([float]2, [float]($y + 8), [float]$TW, [float]([int]$r.h - 8))), $r.sf)
      } else {
        $g.DrawRectangle($pen, 4, $by, $BX, $BX)
        $g.DrawString([string]$r.t, $r.f, [System.Drawing.Brushes]::Black, (New-Object System.Drawing.RectangleF([float]($BX + $GAP + 4), [float]($y + 8), [float]$TW, [float]([int]$r.h - 8))), $r.sf)
      }
      $y += [int]$r.h
    }
    $g.Dispose()
    $bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Bmp); $bmp.Dispose()
    $hs = @(); foreach ($r in $rows) { $hs += [string]([int]$r.h) }
    Write-Output ('OK ' + $Out + ' H:' + ($hs -join ',')); exit 0
  }

  # ---------------- v1.3: gahak ka BILL ki saaf tasveer (malik: "poori list ki photo, Mubeen ki photo ke reply mein") ----------------
  if ($Mode -eq 'bill') {
    $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
    $W = [int]$o.W; if ($W -lt 600) { $W = 900 }
    $quality = [int]$o.q; if ($quality -lt 30 -or $quality -gt 95) { $quality = 82 }
    $la = Pick-Font ([string]$o.fonts.la) 'Arial'
    $PX = [System.Drawing.GraphicsUnit]::Pixel; $BO = [System.Drawing.FontStyle]::Bold; $RG = [System.Drawing.FontStyle]::Regular
    $fT = New-Object System.Drawing.Font($la, [float]40, $BO, $PX); $fS = New-Object System.Drawing.Font($la, [float]22, $RG, $PX)
    $fH = New-Object System.Drawing.Font($la, [float]20, $BO, $PX); $fR = New-Object System.Drawing.Font($la, [float]23, $RG, $PX)
    $fRB = New-Object System.Drawing.Font($la, [float]23, $BO, $PX); $fK = New-Object System.Drawing.Font($la, [float]34, $BO, $PX)
    $fN = New-Object System.Drawing.Font($la, [float]20, $RG, $PX)
    $navy = [System.Drawing.Color]::FromArgb(34, 59, 109)
    $bNavy = New-Object System.Drawing.SolidBrush($navy); $bBlack = [System.Drawing.Brushes]::Black; $bWhite = [System.Drawing.Brushes]::White
    $bSub = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(206, 218, 240))
    $bGrey = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(100, 106, 118))
    $bZebra = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(243, 246, 251))
    $bHd = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(222, 231, 247))
    $sfL = New-Object System.Drawing.StringFormat; $sfL.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfL.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfL.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfR = New-Object System.Drawing.StringFormat; $sfR.Alignment = [System.Drawing.StringAlignment]::Far; $sfR.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfR.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfC = New-Object System.Drawing.StringFormat; $sfC.Alignment = [System.Drawing.StringAlignment]::Center; $sfC.LineAlignment = [System.Drawing.StringAlignment]::Center
    function Rc([double]$x, [double]$y, [double]$w, [double]$h) { return (New-Object System.Drawing.RectangleF([float]$x, [float]$y, [float]$w, [float]$h)) }
    $M = 28; $HB = 108; $TH = 40; $RH = 36; $KB = 72; $NB = 46
    $wNo = 46; $wA = 140; $wR = 112; $wQ = 92
    $xA = $W - $M - $wA; $xR = $xA - $wR; $xQ = $xR - $wQ; $xN = $M + $wNo + 6; $wN = $xQ - $xN - 10
    $pages = @($o.pages); $np = $pages.Count
    if ($np -eq 0) { Write-Output 'ERR:khali'; exit 1 }
    $farq = [string]$o.farq
    for ($pg = 0; $pg -lt $np; $pg++) {
      $rows = @($pages[$pg].rows); $last = ($pg -eq ($np - 1))
      $footH = $NB; if ($last) { $footH = $KB + $NB; if ($farq) { $footH += 34 } }
      $H = $HB + 18 + $TH + $rows.Count * $RH + 12 + $footH
      $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.Clear([System.Drawing.Color]::White)
      $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
      $g.FillRectangle($bNavy, 0, 0, $W, $HB)
      $g.DrawString([string]$o.title, $fT, $bWhite, [float]$M, [float]12)
      $sub = [string]$o.sub; if ($np -gt 1) { $sub = $sub + '   |   Safha ' + ($pg + 1) + '/' + $np }
      $g.DrawString($sub, $fS, $bSub, [float]($M + 2), [float]66)
      $y = $HB + 18
      $g.FillRectangle($bHd, $M, $y, ($W - 2 * $M), $TH)
      $g.DrawString('#', $fH, $bNavy, (Rc $M $y $wNo $TH), $sfC)
      $g.DrawString('Item', $fH, $bNavy, (Rc $xN $y $wN $TH), $sfL)
      $g.DrawString('Tadad', $fH, $bNavy, (Rc $xQ $y ($wQ - 6) $TH), $sfR)
      $g.DrawString('Rate', $fH, $bNavy, (Rc $xR $y ($wR - 6) $TH), $sfR)
      $g.DrawString('Raqam', $fH, $bNavy, (Rc $xA $y ($wA - 10) $TH), $sfR)
      $y += $TH
      $i = 0
      foreach ($l in $rows) {
        if ($i % 2 -eq 1) { $g.FillRectangle($bZebra, $M, $y, ($W - 2 * $M), $RH) }
        $g.DrawString([string]$l.no, $fN, $bGrey, (Rc $M $y $wNo $RH), $sfC)
        $g.DrawString([string]$l.n, $fR, $bBlack, (Rc $xN $y $wN $RH), $sfL)
        $g.DrawString([string]$l.q, $fRB, $bBlack, (Rc $xQ $y ($wQ - 6) $RH), $sfR)
        $g.DrawString([string]$l.r, $fR, $bBlack, (Rc $xR $y ($wR - 6) $RH), $sfR)
        $g.DrawString([string]$l.a, $fRB, $bBlack, (Rc $xA $y ($wA - 10) $RH), $sfR)
        $y += $RH; $i++
      }
      $y += 12
      if ($last) {
        if ($farq) { $g.DrawString($farq, $fN, $bGrey, (Rc $M $y ($W - 2 * $M - 10) 34), $sfR); $y += 34 }
        $g.FillRectangle($bNavy, $M, $y, ($W - 2 * $M), $KB)
        $g.DrawString([string]$o.cnt, $fS, $bSub, (Rc ($M + 18) $y 300 $KB), $sfL)
        $g.DrawString([string]$o.tot, $fK, $bWhite, (Rc $M $y ($W - 2 * $M - 18) $KB), $sfR)
        $y += $KB
        $g.DrawString([string]$o.thanks, $fN, $bGrey, (Rc 0 $y $W $NB), $sfC)
      } else {
        $g.DrawString('Baqi items agli tasveer mein  >>', $fN, $bGrey, (Rc 0 $y $W $NB), $sfC)
      }
      $g.Dispose()
      $f = $Out + '-' + ($pg + 1) + '.jpg'
      Save-Jpeg $bmp $f $quality; $bmp.Dispose()
      Write-Output ('OK ' + $f)
    }
    exit 0
  }

  # ---------------- Purchase bill (rangeen) - malik ke WhatsApp par (pur-wa v1.5) ----------------
  # Spec: {W,q,fonts.la,title,kind,sub,info,wl,ch:[..],cnt,tot,farq,dh:[..],thanks,pages:[{rows:[{no,n,q,a,ap,s,sp,z,zc,r}]}]}
  # Har item: naam (2 line tak) + tadad / godam, Khareed + Bechna (carton item: upar bara 1 pc, neeche chhota ctn - v1.7), Nafa % ka rangeen chip (ok / kam / gh / na), Raqam.
  if ($Mode -eq 'pur') {
    $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
    $W = [int]$o.W; if ($W -lt 600) { $W = 900 }
    $quality = [int]$o.q; if ($quality -lt 30 -or $quality -gt 95) { $quality = 84 }
    $la = Pick-Font ([string]$o.fonts.la) 'Arial'
    $PX = [System.Drawing.GraphicsUnit]::Pixel; $BO = [System.Drawing.FontStyle]::Bold; $RG = [System.Drawing.FontStyle]::Regular
    function PFont([double]$sz, [bool]$bold) { $st = $RG; if ($bold) { $st = $BO }; return (New-Object System.Drawing.Font($la, [float]$sz, $st, $PX)) }
    function PBrush([int]$r, [int]$g2, [int]$b2) { return (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb($r, $g2, $b2))) }
    function PRect([double]$x, [double]$y, [double]$w, [double]$h) { return (New-Object System.Drawing.RectangleF([float]$x, [float]$y, [float]$w, [float]$h)) }
    function PRound([double]$x, [double]$y, [double]$w, [double]$h, [double]$r) {
      $p = New-Object System.Drawing.Drawing2D.GraphicsPath
      $d = 2.0 * $r; if ($d -gt $h) { $d = $h }; if ($d -gt $w) { $d = $w }
      $p.AddArc([float]$x, [float]$y, [float]$d, [float]$d, [float]180, [float]90)
      $p.AddArc([float]($x + $w - $d), [float]$y, [float]$d, [float]$d, [float]270, [float]90)
      $p.AddArc([float]($x + $w - $d), [float]($y + $h - $d), [float]$d, [float]$d, [float]0, [float]90)
      $p.AddArc([float]$x, [float]($y + $h - $d), [float]$d, [float]$d, [float]90, [float]90)
      $p.CloseFigure()
      return $p
    }
    $fT = PFont 40 $true; $fS = PFont 22 $false; $fKd = PFont 20 $true; $fInf = PFont 19 $false; $fWl = PFont 26 $true
    $fBxT = PFont 20 $true; $fBx = PFont 21 $false; $fH = PFont 19 $true; $fNo = PFont 20 $false
    $fNm = PFont 22 $true; $fQ = PFont 17 $false; $fRt = PFont 21 $true; $fPc = PFont 16 $false; $fZ = PFont 17 $true; $fPr = PFont 23 $true
    $fA = PFont 22 $true; $fCnt = PFont 21 $false; $fK = PFont 34 $true; $fFt = PFont 19 $false
    $bNavy = PBrush 34 59 109; $bSub = PBrush 206 218 240; $bGrey = PBrush 100 106 118; $bZebra = PBrush 243 246 251
    $bHd = PBrush 222 231 247; $bInk = PBrush 20 24 32; $bGreen = PBrush 21 128 61; $bWhite = [System.Drawing.Brushes]::White
    $bWlBg = PBrush 230 238 252; $pWl = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(147, 177, 230), [float]2)
    $bChBg = PBrush 255 247 214; $pCh = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(245, 200, 66), [float]2); $bChT = PBrush 146 64 14
    $bDhBg = PBrush 254 242 242; $pDh = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(248, 180, 180), [float]2); $bDhT = PBrush 185 28 28
    $zBg = @{ ok = (PBrush 222 247 230); kam = (PBrush 255 237 213); gh = (PBrush 254 226 226); na = (PBrush 238 240 244) }
    $zFg = @{ ok = (PBrush 21 128 61); kam = (PBrush 194 65 12); gh = (PBrush 185 28 28); na = $bGrey }
    $sfL = New-Object System.Drawing.StringFormat; $sfL.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfL.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfL.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfR = New-Object System.Drawing.StringFormat; $sfR.Alignment = [System.Drawing.StringAlignment]::Far; $sfR.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfR.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfR.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfC = New-Object System.Drawing.StringFormat; $sfC.Alignment = [System.Drawing.StringAlignment]::Center; $sfC.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfC.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfC.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $mb = New-Object System.Drawing.Bitmap(16, 16); $gm = [System.Drawing.Graphics]::FromImage($mb)
    $gm.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $M = 28; $HB = 118; $TH = 40; $RH = 66; $EX = 28; $KB = 72; $WRH = 36
    $wNo = 40; $wK = 144; $wB = 144; $wZ = 116; $wA = 132
    $xA = $W - $M - $wA; $xZ = $xA - $wZ; $xB = $xZ - $wB; $xK = $xB - $wK; $xN = $M + $wNo + 6; $wN = $xK - $xN - 10
    $pages = @($o.pages); $np = $pages.Count
    if ($np -eq 0) { Write-Output 'ERR:khali'; exit 1 }
    $info = [string]$o.info; $wl = [string]$o.wl; $farq = [string]$o.farq
    $ch = @(); if ($o.ch) { $ch = @($o.ch) }
    $wls = @(); if ($o.wls) { $wls = @($o.wls) }
    $dh = @(); if ($o.dh) { $dh = @($o.dh) }
    $chH = 0; if ($ch.Count -gt 0) { $chH = 44 + 30 * $ch.Count }
    $dhH = 0; if ($dh.Count -gt 0) { $dhH = 44 + 30 * $dh.Count }
    for ($pg = 0; $pg -lt $np; $pg++) {
      $rows = @($pages[$pg].rows); $first = ($pg -eq 0); $last = ($pg -eq ($np - 1))
      # naam 2 line tak - pehle naap lo (qatar ki oonchai)
      $L1 = @(); $L2 = @()
      foreach ($l in $rows) {
        $words = @(([string]$l.n) -split ' ' | Where-Object { $_ -ne '' }); $a1 = ''; $i = 0
        while ($i -lt $words.Count) {
          $t = ($a1 + ' ' + $words[$i]).Trim()
          if ($a1 -and $gm.MeasureString($t, $fNm).Width -gt $wN) { break }
          $a1 = $t; $i++
        }
        $a2 = ''; if ($i -lt $words.Count) { $a2 = ($words[$i..($words.Count - 1)] -join ' ') }
        $L1 += $a1; $L2 += $a2
      }
      $H = $HB + 14
      if ($info) { $H += 32 }
      if ($first -and $wl) { $H += 58 }
      if ($first -and $chH -gt 0) { $H += $chH + 14 }
      $H += $TH
      for ($i = 0; $i -lt $rows.Count; $i++) { $H += $RH; if ($L2[$i]) { $H += $EX }; if ([string]$rows[$i].wc -or [string]$rows[$i].wp) { $H += $WRH } }
      $H += 12
      if ($last) { if ($farq) { $H += 34 }; $H += $KB + 14; if ($dhH -gt 0) { $H += $dhH + 14 } }
      $H += 46
      $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.Clear([System.Drawing.Color]::White)
      $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
      # sar-khi (navy) + NAYA / BADLA chip
      $g.FillRectangle($bNavy, (PRect 0 0 $W $HB))
      $kind = [string]$o.kind
      $kw = 0; if ($kind) { $kw = $gm.MeasureString($kind, $fKd).Width + 26 }
      $g.DrawString([string]$o.title, $fT, $bWhite, (PRect $M 10 ($W - 2 * $M - $kw - 12) 60), $sfL)
      if ($kind) {
        $kbr = PBrush 134 239 172; if ($kind -ne 'NAYA') { $kbr = PBrush 250 204 21 }
        $g.FillPath($kbr, (PRound ($W - $M - $kw) 22 $kw 34 17))
        $g.DrawString($kind, $fKd, $bNavy, (PRect ($W - $M - $kw) 22 $kw 34), $sfC)
      }
      $sub = [string]$o.sub; if ($np -gt 1) { $sub = $sub + '   |   Safha ' + ($pg + 1) + '/' + $np }
      $g.DrawString($sub, $fS, $bSub, (PRect ($M + 2) 70 ($W - 2 * $M) 36), $sfL)
      $y = $HB + 14
      if ($info) { $g.DrawString($info, $fInf, $bGrey, (PRect $M $y ($W - 2 * $M) 28), $sfR); $y += 32 }
      if ($first -and $wls.Count -gt 0) {
        # v1.12: WHOLESALE | Carton +2% | Piece +3% - har ek ka apna dabba
        $lbW = $gm.MeasureString('WHOLESALE', $fWl).Width + 14; $tot = $lbW; $cw = @()
        foreach ($s in $wls) { $z1 = $gm.MeasureString([string]$s, $fWl).Width + 40; $cw += $z1; $tot += $z1 + 12 }
        $sc = 1.0; if ($tot -gt ($W - 2 * $M)) { $sc = ($W - 2 * $M) / $tot }
        $wfn = $fWl; if ($sc -lt 1.0) { $wfn = PFont (26 * $sc * 0.97) $true }
        $x1 = ($W - $tot * $sc) / 2
        $g.DrawString('WHOLESALE', $wfn, $bNavy, (PRect $x1 $y ($lbW * $sc) 46), $sfL); $x1 += $lbW * $sc
        for ($i = 0; $i -lt $wls.Count; $i++) {
          $pp = PRound $x1 $y ($cw[$i] * $sc) 46 23
          $g.FillPath($bWlBg, $pp); $g.DrawPath($pWl, $pp)
          $g.DrawString([string]$wls[$i], $wfn, $bNavy, (PRect $x1 $y ($cw[$i] * $sc) 46), $sfC)
          $x1 += ($cw[$i] + 12) * $sc
        }
        $y += 58
      } elseif ($first -and $wl) {
        $ww = $gm.MeasureString($wl, $fWl).Width + 40; if ($ww -gt ($W - 2 * $M)) { $ww = $W - 2 * $M }
        $pp = PRound (($W - $ww) / 2) $y $ww 46 23
        $g.FillPath($bWlBg, $pp); $g.DrawPath($pWl, $pp)
        $g.DrawString($wl, $fWl, $bNavy, (PRect (($W - $ww) / 2) $y $ww 46), $sfC)
        $y += 58
      }
      if ($first -and $chH -gt 0) {
        $pp = PRound $M $y ($W - 2 * $M) $chH 12
        $g.FillPath($bChBg, $pp); $g.DrawPath($pCh, $pp)
        $g.DrawString('TABDEELI (pichli parchi se):', $fBxT, $bChT, (PRect ($M + 16) ($y + 8) ($W - 2 * $M - 32) 30), $sfL)
        for ($i = 0; $i -lt $ch.Count; $i++) { $g.DrawString([string]$ch[$i], $fBx, $bInk, (PRect ($M + 28) ($y + 38 + 30 * $i) ($W - 2 * $M - 44) 30), $sfL) }
        $y += $chH + 14
      }
      # table ki sar-khi
      $g.FillPath($bHd, (PRound $M $y ($W - 2 * $M) $TH 8))
      $g.DrawString('#', $fH, $bNavy, (PRect $M $y $wNo $TH), $sfC)
      $g.DrawString('Item', $fH, $bNavy, (PRect $xN $y $wN $TH), $sfL)
      $g.DrawString('Khareed', $fH, $bNavy, (PRect $xK $y ($wK - 8) $TH), $sfR)
      $g.DrawString('Bechna', $fH, $bGreen, (PRect $xB $y ($wB - 8) $TH), $sfR)
      $g.DrawString('Nafa %', $fH, $bNavy, (PRect $xZ $y $wZ $TH), $sfC)
      $g.DrawString('Raqam', $fH, $bNavy, (PRect $xA $y ($wA - 10) $TH), $sfR)
      $y += $TH
      for ($i = 0; $i -lt $rows.Count; $i++) {
        $l = $rows[$i]; $rh2 = $RH; if ($L2[$i]) { $rh2 += $EX }
        $wc = [string]$l.wc; $wp = [string]$l.wp; if ($wc -or $wp) { $rh2 += $WRH }
        if ($i % 2 -eq 1) { $g.FillRectangle($bZebra, (PRect $M $y ($W - 2 * $M) $rh2)) }
        $g.DrawString([string]$l.no, $fNo, $bGrey, (PRect $M $y $wNo $rh2), $sfC)
        $g.DrawString([string]$L1[$i], $fNm, $bInk, (PRect $xN ($y + 6) $wN 30), $sfL)
        $qy = $y + 36
        if ($L2[$i]) { $g.DrawString([string]$L2[$i], $fNm, $bInk, (PRect $xN ($y + 34) $wN 30), $sfL); $qy += $EX }
        $g.DrawString([string]$l.q, $fQ, $bGrey, (PRect $xN $qy $wN 24), $sfL)
        # v1.12: wholesale % - carton aur piece alag (khareed se kam = laal)
        $px1 = $xN; $py1 = $y + $rh2 - $WRH - 2
        foreach ($pr in @(@($wc, [int]$l.wcm), @($wp, [int]$l.wpm))) {
          $wt = [string]$pr[0]; if (-not $wt) { continue }
          if ($px1 -eq $xN) { $g.DrawString('W', $fRt, $bNavy, (PRect $px1 $py1 28 30), $sfL); $px1 += 28 }
          $w1 = $gm.MeasureString($wt, $fRt).Width + 16
          $wbg = $bWlBg; $wfg = $bNavy; if ($pr[1] -eq 1) { $wbg = $zBg['gh']; $wfg = $zFg['gh'] }
          $g.FillPath($wbg, (PRound $px1 $py1 $w1 30 15)); $g.DrawString($wt, $fRt, $wfg, (PRect $px1 $py1 $w1 30), $sfC)
          $px1 += $w1 + 8
        }
        # v1.7: carton item = upar BARA 1 pc rate, neeche chhota ctn rate (sirf piece wala item pehle jaisa)
        if ([string]$l.ap) {
          $g.DrawString(('1 pc ' + [string]$l.ap), $fPr, $bInk, (PRect $xK ($y + 5) ($wK - 8) 32), $sfR)
          $g.DrawString(('ctn ' + [string]$l.a), $fPc, $bGrey, (PRect $xK ($y + 37) ($wK - 8) 24), $sfR)
        } else { $g.DrawString([string]$l.a, $fRt, $bInk, (PRect $xK ($y + 6) ($wK - 8) 30), $sfR) }
        if ([string]$l.sp) {
          $g.DrawString(('1 pc ' + [string]$l.sp), $fPr, $bGreen, (PRect $xB ($y + 5) ($wB - 8) 32), $sfR)
          $g.DrawString(('ctn ' + [string]$l.s), $fPc, $bGrey, (PRect $xB ($y + 37) ($wB - 8) 24), $sfR)
        } else { $g.DrawString([string]$l.s, $fRt, $bGreen, (PRect $xB ($y + 6) ($wB - 8) 30), $sfR) }
        $zc = [string]$l.zc; if (-not $zBg.ContainsKey($zc)) { $zc = 'na' }
        $zt = [string]$l.z
        if ($zt) {
          $zw = $gm.MeasureString($zt, $fZ).Width + 18; if ($zw -gt ($wZ - 6)) { $zw = $wZ - 6 }
          $zx = $xZ + ($wZ - $zw) / 2; $zy = $y + ($rh2 - 32) / 2
          $g.FillPath($zBg[$zc], (PRound $zx $zy $zw 32 16))
          $g.DrawString($zt, $fZ, $zFg[$zc], (PRect $zx $zy $zw 32), $sfC)
        }
        $g.DrawString([string]$l.r, $fA, $bInk, (PRect $xA $y ($wA - 10) $rh2), $sfR)
        $y += $rh2
      }
      $y += 12
      if ($last) {
        if ($farq) { $g.DrawString($farq, $fInf, $bGrey, (PRect $M $y ($W - 2 * $M - 10) 34), $sfR); $y += 34 }
        $g.FillPath($bNavy, (PRound $M $y ($W - 2 * $M) $KB 12))
        $g.DrawString([string]$o.cnt, $fCnt, $bSub, (PRect ($M + 18) $y 330 $KB), $sfL)
        $g.DrawString([string]$o.tot, $fK, $bWhite, (PRect ($M + 340) $y ($W - 2 * $M - 358) $KB), $sfR)
        $y += $KB + 14
        if ($dhH -gt 0) {
          $pp = PRound $M $y ($W - 2 * $M) $dhH 12
          $g.FillPath($bDhBg, $pp); $g.DrawPath($pDh, $pp)
          $g.DrawString('DHYAN:', $fBxT, $bDhT, (PRect ($M + 16) ($y + 8) ($W - 2 * $M - 32) 30), $sfL)
          for ($i = 0; $i -lt $dh.Count; $i++) { $g.DrawString(('- ' + [string]$dh[$i]), $fBx, $bInk, (PRect ($M + 28) ($y + 38 + 30 * $i) ($W - 2 * $M - 44) 30), $sfL) }
          $y += $dhH + 14
        }
        $g.DrawString([string]$o.thanks, $fFt, $bGrey, (PRect 0 $y $W 46), $sfC)
      } else {
        $g.DrawString('Baqi items agli tasveer mein  >>', $fFt, $bGrey, (PRect 0 $y $W 46), $sfC)
      }
      $g.Dispose()
      $f = $Out + '-' + ($pg + 1) + '.jpg'
      Save-Jpeg $bmp $f $quality; $bmp.Dispose()
      Write-Output ('OK ' + $f)
    }
    $gm.Dispose(); $mb.Dispose()
    exit 0
  }

  # ---------------- Wholesale bill - malik ke WhatsApp par (ws-wa v1.1) : sab kuch tasveer ke andar, koi alag likhai nahi ----------------
  # Spec: {W,q,fonts.la,title,kind,red,sub,who,cht,ch:[..],cnt,farq,tot,cash,udh,pages:[{rows:[{no,n,q,r,a}]}]}
  # Har item: naam (2 line tak) | Tadad | Rate | Raqam (bari likhai). BADLA = upar peela dabba, CANCEL = laal sar-khi.
  if ($Mode -eq 'ws') {
    $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
    $W = [int]$o.W; if ($W -lt 600) { $W = 900 }
    $quality = [int]$o.q; if ($quality -lt 30 -or $quality -gt 95) { $quality = 84 }
    $la = Pick-Font ([string]$o.fonts.la) 'Arial'
    $PX = [System.Drawing.GraphicsUnit]::Pixel; $BO = [System.Drawing.FontStyle]::Bold; $RG = [System.Drawing.FontStyle]::Regular
    function WFont([double]$sz, [bool]$bold) { $st = $RG; if ($bold) { $st = $BO }; return (New-Object System.Drawing.Font($la, [float]$sz, $st, $PX)) }
    function WBrush([int]$r, [int]$g2, [int]$b2) { return (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb($r, $g2, $b2))) }
    function WRect([double]$x, [double]$y, [double]$w, [double]$h) { return (New-Object System.Drawing.RectangleF([float]$x, [float]$y, [float]$w, [float]$h)) }
    function WRound([double]$x, [double]$y, [double]$w, [double]$h, [double]$r) {
      $p = New-Object System.Drawing.Drawing2D.GraphicsPath
      $d = 2.0 * $r; if ($d -gt $h) { $d = $h }; if ($d -gt $w) { $d = $w }
      $p.AddArc([float]$x, [float]$y, [float]$d, [float]$d, [float]180, [float]90)
      $p.AddArc([float]($x + $w - $d), [float]$y, [float]$d, [float]$d, [float]270, [float]90)
      $p.AddArc([float]($x + $w - $d), [float]($y + $h - $d), [float]$d, [float]$d, [float]0, [float]90)
      $p.AddArc([float]$x, [float]($y + $h - $d), [float]$d, [float]$d, [float]90, [float]90)
      $p.CloseFigure()
      return $p
    }
    $fTtl = WFont 44 $true; $fSub = WFont 26 $false; $fKnd = WFont 24 $true; $fWho = WFont 30 $true
    $fChT = WFont 28 $true; $fChR = WFont 25 $false; $fHed = WFont 24 $true; $fNum = WFont 23 $false
    $fNam = WFont 27 $true; $fQty = WFont 30 $true; $fRat = WFont 26 $false; $fRaq = WFont 28 $true
    $fCnt = WFont 26 $false; $fTot = WFont 44 $true; $fFrq = WFont 24 $false; $fPay = WFont 30 $true
    $bNavy = WBrush 34 59 109; $bRed = WBrush 185 28 28; $bSub = WBrush 220 229 245; $bDim = WBrush 64 70 82; $bZeb = WBrush 243 246 251
    $bHed = WBrush 222 231 247; $bInk = WBrush 20 24 32; $bYel = WBrush 250 204 21; $bWht = [System.Drawing.Brushes]::White
    $bWhoBg = WBrush 230 238 252; $bChBg = WBrush 255 247 214; $bChTx = WBrush 146 64 14
    $pCh = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(245, 200, 66), [float]2)
    $bCashBg = WBrush 222 247 230; $bCashTx = WBrush 21 128 61; $bUdhBg = WBrush 254 226 226
    $sfL = New-Object System.Drawing.StringFormat; $sfL.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfL.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfL.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfR = New-Object System.Drawing.StringFormat; $sfR.Alignment = [System.Drawing.StringAlignment]::Far; $sfR.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfR.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfC = New-Object System.Drawing.StringFormat; $sfC.Alignment = [System.Drawing.StringAlignment]::Center; $sfC.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfC.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfC.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $mBmp = New-Object System.Drawing.Bitmap(16, 16); $mGr = [System.Drawing.Graphics]::FromImage($mBmp)
    $mGr.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $lft = 24; $headH = 126; $thH = 46; $rowH = 56; $extH = 34; $totH = 86; $payH = 62
    $cwNo = 42; $cwQty = 112; $cwRat = 128; $cwRaq = 164
    $cxRaq = $W - $lft - $cwRaq; $cxRat = $cxRaq - $cwRat; $cxQty = $cxRat - $cwQty; $cxNam = $lft + $cwNo + 4; $cwNam = $cxQty - $cxNam - 6
    $inW = $W - 2 * $lft
    $pages = @($o.pages); $np = $pages.Count
    if ($np -eq 0) { Write-Output 'ERR:khali'; exit 1 }
    $kind = [string]$o.kind; $who = [string]$o.who; $cht = [string]$o.cht; $farq = [string]$o.farq; $cash = [string]$o.cash; $udh = [string]$o.udh
    $bTop = $bNavy; if ([string]$o.red -eq '1') { $bTop = $bRed }
    $chg = @(); if ($o.ch) { $chg = @($o.ch) }
    $chgH = 0; if ($cht) { $chgH = 56 + 36 * $chg.Count }
    for ($pg = 0; $pg -lt $np; $pg++) {
      $rows = @($pages[$pg].rows); $first = ($pg -eq 0); $last = ($pg -eq ($np - 1))
      # naam 2 line tak - pehle naap lo (qatar ki oonchai)
      $nmA = @(); $nmB = @()
      foreach ($itm in $rows) {
        if ([string]$itm.h) { $nmA += [string]$itm.h; $nmB += ''; continue }
        $words = @(([string]$itm.n) -split ' ' | Where-Object { $_ -ne '' }); $a1 = ''; $i = 0
        while ($i -lt $words.Count) {
          $try1 = ($a1 + ' ' + $words[$i]).Trim()
          if ($a1 -and $mGr.MeasureString($try1, $fNam).Width -gt $cwNam) { break }
          $a1 = $try1; $i++
        }
        $a2 = ''; if ($i -lt $words.Count) { $a2 = ($words[$i..($words.Count - 1)] -join ' ') }
        $nmA += $a1; $nmB += $a2
      }
      $imgH = $headH + 14
      if ($first -and $who) { $imgH += 62 }
      if ($first -and $chgH -gt 0) { $imgH += $chgH + 14 }
      $imgH += $thH
      for ($i = 0; $i -lt $rows.Count; $i++) { $imgH += $rowH; if ($nmB[$i]) { $imgH += $extH } }
      $imgH += 14
      if ($last) { if ($farq) { $imgH += 38 }; $imgH += $totH + 12; if ($cash -or $udh) { $imgH += $payH + 12 }; $imgH += 10 } else { $imgH += 50 }
      $bmp = New-Object System.Drawing.Bitmap($W, $imgH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.Clear([System.Drawing.Color]::White)
      $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
      # sar-khi + BADLA / CANCEL chip
      $g.FillRectangle($bTop, (WRect 0 0 $W $headH))
      $kndW = 0; if ($kind) { $kndW = $mGr.MeasureString($kind, $fKnd).Width + 28 }
      $g.DrawString([string]$o.title, $fTtl, $bWht, (WRect $lft 10 ($inW - $kndW - 10) 64), $sfL)
      if ($kind) {
        $g.FillPath($bYel, (WRound ($W - $lft - $kndW) 22 $kndW 40 20))
        $g.DrawString($kind, $fKnd, $bInk, (WRect ($W - $lft - $kndW) 22 $kndW 40), $sfC)
      }
      $sub = [string]$o.sub; if ($np -gt 1) { $sub = $sub + '   |   Safha ' + ($pg + 1) + '/' + $np }
      $g.DrawString($sub, $fSub, $bSub, (WRect ($lft + 2) 74 $inW 40), $sfL)
      $y = $headH + 14
      if ($first -and $who) {
        $g.FillPath($bWhoBg, (WRound $lft $y $inW 50 14))
        $g.DrawString($who, $fWho, $bNavy, (WRect ($lft + 16) $y ($inW - 32) 50), $sfL)
        $y += 62
      }
      if ($first -and $chgH -gt 0) {
        $box = WRound $lft $y $inW $chgH 12
        $g.FillPath($bChBg, $box); $g.DrawPath($pCh, $box)
        $g.DrawString($cht, $fChT, $bChTx, (WRect ($lft + 14) ($y + 8) ($inW - 28) 40), $sfL)
        for ($i = 0; $i -lt $chg.Count; $i++) { $g.DrawString([string]$chg[$i], $fChR, $bInk, (WRect ($lft + 18) ($y + 48 + 36 * $i) ($inW - 32) 36), $sfL) }
        $y += $chgH + 14
      }
      # table ki sar-khi
      $g.FillPath($bHed, (WRound $lft $y $inW $thH 8))
      $g.DrawString('#', $fHed, $bNavy, (WRect $lft $y $cwNo $thH), $sfC)
      $hdTx = [string]$o.hd; if (-not $hdTx) { $hdTx = 'Item' }
      $g.DrawString($hdTx, $fHed, $bNavy, (WRect $cxNam $y $cwNam $thH), $sfL)
      $g.DrawString('Tadad', $fHed, $bNavy, (WRect $cxQty $y ($cwQty - 6) $thH), $sfR)
      $g.DrawString('Rate', $fHed, $bNavy, (WRect $cxRat $y ($cwRat - 6) $thH), $sfR)
      $g.DrawString('Raqam', $fHed, $bNavy, (WRect $cxRaq $y ($cwRaq - 8) $thH), $sfR)
      $y += $thH
      for ($i = 0; $i -lt $rows.Count; $i++) {
        $itm = $rows[$i]; $rowT = $rowH; if ($nmB[$i]) { $rowT += $extH }
        if ([string]$itm.h) {
          $g.FillRectangle($bWhoBg, (WRect $lft ($y + 6) $inW ($rowT - 8)))
          $g.DrawString([string]$itm.h, $fWho, $bNavy, (WRect ($lft + 12) ($y + 6) ($inW - 20) ($rowT - 8)), $sfL)
          $y += $rowT; continue
        }
        $bRow = $bInk
        if ([string]$itm.red -eq '1') { $bRow = $bRed; $g.FillRectangle($bUdhBg, (WRect $lft $y $inW $rowT)) }
        elseif ($i % 2 -eq 1) { $g.FillRectangle($bZeb, (WRect $lft $y $inW $rowT)) }
        $g.DrawString([string]$itm.no, $fNum, $bDim, (WRect $lft $y $cwNo $rowT), $sfC)
        if ($nmB[$i]) {
          $g.DrawString([string]$nmA[$i], $fNam, $bRow, (WRect $cxNam ($y + 8) $cwNam 38), $sfL)
          $g.DrawString([string]$nmB[$i], $fNam, $bRow, (WRect $cxNam ($y + 44) $cwNam 38), $sfL)
        } else { $g.DrawString([string]$nmA[$i], $fNam, $bRow, (WRect $cxNam $y $cwNam $rowT), $sfL) }
        $g.DrawString([string]$itm.q, $fQty, $bRow, (WRect $cxQty $y ($cwQty - 6) $rowT), $sfR)
        $g.DrawString([string]$itm.r, $fRat, $bRow, (WRect $cxRat $y ($cwRat - 6) $rowT), $sfR)
        $g.DrawString([string]$itm.a, $fRaq, $bRow, (WRect $cxRaq $y ($cwRaq - 8) $rowT), $sfR)
        $y += $rowT
      }
      $y += 14
      if ($last) {
        if ($farq) { $g.DrawString($farq, $fFrq, $bDim, (WRect $lft $y ($inW - 8) 38), $sfR); $y += 38 }
        $g.FillPath($bTop, (WRound $lft $y $inW $totH 12))
        $g.DrawString([string]$o.cnt, $fCnt, $bSub, (WRect ($lft + 18) $y 220 $totH), $sfL)
        $g.DrawString([string]$o.tot, $fTot, $bWht, (WRect ($lft + 240) $y ($inW - 256) $totH), $sfR)
        $y += $totH + 12
        if ($cash -or $udh) {
          $payW = $inW; if ($cash -and $udh) { $payW = ($inW - 12) / 2 }
          $payX = $lft
          if ($cash) {
            $g.FillPath($bCashBg, (WRound $payX $y $payW $payH 12))
            $g.DrawString($cash, $fPay, $bCashTx, (WRect $payX $y $payW $payH), $sfC)
            $payX += $payW + 12
          }
          if ($udh) {
            $g.FillPath($bUdhBg, (WRound $payX $y $payW $payH 12))
            $g.DrawString($udh, $fPay, $bRed, (WRect $payX $y $payW $payH), $sfC)
          }
        }
      } else {
        $g.DrawString('Baqi items agli tasveer mein  >>', $fFrq, $bDim, (WRect $lft $y $inW 46), $sfC)
      }
      $g.Dispose()
      $f = $Out + '-' + ($pg + 1) + '.jpg'
      Save-Jpeg $bmp $f $quality; $bmp.Dispose()
      Write-Output ('OK ' + $f)
    }
    $mGr.Dispose(); $mBmp.Dispose()
    exit 0
  }

  # ---------------- Daily Sale ka hisaab (har ghante, malik ke WhatsApp par) ----------------
  if ($Mode -eq 'gate') {
    $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
    $W = [int]$o.W; if ($W -lt 600) { $W = 900 }
    $quality = [int]$o.q; if ($quality -lt 30 -or $quality -gt 95) { $quality = 86 }
    $la = Pick-Font ([string]$o.fonts.la) 'Arial'; $urf = Pick-Font ([string]$o.fonts.ur) $la
    $famL = New-Object System.Drawing.FontFamily($la); $famU = New-Object System.Drawing.FontFamily($urf)
    $BO = [System.Drawing.FontStyle]::Bold; $RG = [System.Drawing.FontStyle]::Regular
    $sfN = New-Object System.Drawing.StringFormat; $sfN.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfU3 = New-Object System.Drawing.StringFormat; $sfU3.FormatFlags = ([System.Drawing.StringFormatFlags]::NoWrap -bor [System.Drawing.StringFormatFlags]::DirectionRightToLeft)
    function GBrush([int]$r, [int]$g2, [int]$b2) { return (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb($r, $g2, $b2))) }
    function GRound([double]$x, [double]$y, [double]$w, [double]$h, [double]$r) {
      $p = New-Object System.Drawing.Drawing2D.GraphicsPath
      $d = 2.0 * $r; if ($d -gt $h) { $d = $h }; if ($d -gt $w) { $d = $w }
      $p.AddArc([float]$x, [float]$y, [float]$d, [float]$d, [float]180, [float]90)
      $p.AddArc([float]($x + $w - $d), [float]$y, [float]$d, [float]$d, [float]270, [float]90)
      $p.AddArc([float]($x + $w - $d), [float]($y + $h - $d), [float]$d, [float]$d, [float]0, [float]90)
      $p.AddArc([float]$x, [float]($y + $h - $d), [float]$d, [float]$d, [float]90, [float]90)
      $p.CloseFigure()
      return $p
    }
    # likhai = shakal (path): asal syahi ka naap (har font mein beech mein, kabhi nahi katti); jagah se bari ho to khud chhoti
    function GText([string]$txt, [double]$em, [bool]$bold) {
      $isU = Is-Ur $txt; $fam = $famL; $sf = $sfN; if ($isU) { $fam = $famU; $sf = $sfU3 }
      $st = $RG; if ($bold -and $fam.IsStyleAvailable($BO)) { $st = $BO }; if (-not $fam.IsStyleAvailable($st)) { $st = $BO }
      $p = New-Object System.Drawing.Drawing2D.GraphicsPath([System.Drawing.Drawing2D.FillMode]::Winding)
      if ($txt) { $p.AddString($txt, $fam, [int]$st, [float]$em, (New-Object System.Drawing.PointF([float]0, [float]0)), $sf) }
      $bd = $p.GetBounds()
      return @{ p = $p; x = [double]$bd.X; y = [double]$bd.Y; w = [double]$bd.Width; h = [double]$bd.Height }
    }
    # al: 0 baayein, 1 beech, 2 daayein
    function GPut($t, [double]$bx, [double]$by, [double]$bw, [double]$bh, [int]$al, $br) {
      if ($t.w -le 0 -or $t.h -le 0) { return }
      $s = [math]::Min(1.0, [math]::Min($bw / $t.w, $bh / $t.h))
      $tx = $bx; if ($al -eq 1) { $tx = $bx + ($bw - $t.w * $s) / 2 }; if ($al -eq 2) { $tx = $bx + $bw - $t.w * $s }
      $ty = $by + ($bh - $t.h * $s) / 2
      $m = New-Object System.Drawing.Drawing2D.Matrix([float]$s, [float]0, [float]0, [float]$s, [float]($tx - $t.x * $s), [float]($ty - $t.y * $s))
      $t.p.Transform($m); $g.FillPath($br, $t.p); $m.Dispose(); $t.p.Dispose()
    }
    # hindsa + Urdu lafz ek saath, dabbe ke beech mein
    function GPair([string]$nt, [double]$ne, [string]$ut, [double]$ue, [double]$bx, [double]$by, [double]$bw, [double]$bh, $br) {
      $a = GText $nt $ne $true
      if (-not $ut) { GPut $a $bx $by $bw $bh 1 $br; return }
      $b = GText $ut $ue $true; $gap = 24
      $uh = [math]::Min($b.h, $bh); $us = 1.0; if ($b.h -gt 0) { $us = $uh / $b.h }
      $aw = $a.w; $uw = $b.w * $us; $tot = $aw + $gap + $uw; $k = 1.0; if ($tot -gt $bw) { $k = ($bw - $gap) / ($aw + $uw) }
      $aw = $aw * $k; $uw = $uw * $k; $x0 = $bx + ($bw - $aw - $gap - $uw) / 2
      GPut $a $x0 $by $aw $bh 1 $br
      GPut $b ($x0 + $aw + $gap) $by $uw $bh 1 $br
    }
    $bGrn = GBrush 20 83 45; $bGrS = GBrush 207 232 214; $bBlu = GBrush 230 238 252; $bNvy = GBrush 34 59 109; $bYel = GBrush 250 204 21
    $bInk = GBrush 20 24 31; $bDim = GBrush 64 70 79; $bRed = GBrush 185 28 28; $bPnk = GBrush 254 242 242; $bOk = GBrush 21 128 61
    $bWht = [System.Drawing.Brushes]::White; $bPil = GBrush 236 239 244
    # rang: gate pass hara (default) / transfer note neela (th = tn)
    $bHd = $bGrn; $bHs = $bGrS; if ([string]$o.th -eq 'tn') { $bHd = GBrush 30 58 138; $bHs = GBrush 207 220 246 }
    $hasW = [bool]([string]$o.whoU); $wrn = [string]$o.wr; $warH = 84; $hasA = [bool]([string]$o.haan)
    $pRed = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(185, 28, 28), [float]4)
    $pLin = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(20, 24, 31), [float]3)
    $lft = 24; $inW = $W - 2 * $lft; $headH = 150; $whoH = 84; $godH = 108; $rowH = 170; $qtyW = 236
    $pages = @($o.pages); $np = $pages.Count
    if ($np -eq 0) { Write-Output 'ERR:khali'; exit 1 }
    for ($pg = 0; $pg -lt $np; $pg++) {
      $rows = @($pages[$pg].rows); $last = ($pg -eq ($np - 1))
      $imgH = $headH; if ($hasW) { $imgH += 14 + $whoH }; if ($wrn) { $imgH += 14 + $warH }
      foreach ($itm in $rows) { if ([string]$itm.h) { $imgH += 14 + $godH } else {
        # lamba English naam + goli = naam apni poori line par (bohat chhota na ho)
        $lng = $false; if ([string]$itm.b -and [string]$itm.u) { $te = GText ([string]$itm.e) 28 $false; $lng = ($te.w -gt 380); $te.p.Dispose() }
        $itm | Add-Member -NotePropertyName lng -NotePropertyValue $lng -Force
        $imgH += $rowH; if ($lng) { $imgH += 38 }; if ([string]$itm.p) { $imgH += 50 } } }
      if ($last) { if ($hasA) { $imgH += 86 + 122 + 24 } else { $imgH += 26 } } else { $imgH += 104 }
      $bmp = New-Object System.Drawing.Bitmap($W, $imgH, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.Clear([System.Drawing.Color]::White)
      $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
      # sar-khi
      $g.FillRectangle($bHd, 0, 0, $W, $headH)
      GPut (GText ([string]$o.no) 66 $true) 30 24 440 58 0 $bWht
      $sub = [string]$o.tm; if ($np -gt 1) { $sub = ($sub + '   ' + ($pg + 1) + ' / ' + $np).Trim() }
      GPut (GText $sub 30 $false) 32 96 420 32 0 $bHs
      GPut (GText ([string]$o.ttl) 84 $true) ($W - 30 - 380) 16 380 ($headH - 32) 2 $bWht
      $y = $headH
      # gahak (transfer note par nahi)
      if ($hasW) {
      $y += 14
      $g.FillPath($bBlu, (GRound $lft $y $inW $whoH 14))
      GPut (GText ([string]$o.who) 30 $true) ($lft + 22) ($y + 12) ($inW / 2 - 56) ($whoH - 24) 0 $bNvy
      GPut (GText ([string]$o.whoU) 48 $true) ($lft + $inW / 2 + 6) ($y + 8) ($inW / 2 - 28) ($whoH - 16) 2 $bNvy
      $y += $whoH
      }
      if ($wrn) { $y += 14; $g.FillPath($bRed, (GRound $lft $y $inW $warH 14)); GPut (GText $wrn 50 $true) ($lft + 20) ($y + 8) ($inW - 40) ($warH - 16) 1 $bWht; $y += $warH }
      foreach ($itm in $rows) {
        if ([string]$itm.h) {
          $y += 14
          $g.FillPath($bYel, (GRound $lft $y $inW $godH 14))
          GPut (GText ([string]$itm.c) 32 $true) ($lft + 22) ($y + 14) 140 ($godH - 28) 0 $bInk
          GPut (GText ([string]$itm.h) 68 $true) ($lft + 180) ($y + 7) ($inW - 202) ($godH - 14) 2 $bInk
          $y += $godH; continue
        }
        # tadad ka dabba
        $box = GRound ($lft + 2) ($y + 20) $qtyW ($rowH - 42) 14
        $g.FillPath($bPnk, $box); $g.DrawPath($pRed, $box)
        if ([string]$itm.q2) {
          GPair ([string]$itm.q) 50 ([string]$itm.qu) 38 ($lft + 14) ($y + 28) ($qtyW - 24) 52 $bRed
          GPair ([string]$itm.q2) 50 ([string]$itm.q2u) 38 ($lft + 14) ($y + 86) ($qtyW - 24) 52 $bRed
        } else { GPair ([string]$itm.q) 72 ([string]$itm.qu) 48 ($lft + 14) ($y + 32) ($qtyW - 24) ($rowH - 66) $bRed }
        # naam: Urdu bara, English neeche chhota
        $nx = $lft + $qtyW + 22; $nw = $inW - $qtyW - 32
        # b = chhoti goli (godam mein baqi / pehle diya): naam us ke upar tak hi
        $hasB = [bool]([string]$itm.b); $nh = 108; if ($hasB) { $nh = 92 }
        if ([string]$itm.u) {
          $ut = GText ([string]$itm.u) 72 $true; $wd = @(([string]$itm.u) -split ' ' | Where-Object { $_ -ne '' })
          $sh = 1.0; if ($ut.h -gt $nh) { $sh = $nh / $ut.h }
          if ($ut.w * $sh * 0.62 -gt $nw -and $wd.Count -gt 2) {
            # lamba naam = 2 line (bohat chhota na ho)
            $u1 = ''; $k2 = 0; $hf = ([string]$itm.u).Length / 2
            while ($k2 -lt ($wd.Count - 1) -and ($u1.Length + $wd[$k2].Length / 2) -lt $hf) { $u1 = ($u1 + ' ' + $wd[$k2]).Trim(); $k2++ }
            $ut.p.Dispose()
            $lh = $nh / 2; GPut (GText $u1 66 $true) $nx ($y + 9) $nw ($lh - 1) 2 $bInk
            GPut (GText (($wd[$k2..($wd.Count - 1)]) -join ' ') 66 $true) $nx ($y + 10 + $lh) $nw ($lh - 1) 2 $bInk
          } else { GPut $ut $nx ($y + 9) $nw $nh 2 $bInk }
          $ex = $nx; $ew = $nw
          if ($hasB) {
            $bb = $bDim; if ([string]$itm.bn) { $bb = $bRed }
            $g.FillPath($bPil, (GRound $nx ($y + 104) 250 50 12))
            GPair ([string]$itm.b) 32 ([string]$o.bq) 42 ($nx + 8) ($y + 107) 234 44 $bb
            $ex = $nx + 262; $ew = $nw - 262
          }
          if ($itm.lng) { GPut (GText ([string]$itm.e) 28 $false) ($lft + 8) ($y + 162) ($inW - 18) 30 2 $bDim; $y += 38 } else { GPut (GText ([string]$itm.e) 28 $false) $ex ($y + 124) $ew 30 2 $bDim }
        } else { GPut (GText ([string]$itm.e) 44 $true) $nx ($y + 30) $nw ($rowH - 60) 2 $bInk }
        # p = kai packet size (250 gm x 20 + 500 gm x 6)
        if ([string]$itm.p) { GPut (GText ([string]$itm.p) 34 $true) ($lft + 8) ($y + 162) ($inW - 18) 40 2 $bRed; $y += 50 }
        $y += $rowH
        $g.DrawLine($pLin, [float]$lft, [float]($y - 2), [float]($lft + $inW), [float]($y - 2))
      }
      # 1 / 2 sirf AAKHRI tasveer par (pehli par '1' likh kar poora gate pass 'de diya' na ho jaye)
      if (-not $last) { GPut (GText ([string]$o.more) 56 $true) $lft ($y + 12) $inW 76 1 $bRed }
      elseif ($hasA) {
      GPut (GText ([string]$o.ask) 48 $true) $lft ($y + 10) $inW 66 1 $bDim
      $y += 86; $bw2 = ($inW - 16) / 2
      $g.FillPath($bRed, (GRound $lft $y $bw2 122 16)); GPair '2' 76 ([string]$o.nah) 58 ($lft + 20) ($y + 14) ($bw2 - 40) 94 $bWht
      $g.FillPath($bOk, (GRound ($lft + $bw2 + 16) $y $bw2 122 16)); GPair '1' 76 ([string]$o.haan) 58 ($lft + $bw2 + 36) ($y + 14) ($bw2 - 40) 94 $bWht
      }
      $g.Dispose()
      $f = $Out + '-' + ($pg + 1) + '.jpg'
      Save-Jpeg $bmp $f $quality; $bmp.Dispose()
      Write-Output ('OK ' + $f)
    }
    exit 0
  }
  if ($Mode -eq 'daily') {
    $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
    $W = [int]$o.W; if ($W -lt 600) { $W = 900 }
    $quality = [int]$o.q; if ($quality -lt 30 -or $quality -gt 95) { $quality = 82 }
    $la = Pick-Font ([string]$o.fonts.la) 'Arial'
    $PX = [System.Drawing.GraphicsUnit]::Pixel; $BO = [System.Drawing.FontStyle]::Bold; $RG = [System.Drawing.FontStyle]::Regular
    $fT = New-Object System.Drawing.Font($la, [float]40, $BO, $PX); $fS = New-Object System.Drawing.Font($la, [float]24, $RG, $PX)
    $fL = New-Object System.Drawing.Font($la, [float]24, $BO, $PX); $fV = New-Object System.Drawing.Font($la, [float]40, $BO, $PX)
    $fH = New-Object System.Drawing.Font($la, [float]27, $BO, $PX); $fR = New-Object System.Drawing.Font($la, [float]27, $RG, $PX)
    $fRB = New-Object System.Drawing.Font($la, [float]27, $BO, $PX); $fN = New-Object System.Drawing.Font($la, [float]21, $RG, $PX)
    $navy = [System.Drawing.Color]::FromArgb(34, 59, 109)
    $bNavy = New-Object System.Drawing.SolidBrush($navy); $bBlack = [System.Drawing.Brushes]::Black; $bWhite = [System.Drawing.Brushes]::White
    $bSub = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(206, 218, 240))
    $bGrey = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(90, 96, 108))
    $bZebra = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(243, 246, 251))
    $bHd = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(222, 231, 247))
    $bGold = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 226, 120))
    $sfL = New-Object System.Drawing.StringFormat; $sfL.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfL.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfL.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfR = New-Object System.Drawing.StringFormat; $sfR.Alignment = [System.Drawing.StringAlignment]::Far; $sfR.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfR.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfC = New-Object System.Drawing.StringFormat; $sfC.Alignment = [System.Drawing.StringAlignment]::Center; $sfC.LineAlignment = [System.Drawing.StringAlignment]::Center
    # v2.466.0 (9 Dec): naam 'Rd' tha -- PowerShell mein 'rd' = Remove-Item ka alias, function kabhi nahi chalta tha (daily + gahak tasveer har dafa fail)
    function RectF([double]$x, [double]$y, [double]$w, [double]$h) { return (New-Object System.Drawing.RectangleF([float]$x, [float]$y, [float]$w, [float]$h)) }
    $tiles = @($o.tiles); $secs = @($o.secs)
    $M = 28; $HB = 108; $TLH = 96; $GAP = 12; $SH = 50; $RH = 42; $NB = 46
    $nt = $tiles.Count; $tr = [int][Math]::Ceiling($nt / 2.0)
    $H = $HB + 16 + $tr * ($TLH + $GAP) + 6
    foreach ($s in $secs) { $H += $SH + (@($s.rows).Count) * $RH + 14 }
    $H += $NB
    $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::White)
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.FillRectangle($bNavy, (RectF 0 0 $W $HB))
    $g.DrawString([string]$o.title, $fT, $bWhite, [float]$M, [float]12)
    $g.DrawString([string]$o.sub, $fS, $bSub, [float]($M + 2), [float]66)
    $y = $HB + 16
    $tw = ($W - 2 * $M - $GAP) / 2.0
    for ($i = 0; $i -lt $nt; $i++) {
      $t = $tiles[$i]
      $cx = $M + ($i % 2) * ($tw + $GAP); $cy = $y + [Math]::Floor($i / 2) * ($TLH + $GAP)
      $hi = ([string]$t.hi -eq '1')
      if ($hi) {
        $g.FillRectangle($bNavy, (RectF $cx $cy $tw $TLH))
        $g.DrawString([string]$t.k, $fL, $bSub, (RectF ($cx + 14) ($cy + 6) ($tw - 28) 34), $sfL)
        $g.DrawString([string]$t.v, $fV, $bGold, (RectF ($cx + 14) ($cy + 40) ($tw - 28) 52), $sfL)
      } else {
        $g.FillRectangle($bHd, (RectF $cx $cy $tw $TLH))
        $g.DrawString([string]$t.k, $fL, $bGrey, (RectF ($cx + 14) ($cy + 6) ($tw - 28) 34), $sfL)
        $g.DrawString([string]$t.v, $fV, $bBlack, (RectF ($cx + 14) ($cy + 40) ($tw - 28) 52), $sfL)
      }
    }
    $y += $tr * ($TLH + $GAP) + 6
    foreach ($s in $secs) {
      $g.FillRectangle($bNavy, (RectF $M $y ($W - 2 * $M) $SH))
      $g.DrawString([string]$s.h, $fH, $bWhite, (RectF ($M + 14) $y 420 $SH), $sfL)
      $g.DrawString([string]$s.tot, $fH, $bGold, (RectF $M $y ($W - 2 * $M - 14) $SH), $sfR)
      $y += $SH
      $i = 0
      foreach ($l in @($s.rows)) {
        if ($i % 2 -eq 1) { $g.FillRectangle($bZebra, (RectF $M $y ($W - 2 * $M) $RH)) }
        $g.DrawString([string]$l.n, $fR, $bBlack, (RectF ($M + 14) $y ($W - 2 * $M - 250) $RH), $sfL)
        $g.DrawString([string]$l.a, $fRB, $bBlack, (RectF $M $y ($W - 2 * $M - 14) $RH), $sfR)
        $y += $RH; $i++
      }
      $y += 14
    }
    $g.DrawString([string]$o.foot, $fN, $bGrey, (RectF 0 $y $W $NB), $sfC)
    $g.Dispose()
    $f = $Out + '-1.jpg'
    Save-Jpeg $bmp $f $quality; $bmp.Dispose()
    Write-Output ('OK ' + $f)
    exit 0
  }

  # ---------------- gahak ki khata parchi (har entry par gahak ke WhatsApp par) - pos-khata-sync ----------------
  if ($Mode -eq 'gahak') {
    $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
    $W = [int]$o.W; if ($W -lt 600) { $W = 900 }
    $quality = [int]$o.q; if ($quality -lt 30 -or $quality -gt 95) { $quality = 84 }
    $la = Pick-Font ([string]$o.fonts.la) 'Arial'
    $PX = [System.Drawing.GraphicsUnit]::Pixel; $BO = [System.Drawing.FontStyle]::Bold; $RG = [System.Drawing.FontStyle]::Regular
    $fT = New-Object System.Drawing.Font($la, [float]56, $BO, $PX); $fS = New-Object System.Drawing.Font($la, [float]28, $RG, $PX)
    $fNm = New-Object System.Drawing.Font($la, [float]48, $BO, $PX); $fMt = New-Object System.Drawing.Font($la, [float]27, $RG, $PX)
    $fLb = New-Object System.Drawing.Font($la, [float]29, $BO, $PX); $fAm = New-Object System.Drawing.Font($la, [float]78, $BO, $PX)
    $fK = New-Object System.Drawing.Font($la, [float]34, $RG, $PX); $fV = New-Object System.Drawing.Font($la, [float]44, $BO, $PX)
    $fHn = New-Object System.Drawing.Font($la, [float]26, $RG, $PX); $fNt = New-Object System.Drawing.Font($la, [float]31, $RG, $PX)
    $fFt = New-Object System.Drawing.Font($la, [float]34, $BO, $PX)
    function Br([int]$r, [int]$g2, [int]$b2) { return (New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb($r, $g2, $b2))) }
    $bNavy = Br 31 58 110; $bWhite = [System.Drawing.Brushes]::White; $bSub = Br 201 214 240; $bInk = Br 20 33 61; $bGrey = Br 91 107 134
    $bRed = Br 179 38 30; $bGreen = Br 15 92 44; $bPage = Br 238 242 248
    $tone = [string]$o.tone
    if ($tone -eq 'r') { $bBox = Br 253 236 234; $bBoxT = Br 179 38 30; $bBoxL = Br 160 44 36 } else { $bBox = Br 233 247 238; $bBoxT = Br 15 92 44; $bBoxL = Br 28 122 62 }
    $pLine = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(227, 232, 242), [float]2)
    $sfL = New-Object System.Drawing.StringFormat; $sfL.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfL.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfL.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfR = New-Object System.Drawing.StringFormat; $sfR.Alignment = [System.Drawing.StringAlignment]::Far; $sfR.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfR.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    $sfC = New-Object System.Drawing.StringFormat; $sfC.Alignment = [System.Drawing.StringAlignment]::Center; $sfC.LineAlignment = [System.Drawing.StringAlignment]::Center
    $sfC.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfC.FormatFlags = [System.Drawing.StringFormatFlags]::NoWrap
    function RectF([double]$x, [double]$y, [double]$w, [double]$h) { return (New-Object System.Drawing.RectangleF([float]$x, [float]$y, [float]$w, [float]$h)) }
    $rows = @($o.rows); $note = [string]$o.note; $hint = [string]$o.hint
    $M = 60; $HB = 170; $RH = 76
    $H = $HB + 30 + 64 + 44 + 26 + 176 + 22 + $rows.Count * $RH
    if ($hint) { $H += 40 }
    if ($note) { $H += 62 }
    $H += 110
    $bmp = New-Object System.Drawing.Bitmap($W, $H, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::White)
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.FillRectangle($bNavy, (RectF 0 0 $W $HB))
    $g.DrawString([string]$o.title, $fT, $bWhite, (RectF 0 18 $W 84), $sfC)
    $g.DrawString([string]$o.sub, $fS, $bSub, (RectF 0 100 $W 50), $sfC)
    $y = $HB + 30
    $g.DrawString([string]$o.name, $fNm, $bInk, (RectF $M $y ($W - 2 * $M) 64), $sfL)
    $y += 64
    $g.DrawString([string]$o.meta, $fMt, $bGrey, (RectF $M $y ($W - 2 * $M) 44), $sfL)
    $y += 44 + 26
    $g.FillRectangle($bBox, (RectF $M $y ($W - 2 * $M) 176))
    $g.DrawString([string]$o.lab, $fLb, $bBoxL, (RectF ($M + 28) ($y + 14) ($W - 2 * $M - 56) 46), $sfL)
    $g.DrawString([string]$o.amt, $fAm, $bBoxT, (RectF ($M + 24) ($y + 62) ($W - 2 * $M - 48) 104), $sfL)
    $y += 176 + 22
    foreach ($l in $rows) {
      $bv = $bInk; if ([string]$l.c -eq 'r') { $bv = $bRed }; if ([string]$l.c -eq 'g') { $bv = $bGreen }
      $g.DrawString([string]$l.k, $fK, $bGrey, (RectF $M $y 380 $RH), $sfL)
      $g.DrawString([string]$l.v, $fV, $bv, (RectF $M $y ($W - 2 * $M) $RH), $sfR)
      $g.DrawLine($pLine, [float]$M, [float]($y + $RH - 2), [float]($W - $M), [float]($y + $RH - 2))
      $y += $RH
    }
    if ($hint) {
      $bh = $bGrey; if ([string]$o.hc -eq 'r') { $bh = $bRed }; if ([string]$o.hc -eq 'g') { $bh = $bGreen }
      $g.DrawString($hint, $fHn, $bh, (RectF $M $y ($W - 2 * $M) 40), $sfR)
      $y += 40
    }
    if ($note) {
      $g.DrawString($note, $fNt, $bInk, (RectF $M ($y + 6) ($W - 2 * $M) 50), $sfL)
      $y += 62
    }
    $g.DrawLine($pLine, [float]$M, [float]($y + 14), [float]($W - $M), [float]($y + 14))
    $g.DrawString([string]$o.foot, $fFt, $bNavy, (RectF 0 ($y + 22) $W 76), $sfC)
    $g.Dispose()
    $f = $Out + '-1.jpg'
    Save-Jpeg $bmp $f $quality; $bmp.Dispose()
    Write-Output ('OK ' + $f)
    exit 0
  }

  # ---------------- A4 packing page ----------------
  $o = Get-Content -Raw -Encoding UTF8 -LiteralPath $Spec | ConvertFrom-Json
  $PW = [int]$o.W; $PH = [int]$o.H; if ($PW -lt 600) { $PW = 1654 }; if ($PH -lt 800) { $PH = 2339 }
  $quality = [int]$o.q; if ($quality -lt 30 -or $quality -gt 95) { $quality = 82 }
  $k = $PW / 1654.0
  $M = [int](80 * $k); $CW = $PW - 2 * $M; $BOT = $PH - $M - [int](56 * $k)
  $la = Pick-Font ([string]$o.fonts.la) 'Arial'
  $urf = Pick-Font ([string]$o.fonts.ur) $la
  function Fnt([string]$fam, [double]$px, [bool]$bold) { $st = [System.Drawing.FontStyle]::Regular; if ($bold) { $st = [System.Drawing.FontStyle]::Bold }; return (New-Object System.Drawing.Font($fam, [float]($px * $k), $st, [System.Drawing.GraphicsUnit]::Pixel)) }
  $fTitle = Fnt $la 60 $true; $fBar = Fnt $la 34 $true; $fCust = Fnt $la 40 $true; $fPh = Fnt $la 46 $true; $fTx = Fnt $la 30 $false; $fHd = Fnt $la 24 $true
  $fRow = Fnt $la 31 $false; $fRowB = Fnt $la 31 $true; $fSm = Fnt $la 24 $false; $fGrp = Fnt $la 27 $true
  $fUr = Fnt $urf 34 $false; $fUrB = Fnt $urf 42 $true; $fUrRow = Fnt $urf 32 $false

  $navy = [System.Drawing.Color]::FromArgb(34, 59, 109)
  $bNavy = New-Object System.Drawing.SolidBrush($navy); $bBlack = [System.Drawing.Brushes]::Black; $bWhite = [System.Drawing.Brushes]::White
  $bGrey = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(105, 105, 105))
  $bRed = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(185, 28, 28))
  $bZebra = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(244, 246, 250))
  $bGrp = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(222, 231, 247))
  $bAmber = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 236, 179))
  $bAmberD = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(146, 64, 14))
  $pLine = New-Object System.Drawing.Pen($navy, [float](3 * $k))
  $pThin = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(190, 196, 208), [float](1.5 * $k))
  $pBox = New-Object System.Drawing.Pen([System.Drawing.Color]::Black, [float](3 * $k))

  $NW = [System.Drawing.StringFormatFlags]::NoWrap; $RTL = [System.Drawing.StringFormatFlags]::DirectionRightToLeft
  $sfL = New-Object System.Drawing.StringFormat; $sfL.FormatFlags = $NW; $sfL.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter; $sfL.LineAlignment = [System.Drawing.StringAlignment]::Center
  $sfR = New-Object System.Drawing.StringFormat; $sfR.FormatFlags = $NW; $sfR.Alignment = [System.Drawing.StringAlignment]::Far; $sfR.LineAlignment = [System.Drawing.StringAlignment]::Center; $sfR.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter
  $sfC = New-Object System.Drawing.StringFormat; $sfC.FormatFlags = $NW; $sfC.Alignment = [System.Drawing.StringAlignment]::Center; $sfC.LineAlignment = [System.Drawing.StringAlignment]::Center
  $sfU = New-Object System.Drawing.StringFormat; $sfU.FormatFlags = ($NW -bor $RTL); $sfU.LineAlignment = [System.Drawing.StringAlignment]::Center; $sfU.Trimming = [System.Drawing.StringTrimming]::EllipsisCharacter
  $sfW = New-Object System.Drawing.StringFormat; $sfW.Trimming = [System.Drawing.StringTrimming]::EllipsisWord
  $sfWU = New-Object System.Drawing.StringFormat; $sfWU.FormatFlags = $RTL; $sfWU.Trimming = [System.Drawing.StringTrimming]::EllipsisWord

  function Txt($g, [string]$s, $font, $brush, [double]$x, [double]$y, [double]$w, [double]$h, $sf) {
    if ($s) { $g.DrawString($s, $font, $brush, (New-Object System.Drawing.RectangleF([float]$x, [float]$y, [float]$w, [float]$h)), $sf) }
  }
  function Fit-Image($g, $img, [double]$x, [double]$y, [double]$w, [double]$h, $srcRect) {
    $sw = [double]$img.Width; $sh = [double]$img.Height
    if ($srcRect) { $sw = [double]$srcRect.Width; $sh = [double]$srcRect.Height }
    if ($sw -lt 1 -or $sh -lt 1 -or $w -lt 4 -or $h -lt 4) { return 0 }
    $s = [math]::Min($w / $sw, $h / $sh); if ($srcRect) { $s = [math]::Min($s, 2.0) }
    $dw = [int]($sw * $s); $dh = [int]($sh * $s)
    $dst = New-Object System.Drawing.Rectangle([int]$x, [int]$y, $dw, $dh)
    if ($srcRect) { $g.DrawImage($img, $dst, $srcRect, [System.Drawing.GraphicsUnit]::Pixel) } else { $g.DrawImage($img, $dst) }
    $g.DrawRectangle($pThin, $dst)
    return $dh
  }

  $src = $null
  if ($o.img -and (Test-Path -LiteralPath ([string]$o.img))) { try { $src = [System.Drawing.Image]::FromFile([string]$o.img) } catch { $src = $null } }
  function Crop-Rect($box) {
    if (-not $src -or -not $box) { return $null }
    $bb = @($box); if ($bb.Count -ne 4) { return $null }
    $x0 = [int]([double]$bb[1] / 1000.0 * $src.Width); $y0 = [int]([double]$bb[0] / 1000.0 * $src.Height)
    $x1 = [int]([double]$bb[3] / 1000.0 * $src.Width); $y1 = [int]([double]$bb[2] / 1000.0 * $src.Height)
    $x0 = [math]::Max(0, $x0); $y0 = [math]::Max(0, $y0); $x1 = [math]::Min($src.Width, $x1); $y1 = [math]::Min($src.Height, $y1)
    if ($x1 - $x0 -lt 4 -or $y1 - $y0 -lt 4) { return $null }
    return (New-Object System.Drawing.Rectangle($x0, $y0, ($x1 - $x0), ($y1 - $y0)))
  }

  # ---- safhe ----
  $pages = New-Object System.Collections.ArrayList
  $script:g = $null; $script:y = 0
  # kalam ki jagah: # | [ ] | naam | Urdu | Qty
  $xNo = $M; $xBox = $M + [int](64 * $k); $xName = $M + [int](122 * $k)
  $wQty = [int](230 * $k); $wUr = [int](380 * $k); $xQty = $PW - $M - $wQty; $xUr = $xQty - $wUr - [int](16 * $k); $wName = $xUr - $xName - [int](16 * $k)

  function New-Page([bool]$first) {
    $b = New-Object System.Drawing.Bitmap($PW, $PH)
    $b.SetResolution([float](200 * $k), [float](200 * $k))
    $gg = [System.Drawing.Graphics]::FromImage($b)
    $gg.Clear([System.Drawing.Color]::White)
    $gg.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $gg.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $gg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    [void]$pages.Add(@{ b = $b; g = $gg })
    $script:g = $gg
    $yy = $M
    if ($first) {
      Txt $gg ([string]$o.title) $fTitle $bNavy $M $yy ($CW * 0.55) (78 * $k) $sfL
      if ($o.urT) { Txt $gg ([string]$o.urT) $fUrB $bNavy ($M + $CW * 0.45) $yy ($CW * 0.55) (78 * $k) $sfU }
      $yy += [int](86 * $k)
      $gg.FillRectangle($bNavy, $M, $yy, $CW, [int](58 * $k))
      Txt $gg ('  ' + [string]$o.sub) $fBar $bWhite $M $yy ($CW * 0.75) (58 * $k) $sfL
      Txt $gg ('Order #' + [string]$o.no + '  ') $fBar $bWhite ($M + $CW * 0.6) $yy ($CW * 0.4) (58 * $k) $sfR
      $yy += [int](72 * $k)
      if ($o.rp) { Txt $gg ([string]$o.rp) $fBar $bRed $M $yy $CW (44 * $k) $sfL; $yy += [int](48 * $k) }
      $half = $CW * 0.56
      $cust = [string]$o.cust
      if ($cust) {
        if (Is-Ur $cust) { Txt $gg $cust $fUrB $bBlack $M $yy $half (56 * $k) $sfU } else { Txt $gg ('Gahak: ' + $cust) $fCust $bBlack $M $yy $half (56 * $k) $sfL }
      } else { Txt $gg 'Gahak: -' $fCust $bGrey $M $yy $half (56 * $k) $sfL }
      Txt $gg ([string]$o.when) $fTx $bBlack ($M + $half) $yy ($CW - $half) (56 * $k) $sfR
      $yy += [int](60 * $k)
      Txt $gg ([string]$o.ph) $fPh $bNavy $M $yy $half (62 * $k) $sfL
      if ($o.urD) { Txt $gg ([string]$o.urD) $fUr $bBlack ($M + $half) $yy ($CW - $half) (62 * $k) $sfU }
      $yy += [int](64 * $k)
      Txt $gg ([string]$o.from) $fTx $bGrey $M $yy $CW (40 * $k) $sfL
      $yy += [int](48 * $k)
    } else {
      Txt $gg ([string]$o.title + '  -  PACKING  -  Order #' + [string]$o.no) $fBar $bNavy $M $yy ($CW * 0.7) (50 * $k) $sfL
      Txt $gg ([string]$o.ph) $fBar $bNavy ($M + $CW * 0.6) $yy ($CW * 0.4) (50 * $k) $sfR
      $yy += [int](58 * $k)
    }
    $gg.DrawLine($pLine, $M, $yy, $PW - $M, $yy)
    $script:y = $yy + [int](12 * $k)
  }
  function Table-Head {
    Txt $script:g '#' $fHd $bGrey $xNo $script:y (60 * $k) (36 * $k) $sfL
    Txt $script:g 'ITEM (POS)' $fHd $bGrey $xName $script:y $wName (36 * $k) $sfL
    Txt $script:g 'URDU' $fHd $bGrey $xUr $script:y $wUr (36 * $k) $sfR
    Txt $script:g 'QTY' $fHd $bGrey $xQty $script:y $wQty (36 * $k) $sfR
    $script:y += [int](40 * $k)
    $script:g.DrawLine($pThin, $M, $script:y, $PW - $M, $script:y)
    $script:y += [int](4 * $k)
  }
  function Unc-Head {
    $hh = [int](52 * $k)
    $script:g.FillRectangle($bAmber, $M, $script:y, $CW, $hh)
    Txt $script:g '  ?  SAMAJH NAHI AAYA - jaisa likha hai (tasveer dekh kar maal nikalein)' $fBar $bAmberD $M $script:y $CW $hh $sfL
    $script:y += $hh + [int](8 * $k)
  }
  function Need([int]$h, [string]$kind) {
    if ($script:y + $h -le $BOT) { return }
    New-Page $false
    if ($kind -eq 'row') { Table-Head } elseif ($kind -eq 'unc') { Unc-Head }
  }

  New-Page $true
  $rows = @($o.rows | Where-Object { $_ -ne $null })
  $unc = @($o.unc | Where-Object { $_ -ne $null })
  if ($o.fail) {
    $hh = [int](96 * $k)
    $g.FillRectangle($bAmber, $M, $script:y, $CW, $hh)
    Txt $script:g ('  AI NAHI PARH SAKA: ' + [string]$o.fail) $fTx $bAmberD $M $script:y $CW $hh $sfW
    $script:y += $hh + [int](16 * $k)
    if ($src) { [void](Fit-Image $script:g $src $M $script:y $CW ($BOT - $script:y) $null); $script:y = $BOT }
  }
  if ($rows.Count -gt 0) { Table-Head }
  $zebra = $false
  foreach ($r in $rows) {
    if ($r.g) {
      $hh = [int](48 * $k); Need ($hh + [int](64 * $k)) 'row'
      $script:g.FillRectangle($bGrp, $M, $script:y, $CW, $hh)
      Txt $script:g ('  ' + [string]$r.g) $fGrp $bNavy $M $script:y $CW $hh $sfL
      $script:y += $hh + [int](2 * $k); $zebra = $false; continue
    }
    $hh = [int](64 * $k); Need $hh 'row'
    if ($zebra) { $script:g.FillRectangle($bZebra, $M, $script:y, $CW, $hh) }
    $zebra = -not $zebra
    Txt $script:g ([string]$r.k) $fRow $bGrey $xNo $script:y (60 * $k) $hh $sfL
    $bs = [int](34 * $k); $script:g.DrawRectangle($pBox, $xBox, [int]($script:y + ($hh - $bs) / 2), $bs, $bs)
    Txt $script:g ([string]$r.nm) $fRowB $bBlack $xName $script:y $wName $hh $sfL
    if ($r.ur) { Txt $script:g ([string]$r.ur) $fUrRow $bBlack $xUr $script:y $wUr $hh $sfU }
    Txt $script:g ([string]$r.q) $fRowB $bNavy $xQty $script:y $wQty $hh $sfR
    $script:y += $hh
  }
  if ($unc.Count -gt 0) {
    $script:y += [int](18 * $k)
    Need ([int](52 * $k) + [int](120 * $k)) 'none'
    Unc-Head
    $wL = [int]($CW * 0.52); $xR = $M + $wL + [int](16 * $k); $wR = $PW - $M - $xR
    foreach ($u in $unc) {
      $cr = Crop-Rect $u.box
      $ch = 0; if ($cr) { $ch = [int][math]::Min(160 * $k, [math]::Min(2.0, $wR / [double]$cr.Width) * $cr.Height) }
      $hh = [int][math]::Max(118 * $k, $ch + 16 * $k); Need $hh 'unc'
      $y0 = $script:y
      Txt $script:g ([string]$u.k) $fRow $bGrey $xNo ($y0 + 4 * $k) (60 * $k) (44 * $k) $sfL
      $bs = [int](34 * $k); $script:g.DrawRectangle($pBox, $xBox, [int]($y0 + 9 * $k), $bs, $bs)
      $raw = [string]$u.raw
      if (Is-Ur $raw) { Txt $script:g $raw $fUrB $bBlack $xName $y0 ($wL - ($xName - $M)) (56 * $k) $sfU } else { Txt $script:g $raw $fRowB $bBlack $xName $y0 ($wL - ($xName - $M)) (52 * $k) $sfL }
      Txt $script:g ([string]$u.it) $fSm $bGrey $xName ($y0 + 56 * $k) ($wL - ($xName - $M)) (30 * $k) $sfL
      if ($u.g) { Txt $script:g ([string]$u.g) $fSm $bNavy $xName ($y0 + 84 * $k) ($wL - ($xName - $M)) (30 * $k) $sfL }
      if ($cr) { [void](Fit-Image $script:g $src $xR ($y0 + 6 * $k) $wR ($hh - 12 * $k) $cr) }
      $script:y = $y0 + $hh
      $script:g.DrawLine($pThin, $M, $script:y, $PW - $M, $script:y)
    }
  }
  # asal parchi (jagah ho to aakhri safhe par daayein neeche)
  if ($src -and -not $o.fail) {
    $room = $BOT - $script:y - [int](40 * $k)
    if ($room -ge [int](380 * $k)) {
      $aw = [int]($CW * 0.5); $ax = $PW - $M - $aw; $ay = $script:y + [int](30 * $k)
      Txt $script:g 'Asal parchi' $fSm $bGrey $ax $ay $aw (30 * $k) $sfL
      $ih = $room - [int](40 * $k)
      $sc = [math]::Min($aw / [double]$src.Width, $ih / [double]$src.Height)
      $dw = [int]($src.Width * $sc); $dh = [int]($src.Height * $sc)
      $dst = New-Object System.Drawing.Rectangle(($PW - $M - $dw), ($ay + [int](34 * $k)), $dw, $dh)
      $script:g.DrawImage($src, $dst); $script:g.DrawRectangle($pThin, $dst)
    }
  }
  # neeche ki patti + save
  $n = $pages.Count; $i = 0
  foreach ($p in $pages) {
    $i++
    $gg = $p.g; $fy = $PH - $M - [int](40 * $k)
    $gg.DrawLine($pThin, $M, $fy, $PW - $M, $fy)
    Txt $gg ([string]$o.foot) $fSm $bGrey $M ($fy + 4 * $k) ($CW * 0.8) (36 * $k) $sfL
    Txt $gg ('Safha ' + $i + ' / ' + $n) $fSm $bGrey ($M + $CW * 0.7) ($fy + 4 * $k) ($CW * 0.3) (36 * $k) $sfR
    $gg.Dispose()
    $path = $Out + '-' + $i + '.jpg'
    Save-Jpeg $p.b $path $quality
    $p.b.Dispose()
    Write-Output ('OK ' + $path)
  }
  if ($src) { $src.Dispose() }
  exit 0
} catch {
  Write-Output ('ERR:' + ($_.Exception.Message -replace "[\r\n]+", ' '))
  exit 4
}
