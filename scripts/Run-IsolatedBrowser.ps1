param([Parameter(Mandatory=$true)][string]$Url)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$Parsed=[Uri]$Url
if($Parsed.Scheme -ne 'https' -or $Parsed.Host -notin @('example.com','docs.sarvam.ai') -or $Parsed.Port -ne 443 -or $Parsed.UserInfo -or $Parsed.Query -or $Parsed.Fragment -or $Url -notmatch '^https://(example\.com|docs\.sarvam\.ai)(/[^?#]*)?$'){throw 'Select an approved public HTTPS documentation URL.'}
$Project='aariv-browser-'+[guid]::NewGuid().ToString('N').Substring(0,12)
$Private=Join-Path (Get-Location) '.aariv-data\transport\browser-isolated'
New-Item -ItemType Directory -Force -Path $Private | Out-Null
$Empty=Join-Path (Get-Location) '.aariv-data\browser-compose-empty'
[IO.File]::WriteAllText($Empty,'',[Text.UTF8Encoding]::new($false))
$Old=$env:AARIV_BROWSER_URL
$env:AARIV_BROWSER_URL=$Url
try{
    docker compose --env-file $Empty -f services/browser.compose.yml -p $Project config --quiet
    if($LASTEXITCODE -ne 0){throw 'Compose configuration rejected'}
    docker compose --env-file $Empty -f services/browser.compose.yml -p $Project run --rm --build browser
    if($LASTEXITCODE -ne 0){throw 'Isolated capture not verified; no local network fallback'}
}finally{
    docker compose --env-file $Empty -f services/browser.compose.yml -p $Project down --remove-orphans
    if($null -eq $Old){Remove-Item Env:AARIV_BROWSER_URL -ErrorAction SilentlyContinue}else{$env:AARIV_BROWSER_URL=$Old}
}
Write-Host 'Review the generated private snapshot before explicitly authorizing an extraction. No paid call made.'
