# Gera efeitos sonoros originais (ffmpeg) e o burburinho. A locucao e feita por tools/gerar_locucao_gemini.py.
# Roda no PC do dono: e leve (segundos). Saida: public/audio/*.mp3 e src/uba/narracao.ts
# Uso: powershell -ExecutionPolicy Bypass -File tools/gerar-audio.ps1
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $raiz 'public\audio'
$tmp = Join-Path $env:TEMP 'uba-audio'
New-Item -ItemType Directory -Force $dest | Out-Null
New-Item -ItemType Directory -Force $tmp | Out-Null
$inv = [cultureinfo]::InvariantCulture

function Fx($saida, [string[]]$args2) {
  & ffmpeg -v error -y @args2 (Join-Path $dest $saida)
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg falhou em $saida" }
}

Add-Type -AssemblyName System.Speech
$voz = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voz.SelectVoice('Microsoft Maria Desktop')

# ---------- burburinho (vozes sinteticas filtradas ate virar murmurio) ----------
$frases = @(
  'Bom dia, tudo bem? Vamos limpar tudo isso. A loja esta fechada. Preciso de ajuda aqui. Bom dia, tudo bem? Vamos limpar tudo isso. A loja esta fechada. Preciso de ajuda aqui.',
  'Pode passar por aqui. Cuidado com o chao. Ontem foi muito ruim. Vamos recomecar de novo. Pode passar por aqui. Cuidado com o chao. Ontem foi muito ruim.',
  'Alguem viu a chave? Esta tudo molhado. Vamos juntos, vai dar certo. Alguem viu a chave? Esta tudo molhado. Vamos juntos, vai dar certo.'
)
$taxas = @(1, -1, 2)
for ($k = 0; $k -lt 3; $k++) {
  $voz.Rate = $taxas[$k]
  $voz.SetOutputToWaveFile((Join-Path $tmp "bur-$k.wav"))
  $voz.Speak($frases[$k])
  $voz.SetOutputToNull()
}
Fx 'burburinho.mp3' @('-i', (Join-Path $tmp 'bur-0.wav'), '-i', (Join-Path $tmp 'bur-1.wav'), '-i', (Join-Path $tmp 'bur-2.wav'),
  '-filter_complex', '[0]adelay=0|0[a];[1]adelay=1500|1500[b];[2]adelay=3000|3000[c];[a][b][c]amix=inputs=3:normalize=0,highpass=f=250,lowpass=f=1400,aecho=0.8:0.7:70|140:0.4|0.25,volume=1.6',
  '-t', '20', '-ac', '1', '-b:a', '96k')

# ---------- efeitos ----------
Fx 'chuva.mp3' @('-f', 'lavfi', '-i', 'anoisesrc=color=white:amplitude=0.6:duration=20:sample_rate=44100',
  '-af', 'highpass=f=700,lowpass=f=9000,volume=0.9', '-b:a', '96k')
Fx 'agua.mp3' @('-f', 'lavfi', '-i', 'anoisesrc=color=brown:amplitude=0.9:duration=20:sample_rate=44100',
  '-af', 'lowpass=f=700,tremolo=f=0.35:d=0.35,volume=2.5', '-b:a', '96k')
Fx 'trovao.mp3' @('-f', 'lavfi', '-i', 'anoisesrc=color=brown:amplitude=1:duration=5:sample_rate=44100',
  '-af', 'lowpass=f=180,afade=t=in:d=0.4,afade=t=out:st=1.2:d=3.8,volume=6,alimiter=limit=0.9', '-b:a', '96k')
Fx 'queda.mp3' @('-f', 'lavfi', '-i', 'anoisesrc=color=brown:amplitude=1:duration=2.5:sample_rate=44100',
  '-af', 'lowpass=f=900,afade=t=out:st=0.3:d=2.2,volume=5,alimiter=limit=0.9', '-b:a', '96k')
Fx 'pop.mp3' @('-f', 'lavfi', '-i', "aevalsrc='0.5*sin(2*PI*700*t)*exp(-18*t)':d=0.25:s=44100", '-b:a', '96k')
Fx 'whoosh.mp3' @('-f', 'lavfi', '-i', 'anoisesrc=color=white:amplitude=0.7:duration=0.7:sample_rate=44100',
  '-af', 'bandpass=f=1500:width_type=h:w=1800,afade=t=in:d=0.35,afade=t=out:st=0.35:d=0.35', '-b:a', '96k')
Fx 'trilha.mp3' @('-f', 'lavfi', '-i', "aevalsrc='0.1*(sin(2*PI*110*t)+0.7*sin(2*PI*164.81*t)+0.6*sin(2*PI*220*t)+0.5*sin(2*PI*261.63*t))*(0.6+0.4*sin(2*PI*0.08*t))':d=80:s=44100",
  '-af', 'lowpass=f=1200,afade=t=in:d=3,afade=t=out:st=74:d=6', '-b:a', '96k')

Get-ChildItem $dest | Select-Object Name, @{n = 'KB'; e = { [math]::Round($_.Length / 1KB) } } | Format-Table | Out-String
