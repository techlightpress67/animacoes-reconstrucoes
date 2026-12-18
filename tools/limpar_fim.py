"""Corta o estouro de ruído que a voz gerada deixa no fim de cada fala.

Uso: python tools/limpar_fim.py arquivo.mp3 [...]
Procura, no último 0,9 s, o último trecho quieto antes do estouro final,
corta ali e aplica um fade-out curto. Sobrescreve o arquivo.
"""
import os, subprocess, sys
import numpy as np

TAXA = 16000
JAN = 320  # 20 ms


def ponto_de_corte(caminho: str) -> float | None:
    """Acha o começo do estouro: ruído forte em todas as frequências (acima de 7 kHz)."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', caminho, '-ac', '1', '-ar', '44100', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16).astype(float) / 32768
    j = 441  # 10 ms
    n = len(a) // j
    agudo = []
    for i in range(n):
        esp = np.abs(np.fft.rfft(a[i * j:(i + 1) * j]))
        agudo.append(20 * np.log10(np.sqrt((esp[72:] ** 2).mean()) + 1e-9))  # bins acima de ~7 kHz
    agudo = np.array(agudo)
    ini = max(0, n - 30)  # último 0,3 s
    if not agudo[-3:].max() > np.median(agudo[: max(1, n - 60)]) + 12:
        return None  # o estouro sempre vai até o fim do arquivo
    marca = agudo > (np.median(agudo[: max(1, n - 60)]) + 12)
    inicio = None
    for i in range(n - 1, ini, -1):
        if marca[i] or (i + 1 < n and marca[i + 1] and i + 2 < n and marca[i + 2]):
            inicio = i
        elif inicio is not None and not marca[i]:
            break
    if inicio is None:
        return None
    return max(0.0, inicio * j / 44100 - 0.07)


def limpar(caminho: str) -> None:
    corte = ponto_de_corte(caminho)
    if corte is None:
        print(f'{caminho}: fim já limpo')
        return
    tmp = caminho + '.tmp.mp3'
    fade = max(0.0, corte - 0.04)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', caminho, '-t', f'{corte:.3f}', '-af', f'afade=t=out:st={fade:.3f}:d=0.04', '-ac', '1', '-ar', '44100', '-b:a', '96k', tmp], check=True)
    os.replace(tmp, caminho)
    print(f'{caminho}: cortado em {corte:.2f} s')


if __name__ == '__main__':
    for c in sys.argv[1:]:
        limpar(c)
