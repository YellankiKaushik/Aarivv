param(
    [ValidateSet('en-IN','hi-IN','te-IN')][string]$Language='en-IN',
    [ValidateRange(1,20)][int]$Seconds=8,
    [ValidateRange(1,65535)][int]$Port=4173,
    [switch]$ConfirmPaid,
    [switch]$Speak, [switch]$Realtime
)
$ErrorActionPreference='Stop'
if ($Realtime -and $Speak) { throw 'Realtime mode imports only reviewed transcripts. Use normal capture or explicit UI speech after review.' }
if (!$ConfirmPaid) { throw 'Confirm local participant consent and authorize two bounded calls (three with -Speak).' }
$Dir=Join-Path (Split-Path -Parent $PSScriptRoot) '.aariv-data\transport'
New-Item -ItemType Directory -Path $Dir -Force | Out-Null
$Path=Join-Path $Dir 'pipecat-arm.json'
if (Test-Path -LiteralPath $Path) { throw 'Existing arm present. Inspect/delete it yourself before rearming.' }
@{lang=$Language;seconds=$Seconds;port=$Port;expires=[DateTimeOffset]::UtcNow.ToUnixTimeSeconds()+240;speak=[bool]$Speak;realtime=[bool]$Realtime} | ConvertTo-Json -Compress | Out-File -LiteralPath $Path -Encoding utf8 -NoClobber
Write-Host 'One-use local capture authorization written; expires in four minutes.'
