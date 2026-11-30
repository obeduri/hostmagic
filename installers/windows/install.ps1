<#
.SYNOPSIS
  Hostmagic Windows Installer (Concrete Signal)
.DESCRIPTION
  Installs standalone hostmagic.exe and hm.exe binaries into PATH without requiring
  Node.js or Bun, verifies SHA-256 checksums for remote downloads, and optionally configures
  auto-start on Windows login.
.EXAMPLE
  irm https://github.com/obeduri/hostmagic/releases/latest/download/install.ps1 | iex
  .\install.ps1 -LocalDir . -Autostart
  .\install.ps1 -Uninstall
#>
[CmdletBinding()]
param(
  [string]$Version = 'latest',
  [string]$Repo = 'obeduri/hostmagic',
  [string]$InstallDir = '',
  [string]$LocalDir = '',
  [switch]$SystemWide,
  [switch]$Autostart,
  [switch]$NoAutostart,
  [switch]$Yes,
  [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'

function Write-Mark {
  param([string]$Message, [string]$Tag = '[H]', [string]$Color = 'Red')
  Write-Host "$Tag " -ForegroundColor $Color -NoNewline
  Write-Host $Message
}

function Resolve-TargetInstallDir {
  if ($InstallDir) {
    return $InstallDir
  }
  if ($SystemWide) {
    return (Join-Path $env:ProgramFiles 'Hostmagic\bin')
  }
  return (Join-Path $env:LOCALAPPDATA 'Hostmagic\bin')
}

function Broadcast-EnvironmentChange {
  try {
    if (-not ('HostmagicNative.Win32' -as [type])) {
      Add-Type -Namespace HostmagicNative -Name Win32 -MemberDefinition @'
        [DllImport("user32.dll", SetLastError = true, CharSet = CharSet.Auto)]
        public static extern IntPtr SendMessageTimeout(
          IntPtr hWnd, uint Msg, UIntPtr wParam, string lParam,
          uint fuFlags, uint uTimeout, out UIntPtr lpdwResult);
'@
    }
    $result = [UIntPtr]::Zero
    [HostmagicNative.Win32]::SendMessageTimeout(
      [IntPtr]0xffff, 0x001A, [UIntPtr]::Zero, 'Environment', 2, 3000, [ref]$result
    ) | Out-Null
  } catch {
    # Best effort broadcast
  }
}

function Update-PathRegistry {
  param(
    [string]$BinDir,
    [ValidateSet('Add', 'Remove')]
    [string]$Mode,
    [switch]$MachineScope
  )

  $scope = if ($MachineScope) { [EnvironmentVariableTarget]::Machine } else { [EnvironmentVariableTarget]::User }
  $current = [Environment]::GetEnvironmentVariable('Path', $scope)
  $parts = @()
  if ($current) {
    $parts = $current -split ';' | Where-Object { $_ -and $_.Trim() -ne '' }
  }

  $normBin = $BinDir.TrimEnd('\')
  if ($Mode -eq 'Add') {
    $exists = $parts | Where-Object { $_.TrimEnd('\') -ieq $normBin }
    if (-not $exists) {
      $newParts = @($parts + $normBin) -join ';'
      [Environment]::SetEnvironmentVariable('Path', $newParts, $scope)
      Broadcast-EnvironmentChange
      Write-Mark "Added $normBin to $scope PATH." '[PATH]' 'DarkGray'
    }
    if (-not (($env:PATH -split ';') | Where-Object { $_.TrimEnd('\') -ieq $normBin })) {
      $env:PATH = "$normBin;$env:PATH"
    }
  } else {
    $filtered = $parts | Where-Object { $_.TrimEnd('\') -ine $normBin }
    if ($filtered.Count -ne $parts.Count) {
      [Environment]::SetEnvironmentVariable('Path', ($filtered -join ';'), $scope)
      Broadcast-EnvironmentChange
      Write-Mark "Removed $normBin from $scope PATH." '[PATH]' 'DarkGray'
    }
  }
}

function Resolve-ReleaseTag {
  param([string]$RequestedVersion, [string]$Repository)
  if ($RequestedVersion -ne 'latest') {
    if ($RequestedVersion.StartsWith('v')) { return $RequestedVersion }
    return "v$RequestedVersion"
  }

  $latestUrl = "https://github.com/$Repository/releases/latest"
  try {
    $req = [System.Net.HttpWebRequest]::Create($latestUrl)
    $req.Method = 'HEAD'
    $req.AllowAutoRedirect = $false
    $res = $req.GetResponse()
    try {
      $location = $res.Headers['Location']
    } finally {
      $res.Close()
    }
    if ($location -and $location -match '/releases/tag/([^/]+)$') {
      return $Matches[1]
    }
  } catch [System.Net.WebException] {
    if ($_.Exception.Response) {
      $loc = $_.Exception.Response.Headers['Location']
      $_.Exception.Response.Close()
      if ($loc -and $loc -match '/releases/tag/([^/]+)$') {
        return $Matches[1]
      }
    }
  }

  # Fallback to GitHub JSON API if HEAD redirect was blocked
  $apiRes = Invoke-RestMethod -Uri "https://api.github.com/repos/$Repository/releases/latest" -Headers @{ 'User-Agent' = 'hostmagic-installer' }
  if (-not $apiRes.tag_name) {
    throw "Could not resolve latest Hostmagic release tag from $Repository."
  }
  return $apiRes.tag_name
}

$targetBinDir = Resolve-TargetInstallDir
$targetRootDir = Split-Path -Parent $targetBinDir

if ($Uninstall) {
  Write-Mark 'Uninstalling Hostmagic...'
  $hostmagicExe = Join-Path $targetBinDir 'hostmagic.exe'
  if (Test-Path $hostmagicExe) {
    try { & $hostmagicExe autostart --disable | Out-Null } catch {}
  }
  Update-PathRegistry -BinDir $targetBinDir -Mode Remove -MachineScope:$SystemWide
  if (Test-Path $targetRootDir) {
    Remove-Item -Path $targetRootDir -Recurse -Force -ErrorAction SilentlyContinue
  }
  Write-Mark 'Hostmagic removed cleanly.' '[OK]' 'Green'
  exit 0
}

Write-Mark 'Installing Hostmagic CLI & Port 80 Gateway...'

$effectiveLocalDir = $LocalDir
if (-not $effectiveLocalDir -and $PSScriptRoot) {
  $candidateExe = Join-Path $PSScriptRoot 'hostmagic.exe'
  if (Test-Path $candidateExe) {
    $effectiveLocalDir = $PSScriptRoot
  }
}

$tempStage = $null
try {
  if ($effectiveLocalDir) {
    $sourceDir = (Resolve-Path $effectiveLocalDir).Path
    if (-not (Test-Path (Join-Path $sourceDir 'hostmagic.exe'))) {
      throw "hostmagic.exe not found in local directory: $sourceDir"
    }
    Write-Mark "Installing from local bundle: $sourceDir" '[SRC]' 'DarkGray'
  } else {
    $tag = Resolve-ReleaseTag -RequestedVersion $Version -Repository $Repo
    $archiveName = "hostmagic-$tag-windows-x64.zip"
    $downloadUrl = "https://github.com/$Repo/releases/download/$tag/$archiveName"
    $checksumsUrl = "https://github.com/$Repo/releases/download/$tag/checksums-sha256.txt"

    $tempStage = Join-Path ([System.IO.Path]::GetTempPath()) ("hostmagic-install-" + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $tempStage -Force | Out-Null
    $zipPath = Join-Path $tempStage $archiveName
    $checksumsPath = Join-Path $tempStage 'checksums-sha256.txt'

    Write-Mark "Downloading Hostmagic $tag ($archiveName)..." '[NET]' 'DarkGray'
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $downloadUrl -OutFile $zipPath -UseBasicParsing

    try {
      Invoke-WebRequest -Uri $checksumsUrl -OutFile $checksumsPath -UseBasicParsing
      $expectedLine = Get-Content $checksumsPath | Where-Object { $_ -match ([regex]::Escape($archiveName) + '$') } | Select-Object -First 1
      if ($expectedLine) {
        $expectedHash = ($expectedLine -split '\s+')[0].ToLowerInvariant()
        $actualHash = (Get-FileHash -Path $zipPath -Algorithm SHA256).Hash.ToLowerInvariant()
        if ($expectedHash -ne $actualHash) {
          throw "SHA-256 checksum mismatch for $archiveName (expected $expectedHash, got $actualHash)"
        }
        Write-Mark 'Verified SHA-256 checksum.' '[SHA]' 'DarkGray'
      }
    } catch {
      if ($_.Exception.Message -match 'checksum mismatch') { throw }
      Write-Mark 'Checksums file not present; continuing without checksum verification.' '[WARN]' 'Yellow'
    }

    $extractDir = Join-Path $tempStage 'unpacked'
    Expand-Archive -Path $zipPath -DestinationPath $extractDir -Force
    $sourceDir = $extractDir
  }

  New-Item -ItemType Directory -Path $targetBinDir -Force | Out-Null

  $destHostmagic = Join-Path $targetBinDir 'hostmagic.exe'
  $destHm = Join-Path $targetBinDir 'hm.exe'

  Copy-Item -Path (Join-Path $sourceDir 'hostmagic.exe') -Destination $destHostmagic -Force
  if (Test-Path $destHm) {
    Remove-Item -Path $destHm -Force -ErrorAction SilentlyContinue
  }
  try {
    New-Item -ItemType HardLink -Path $destHm -Target $destHostmagic -ErrorAction Stop | Out-Null
  } catch {
    Copy-Item -Path $destHostmagic -Destination $destHm -Force
  }

  foreach ($asset in @('magichost.webp', 'hostmagic.ico', 'LICENSE', 'uninstall.ps1')) {
    $srcAsset = Join-Path $sourceDir $asset
    if (Test-Path $srcAsset) {
      $destAsset = if ($asset -eq 'uninstall.ps1') { Join-Path $targetRootDir $asset } else { Join-Path $targetBinDir $asset }
      Copy-Item -Path $srcAsset -Destination $destAsset -Force
    }
  }

  Update-PathRegistry -BinDir $targetBinDir -Mode Add -MachineScope:$SystemWide

  $installedVer = & $destHostmagic --version
  Write-Mark "Installed Hostmagic v$installedVer to $targetBinDir (commands: hostmagic, hm)." '[OK]' 'Green'

  $shouldEnableAutostart = $false
  if ($Autostart) {
    $shouldEnableAutostart = $true
  } elseif (-not $NoAutostart -and $effectiveLocalDir -and [Environment]::UserInteractive -and -not [Console]::IsInputRedirected) {
    if ($Yes) {
      $shouldEnableAutostart = $true
    } else {
      $reply = Read-Host '[H] Start Hostmagic Gateway automatically when you sign in to Windows? [y/N]'
      if ($reply -match '^(y|yes)$') {
        $shouldEnableAutostart = $true
      }
    }
  }

  if ($shouldEnableAutostart) {
    & $destHostmagic autostart --enable
  } else {
    Write-Host "    Optional boot startup: run 'hm autostart --enable' anytime." -ForegroundColor DarkGray
  }

  Write-Host "`n    Open a new terminal (or continue in this session) and run:" -ForegroundColor White
  Write-Host '      hm --version'
  Write-Host '      hm start --open'
} finally {
  if ($tempStage -and (Test-Path $tempStage)) {
    Remove-Item -Path $tempStage -Recurse -Force -ErrorAction SilentlyContinue
  }
}
