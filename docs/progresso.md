# Progresso

**Agora:** versão 1.0.0 publicada em https://trocacao-ecru.vercel.app, com o código em https://github.com/dryelleebelin/trocacao. Falta a revisão das regras pelo treinador.

Portão de toda etapa: tipos, lint, testes e build sem erro; comparação visual com `referencia/`; commits feitos; branch unida à `main` com `--no-ff`; este arquivo atualizado.

## Etapas

### 0. Preparação

- [x] Pasta conferida, vazia
- [x] Protótipo gravado em `referencia/prototipo.html`
- [x] Protótipo usado no navegador, com capturas em 1280 × 900 e 390 × 800
- [x] `docs/especificacao.md`, `docs/progresso.md` e `CLAUDE.md`
- [x] Plano aprovado em 29/12/2026
- [x] `chore: adiciona protótipo de referência e especificação`

### 1. Base do projeto

- [x] `chore: cria projeto React com TypeScript estrito`
- [x] `test: configura Vitest e Playwright`
- [x] `ci: verifica tipos, lint, testes e build`
- [x] Portão

### 2. Regras do combo

- [x] `feat: identifica travas no fluxo do combo`
- [x] `feat: arruma golpes do mesmo lado`
- [x] `feat: completa pausas do combo`
- [x] `test: verifica propriedades do fluxo`
- [x] Portão

### 3. Áudio

- [x] `feat: agenda sons pelo relógio de áudio`
- [x] `feat: sintetiza as oito armas`
- [x] `test: mede precisão do ritmo`
- [x] Portão extra: 2 minutos a 160 batidas, em segundo plano e com o processador ocupado
- [x] Portão

### 4. Compor

- [x] `feat: cria grade de oito tempos`
- [x] `feat: anima lutador no ritmo`
- [x] `feat: mostra e corrige travas`
- [x] `feat: desfaz e refaz mudanças`
- [x] `fix(a11y): navega na grade pelas setas`
- [x] Portão extra: fidelidade à referência em 1280 e 390 px
- [x] Portão

### 5. Guardar e compartilhar

- [x] `feat: guarda combos no aparelho`
- [x] `feat: compartilha combo por link`
- [x] `test: valida códigos inválidos e antigos`
- [x] Portão

### 6. Treinar

- [x] `feat: controla rounds e descanso`
- [x] `feat: cria tela de treino`
- [x] `feat: mantém tela acesa no treino`
- [x] Portão

### 7. Sem internet

- [x] `feat: instala e funciona sem internet`
- [x] `feat: avisa sobre versão nova`
- [x] `test: cobre uso offline`
- [x] Portão

### 8. Refinamento

- [x] Todos os estados com desenho próprio
- [x] `fix(a11y): ...`
- [x] `perf: ...`
- [x] `feat: adiciona imagem de compartilhamento`
- [x] Revisão dos textos
- [x] Revisão crítica do visual, com antes e depois
- [x] Portão

### 9. Publicação

- [x] `docs: escreve README com decisões e limites`, com vídeo curto ou GIF
- [x] Deploy na Vercel e teste no endereço público: https://trocacao-ecru.vercel.app
- [x] `chore: prepara versão 1.0.0`
- [x] Marca `v1.0.0`, com o CI verde
- [x] Relatório final e roteiro de 5 minutos para o celular
- [x] Portão

## Depende da Dryelle

- [x] Criar o repositório vazio no GitHub e passar o endereço
- [x] Criar o projeto na Vercel
- [ ] Revisar as regras de fluxo com o treinador
- [x] Testar som, instalação e treino em um celular de verdade: a Dryelle seguiu `docs/roteiro-celular.md` e tudo passou, em 30/12/2026

## Critérios de conclusão

A prova de cada um entra ao lado quando existir.

**Funcionalidade**

- [x] Montar, tocar, arrumar, completar, desfazer, guardar, compartilhar e treinar no endereço público. **Prova:** `E2E_URL=https://trocacao-ecru.vercel.app npx playwright test`, nos três navegadores, em 30/12/2026
- [x] Valores da seção 4 exatos. **Prova:** `npm test`, em `src/domain/combo/`
- [x] Som sem atraso acumulado em 2 minutos, até 5 ms, com registro por navegador. **Prova:** `npm run test:audio`, 0 de 320 tempos perdidos e até 0,02 ms. Página livre e ocupada refeitas em 30/12/2026; com a aba oculta, vale a medição da etapa 3. Sem medição: Firefox com a aba oculta e Safari
- [x] Treino completo termina no tempo certo, mesmo com pausas. **Prova:** round real de 1 minuto com pausa de 5 s, 5 ms de desvio; `e2e/train.spec.ts`
- [x] Tudo funciona em modo avião depois da primeira visita. **Prova:** conferido pela Dryelle em um celular, em 30/12/2026. `e2e/offline.spec.ts` passa nos três navegadores, com o servidor derrubado, e o endereço público funciona com a rede cortada em Chromium e Firefox
- [x] Sem áudio, armazenamento ou Wake Lock, o resto funciona. **Prova:** `e2e/access.spec.ts`, `library.spec.ts` e `wake-lock.spec.ts`

**Desempenho**

- [x] Lighthouse no celular: desempenho 95+, acessibilidade 100, boas práticas 95+, SEO 95+. **Prova:** 100 nas quatro notas em Compor, Treinar e Combos, no PageSpeed Insights, em 30/12/2026. Medido de um computador ocupado, o desempenho de Compor variou de 72 a 99
- [x] Animação a 60 quadros por segundo. **Prova:** 60 em 1280 e 1920 px e com o processador 6 vezes mais lento
- [x] JavaScript inicial de até 120 KB comprimido. **Prova:** 90 KB com gzip, no `npm run build`

**Qualidade visual**

- [x] Fidelidade à referência em 1280 e 390 px. **Prova:** comparação lado a lado, com as diferenças explicadas abaixo
- [x] Todos os estados com desenho próprio. **Prova:** `e2e/states.spec.ts` e `library.spec.ts`
- [x] Ícone, título, descrição e imagem de compartilhamento próprios. **Prova:** `e2e/states.spec.ts` e o HTML público, que cita a `og.png` com o endereço completo

**Responsividade**

- [x] Sem rolagem horizontal nem texto cortado nas sete larguras e com zoom de 200%. **Prova:** `expectNoHorizontalScroll` em todas as telas e `e2e/states.spec.ts`

**Acessibilidade**

- [x] Tudo pelo teclado, com foco visível e ordem lógica. **Prova:** `e2e/keyboard.spec.ts` e `compose.spec.ts`, em Chromium e Firefox
- [x] Zero violação do axe. **Prova:** todas as telas e estados principais, nos três navegadores
- [x] Contraste de 4,5:1 e 3:1, e nada só pela cor. **Prova:** texto, casas, controles e foco em `e2e/contrast.spec.ts`. **Exceção aceita em 30/12/2026:** a silhueta do lutador, de 2,0 a 4,2:1, porque a grade e o texto dizem o mesmo
- [x] Mudanças anunciadas e movimento reduzido respeitado. **Prova:** `e2e/access.spec.ts`

**Código e testes**

- [x] TypeScript estrito, sem código morto e sem aviso no console. **Prova:** `tsc -b`, `knip` e o console conferido em todo teste de navegador
- [x] Regras com 90% de linhas cobertas ou mais. **Prova:** `npm run test:coverage`
- [x] Playwright em Chromium, Firefox e WebKit, computador e celular. **Prova:** 314 passam em 30/12/2026, e 28 são pulados com o motivo escrito
- [x] GitHub Actions verde. **Prova:** 8 trabalhos verdes em 30/12/2026, em https://github.com/dryelleebelin/trocacao/actions/runs/52800228753, no commit da `v1.0.0`

**Entrega**

- [x] No ar na Vercel, testado no endereço público. **Prova:** https://trocacao-ecru.vercel.app, com os cabeçalhos de segurança e 404 em endereço que não existe
- [x] README completo. **Prova:** `README.md`
- [x] Nenhum segredo no histórico do Git. **Prova:** busca por chaves, senhas e arquivos `.env` em todos os commits

## O que o protótipo faz (medido em 29/12/2026)

- Inicial: trava só no tempo 5. Arrumar: 7 golpes, 5 armas. Completar: cotovelo direito no tempo 6, 8 golpes, 6 armas. Os valores batem com a especificação.
- Defeito fora da lista original: "Completar" desiste na primeira pausa sem saída e deixa vazias as seguintes, mesmo as que têm solução. Exemplo: jab, pausa, direto, chute esquerdo, direto, chute esquerdo, direto, pausa. O tempo 8 aceitaria um golpe esquerdo e fica vazio.
- Defeito fora da lista original: botão desativado tem a mesma aparência do ativo.
- Contraste: casas vazias em 1,43:1 e 1,18:1; texto na faixa mais clara do gradiente em 4,17:1.

## Versões conferidas em 29/12/2026

react 19.3.1, vite 8.4.6, @vitejs/plugin-react 6.4.0, typescript 6.0.3, typescript-eslint 8.79.0 (aceita TypeScript abaixo de 6.1), eslint 10.17.0, vitest 5.1.2, fast-check 5.0.1, @playwright/test 1.66.1, @axe-core/playwright 4.14.1, vite-plugin-pwa 2.0.0 (aceita Vite 8), idb 8.0.4, @fontsource-variable/anybody 6.0.1. Node 24.19.0.

`eslint-plugin-jsx-a11y` 6.10.2 ainda não aceita ESLint 10. Fica de fora, e o axe cobre a acessibilidade nas telas reais.

## Precisão do ritmo (medida em 29/12/2026)

Dois minutos a 160 batidas, 320 tempos, no Windows 11. "Folga" é a menor antecedência com que um som foi agendado: enquanto for positiva, ele sai na hora certa.

| Navegador | Condição                         | Tempos perdidos | Maior diferença | Folga  |
| --------- | -------------------------------- | --------------- | --------------- | ------ |
| Chromium  | página livre                     | 0               | 0,02 ms         | 84 ms  |
| Chromium  | processador ocupado              | 0               | 0 ms            | 155 ms |
| Chromium  | aba oculta                       | 0               | 0 ms            | 475 ms |
| Chromium  | aba oculta e processador ocupado | 0               | 0 ms            | 475 ms |
| Firefox   | página livre                     | 0               | 0 ms            | 70 ms  |
| Firefox   | processador ocupado              | 0               | 0 ms            | 147 ms |

- Com a aba oculta, um temporizador de 1 s da página chegou a esperar 58 s no Chromium. O ritmo não sente, porque quem marca o tempo é um Web Worker.
- **Não medido:** Firefox com a aba oculta, porque o Firefox do Playwright mantém toda página visível. WebKit, porque a versão do Playwright para Windows vem sem Web Audio. O Safari de verdade fica para o teste no celular.
- Na primeira medição, uma parada de mais de 100 ms engoliu 1 tempo em 320. Por isso a janela cresce quando os tiques atrasam.
- O timbre foi conferido por números (volume, brilho, duração e lado). Ninguém ouviu ainda.

## Tela Compor e a referência (29/12/2026)

Lado a lado em 1280 × 900 e 390 × 800: mesma composição, cores, fontes e medidas. O que mudou e por quê:

- **Números dos tempos** no alto da grade: o título fala em "tempo 5", e sem eles era preciso contar casas.
- **Contorno das casas vazias**: leva o limite delas de 1,2:1 a 3,3:1.
- **Barra no lado que bate e × na trava**: a informação não depende só da cor.
- **Véu escuro atrás do texto**, só na faixa clara do cetim: de 4,17:1 para pelo menos 4,5:1, medido pixel a pixel em sete larguras.
- **"Tocar" fixo embaixo no celular**: fica sempre ao alcance do polegar.
- **Faixa abaixo da grade** para base, metrônomo, contagem e volume, que o protótipo não tinha.
- **O golpe começa antes da batida** e chega esticado junto com o som. No protótipo, ele saía na batida e chegava atrasado.

## Sem internet (30/12/2026)

- O teste derruba o servidor de verdade, em vez de simular: depois da primeira visita, compor, guardar, abrir link e treinar funcionam nos três navegadores.
- Defeito achado pelo teste: na sessão da primeira visita, a versão nova entrava e recarregava a página sem perguntar. Corrigido com `clientsClaim`.
- `npm audit` aponta 4 avisos moderados em `glob` e `minimatch`, que vêm do `workbox-build`. Só rodam no build, com caminhos do próprio projeto, e não vão para o navegador.

## Refinamento (30/12/2026)

Antes e depois em `docs/visual/antes-e-depois.png`. O que a revisão crítica achou e o que mudou:

| Problema                                                                   | Correção                                                       |
| -------------------------------------------------------------------------- | -------------------------------------------------------------- |
| A barra do lado parecia um cursor de texto                                 | A casa arredonda do lado que bate                              |
| Toda miniatura de combo sem trava era igual                                | A altura da marca agora diz o golpe                            |
| Metade da tela vazia em monitor alto, sobretudo em Treinar                 | Lutador e grade crescem com a altura; o treino virou uma linha |
| Botões de mais e menos soltos e em ordem estranha                          | Lado a lado, com contorno e 52 px                              |
| O cabeçalho pulava ao trocar de tela                                       | Fica fixo no alto em todas                                     |
| Treinar mostrava o nome sugerido, e não o do combo guardado                | Espera os combos guardados abrirem                             |
| O nome sugerido ao guardar emendava com o que a pessoa digitava            | Vem selecionado                                                |
| Golpe de nome longo cortado no treino com a tela baixa                     | A letra acompanha a largura                                    |
| Contorno de foco escuro nos botões claros, e cortado pela grade no celular | Creme em toda parte, com espaço para aparecer inteiro          |
| "Completar" não dizia ao leitor de tela qual golpe entrou                  | O anúncio diz o tempo e o golpe                                |

Desempenho, em servidor local com compressão. O número que vale é o do endereço público, na etapa 9.

- Lighthouse no celular: desempenho com mediana 97 em cinco medições de Compor (90 a 98); 100 em acessibilidade, boas práticas e SEO em Compor, Treinar e Combos.
- Animação: 60 quadros por segundo em 1280 e 1920 px e também no celular simulado com o processador 6 vezes mais lento, sem quadro acima de 34 ms.
- JavaScript inicial: 90 KB com gzip.
