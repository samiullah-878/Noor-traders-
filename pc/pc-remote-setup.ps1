# pc-remote-setup.ps1 v1.0 (2026-12-23) - PC CHALAO: TightVNC Server lagana (pc-remote.js ise chalata hai, haath se nahi)
#   -Step ask : PC ki screen par paigham "Haan, lagao" -> phir Windows ka Yes / No (UAC) -> -Step go (admin)
#   -Step go  : msi (SHA-256 dobara jaanch) chupke lagao -> sirf 127.0.0.1 + password wali setting -> service hamesha chalu
#   Nateeja pcr\result.txt : OK | ERR NAHI | ERR WAQT | ERR YES | ERR <wajah>. Password / hex kabhi nahi likhte. ASCII + CRLF rakho.
param([string]$Step = 'ask', [string]$Msi = '', [string]$Sha = '')
$ErrorActionPreference = 'Stop'
$Home0 = Split-Path -Parent $MyInvocation.MyCommand.Path
$Work0 = Join-Path $Home0 'pcr'
$ResFile = Join-Path $Work0 'result.txt'
function Save-Result([string]$Text0) { try { [IO.File]::WriteAllText($ResFile, $Text0) } catch {} }
function Test-Admin { $id0 = [Security.Principal.WindowsIdentity]::GetCurrent(); return (New-Object Security.Principal.WindowsPrincipal($id0)).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) }
function Test-Sha { if (-not (Test-Path -LiteralPath $Msi)) { return $false }; return ((Get-FileHash -LiteralPath $Msi -Algorithm SHA256).Hash -eq $Sha) }

function Show-Ask {
  Add-Type -AssemblyName System.Windows.Forms
  Add-Type -AssemblyName System.Drawing
  $script:Answer0 = 'NAHI'
  $frm = New-Object System.Windows.Forms.Form
  $frm.Text = 'NOOR TRADERS - Blue Khata'
  $frm.ClientSize = New-Object System.Drawing.Size(560, 268)
  $frm.StartPosition = 'CenterScreen'
  $frm.FormBorderStyle = 'FixedDialog'
  $frm.MaximizeBox = $false; $frm.MinimizeBox = $false; $frm.TopMost = $true
  $frm.BackColor = [System.Drawing.Color]::White
  $ttl = New-Object System.Windows.Forms.Label
  $ttl.Text = 'Malik ne kaha hai: PC chalao wala program laga dein'
  $ttl.Font = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
  $ttl.ForeColor = [System.Drawing.Color]::FromArgb(34, 59, 109)
  $ttl.SetBounds(20, 18, 520, 60)
  $msg = New-Object System.Windows.Forms.Label
  $msg.Text = "1)  Neeche 'Haan, lagao' dabayein`r`n2)  Phir Windows poochega: 'Yes' dabayein`r`n`r`nBas itna hi. POS aur kaam chalta rahega."
  $msg.Font = New-Object System.Drawing.Font('Segoe UI', 12)
  $msg.SetBounds(20, 84, 520, 104)
  $yes = New-Object System.Windows.Forms.Button
  $yes.Text = 'Haan, lagao'
  $yes.Font = New-Object System.Drawing.Font('Segoe UI', 13, [System.Drawing.FontStyle]::Bold)
  $yes.BackColor = [System.Drawing.Color]::FromArgb(22, 120, 72); $yes.ForeColor = [System.Drawing.Color]::White; $yes.FlatStyle = 'Flat'
  $yes.SetBounds(20, 200, 340, 50)
  $yes.Add_Click({ $script:Answer0 = 'HAAN'; $frm.Close() })
  $nay = New-Object System.Windows.Forms.Button
  $nay.Text = 'Abhi nahi'
  $nay.Font = New-Object System.Drawing.Font('Segoe UI', 12)
  $nay.SetBounds(376, 200, 164, 50)
  $nay.Add_Click({ $script:Answer0 = 'NAHI'; $frm.Close() })
  $clk = New-Object System.Windows.Forms.Timer
  $clk.Interval = 600000
  $clk.Add_Tick({ $script:Answer0 = 'WAQT'; $frm.Close() })
  $frm.Add_Shown({ $clk.Start(); $frm.Activate(); $yes.Focus() | Out-Null })
  $frm.Controls.AddRange(@($ttl, $msg, $yes, $nay))
  $frm.ShowDialog() | Out-Null
  $clk.Stop(); $clk.Dispose(); $frm.Dispose()
  return $script:Answer0
}

function Invoke-Setup {
  if (-not (Test-Admin)) { Save-Result 'ERR YES'; return }
  if (-not (Test-Sha)) { Save-Result 'ERR File asal TightVNC jaisi nahi'; return }
  $cfg = [IO.File]::ReadAllText((Join-Path $Home0 'pc-remote.json')) | ConvertFrom-Json
  $pw0 = [string]$cfg.pw; $hex0 = [string]$cfg.hex; $port0 = [int]$cfg.port
  if ($pw0 -notmatch '^[A-Za-z0-9]{8}$' -or $hex0 -notmatch '^[0-9a-f]{16}$' -or $port0 -lt 1024) { Save-Result 'ERR pc-remote.json adhoori'; return }
  $opt = @('/i', ('"' + $Msi + '"'), '/qn', '/norestart', 'ADDLOCAL=Server', 'SERVER_REGISTER_AS_SERVICE=1', 'SERVER_ADD_FIREWALL_EXCEPTION=0', 'SERVER_ALLOW_SAS=1',
    'SET_USEVNCAUTHENTICATION=1', 'VALUE_OF_USEVNCAUTHENTICATION=1', 'SET_PASSWORD=1', ('VALUE_OF_PASSWORD=' + $pw0),
    'SET_ALLOWLOOPBACK=1', 'VALUE_OF_ALLOWLOOPBACK=1', 'SET_LOOPBACKONLY=1', 'VALUE_OF_LOOPBACKONLY=1', 'SET_ACCEPTHTTPCONNECTIONS=1', 'VALUE_OF_ACCEPTHTTPCONNECTIONS=0',
    'SET_RUNCONTROLINTERFACE=1', 'VALUE_OF_RUNCONTROLINTERFACE=0', 'SET_REMOVEWALLPAPER=1', 'VALUE_OF_REMOVEWALLPAPER=0')
  $run = Start-Process -FilePath 'msiexec.exe' -ArgumentList $opt -Wait -PassThru -WindowStyle Hidden
  $code0 = $run.ExitCode
  $svc = Get-Service -Name 'tvnserver' -ErrorAction SilentlyContinue
  if (-not $svc) { Save-Result ('ERR TightVNC nahi laga (msiexec ' + $code0 + ')'); return }
  $key0 = 'HKLM:\SOFTWARE\TightVNC\Server'
  if (-not (Test-Path $key0)) { New-Item -Path $key0 -Force | Out-Null }
  $val = [ordered]@{ RfbPort = $port0; AcceptRfbConnections = 1; AcceptHttpConnections = 0; LoopbackOnly = 1; AllowLoopback = 1; UseVncAuthentication = 1; UseControlAuthentication = 0
    RunControlInterface = 0; RemoveWallpaper = 0; EnableFileTransfers = 0; AlwaysShared = 1; NeverShared = 0; DisconnectAction = 0; BlockRemoteInput = 0; BlockLocalInput = 0; LocalInputPriority = 0; PollingInterval = 400; LogLevel = 0 }
  foreach ($nm0 in $val.Keys) { New-ItemProperty -Path $key0 -Name $nm0 -Value ([int]$val[$nm0]) -PropertyType DWord -Force | Out-Null }
  $raw0 = New-Object byte[] 8
  for ($ix = 0; $ix -lt 8; $ix++) { $raw0[$ix] = [Convert]::ToByte($hex0.Substring($ix * 2, 2), 16) }
  New-ItemProperty -Path $key0 -Name 'Password' -Value $raw0 -PropertyType Binary -Force | Out-Null
  Remove-ItemProperty -Path $key0 -Name 'PasswordViewOnly' -ErrorAction SilentlyContinue
  # Ctrl+Alt+Del service se (Windows ki apni policy): 1 = services
  $pol = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System'
  try { $cur = (Get-ItemProperty -Path $pol -ErrorAction SilentlyContinue).SoftwareSASGeneration; if ($cur -ne 1 -and $cur -ne 3) { New-ItemProperty -Path $pol -Name 'SoftwareSASGeneration' -Value 1 -PropertyType DWord -Force | Out-Null } } catch {}
  Set-Service -Name 'tvnserver' -StartupType Automatic
  & sc.exe failure tvnserver reset= 86400 actions= restart/5000/restart/5000/restart/60000 | Out-Null
  Restart-Service -Name 'tvnserver' -Force
  for ($ix = 0; $ix -lt 12; $ix++) {
    Start-Sleep -Milliseconds 1000
    try { $tcp = New-Object Net.Sockets.TcpClient; $tcp.Connect('127.0.0.1', $port0); $tcp.Close(); Save-Result 'OK'; return } catch {}
  }
  Save-Result ('ERR TightVNC laga magar jawab nahi de raha (msiexec ' + $code0 + ')')
}

try {
  if (-not (Test-Path $Work0)) { New-Item -ItemType Directory -Force -Path $Work0 | Out-Null }
  if ($Step -eq 'go') { Invoke-Setup; return }
  if (Test-Path $ResFile) { Remove-Item $ResFile -Force }
  if (-not (Test-Sha)) { Save-Result 'ERR File asal TightVNC jaisi nahi'; return }
  $ans0 = Show-Ask
  if ($ans0 -ne 'HAAN') { Save-Result ('ERR ' + $ans0); return }
  if (Test-Admin) { Invoke-Setup; return }
  $self0 = Join-Path $Home0 'pc-remote-setup.ps1'
  $arg0 = '-NoProfile -ExecutionPolicy Bypass -File "' + $self0 + '" -Step go -Msi "' + $Msi + '" -Sha ' + $Sha
  try { Start-Process -FilePath 'powershell.exe' -Verb RunAs -WindowStyle Hidden -ArgumentList $arg0 -Wait }
  catch { Save-Result 'ERR YES'; return }
  if (-not (Test-Path $ResFile)) { Save-Result 'ERR lagane wala hissa jawab diye baghair band hua' }
} catch {
  Save-Result ('ERR ' + $_.Exception.Message)
}
