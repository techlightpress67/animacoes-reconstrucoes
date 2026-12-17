# Projeto: Shorts 3D animados (Remotion + Three.js)

Este arquivo é lido no início de toda sessão nesta pasta. Siga estas regras sempre.

## Objetivo
Produzir vídeos 3D verticais (1080x1920, 30 fps, 30 a 70 s) no estilo das referências que o dono do projeto enviou na pasta `referencias/`. Meta: cerca de 25 vídeos por mês, com 2 a 3 versões de cada um até aprovar.

## Regras inegociáveis
1. **Nunca renderizar no PC do dono.** O computador dele trava. Todo render (prévia, still ou final) roda na **máquina de render** (servidor Linux, 2 vCPU, 8 GB RAM, conta separada do dono; detalhes em `infra.md`). O Claude só cria o roteiro e o código e deixa o projeto pronto com o comando de render; **o dono roda o comando na máquina de render**. Não rode `npx remotion render`, `npx remotion studio` com cena 3D pesada nem ffmpeg pesado no PC do dono. (Decisão do dono em 17/12/2026: substitui o Google Cloud Run. O Cloud Run fica como plano B se a máquina de render for lenta demais.)
2. **Nunca pedir ou guardar credenciais no chat.** Chaves, JSON de service account e `.env` ficam só na máquina do dono. Nunca colocar segredo em arquivo versionado nem repetir valor em resposta. Garantir `.env` e `*.json` de credencial no `.gitignore`.
3. **Controle de tempo e custo.** A máquina de render tem preço fixo, então o controle principal é o tempo. Antes de um render final, informar a estimativa de duração. Depois de cada render, o dono informa (ou o Claude registra) em `custos.md`: data, vídeo, versão, tipo (still, prévia, final) e tempo real. Se o dono informar o custo mensal da máquina, registrar também.
4. **Nada de renders em loop ou em lote sem aprovação.** Com 2 vCPU, rodar **um render por vez**, salvo pedido explícito.
5. Versões sempre novas: `video-01-v1.mp4`, `video-01-v2.mp4`. Nunca sobrescrever uma versão aprovada.

## Fluxo de cada vídeo
1. **Briefing:** roteiro curto, duração, cenas, personagens. Confirmar com o dono antes de codar.
2. **Montagem:** criar a composição em `src/` reutilizando componentes de `src/components/` (cenários, personagens, câmera, legendas).
3. **Conferir barato (na máquina de render):**
   - *Stills* de quadros-chave de cada cena (`npx remotion still`).
   - *Prévia* curta em 540p e 15 fps, só da cena em revisão.
   - Um still de cena 3D nova serve também para medir o tempo por quadro.
4. **Mostrar ao dono** e ajustar. Repetir o passo 3 até aprovar.
5. **Render final** em 1080x1920, 30 fps, na máquina de render, com `--concurrency=2`. Se ficar longo, dividir em trechos por faixa de quadros (`--frames`), renderizar um por vez e juntar com ffmpeg **na máquina de render**.
6. Entregar o MP4 final (o dono traz o arquivo de volta ou informa onde está) e o tempo no `custos.md`.

## Estilo visual
- A fonte da verdade do estilo é a pasta `referencias/`. Antes de criar o primeiro vídeo, estudar todas as referências e escrever em `ESTILO.md`: paleta, tipo de personagem, câmera, ritmo de cortes, iluminação, textura, fonte das legendas, música e efeitos.
- Se uma decisão visual não estiver em `ESTILO.md`, perguntar ou propor duas opções curtas. Não inventar um estilo novo.

## Estilo de referência (analisado em 16/12/2026)
**Guia completo em `guia/` (ESTILO.md, FLUXO.md, EXEMPLO-UBA.md). Em caso de diferença, vale o `guia/ESTILO.md`.**
**Prioridade (dono, 17/12/2026): o estilo principal é o do vídeo do Bernabéu (Ref. A). Da Ref. B, aproveitar só informações e detalhes que funcionem junto com A (régua, lupa, cartões com ícone, mais detalhe nos objetos). Não copiar o mundo de cubos.**
Dois vídeos de base. Copiar a linguagem visual; não copiar marca, logo nem conteúdo deles.
- **Ref. A, "06_Estadio_Bernabeu.mp4"** (vídeo do dono): 1080x1920, 30 fps, ~109 s, áudio AAC estéreo. Explainer de obra/arquitetura.
- **Ref. B, vídeo do TikTok "Estádio de 1 milhão"**: 576x1024, 30 fps, ~120 s. Comparação de escala em estilo voxel. Tem um logo de canal no canto superior direito: não reproduzir.
- Áudio (música, locução, efeitos) não foi analisado, só a imagem. Pedir ao dono o que ele quer.

### Traços comuns (valem para os dois)
- 3D **low-poly, cores chapadas**, sem textura realista, sem pós-processamento. Aspecto de brinquedo/maquete, limpo e colorido.
- **Câmera aérea inclinada** (3/4, vista de drone) que gira devagar ao redor do objeto. Um objeto grande por cena.
- Mudança de escala como recurso: zoom do conjunto até o detalhe (pessoa, lâmina, degrau) e de volta.
- Cena troca a cada **3 a 6 s**, com corte seco ou zoom contínuo. Sem transição decorativa.
- **Legenda palavra por palavra**, sincronizada com a locução, sempre no terço inferior, em fonte grossa e arredondada. Uma ou duas palavras por vez.
- **Etiquetas flutuantes** com a informação-chave da cena (data, número, medida, nome da etapa). Uma ideia por tela.
- Narrativa de números e comparações: cada cena entrega um dado concreto.
- Fundo claro ou céu azul limpo, fim de vídeo com chamada para seguir/curtir/comentar.

### Ref. A: arquitetura e obra (céu azul, cidade ao redor)
- Cenário: estádio azul e cinza, gramado verde listrado, entorno com prédios de tijolo, árvores redondas verdes, ruas, guindastes, céu azul com neblina clara no horizonte.
- **Legenda**: caixa alta, branco com contorno preto grosso, **uma palavra-chave em amarelo** (#FFC933 aprox.). 2 linhas no máximo, centralizada, a ~20% da borda de baixo.
- **Etiquetas no topo** (caixas de cantos arredondados, contorno escuro): 
  - amarela = título da etapa ("1 · O ESQUELETO", "ANOS 90");
  - branca = dado ("2 TRELIÇAS · 177 m", "PANDEMIA");
  - vermelha = problema ("PROBLEMA: ..."); verde = solução ("SOLUÇÃO: ...").
  Empilhadas no centro, de cima para baixo, até 3 por cena.
- Cotas desenhadas na cena (linha amarela vertical com "44 m", "22 m") para mostrar altura.
- Estrutura em capítulos numerados (1 a 8) que seguem a ordem real da obra. Dá para usar o mesmo molde em qualquer construção.
- Cortes de seção (corte transversal mostrando o subterrâneo) para explicar o que está escondido.
- Encerramento: fundo da cena escurecido, título do assunto e pergunta ao público ("Qual estádio você quer ver agora?"), "SEGUE · CURTE · COMENTA" e @ do perfil. Cuidado: no quadro final o título e a pergunta ficaram sobrepostos; evitar.

### Ref. B: escala e comparação (estilo voxel)
- Cenário: **ilha octogonal flutuante** em blocos (grama verde, borda de terra marrom, peças soltas caindo), fundo **cinza-claro quase branco**, luz suave e sombra leve. Mundo todo feito de cubos.
- Personagens: bonecos de cubo minúsculos, cores vivas (vermelho, azul, amarelo, verde), em multidão, formando faixas de cor nas arquibancadas.
- **Legenda**: minúscula, branca com contorno escuro grosso, fonte arredondada e gorda, **uma palavra por vez, centralizada no meio da tela**.
- **Etiquetas** em cartões brancos arredondados com sombra e ícone: vermelho ("2x por segundo"), verde ("1.500 campos"), azul ("Estacionamento"), cinza-escuro ("Estádio de 1 milhão"). Ícones simples (pessoas, ondas, bandeira de estacionamento).
- Câmera: parte da visão ampla da ilha, mergulha num detalhe e volta; usa **lupa em círculo** (inserto redondo) para mostrar pessoas de perto.
- Régua e comparação de tamanho com uma linha azul esticada no cenário (metro, largura).
- Recursos de animação: peças que surgem, giram e caem; multidão que se enche; onda se movendo pelas arquibancadas.

### Como aplicar nos nossos vídeos
- **Decisão do dono (16/12/2026, ajustada em 17/12): base no Bernabéu, com detalhes da Ref. B.** Nem tudo precisa ser cubo/voxel. Pegar de A: legenda com palavra em destaque, etiquetas coloridas (etapa, dado, problema, solução), cotas e capítulos. Pegar de B: comparação de escala, lupa, régua, ícones nos cartões, animação de peças.
- **Fundo em 2.5D** (camadas planas com parallax, ilustração simples, profundidade falsa) para disfarçar e reduzir custo de render. **3D de verdade só no foco principal** do vídeo (o objeto ou personagem que a cena explica). Cenário de cidade, céu e entorno não precisam ser modelos 3D.
- Paleta: fundo claro e limpo ou céu azul suave, foco com cores vivas e contraste. Manter a mesma paleta no vídeo todo. Cores de apoio vindas das referências: amarelo de destaque, vermelho (problema), verde (solução), verde grama, terra marrom.
- Em reconstituição de fato real, manter o aviso **"Simulação"** na tela, como pede o CLAUDE.md da pasta principal.
- Confirmar cada número e data das etiquetas na fonte antes de entrar no vídeo.
- Atualizar `ESTILO.md` com este resumo quando o dono enviar mais referências.

## Desempenho do 3D (render por software, sem GPU)
- Poucas luzes e sombras em tempo real; preferir sombras e iluminação pré-calculadas quando possível.
- Modelos com poucos polígonos, texturas pequenas, sem pós-processamento pesado em todos os quadros.
- Usar blur/bloom/profundidade de campo só onde o estilo exige.
- Testar o custo de uma cena nova com um still antes de montar o vídeo todo.

## Infraestrutura (máquina de render)
- Servidor Linux, 2 vCPU, 8 GB RAM, conta própria só para render. Nome, endereço e como o projeto chega lá ficam em `infra.md` (sem senha nem chave).
- Versão do `remotion` e de todos os `@remotion/*` **idêntica e sem `^`**.
- Por ser sem GPU e com 2 vCPU: usar `--concurrency=2`, preferir `--gl=angle` (testar `swangle` se falhar) e criar swap de 4 GB se faltar memória.
- Tempos de render ainda **não medidos**. Estimativa (não confirmada): 1 a 3 s por quadro de cena 3D. Atualizar em `infra.md` depois do primeiro still de teste.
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
ESTILO.md         guia de estilo extraído das referências
infra.md          máquina de render (servidor, acesso, tempos medidos)
custos.md         registro de tempo (e custo) por render
```
