"""Gera a locução com a voz do Gemini (Google) e escreve src/uba/narracao.ts.

Lê as chaves do .env (VOZ_CHAVE_1 e VOZ_CHAVE_2) e usa a MESMA voz (VOZ_ID).
Ordem de tentativa para cada cena:
  1. modelo principal (VOZ_MODELO, padrão gemini-3.8-flash-tts) com a chave 1;
  2. limite por MINUTO: espera o tempo indicado e tenta de novo na mesma chave;
  3. limite por DIA: passa para a chave 2;
  4. as duas chaves sem cota no modelo principal: tenta os modelos de reserva
     (VOZ_MODELOS_RESERVA, separados por vírgula), com a mesma voz.
Cena que saiu de um modelo de reserva é refeita no modelo principal na próxima vez que
houver cota (a menos que use --aceitar-reserva). Nunca imprime nem grava a chave.
Cena sem mudança (texto, voz e modelo) não gasta cota.

Uso (no PC do dono, é leve):  python -I tools/gerar_locucao_gemini.py [--refazer] [--aceitar-reserva]
Requer ffmpeg e ffprobe no PATH.
"""
import base64, hashlib, json, os, re, subprocess, sys, time, urllib.error, urllib.request, wave

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEST = os.path.join(RAIZ, "public", "audio")
CACHE = os.path.join(DEST, "locucao-cache.json")
BASE = "https://generativelanguage.googleapis.com/v1beta"
# Sem instrução de estilo: o modelo LÊ em voz alta qualquer texto antes da fala.


def ler_env():
    env = {}
    with open(os.path.join(RAIZ, ".env"), encoding="utf-8") as f:
        for l in f:
            l = l.strip()
            if l and not l.startswith("#") and "=" in l:
                k, v = l.split("=", 1)
                env[k.strip()] = v.strip()
    return env


class SemCota(Exception):
    def __init__(self, por_dia, espera):
        self.por_dia = por_dia
        self.espera = espera


def gerar(chave, modelo, voz, texto):
    corpo = {
        "contents": [{"parts": [{"text": texto}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voz}}},
        },
    }
    req = urllib.request.Request(
        f"{BASE}/models/{modelo}:generateContent",
        data=json.dumps(corpo).encode(),
        headers={"x-goog-api-key": chave, "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            j = json.loads(r.read())
    except urllib.error.HTTPError as e:
        try:
            err = json.loads(e.read()).get("error", {})
        except Exception:
            err = {}
        if e.code == 429 or err.get("status") == "RESOURCE_EXHAUSTED":
            ids, espera = [], 30
            for d in err.get("details", []):
                for v in d.get("violations", []):
                    ids.append(str(v.get("quotaId", "")))
                m = re.match(r"(\d+)", str(d.get("retryDelay", "")))
                if m:
                    espera = int(m.group(1))
            raise SemCota(any("PerDay" in i for i in ids), espera)
        raise RuntimeError(f"HTTP {e.code} {err.get('status', '')} {err.get('message', '')[:100]}")
    try:
        parte = j["candidates"][0]["content"]["parts"][0]["inlineData"]
    except (KeyError, IndexError):
        raise RuntimeError("resposta sem áudio")
    taxa = 24000
    for p in parte.get("mimeType", "").split(";"):
        if p.strip().startswith("rate="):
            taxa = int(p.strip()[5:])
    return base64.b64decode(parte["data"]), taxa


def main():
    env = ler_env()
    chaves = [c for c in (env.get("VOZ_CHAVE_1", ""), env.get("VOZ_CHAVE_2", "")) if c]
    if not chaves:
        sys.exit("Nenhuma chave preenchida no .env")
    voz = env.get("VOZ_ID") or "Charon"
    principal = env.get("VOZ_MODELO") or "gemini-3.8-flash-tts"
    reservas = [m.strip() for m in (env.get("VOZ_MODELOS_RESERVA") or
                "gemini-3.8-flash-lite-tts,gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts").split(",") if m.strip()]
    modelos = [principal] + reservas
    textos = json.load(open(os.path.join(RAIZ, "tools", "locucao.json"), encoding="utf-8"))
    os.makedirs(DEST, exist_ok=True)
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    refazer = "--refazer" in sys.argv
    aceitar_reserva = "--aceitar-reserva" in sys.argv
    esgotadas = set()  # (modelo, indice_da_chave) sem cota no dia
    linhas, avisos = [], []

    for i, texto in enumerate(textos):
        n = i + 1
        mp3 = os.path.join(DEST, f"narr-{n}.mp3")
        h = hashlib.sha1(f"{voz}|{texto}".encode()).hexdigest()
        c = cache.get(str(n))
        # migra cache antigo (hash com modelo na frente) das cenas feitas no modelo principal
        if isinstance(c, str):
            c = {"h": h, "modelo": principal} if c == hashlib.sha1(f"{principal}|{voz}||{texto}".encode()).hexdigest() else None
        pronta = (not refazer and c and c.get("h") == h and os.path.exists(mp3)
                  and (c.get("modelo") == principal or aceitar_reserva))
        if pronta:
            print(f"cena {n}: já pronta ({c['modelo']}), sem gastar cota")
        else:
            audio, usou = None, None
            for modelo in modelos:
                for k, chave in enumerate(chaves):
                    if (modelo, k) in esgotadas:
                        continue
                    for tentativa in range(6):
                        try:
                            audio = gerar(chave, modelo, voz, texto)
                            usou = (modelo, k)
                            break
                        except SemCota as e:
                            if e.por_dia:
                                esgotadas.add((modelo, k))
                                print(f"cena {n}: chave {k + 1} sem cota do dia em {modelo}")
                                break
                            print(f"cena {n}: limite por minuto, esperando {e.espera + 1}s (chave {k + 1})")
                            time.sleep(min(e.espera + 1, 70))
                        except RuntimeError as e:
                            print(f"cena {n}: tentativa {tentativa + 1} falhou ({e})")
                            time.sleep(3)
                    if audio:
                        break
                if audio:
                    break
            if audio is None:
                sys.exit(f"Sem cota em nenhuma chave e modelo na cena {n}. Rode de novo mais tarde (o cache guarda o que já foi feito).")
            pcm, taxa = audio
            wav = os.path.join(DEST, f"narr-{n}.wav")
            with wave.open(wav, "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(taxa)
                w.writeframes(pcm)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-ar", "44100", "-af", f"atempo={env.get('VOZ_VELOCIDADE') or '1.08'}", "-b:a", "96k", mp3], check=True)
            os.remove(wav)
            subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "limpar_fim.py"), mp3], check=True)
            cache[str(n)] = {"h": h, "modelo": usou[0]}
            json.dump(cache, open(CACHE, "w"))
            print(f"cena {n}: gerada com a chave {usou[1] + 1} no modelo {usou[0]}")
            if usou[0] != principal:
                avisos.append(f"cena {n} saiu do modelo de reserva {usou[0]} (timbre pode diferir um pouco)")
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3],
                                   capture_output=True, text=True, check=True).stdout.strip().splitlines()[0])
        linhas.append(f"  {{arquivo: 'audio/narr-{n}.mp3', seg: {round(dur, 2)}}},")

    ts = "// Gerado por tools/gerar_locucao_gemini.py. Nao editar a mao.\nexport const NARRACAO = [\n" + "\n".join(linhas) + "\n];\n"
    open(os.path.join(RAIZ, "src", "uba", "narracao.ts"), "w", encoding="utf-8", newline="\n").write(ts)
    print("narracao.ts atualizado. Voz:", voz)
    for a in avisos:
        print("AVISO:", a)


main()
