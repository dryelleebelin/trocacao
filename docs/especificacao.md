# Especificação do Trocação

Seções 2 a 6 e 10 do pedido original, já aprovadas. A numeração foi mantida. As citações ao "anexo" se referem a `referencia/prototipo.html`.

As interpretações feitas durante o projeto ficam no fim, em "Registro de interpretações", separadas do texto aprovado.

## 2. Objetivo e conceito

**O problema:** quem treina decora combos soltos, sem perceber quando dois golpes seguidos quebram o giro do corpo.

**O produto:** uma bateria eletrônica em que os instrumentos são as oito armas do Muay Thai: punhos, cotovelos, joelhos e canelas dos dois lados. A pessoa monta uma sequência de oito tempos, ouve o ritmo, vê um lutador executar e descobre onde o corpo trava. O site também corrige o combo e serve de cronômetro para treinar.

**O que o projeto prova:** áudio no tempo certo, animação em Canvas, regras de um assunto que domino e um aplicativo que funciona sem internet.

**Público:** praticantes de Muay Thai, do segundo mês de treino em diante. Não substitui treinador.

**Nome:** Trocação. É como se chama a luta em pé, golpe contra golpe, e também o que o app faz ao trocar o golpe que trava pelo do outro lado. Na tela, escreva sempre com acento. Em endereço, pacote e repositório, use `trocacao`. Deixe nome e textos da marca em um único arquivo (`src/config/brand.ts`).

**Projetos parecidos, para citar no README:** KLINCH (https://klinch.club/) também usa uma grade de batidas para golpes, e FightFlow (https://fightflow.app/) trabalha com combos. O diferencial aqui é mostrar onde o corpo trava e corrigir.

## 3. Design e experiência

**Referência:** o protótipo do anexo. A versão navegável fica em https://claude.ai/artifact/T6h6ScP4iyidofw5nbeR4X#trocacao (link privado, só abre na minha conta; o anexo basta).

**Conceito visual:** o cetim vermelho do short de luta, letras largas e um lutador em silhueta. Forte, sem parecer jogo nem aplicativo genérico de academia.

| Uso | Cor |
|---|---|
| Fundo | gradiente a 105° com `#a50d15`, `#d81f22`, `#b81018`, `#e2302b`, `#b30f17` e `#c4121a` |
| Texto | `#fff6e6` |
| Lado esquerdo do corpo | `#ffd45c` |
| Lado direito do corpo | `#fff6e6` |
| Grade | fundo `#7c080e`, casas `#a5141c` e `#8f0f16` |
| Texto sobre amarelo | `#4b0508` |
| Aviso de trava | contorno interno `#1b0203`, 5 px |
| Lutador | pele `#2a0406`, membros de trás `#4a080c`, short `#ffd45c`, luvas `#fff6e6` |

**Tipografia:** Anybody para tudo, usando a largura como expressão: 150% na marca, 125% no título e 100% ou menos na grade. O título usa `clamp(28px, 3.4vw, 46px)`, entrelinha 1,02 e reserva duas linhas.

**Layout no computador:** em cima, resposta e controles à esquerda e lutador à direita. Embaixo, a grade de 8 armas por 8 tempos, na largura toda. O título é sempre a resposta, como "O corpo trava no tempo 5".

**No celular (abaixo de 820 px):** lutador, resposta, controles e grade, nessa ordem. As oito colunas cabem sem rolagem lateral em 360 px, com casas de pelo menos 40 px de altura. "Tocar" fica sempre ao alcance do polegar.

**Movimento**
- O golpe sai rápido, segura um instante e volta para a guarda, com um rastro na cor do lado. As poses e a curva estão no anexo.
- A casa do tempo atual acende junto com o som, não antes nem depois.
- Ao arrumar o combo, os golpes trocados se movem para a nova linha, para a pessoa ver o que mudou.
- Com movimento reduzido, o lutador troca de pose sem transição, e o som continua.

**Telas**
1. **Compor** (`/`): a tela do protótipo, já com um combo que trava.
2. **Treinar**: contagem de rounds em letras enormes, legível a três metros, com o próximo golpe e o lutador.
3. **Meus combos**: guardados no aparelho, com nome, busca, duplicar e apagar com desfazer.
4. **Combo recebido por link**: abre pronto para tocar, com a opção de guardar.

**Defeitos do protótipo que você deve corrigir**
- O ritmo é contado pelo desenho da tela, então o som atrasa quando a página pesa ou fica em segundo plano. Veja a seção 4.
- As casas vazias quase somem no fundo da grade (contraste perto de 1,4:1). Aumente até 3:1 sem perder o vermelho.
- Na faixa mais clara do gradiente, o texto fica abaixo do contraste mínimo (4,2:1). Escureça a faixa atrás do texto.
- O lado do golpe e a trava dependem só da cor. Some uma forma ou um sinal.
- "Completar" pode deixar um tempo vazio sem explicar. Diga que ali só cabe uma pausa.

**Para não parecer template nem feito por IA, evite:**
- rótulos em caixa alta espaçada acima dos títulos, numeração 01/02/03 decorativa e uma palavra do título em outra cor;
- fileiras de cards iguais com a mesma borda e a mesma sombra, vidro fosco, gradiente roxo e brilho neon;
- emoji como ícone, seta em texto de botão, fonte monoespaçada em rótulo e frases de efeito vazias;
- elementos surgindo de baixo para cima em toda seção. O movimento responde a uma ação ou explica uma mudança.

**Responsividade:** desenhe de verdade para 360, 390, 768, 1024, 1280, 1440 e 1920 px. Nada pode alargar a página. Alvos de toque com pelo menos 44 px e campos com texto de 16 px ou mais.

## 4. Funcionalidades e regras

### As oito armas

| Arma | Lado | Frequência | Arma | Lado | Frequência |
|---|---|---|---|---|---|
| Jab | esquerdo | 620 Hz | Direto | direito | 470 Hz |
| Cotovelo esquerdo | esquerdo | 900 Hz | Cotovelo direito | direito | 820 Hz |
| Joelho esquerdo | esquerdo | 190 Hz | Joelho direito | direito | 165 Hz |
| Chute esquerdo | esquerdo | 120 Hz | Chute direito | direito | 95 Hz |

Isso vale para a base ortodoxa. Ofereça a base canhota, que espelha os lados, o som e o lutador. Um golpe por tempo.

### Regra do fluxo (funções puras)
- **Trava:** dois golpes do mesmo lado em tempos vizinhos, porque o segundo não aproveita o giro do quadril. Jab depois de jab é permitido. Uma pausa entre os dois resolve.
- **Volta do combo:** como a sequência se repete, avalie também do tempo 8 para o 1. Mostre como observação, separada das travas.
- **Arrumar:** percorre do tempo 2 ao 8 e troca o golpe que trava pelo equivalente do outro lado. Depois disso não sobra nenhuma trava.
- **Completar:** preenche as pausas com a arma menos usada que não crie trava com os vizinhos. Se não houver, mantém a pausa e explica.
- **Desfazer e refazer** para toda mudança, inclusive arrumar e limpar.

A regra é uma simplificação minha e ainda será revisada pelo meu treinador. Deixe-a em um só lugar, fácil de ajustar, e avise na interface que é uma orientação.

**Valores que os testes precisam provar**
- Combo inicial: jab, direto, chute esquerdo, direto, joelho direito, pausa, jab, chute direito. Trava só no tempo 5.
- Arrumar troca o tempo 5 para joelho esquerdo. Ficam 7 golpes, 5 armas diferentes e nenhuma trava.
- Completar põe o cotovelo direito no tempo 6. Ficam 8 golpes e nenhuma trava.
- Pausa entre um golpe esquerdo e um direito: "Completar" mantém a pausa.
- Com `fast-check`: arrumar nunca deixa trava, nunca muda a quantidade de golpes e, aplicado duas vezes, dá o mesmo resultado.

### Áudio no tempo certo
- O relógio é o `AudioContext.currentTime`. Um temporizador curto, dentro de um Web Worker, agenda os sons dos próximos 100 ms. A animação só lê esse relógio.
- Mudar o ritmo com a música tocando não pula nem repete tempo.
- Sons sintetizados, sem arquivos: tom que cai rápido, mais um estalo de ruído, com leve abertura para o lado do golpe. Parta dos valores do anexo e melhore o timbre para lembrar luva, cotovelo, joelho e canela na manopla.
- Metrônomo opcional, volume, e contagem de quatro tempos antes de começar.
- Crie o áudio só depois do primeiro toque, como os navegadores exigem. Trate interrupção por ligação e troca de fone.
- Ritmo de 50 a 160 batidas por minuto, com 96 de início, régua, botões de mais e menos e "bater o ritmo" com o dedo.

### Treino por rounds
- Rounds de 1 a 12, com 1 a 5 minutos de luta e 30 segundos a 2 minutos de descanso. Início com 5 rounds de 3 minutos e 1 de descanso.
- Sino de início e fim, aviso nos últimos 10 segundos, pausa e pular.
- Tela acesa durante o treino, quando o aparelho permitir (Wake Lock). O tempo restante vem do relógio, então continua certo se a tela apagar.
- Ao terminar, um resumo com rounds, tempo e golpes tocados.

### Link sem cadastro e sem servidor
- O combo inteiro vai no endereço, em um código curto e com versão: golpes, ritmo e base. Exemplo de formato: `?c=1` seguido de um caractere por tempo e do ritmo.
- Código inválido, cortado ou de versão futura abre o combo inicial com um aviso. Teste ida e volta com `fast-check`.
- Botão de compartilhar do aparelho e, onde não existir, copiar o link.

### Sem internet
Instalável no celular, com ícones próprios, e tudo funciona offline depois da primeira visita. Quando sair versão nova, avise e deixe a pessoa escolher a hora de atualizar, nunca no meio de um round.

## 5. Tecnologias

| Escolha | Por quê |
|---|---|
| React 19 e Vite 8 | O aplicativo inteiro roda no aparelho. Next.js não traria ganho |
| TypeScript 6.0 estrito | O 7.x ainda não é aceito por `typescript-eslint` |
| Web Audio API | Precisão de som que temporizador comum não dá |
| Canvas 2D | Um lutador articulado, leve e sem biblioteca |
| `vite-plugin-pwa` 2 | Instalação e uso sem internet, com aviso de versão nova |
| IndexedDB, com `idb` | Combos guardados no aparelho, com formato versionado |
| `useReducer` com histórico | Desfazer e refazer previsíveis, sem biblioteca de estado |
| CSS Modules com variáveis | O visual é próprio, e uma biblioteca de componentes atrapalharia |
| Vitest, `fast-check`, Playwright, axe, GitHub Actions e Vercel | Regras, fluxo real, acessibilidade, verificação e publicação |

**Sem back-end, de propósito.** O link carrega o combo e os dados ficam no aparelho. Explique essa decisão no README: menos custo, mais privacidade e uso sem internet. Meus outros projetos já mostram back-end.

Conferi versões e compatibilidade em 28/12/2026. Confirme de novo ao instalar e fixe as versões exatas.

## 6. Arquitetura e dados

```
src/config/brand.ts    nome e textos da marca
src/domain/combo/      armas, fluxo, arrumar, completar e código do link
src/domain/rounds/     máquina de estados do treino
src/audio/             relógio, agendador e sons
src/fighter/           poses, interpolação e desenho
src/storage/           combos no aparelho e migrações
src/features/          compor, treinar, meus combos, compartilhar
```

O domínio não importa React, áudio nem navegador. Áudio e lutador recebem o combo pronto e não conhecem a regra de fluxo. Proteja isso com uma regra de lint.

```ts
type Weapon = "jab" | "cross" | "elbowL" | "elbowR" | "kneeL" | "kneeR" | "kickL" | "kickR"
type Combo = { steps: (Weapon | null)[]; bpm: number; stance: "orthodox" | "southpaw" }  // 8 tempos
analyze(combo): { blocks: number[]; wrapNotice: boolean; hits: number; variety: number }
fixFlow(combo): Combo
completeCombo(combo): { combo: Combo; keptRests: number[] }
encodeCombo(combo): string
decodeCombo(code): { ok: true; combo: Combo } | { ok: false; reason: string }
```

`elbowL` e semelhantes são os lados reais do corpo. Na base canhota, o jab sai do lado direito.

## 10. Critérios de conclusão

**Funcionalidade**
- [ ] Montar, tocar, arrumar, completar, desfazer, guardar, compartilhar e treinar funcionam no endereço público.
- [ ] Os valores da seção 4 batem exatamente.
- [ ] O som não acumula atraso em 2 minutos: diferença de até 5 ms entre o previsto e o agendado, inclusive com a aba em segundo plano, se o navegador permitir. Registre o que cada navegador fez.
- [ ] Um treino completo termina no tempo certo, mesmo com pausas.
- [ ] Depois da primeira visita, tudo funciona em modo avião.
- [ ] Sem permissão de áudio, sem armazenamento ou sem Wake Lock, o resto continua funcionando.

**Desempenho**
- [ ] Lighthouse no celular, no endereço público: desempenho 95+, acessibilidade 100, boas práticas 95+ e SEO 95+.
- [ ] Animação a 60 quadros por segundo em computador comum e fluida em celular simples.
- [ ] JavaScript inicial de até 120 KB comprimido.

**Qualidade visual**
- [ ] Lado a lado com a referência, em 1280 e 390 px, a composição, as cores, as fontes e o ritmo são os mesmos, ou melhores por um motivo que você explicou.
- [ ] Todos os estados têm desenho próprio: vazio, carregando, erro, sucesso, foco, desativado, página não encontrada e erro do servidor.
- [ ] Ícone do site, título, descrição e imagem de compartilhamento próprios.

**Responsividade**
- [ ] Sem rolagem horizontal nem texto cortado em 360, 390, 768, 1024, 1280, 1440 e 1920 px, e com zoom de 200%.

**Acessibilidade (WCAG 2.2 AA)**
- [ ] Tudo funciona só com o teclado, com foco visível e ordem lógica.
- [ ] Zero violação do axe em todas as telas e estados principais.
- [ ] Textos com contraste de 4,5:1, e controles e gráficos com 3:1. Nenhuma informação depende só da cor.
- [ ] Mudanças importantes são anunciadas ao leitor de tela, e `prefers-reduced-motion` é respeitado.

**Código e testes**
- [ ] TypeScript em modo estrito, sem `any` sem justificativa, sem dependência ou código morto e sem aviso no console.
- [ ] Regras de negócio com pelo menos 90% de linhas cobertas, e os valores da seção 4 conferidos em teste.
- [ ] Playwright passa em Chromium, Firefox e WebKit, em tamanho de computador e de celular.
- [ ] GitHub Actions roda tipos, lint, testes e build a cada envio, e está verde.

**Entrega**
- [ ] No ar na Vercel, com o fluxo principal testado no endereço público.
- [ ] README com captura, link, o problema, as decisões técnicas e o que foi descartado, um diagrama simples, como rodar, como testar, limites conhecidos e projetos parecidos. Não diga que a ideia é inédita.
- [ ] Nenhum segredo no histórico do Git.

**Relatório final:** uma tabela com cada critério, a prova (comando, número ou captura) e o que ficou sem verificar. Só diga que está concluído se todos tiverem prova. O teste em celular real é meu: me passe um roteiro de 5 minutos.

## Registro de interpretações

Pontos em que o texto aprovado admite mais de uma leitura. Aprovados com o plano em 29/12/2026.

1. **Jab, pausa, direto.** Pôr outro jab na pausa não criaria trava, porque jab depois de jab é permitido. Mas os valores de teste dizem que "Completar" mantém a pausa entre um golpe esquerdo e um direito. Vale o valor de teste: a exceção do jab serve para analisar, e "Completar" não a usa para preencher.
2. **Largura das casas no celular.** Oito colunas de 44 px mais os nomes das armas não cabem em 360 px. As casas ficam com 44 px de altura e cerca de 30 px de largura, acima do mínimo de 24 px da WCAG 2.2 AA. Todos os outros controles têm 44 px ou mais.
3. **Cor das casas vazias.** `#a5141c` e `#8f0f16` rendem 1,43:1 e 1,18:1 sobre `#7c080e`. As cores ficam, e um contorno vermelho mais claro leva o limite da casa a pelo menos 3:1.
4. **Erro do servidor.** Não há servidor próprio. Esse estado vira a tela de erro inesperado do aplicativo e a de falha ao carregar uma parte dele.

### Decisões tomadas durante o desenvolvimento

Posteriores ao plano aprovado. As duas primeiras ainda não foram confirmadas por quem encomendou o projeto.

1. **Trocar de base (29/12/2026).** Trocar para canhota espelha o combo inteiro: chute esquerdo vira chute direito, e assim por diante. Jab e direto mantêm o nome e trocam de lado. O fluxo fica igual, e um combo bom em uma base continua bom na outra.
2. **Janela de 100 ms (29/12/2026).** Ela vale com a página visível e respondendo bem. Quando os tiques atrasam, cresce até 400 ms; com a página oculta, é de 1,5 s. Sem isso, a medição de 2 minutos perdeu uma batida em 320.
3. **Contraste do lutador (30/12/2026, confirmada).** A silhueta mantém as cores da seção 3, mesmo ficando entre 2,0 e 4,2:1 sobre o cetim. É uma exceção ao critério de 3:1: a grade e o texto dizem o mesmo que o lutador, e short e luvas passam de 3:1.
