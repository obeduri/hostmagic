<#
.SYNOPSIS
  Hostmagic Windows Uninstaller
#>
[CmdletBinding()]
param(
  [string]$InstallDir = '',
  [switch]$SystemWide
)

$scriptDir = $PSScriptRoot
$installerScript = Join-Path $scriptDir 'install.ps1'
if (Test-Path $installerScript) {
  & $installerScript -Uninstall -InstallDir $InstallDir -SystemWide:$SystemWide
  exit $LASTEXITCODE
}

$targetBinDir = if ($InstallDir) {
  $InstallDir
} elseif ($SystemWide) {
  Join-Path $env:ProgramFiles 'Hostmagic\bin'
} else {
  Join-Path $env:LOCALAPPDATA 'Hostmagic\bin'
}
$targetRootDir = Split-Path -Parent $targetBinDir

$hostmagicExe = Join-Path $targetBinDir 'hostmagic.exe'
if (Test-Path $hostmagicExe) {
  try { & $hostmagicExe autostart --disable | Out-Null } catch {}
}

$scope = if ($SystemWide) { [EnvironmentVariableTarget]::Machine } else { [EnvironmentVariableTarget]::User }
$current = [Environment]::GetEnvironmentVariable('Path', $scope)
if ($current) {
  $normBin = $targetBinDir.TrimEnd('\')
  $filtered = ($current -split ';') | Where-Object { $_ -and $_.Trim() -ne '' -and ($_.TrimEnd('\') -ine $normBin) }
  [Environment]::SetEnvironmentVariable('Path', ($filtered -join ';'), $scope)
}

if (Test-Path $targetRootDir) {
  Remove-Item -Path $targetRootDir -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host '[H] Hostmagic uninstalled cleanly.' -ForegroundColor Green
