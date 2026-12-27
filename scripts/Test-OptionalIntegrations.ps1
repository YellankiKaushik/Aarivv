param([Parameter(Mandatory=$true)][ValidateSet('pipecat','livekit','browser','actual','managed-voice','document')][string]$Component)
$ErrorActionPreference='Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $Root
if ($Component -eq 'actual') {
    node --input-type=module -e "import('@actual-app/api').then(m=>{if(typeof (m.default||m).init!=='function')throw Error('Missing SDK init');console.log('Actual SDK import only: OK')})"
    if($LASTEXITCODE -ne 0){throw 'Actual SDK import failed'}
    return
}
$P = Join-Path $Root ".aariv-data\venvs\$Component\Scripts\python.exe"
if (!(Test-Path -LiteralPath $P)) { throw 'Run Install-OptionalIntegrations.ps1 first.' }
$env:PYTHONDONTWRITEBYTECODE='1'
& $P integrations/verify_sdk.py $Component
if($LASTEXITCODE -ne 0){throw 'Optional SDK import failed'}
& $P -m pip check
if($LASTEXITCODE -ne 0){throw 'Dependency conflict'}
Write-Host 'Import verification only; no provider request or external service interaction was made.'
