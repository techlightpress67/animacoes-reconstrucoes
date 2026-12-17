# Como fazer um vídeo, do tema ao MP4

## Quem faz o quê
- **Dono:** define o tema, aprova roteiro, quadros e vídeo final.
- **Claude** (PC do dono): pesquisa, escreve o roteiro e o código Remotion/Three.js. Nunca renderiza.
- **Muse** (VM na nuvem): baixa o repositório e só renderiza. Devolve o MP4 e o tempo.

## Passo a passo

1. **Tema e pesquisa.** O dono diz o tema. O Claude pesquisa notícias oficiais e confere cada número na página original (não só no resumo da busca).
2. **Roteiro** (formato em `EXEMPLO-UBA.md`). Tabela por cena: tempo, visual, locução, etiquetas. Marcar o que é 3D e o que é 2.5D. Aprovação do dono antes de codar.
3. **Montagem.** Composição em `src/`, reaproveitando `src/components/` (cenário, câmera, legenda, etiquetas). Seguir o `ESTILO.md`.
4. **Quadros de teste.** Stills de cenas-chave, renderizados pelo Muse. O dono aprova.
5. **Prévia** curta (540p, 15 fps) só da cena em revisão.
6. **Render final** 1080x1920, 30 fps, `--concurrency=2`, um por vez.
7. **Versões sempre novas:** `video-01-v1.mp4`, `video-01-v2.mp4`. Nunca sobrescrever uma aprovada.
8. **Registro** em `custos.md` (data, vídeo, versão, tipo, tempo).

## Regras de jornalismo (valem acima de tudo)
- Nunca inventar fato, número, data, nome ou fala. Faltou dado: avisar o que falta.
- Toda informação com fonte. Quando fontes divergem (ex.: número de mortos), usar a mais oficial e mais recente, dizer qual e deixar o dado dúbio fora do vídeo.
- Causa que é opinião de especialista vai como "segundo especialistas", nunca como fato.
- Não identificar menor de idade nem vítima de crime sexual.
- Imagem, vídeo ou música só com direito de uso e crédito. Sem foto real: o vídeo é 100% animado.
- Não gerar foto, vídeo ou voz realista de pessoa real nem de acontecimento real.
- Reconstituição leva o aviso **"Simulação"** na tela.
- Nada é publicado sem aprovação do dono. Fontes aparecem na tela no final.

## Desempenho do 3D (render sem GPU)
- Poucas luzes e sombras em tempo real. Poucos polígonos, texturas pequenas.
- Blur, bloom e profundidade de campo só onde o estilo pede.
- Testar o custo de uma cena nova com um still antes de montar o vídeo todo.

## Locução e legenda
- Frases curtas, voz ativa, números redondos e dito com clareza ("sete pessoas morreram").
- A legenda acompanha a fala, com uma palavra-chave em amarelo.
- Gancho nos 3 primeiros segundos: o dado mais forte.
- Final com pergunta ao público e fontes.
