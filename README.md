# Animações Reconstruções: Shorts 3D

Vídeos verticais em 3D (1080x1920, 30 fps, 30 a 70 s) sobre obras, construções e comparações de escala. Feitos com **Remotion** (vídeo em código React) e **Three.js** (3D).

## Como o trabalho se divide

| Quem | O que faz |
|------|-----------|
| **Dono** | Define o tema, aprova roteiro e prévias. |
| **Claude** (no computador do dono) | Cria roteiro, cenas, legendas e o código do vídeo. Sobe tudo para este repositório. Não renderiza. |
| **Muse** (VM na nuvem) | Baixa este repositório e **só renderiza**. Devolve o MP4 e o tempo gasto. |

O computador do dono nunca renderiza, porque trava.

## Para o Muse

Leia o [MUSE.md](MUSE.md). Ele explica exatamente o que fazer e o que não fazer.

## Para o dono

1. Mande o tema ao Claude. Ele escreve o roteiro e pede sua aprovação.
2. O Claude monta o vídeo e sobe para este repositório.
3. Cole no Muse o pedido de render (modelo em [RENDER.md](RENDER.md)).
4. O Muse devolve o MP4. Você assiste e pede ajustes ao Claude.
5. Cada ajuste vira uma versão nova: `video-01-v1.mp4`, `video-01-v2.mp4`.

## Estrutura

```
src/              composições Remotion (um vídeo = uma composição)
src/components/   cenários, personagens, câmera, legendas
saidas/           MP4 e imagens geradas (não vão para o GitHub)
referencias/      vídeos de referência de estilo (não vão para o GitHub)
CLAUDE.md         regras do projeto (para o Claude)
MUSE.md           instruções para o Muse
RENDER.md         comandos e textos prontos de render
infra.md          specs e tempos medidos da VM
custos.md         registro de tempo por render
```

## Comandos (rodam na VM do Muse, não no PC do dono)

```
npm install
npm run still:teste     # 1 quadro de teste: mede o tempo
npm run render:teste    # teste de 3 s
npx remotion render src/index.ts <IdDaComposicao> saidas/video-XX-vN.mp4 --gl=angle --concurrency=2
```

## Regras

- Versões das bibliotecas fixas (sem `^`). Não atualizar sem pedido.
- Nenhuma senha, chave ou token neste repositório.
- Notícia ou fato real: aviso "Simulação" na tela e dados conferidos na fonte.
