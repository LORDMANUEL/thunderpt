$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$assets = @('bridge\dist\win-x64\ThunderPT.ChatGPT.exe','bridge\install-windows.ps1','bridge\uninstall-windows.ps1','docs\downloads\thunderpt-0.3.0.xpi','packaging\LEEME.txt','packaging\setup-app\Setup.cs')
foreach ($asset in $assets) { if (-not (Test-Path -LiteralPath (Join-Path $repoRoot $asset))) { throw "Falta el archivo requerido: $asset" } }
if (-not (Test-Path -LiteralPath $csc)) { throw "No se encontró el compilador de .NET Framework: $csc" }
$outDir = Join-Path $repoRoot 'dist'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$output = Join-Path $outDir 'ThunderPT-Setup-Windows-x64.exe'
Push-Location $repoRoot
try {
  & $csc /nologo /target:winexe /platform:x64 /optimize+ /reference:System.dll /reference:System.Windows.Forms.dll /reference:System.Drawing.dll "/out:$output" '/resource:bridge\dist\win-x64\ThunderPT.ChatGPT.exe,bridge.exe' '/resource:bridge\install-windows.ps1,install.ps1' '/resource:bridge\uninstall-windows.ps1,uninstall.ps1' '/resource:docs\downloads\thunderpt-0.3.0.xpi,addon.xpi' '/resource:packaging\LEEME.txt,readme.txt' 'packaging\setup-app\Setup.cs'
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo compilar el instalador ThunderPT.' }
} finally { Pop-Location }
Write-Host "Instalador creado: $output"