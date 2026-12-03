$ErrorActionPreference = 'Stop'
$registryPath = 'HKCU:\Software\Mozilla\NativeMessagingHosts\com.lordmanuel.thunderpt_chatgpt'
if (Test-Path $registryPath) { Remove-Item -LiteralPath $registryPath -Recurse -Force }
$installDir = Join-Path $env:LOCALAPPDATA 'Programs\ThunderPT\NativeHost'
if (Test-Path $installDir) { Remove-Item -LiteralPath $installDir -Recurse -Force }
Write-Host 'Puente ThunderPT desinstalado. El XPI no fue eliminado.'
