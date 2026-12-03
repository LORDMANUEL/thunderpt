$ErrorActionPreference = 'Stop'
$project = Join-Path $PSScriptRoot 'native-host\ThunderPT.ChatGPT.csproj'
$installDir = Join-Path $env:LOCALAPPDATA 'Programs\ThunderPT\NativeHost'
New-Item -ItemType Directory -Force -Path $installDir | Out-Null
$hostExe = Join-Path $installDir 'ThunderPT.ChatGPT.exe'
$prebuiltExe = Join-Path $PSScriptRoot 'dist\win-x64\ThunderPT.ChatGPT.exe'
if (Test-Path -LiteralPath $prebuiltExe) {
  Copy-Item -LiteralPath $prebuiltExe -Destination $hostExe -Force
} else {
  dotnet publish $project -c Release -r win-x64 --self-contained true -o $installDir /p:PublishSingleFile=true
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo compilar el puente nativo de ThunderPT.' }
}
$manifestPath = Join-Path $installDir 'com.lordmanuel.thunderpt_chatgpt.json'
$manifest = @{
  name = 'com.lordmanuel.thunderpt_chatgpt'
  description = 'Puente local ThunderPT con inicio de sesión seguro de ChatGPT'
  path = $hostExe
  type = 'stdio'
  allowed_extensions = @('thunderpt@lordmanuel.github.io')
} | ConvertTo-Json -Depth 4
Set-Content -LiteralPath $manifestPath -Value $manifest -Encoding UTF8
$registryPath = 'HKCU:\Software\Mozilla\NativeMessagingHosts\com.lordmanuel.thunderpt_chatgpt'
New-Item -Path $registryPath -Force | Out-Null
Set-Item -Path $registryPath -Value $manifestPath
Write-Host 'Puente ThunderPT instalado para el usuario actual.'
Write-Host 'Reiniciá Thunderbird y abrí ThunderPT para conectar tu cuenta de ChatGPT.'
