param([Parameter(Mandatory=$true)][string]$HostedOrigin)
$ErrorActionPreference = 'Stop'
if ((Read-Host 'Create one isolated, nonbillable 24-hour reviewer identity in the existing Supabase project? Type CREATE') -cne 'CREATE') { throw 'Cancelled' }
$secure = Read-Host 'Enter a unique reviewer-only password (20+ characters, upper/lower/digit/symbol); retain privately for authorized reviewer' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) | node --env-file-if-exists=.env scripts/reviewer-account.mjs create --confirm-reviewer-create $HostedOrigin
  if ($LASTEXITCODE -ne 0) { throw 'Reviewer creation or verification failed; do not share or retry until the private receipt is reconciled.' }
} finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr); $secure.Dispose() }
