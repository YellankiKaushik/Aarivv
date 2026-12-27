param(
    [Parameter(Mandatory=$true)][string]$Room,
    [Parameter(Mandatory=$true)][string]$Participant,
    [ValidateSet('en-IN','hi-IN','te-IN')][string]$Language='en-IN',
    [ValidateRange(1,20)][int]$Seconds=8,
    [ValidateRange(1,65535)][int]$Port=4173,
    [switch]$ConfirmPaid,
    [switch]$Speak, [switch]$Realtime
)
$ErrorActionPreference='Stop'
if ($Realtime -and $Speak) { throw 'Realtime mode imports only reviewed transcripts. Use normal capture or explicit UI speech after review.' }
if (!$ConfirmPaid) { throw 'Confirm explicit consent of the single participant and authorize two bounded Sarvam calls (three with -Speak).' }
if ($Room -notmatch '^[A-Za-z0-9_-]{1,80}$' -or $Participant -notmatch '^[A-Za-z0-9_-]{1,80}$') { throw 'Use exact private test room and participant identifiers.' }
# Require an explicit enable gate and fresh narrow credential check before creating an arm.
Push-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
try{node --env-file-if-exists=.env scripts/verify-livekit-activation.mjs --require-enabled; if($LASTEXITCODE -ne 0){throw 'LiveKit unavailable; no arm created.'}}finally{Pop-Location}
$Dir=Join-Path (Split-Path -Parent $PSScriptRoot) '.aariv-data\transport'
New-Item -ItemType Directory -Path $Dir -Force | Out-Null
$Path=Join-Path $Dir 'livekit-arm.json'
if (Test-Path -LiteralPath $Path) { throw 'Existing arming file present. Inspect/delete it yourself before rearming.' }
$Config=@{room=$Room;participant=$Participant;lang=$Language;seconds=$Seconds;port=$Port;expires=[DateTimeOffset]::UtcNow.ToUnixTimeSeconds()+240;speak=[bool]$Speak;realtime=[bool]$Realtime}
$Config | ConvertTo-Json -Compress | Out-File -LiteralPath $Path -Encoding utf8 -NoClobber
Write-Host 'One-use capture authorization written (expires in four minutes). Only the named room and participant may be captured.'
