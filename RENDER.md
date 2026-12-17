# Como renderizar (máquina de render = VM do Muse)

O Claude escreve o código aqui. O render roda na VM do Muse. O PC do dono não renderiza.

## 1. Primeira vez: teste de máquina (cole no Muse)

```
Na sua VM, rode e me mostre o resultado completo:
nproc ; free -h ; df -h / ; node -v ; ffmpeg -version | head -1
Depois baixe o repositório https://github.com/techlightpress67/animacoes-reconstrucoes (git clone), entre na pasta e rode:
npm install
time npm run still:teste
Me diga o tempo gasto e me entregue o arquivo saidas/teste-3d.png.
Se algum comando falhar, me mostre a mensagem de erro inteira, sem resumir.
```

Se `npm run still:teste` funcionar, rode também (renderiza 90 quadros, 3 segundos):

```
time npm run render:teste
```

Com `nproc`, memória e os tempos, o Claude atualiza o `infra.md`.

## 2. Render de um vídeo (depois do teste)

```
Na pasta do projeto: git pull ; npm install
npx remotion render src/index.ts <IdDaComposicao> saidas/video-XX-vN.mp4 --gl=angle --concurrency=2
Me entregue o MP4 e o tempo gasto.
```

- `<IdDaComposicao>`, `XX` e `N` o Claude informa a cada vídeo.
- Versão nova = arquivo novo (`video-01-v1.mp4`, `video-01-v2.mp4`). Nunca sobrescrever.
- Se faltar memória: criar swap de 4 GB e tentar de novo com `--concurrency=1`.
- Se `--gl=angle` falhar, trocar por `--gl=swangle`.

## 3. Regras

- Um render por vez.
- Nenhuma senha, chave ou token no repositório nem no chat.
- Os vídeos de `referencias/` e os MP4 de `saidas/` não vão para o GitHub (estão no `.gitignore`).
