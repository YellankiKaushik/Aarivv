# Produce an original synthetic spoken fixture locally. No credits or recording.
param([string]$Text = 'Read chapter two for ten minutes.',[string]$Name='aariv-test-en.wav')
$ErrorActionPreference='Stop'
if ($Name -notmatch '^[a-zA-Z0-9_-]{1,80}\.wav$' -or $Text.Length -gt 100) { throw 'Use a safe WAV name and short text.' }
Add-Type -AssemblyName System.Speech
$Dir = Join-Path (Split-Path -Parent $PSScriptRoot) '.aariv-data\verification'
New-Item -ItemType Directory -Path $Dir -Force | Out-Null
$Path = Join-Path $Dir $Name
if (Test-Path -LiteralPath $Path) { throw 'Fixture already exists; choose a new name.' }
$Format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(16000,[System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,[System.Speech.AudioFormat.AudioChannel]::Mono)
$Synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
try { $Synth.SetOutputToWaveFile($Path,$Format); $Synth.Speak($Text) } finally { $Synth.Dispose() }
Write-Host "Local synthetic speech fixture saved: $Path. Listen and verify the spoken text before provider verification."
