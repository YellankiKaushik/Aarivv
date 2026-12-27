# One interactive Windows core verification. Never reinstall or re-run 105B smoke.
[CmdletBinding()]
param([string]$VoiceFile,[ValidateSet('en-IN','hi-IN','te-IN')][string]$Language='en-IN',[switch]$SkipVoice)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$Dir=Join-Path (Get-Location) '.aariv-data\verification'
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
$Report=[ordered]@{at=(Get-Date).ToUniversalTime().ToString('o');scope='interactive release verification; prior 105B smoke preserved; no deployments or quota changes';steps=[ordered]@{}}
$Path=Join-Path $Dir ('core-release-'+[guid]::NewGuid()+'.json')
function Record([string]$Name,[string]$Status){$Report.steps[$Name]=$Status;[IO.File]::WriteAllText($Path,($Report|ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false))}
try{
    $raw=& node --env-file-if-exists=.env scripts/verify-core-preflight.mjs
    $code=$LASTEXITCODE
    if($code -ne 0){throw 'Prior verified smoke evidence or explicit LiveKit disable gate missing. No calls made.'}
    $pre=($raw -join "`n")|ConvertFrom-Json
    $Report.smoke=$pre.smoke
    Write-Host "105B success preserved; no smoke request will be repeated. Local reservations: $($pre.localRequestLedger.used)/$($pre.localRequestLedger.limit)."
    Record 'prior authenticated structured extraction' 'PASS'
    if(!$SkipVoice){
        if(!$VoiceFile){$VoiceFile=Read-Host 'Path to a short consented mono 16 kHz PCM WAV (from Aariv Save WAV locally); Enter = original Windows synthetic English speech; SKIP = defer'}
        if($VoiceFile -ceq 'SKIP'){$SkipVoice=$true}
        elseif(!$VoiceFile){
            $Language='en-IN'
            $name='aariv-core-'+[guid]::NewGuid().ToString('N')+'.wav'
            if((Read-Host 'Generate original local synthetic English phrase? Type YES') -ceq 'YES'){& "$PSScriptRoot\New-TestAudio.ps1" -Text 'Read chapter two for ten minutes, then write a summary for five minutes.' -Name $name;$VoiceFile=Join-Path $Dir $name;Write-Host "Synthetic voice fixture (not human multilingual proof): $VoiceFile"}
            else{$SkipVoice=$true}
        }elseif(!$PSBoundParameters.ContainsKey('Language')){
            $chosen=Read-Host 'Recording language en-IN, hi-IN, or te-IN (Enter = English)'
            if($chosen){if($chosen -notin @('en-IN','hi-IN','te-IN')){throw 'Invalid language.'};$Language=$chosen}
        }
    }
    if(!$SkipVoice){
        if(!$pre.controlledLive -or $null -eq $pre.localRequestLedger.remaining -or $pre.localRequestLedger.remaining -lt 3 -or $pre.localRequestLedger.sessionLimit -lt 3){Record 'three-call flagship' 'BLOCKED_BY_LIMIT_OR_GATE'}
        elseif((Read-Host 'Confirm actual Sarvam balance, reconcile prior reservations, approve at most three individually reviewed calls. Type YES') -ceq 'YES'){
            & node --env-file-if-exists=.env scripts/verify-flagship.mjs "--file=$VoiceFile" "--lang=$Language" --confirm-paid --reconciled
            if($LASTEXITCODE -eq 0){Record 'three-call flagship' 'PASS_OPERATOR_CLI'}else{Record 'three-call flagship' 'FAILED_OR_STOPPED'}
        }else{Record 'three-call flagship' 'DECLINED'}
    }else{Record 'three-call flagship' 'DEFERRED'}
    if($Report.steps['three-call flagship'] -eq 'PASS_OPERATOR_CLI'){
        $fresh=((& node --env-file-if-exists=.env scripts/verify-core-preflight.mjs) -join "`n")|ConvertFrom-Json
        if($fresh.controlledLive -and $fresh.localRequestLedger.remaining -ge 1){
            if((Read-Host 'Optional: authorize ONE Document AI extraction of the existing original synthetic PDF notice? Type YES') -ceq 'YES'){
                $doc=Join-Path $Dir 'aariv-notice.pdf'
                if(!(Test-Path -LiteralPath $doc)){& node scripts/new-test-pdf.mjs;if($LASTEXITCODE -ne 0){throw 'Could not create original synthetic document'}}
                & node --env-file-if-exists=.env scripts/verify-provider.mjs document "--file=$doc" --lang=en-IN --confirm-paid
                if($LASTEXITCODE -eq 0){Record 'Document AI extraction' 'SCHEMA_VALID_REVIEW_REQUIRED'}else{Record 'Document AI extraction' 'FAILED_OR_STOPPED'}
            }else{Record 'Document AI extraction' 'DECLINED'}
        }else{Record 'Document AI extraction' 'BLOCKED_BY_LIMIT_OR_GATE'}
    }else{Record 'Document AI extraction' 'DEFERRED_TO_PROTECT_CREDITS'}
    if((Read-Host 'Run separately reviewed Notion synthetic create, read, update, import and optional cleanup? No Sarvam credits. Type YES') -ceq 'YES'){
        & node --env-file-if-exists=.env scripts/verify-notion-sync.mjs --confirm-synthetic
        if($LASTEXITCODE -eq 0){Record 'Notion round trip' 'PASS_OPERATOR_CLI'}else{Record 'Notion round trip' 'FAILED_OR_STOPPED'}
    }else{Record 'Notion round trip' 'DEFERRED'}
    if(!$pre.ownerIdentityConfigured -and $Report.steps['three-call flagship'] -eq 'PASS_OPERATOR_CLI'){
        if((Read-Host 'Optional: create ONE new private Aariv owner login, paid access off? If an owner already exists, choose NO. Type YES to create new') -ceq 'YES'){
            $email=Read-Host 'Your owned email for the new Aariv login'
            $password=Read-Host 'New owner password (at least 12 characters, stored privately by you)' -AsSecureString
            $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
            try{$env:AARIV_NEW_OWNER_EMAIL=$email;$env:AARIV_NEW_OWNER_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr);& node --env-file-if-exists=.env scripts/provision-owner.mjs --confirm-new-owner;if($LASTEXITCODE -eq 0){Record 'private owner account' 'CREATED_PAID_DISABLED'}else{Record 'private owner account' 'FAILED_OR_STOPPED'}}
            finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr);Remove-Item Env:AARIV_NEW_OWNER_EMAIL -ErrorAction SilentlyContinue;Remove-Item Env:AARIV_NEW_OWNER_PASSWORD -ErrorAction SilentlyContinue}
        }else{Record 'private owner account' 'DEFERRED_OR_EXISTING'}
    }
    if((Read-Host 'Run the updated real-browser local journeys and capture synthetic desktop/mobile screenshots (no paid calls)? Type YES') -ceq 'YES'){
        $oldChrome=$env:CHROME_PATH; $oldShots=$env:AARIV_CAPTURE_SCREENSHOTS; $oldFixture=$env:AARIV_BROWSER_EXTRACTION_FIXTURE
        try{
            if(!$env:CHROME_PATH -and !(Test-Path 'C:\Program Files\Google\Chrome\Application\chrome.exe') -and (Test-Path 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe')){$env:CHROME_PATH='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'}
            $env:AARIV_CAPTURE_SCREENSHOTS='1'; $env:AARIV_BROWSER_EXTRACTION_FIXTURE='0'
            npm run test:browser
            if($LASTEXITCODE -eq 0){Record 'real Chromium layout and WAV download' 'PASS';$env:AARIV_BROWSER_EXTRACTION_FIXTURE='1';npm run test:browser;if($LASTEXITCODE -eq 0){Record 'real Chromium extraction recovery' 'PASS_SYNTHETIC_PROVIDER'}else{Record 'real Chromium extraction recovery' 'FAILED_OR_BLOCKED'}}
            else{Record 'real Chromium layout and WAV download' 'FAILED_OR_BLOCKED'}
        }finally{$env:CHROME_PATH=$oldChrome;$env:AARIV_CAPTURE_SCREENSHOTS=$oldShots;$env:AARIV_BROWSER_EXTRACTION_FIXTURE=$oldFixture}
    }else{Record 'real-browser screenshots' 'DEFERRED'}
}finally{
    [IO.File]::WriteAllText($Path,($Report|ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false))
    Write-Host "`nCore verification summary: $Path"
}
if($Report.steps['three-call flagship'] -ne 'PASS_OPERATOR_CLI' -or @($Report.steps.Values | Where-Object {$_ -match '^FAILED|^BLOCKED'}).Count -gt 0){exit 1}
