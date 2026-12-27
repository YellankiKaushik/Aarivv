param(
    [Parameter(Mandatory=$true)][ValidateSet('pipecat','livekit','browser','actual','managed-voice','document')][string]$Component,
    [string]$PythonPath = 'python',
    [string]$ActualVersion
)
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $Root
function Require-Exit { if ($LASTEXITCODE -ne 0) { throw "Installation failed with exit code $LASTEXITCODE. No runtime is marked verified." } }
if ($Component -eq 'actual') {
    if ($ActualVersion -notmatch '^\d+\.\d+\.\d+$') { throw 'Specify the exact compatible @actual-app/api version matching your Actual server (see official setup docs).' }
    npm install --no-save --package-lock=false --ignore-scripts "@actual-app/api@$ActualVersion"
    Require-Exit
    npm ls @actual-app/api --depth=0
    Require-Exit
    return
}
$Venv = Join-Path $Root ".aariv-data\venvs\$Component"
$Vpy = Join-Path $Venv 'Scripts\python.exe'
if (!(Test-Path -LiteralPath $Vpy)) {
    & $PythonPath integrations/verify_sdk.py python
    Require-Exit
    & $PythonPath -m venv $Venv
    Require-Exit
}
& $Vpy integrations/verify_sdk.py python
Require-Exit
$Packages = switch ($Component) {
    'pipecat' { @('pipecat-ai[runner,webrtc]==1.15.0','sarvamai==0.1.52','python-dotenv','fastapi','uvicorn','httpx') }
    'livekit' { @('livekit-agents[sarvam]>=1.8,<2','python-dotenv','sarvamai>=0.1.51','fastapi','uvicorn','httpx') }
    'browser' { @('browser-use==1.0.9') }
    'document' { @('pypdfium2>=5,<6','Pillow>=11,<13') }
    'managed-voice' { @('sarvam-conv-ai-sdk') }
}
& $Vpy -m pip install --disable-pip-version-check @Packages
Require-Exit
& $Vpy -m pip check
Require-Exit
& $Vpy -m pip freeze | Set-Content -LiteralPath (Join-Path $Venv 'resolved-requirements.txt') -Encoding utf8
Require-Exit
Write-Host "Installed $Component into $Venv. Run Test-OptionalIntegrations.ps1 before any paid verification."
