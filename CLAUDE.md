# Projeto: Shorts 3D animados (Remotion + Three.js)

Este arquivo é lido no início de toda sessão nesta pasta. Siga estas regras sempre.

## Objetivo
Produzir vídeos 3D verticais (1080x1920, 30 fps, 30 a 70 s) no estilo das referências que o dono do projeto enviou na pasta `referencias/`. Meta: cerca de 25 vídeos por mês, com 2 a 3 versões de cada um até aprovar.

## Regras inegociáveis
> Exceção (dono, 17/12/2026 à noite): no vídeo 01 v2 ele mandou o Claude renderizar neste PC. Fazer com prioridade baixa e `--concurrency=3`, rodando em segundo plano. Para os próximos vídeos, a regra abaixo volta a valer, salvo nova ordem dele.

1. **Nunca renderizar no PC do dono.** O computador dele trava. Todo render (prévia, still ou final) roda na **máquina de render** (especificações e acesso em `infra.md`). O Claude só cria o roteiro e o código e deixa o projeto pronto com o comando de render; **o dono roda o comando na máquina de render**. Não rode `npx remotion render`, `npx remotion studio` com cena 3D pesada nem ffmpeg pesado no PC do dono. (Decisão do dono em 17/12/2026: substitui o Google Cloud Run. O Cloud Run fica como plano B se a máquina de render for lenta demais.)
2. **Nunca pedir ou guardar credenciais no chat.** Chaves, JSON de service account e `.env` ficam só na máquina do dono. Nunca colocar segredo em arquivo versionado nem repetir valor em resposta. Garantir `.env` e `*.json` de credencial no `.gitignore`.
3. **Controle de tempo e custo.** A máquina de render tem preço fixo, então o controle principal é o tempo. Antes de um render final, informar a estimativa de duração. Depois de cada render, o dono informa (ou o Claude registra) em `custos.md`: data, vídeo, versão, tipo (still, prévia, final) e tempo real. Se o dono informar o custo mensal da máquina, registrar também.
4. **Nada de renders em loop ou em lote sem aprovação.** Rodar **um render por vez**, salvo pedido explícito.
5. Versões sempre novas: `video-01-v1.mp4`, `video-01-v2.mp4`. Nunca sobrescrever uma versão aprovada.

## Fluxo de cada vídeo
1. **Briefing:** roteiro curto, duração, cenas, personagens. Confirmar com o dono antes de codar.
2. **Montagem:** criar a composição em `src/` reutilizando componentes de `src/components/` (cenários, personagens, câmera, legendas).
3. **Conferir barato (na máquina de render):**
   - *Stills* de quadros-chave de cada cena (`npx remotion still`).
   - *Prévia* curta em 540p e 15 fps, só da cena em revisão.
   - Um still de cena 3D nova serve também para medir o tempo por quadro.
4. **Mostrar ao dono** e ajustar. Repetir o passo 3 até aprovar.
5. **Render final** em 1080x1920, 30 fps, na máquina de render, com `--concurrency` ajustado às specs do `infra.md`. Se ficar longo, dividir em trechos por faixa de quadros (`--frames`), renderizar um por vez e juntar com ffmpeg **na máquina de render**.
6. Entregar o MP4 final (o dono traz o arquivo de volta ou informa onde está) e o tempo no `custos.md`.

## Estilo visual
**Fonte única: `guia/ESTILO.md`.** Leia antes de criar qualquer cena. Não repita o conteúdo dele aqui; se algo mudar, mude lá.
- Prioridade (dono, 17/12/2026): o estilo principal é o do vídeo do **Bernabéu**. Do vídeo do TikTok, só informações e detalhes que combinem (régua, lupa, cartões com ícone, mais detalhe nos objetos). Não copiar o mundo de cubos.
- Fundo em 2.5D; 3D de verdade só no foco da cena.
- Se uma decisão visual não estiver no `guia/ESTILO.md`, perguntar ou propor duas opções curtas. Não inventar um estilo novo.
- Não copiar logo, marca nem conteúdo das referências.
- Reconstituição de fato real leva o aviso "Simulação" na tela; todo número de etiqueta é conferido na fonte.
- Passo a passo e regras de jornalismo: `guia/FLUXO.md`. Modelo de roteiro: `guia/EXEMPLO-UBA.md`.
- Nova referência do dono: atualizar `guia/ESTILO.md`.

## Desempenho do 3D (render por software, sem GPU)
- Poucas luzes e sombras em tempo real; preferir sombras e iluminação pré-calculadas quando possível.
- Modelos com poucos polígonos, texturas pequenas, sem pós-processamento pesado em todos os quadros.
- Usar blur/bloom/profundidade de campo só onde o estilo exige.
- Testar o custo de uma cena nova com um still antes de montar o vídeo todo.

## Infraestrutura (máquina de render)
- Specs (CPU, memória, disco), nome, acesso e tempos medidos ficam **só** em `infra.md`, que pode mudar. Não repetir esses números aqui. Sem senha nem chave.
- Versão do `remotion` e de todos os `@remotion/*` **idêntica e sem `^`**.
- Sem GPU: preferir `--gl=angle` (testar `swangle` se falhar), `--concurrency` conforme os núcleos do `infra.md` e swap de 4 GB se faltar memória.
- Tempos de render: só os medidos, registrados no `infra.md`. Sem medição, não estimar.
- Ao terminar um vídeo, apagar da máquina os stills e prévias antigos.
- Plano B: Google Cloud Run (`@remotion/cloudrun`, 8 vCPU, 16 GiB), só se o dono pedir.

## Como se comunicar
- Responder em português do Brasil, direto e sem jargão desnecessário.
- Ao terminar uma tarefa: o que ficou pronto, onde está o arquivo, custo, e o próximo passo.
- Se algo exigir ação do dono (rodar deploy, informar uma variável, aprovar gasto), dizer exatamente o comando ou o passo.

## Estrutura da pasta
```
referencias/      vídeos de referência do estilo
src/              composições e componentes Remotion
src/components/   cenários, personagens, câmera, legendas
saidas/           MP4 finais por versão
guia/             estilo (ESTILO.md), fluxo (FLUXO.md) e exemplo de roteiro
infra.md          máquina de render (servidor, acesso, tempos medidos)
custos.md         registro de tempo (e custo) por render
```
