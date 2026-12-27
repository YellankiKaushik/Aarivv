param([Parameter(Mandatory=$true)][switch]$ConfirmSynthetic)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
if(!$ConfirmSynthetic){throw 'Two fresh dedicated synthetic accounts required.'}
$SecondEmail=Read-Host 'Second synthetic auth email'
$SecondPassword=Read-Host 'Second synthetic auth password' -AsSecureString
$Ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecondPassword)
try{
  $env:AARIV_VERIFY_SECOND_EMAIL=$SecondEmail
  $env:AARIV_VERIFY_SECOND_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($Ptr)
  npm run verify:cloud:isolation -- --confirm-synthetic
  if($LASTEXITCODE -ne 0){throw 'Preview isolation not verified; read redacted evidence.'}
}finally{
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Ptr)
  Remove-Item Env:AARIV_VERIFY_SECOND_EMAIL -ErrorAction SilentlyContinue
  Remove-Item Env:AARIV_VERIFY_SECOND_PASSWORD -ErrorAction SilentlyContinue
}
