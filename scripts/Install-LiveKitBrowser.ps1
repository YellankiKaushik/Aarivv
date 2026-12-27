$ErrorActionPreference='Stop'
$Root=Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $Root
$Version='2.26.3'
$Prefix=Join-Path $Root '.aariv-data\livekit-browser'
New-Item -ItemType Directory -Force -Path $Prefix | Out-Null
npm install --prefix $Prefix --no-save --package-lock=false --ignore-scripts --no-audit --no-fund "livekit-client@$Version"
if($LASTEXITCODE -ne 0){throw 'SDK download failed. No browser integration marked verified.'}
$Package=Join-Path $Prefix 'node_modules\livekit-client'
$Meta=Get-Content -LiteralPath (Join-Path $Package 'package.json') -Raw | ConvertFrom-Json
if($Meta.version -ne $Version -or $Meta.license -ne 'Apache-2.0'){throw 'Unexpected SDK version or license'}
$Bundle=Join-Path $Package 'dist\livekit-client.umd.js'
$License=Join-Path $Package 'LICENSE'
if(!(Test-Path -LiteralPath $Bundle) -or !(Test-Path -LiteralPath $License)){throw 'Missing signed package content or license'}
$Dest=Join-Path $Root 'public\vendor'
New-Item -ItemType Directory -Force -Path $Dest | Out-Null
Copy-Item -LiteralPath $Bundle -Destination (Join-Path $Dest 'livekit-client.umd.js')
Copy-Item -LiteralPath $License -Destination (Join-Path $Dest 'livekit-LICENSE.txt')
$Hashes=@{}
foreach($Name in @('livekit-client.umd.js','livekit-LICENSE.txt')){$Hashes[$Name]=(Get-FileHash -LiteralPath (Join-Path $Dest $Name) -Algorithm SHA256).Hash.ToLowerInvariant()}
$Manifest=@{version=$Version;source='https://www.npmjs.com/package/livekit-client';license='Apache-2.0';sha256=$Hashes}|ConvertTo-Json -Depth 3
[IO.File]::WriteAllText((Join-Path $Dest 'livekit-manifest.json'),$Manifest,[Text.UTF8Encoding]::new($false))
Write-Host 'Pinned SDK and license copied. Build verification, then an authenticated browser/worker test are still required. No paid requests.'
