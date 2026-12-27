param([switch]$SkipTests)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)"
if ($LASTEXITCODE -ne 0) { throw 'Use Node.js 24 or newer.' }
if (!(Test-Path -LiteralPath '.env')) { Copy-Item -LiteralPath '.env.example' -Destination '.env' -ErrorAction Stop }
npm ci --offline
if ($LASTEXITCODE -ne 0) { throw 'Offline installation failed.' }
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Build failed.' }
if (!$SkipTests) {
    npm test
    if ($LASTEXITCODE -ne 0) { throw 'Tests failed.' }
    npm run release:check
    if ($LASTEXITCODE -ne 0) { throw 'Local release check failed.' }
}
Write-Host 'Aariv will bind only to 127.0.0.1. Startup makes no paid inference calls. Optional SDKs may require reinstall after npm ci.'
npm start
if ($LASTEXITCODE -ne 0) { throw 'Aariv startup failed.' }
