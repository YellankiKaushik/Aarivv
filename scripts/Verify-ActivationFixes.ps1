# Targeted follow-up after activation-summary-c0182438-7910-4206-8ffd-a4e001c8cc7c.json.
# No reinstalls of LiveKit/document; no repeat synthetic accounts; no paid calls by default.
param([switch]$PaidSmoke, [string]$PythonPath='python')
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$Dir=Join-Path (Get-Location) '.aariv-data\verification'
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
$Path=Join-Path $Dir ('activation-fixes-'+[guid]::NewGuid()+'.json')
$Report=[ordered]@{at=(Get-Date).ToUniversalTime().ToString('o');scope='Targeted nonbillable follow-up';steps=[ordered]@{};details=[ordered]@{};paidAttempted=$false}
function Step([string]$Name,[scriptblock]$Action){
    Write-Host "`n== $Name =="
    try { & $Action; if($LASTEXITCODE -ne 0){throw 'Nonzero exit'}; $Report.steps[$Name]='PASS' }
    catch { $Report.steps[$Name]='FAILED_OR_BLOCKED'; Write-Host 'Not verified; continuing independent checks.' }
}
function JsonStep([string]$Name,[scriptblock]$Action){
    Write-Host "`n== $Name =="
    try {
        $Output=& $Action
        $Code=$LASTEXITCODE
        $Details=($Output -join "`n" | ConvertFrom-Json)
        $Report.details[$Name]=$Details
        Write-Host ($Details | ConvertTo-Json -Depth 8)
        $Report.steps[$Name]=if($Code -eq 0){'PASS'}else{'FAILED_OR_BLOCKED'}
    }catch{$Report.steps[$Name]='FAILED_OR_BLOCKED';Write-Host 'No valid redacted JSON result; continuing.'}
}
function Venv([string]$Component){Join-Path (Get-Location) ".aariv-data\venvs\$Component\Scripts\python.exe"}
try {
    $L=Venv 'livekit'; $D=Venv 'document'; $P=Venv 'pipecat'
    Step 'Existing LiveKit SDK and resolver' {& "$PSScriptRoot\Test-OptionalIntegrations.ps1" -Component livekit}
    if($Report.steps['Existing LiveKit SDK and resolver'] -eq 'PASS'){
        Step 'LiveKit worker health and unsigned denial' {& $L integrations/verify_worker_runtime.py livekit}
        JsonStep 'Official LiveKit SDK credential cross-check' {& $L integrations/verify_livekit_credentials.py}
    }
    Step 'Existing document SDK and resolver' {& "$PSScriptRoot\Test-OptionalIntegrations.ps1" -Component document}
    if($Report.steps['Existing document SDK and resolver'] -eq 'PASS'){
        JsonStep 'Native PDFium rendering in document venv' {& $D integrations/verify_document_runtime.py}
        Step 'Native PDFium unittest in document venv' {& $D -m unittest discover -s integrations -p test_rtc_gateway.py -v}
    }
    # Only install the failed Pipecat component, and only if the requested pins
    # are absent. An inaccessible existing interpreter is not a reinstall signal.
    $Site=Join-Path (Get-Location) '.aariv-data\venvs\pipecat\Lib\site-packages'
    $Pinned=(Test-Path -LiteralPath (Join-Path $Site 'pipecat_ai-1.15.0.dist-info')) -and (Test-Path -LiteralPath (Join-Path $Site 'sarvamai-0.1.52.dist-info'))
    if(!$Pinned){
        if(Test-Path -LiteralPath $P){Step 'Existing Pipecat interpreter' {& $P integrations/verify_sdk.py python}}
        if(!(Test-Path -LiteralPath $P) -or $Report.steps['Existing Pipecat interpreter'] -eq 'PASS'){
            Step 'Resolve and install only pinned Pipecat' {& "$PSScriptRoot\Install-OptionalIntegrations.ps1" -Component pipecat -PythonPath $PythonPath}
        }else{$Report.steps['Resolve and install only pinned Pipecat']='FAILED_OR_BLOCKED'}
    }
    Step 'Pipecat SDK and resolver' {& "$PSScriptRoot\Test-OptionalIntegrations.ps1" -Component pipecat}
    if($Report.steps['Pipecat SDK and resolver'] -eq 'PASS'){Step 'Pipecat worker health and unsigned denial' {& $P integrations/verify_worker_runtime.py pipecat}}
    JsonStep 'Notion schema alignment and service recheck (no synthetic users)' {node --env-file-if-exists=.env scripts/recheck-services.mjs}
    Step 'Focused JavaScript tests' {node --test tests/activation.test.mjs tests/mobile.test.mjs tests/livekit-conversation.test.mjs}
    Step 'Real browser desktop and mobile acceptance' {npm run test:browser}
    JsonStep 'Git history credential audit' {node scripts/audit-git-secrets.mjs}
    JsonStep 'Git working tree secret exclusion' {node scripts/release-source-check.mjs}
    Step 'Protected Vercel artifact' {npm run release:vercel}
    if($PaidSmoke){
        if(@($Report.steps.Values | Where-Object {$_ -ne 'PASS'}).Count -gt 0){$Report.steps['Paid smoke']='BLOCKED';Write-Host 'Resolve the failed checks before paid verification.'}
        elseif((Read-Host 'Confirm remaining Sarvam credits and reconcile prior reservations. Authorize exactly one 105B request: type YES') -ceq 'YES'){$Report.paidAttempted=$true;Step 'One authorized 105B smoke' {npm run verify:provider -- smoke --confirm-paid}}
        else{$Report.steps['Paid smoke']='DECLINED'}
    }
} finally {
    [IO.File]::WriteAllText($Path,($Report | ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false))
    Write-Host "`nRedacted targeted report: $Path"
}
if(@($Report.steps.Values | Where-Object {$_ -eq 'FAILED_OR_BLOCKED' -or $_ -eq 'BLOCKED'}).Count -gt 0){exit 1}
