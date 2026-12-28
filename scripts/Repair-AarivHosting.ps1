# Privately diagnose/repair exactly one owned account. No deployment or paid calls.
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$email=Read-Host 'Your owned Aariv login email'
$secret=Read-Host 'Existing password (or desired password if account genuinely missing)' -AsSecureString
$ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
 $env:AARIV_NEW_OWNER_EMAIL=$email
 $env:AARIV_NEW_OWNER_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
 & node --env-file-if-exists=.env scripts/verify-owner-hosting.mjs
 $code=$LASTEXITCODE
} finally {
 [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
 Remove-Item Env:AARIV_NEW_OWNER_EMAIL,Env:AARIV_NEW_OWNER_PASSWORD -ErrorAction SilentlyContinue
}
exit $code
