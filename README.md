# Trocação

Uma bateria eletrônica em que os instrumentos são as oito armas do Muay Thai. Você monta um combo de oito tempos, ouve o ritmo, vê um lutador executar e descobre onde o corpo trava. O aplicativo também corrige o combo e serve de cronômetro para treinar.

**No ar:** https://trocacao-ecru.vercel.app

![O combo inicial trava no tempo 5; o app arruma, completa e toca](docs/visual/demonstracao.gif)

## O problema

Quem treina decora combos soltos, sem perceber quando dois golpes seguidos quebram o giro do corpo. Direto e joelho direito, por exemplo, saem do mesmo lado: o segundo não aproveita o giro do quadril.

O Trocação mostra isso na hora em que você monta a sequência, e troca o golpe que trava pelo do outro lado.

## O que ele faz

- **Compor:** grade de 8 armas por 8 tempos, com som, lutador animado, correção do fluxo, sugestão para as pausas, desfazer e refazer. Vale para a base ortodoxa e para a canhota.
- **Treinar:** de 1 a 12 rounds, com sino, aviso dos últimos 10 segundos, o tempo em letras enormes e a tela acesa.
- **Guardar:** os combos ficam no aparelho, com nome, busca, duplicar e apagar com desfazer.
- **Compartilhar:** o combo inteiro vai no endereço, como em [`/?c=112726018o096`](https://trocacao-ecru.vercel.app/?c=112726018o096).
- **Sem internet:** depois da primeira visita, tudo funciona em modo avião e dá para instalar no celular.

| Treinar                                        | No celular                                    |
| ---------------------------------------------- | --------------------------------------------- |
| ![Round em andamento](docs/visual/treinar.png) | ![Compor no celular](docs/visual/celular.png) |

## A regra do fluxo

- **Trava:** dois golpes do mesmo lado em tempos vizinhos. Jab depois de jab é permitido, e uma pausa entre os dois resolve.
- **Arrumar:** do tempo 2 ao 8, troca o golpe que trava pelo equivalente do outro lado.
- **Completar:** preenche as pausas com a arma menos usada que não crie trava. Quando nenhuma serve, mantém a pausa e explica.

É uma simplificação minha, de quem pratica, e serve de orientação. Não substitui treinador. Ela mora em um lugar só, [`src/domain/combo/flow.ts`](src/domain/combo/flow.ts), para ser fácil de ajustar.

## Decisões técnicas

```mermaid
flowchart LR
  UI["features<br>telas em React"] --> D["domain<br>fluxo, link e rounds"]
  UI --> A["audio<br>agendador e sons"]
  UI --> F["fighter<br>poses e Canvas"]
  UI --> S["storage<br>IndexedDB"]
  W["Web Worker<br>tique de 25 ms"] --> A
  A -- "relógio do áudio" --> F
  A -- "relógio do áudio" --> UI
```

**O relógio é o do áudio.** Um Web Worker acorda o agendador, que marca os sons dos próximos 100 ms no `AudioContext`. A grade e o lutador só leem esse relógio, então o que acende na tela é o que está soando. Se a página fica em segundo plano ou o processador engasga, a janela cresce sozinha.

**O treino guarda horários, e não uma contagem.** Cada fase sabe a hora em que acaba. Se a tela apaga ou o navegador dorme, o tempo restante continua certo na volta.

**O domínio é puro.** `src/domain/` não importa React, áudio nem navegador. Uma regra de lint e um `tsconfig` sem os tipos do navegador garantem isso.

**Os sons são sintetizados.** Não há arquivo de áudio: cada golpe é um tom que cai rápido mais um estalo de ruído filtrado.

**A versão nova espera.** O aplicativo avisa quando sai uma atualização e só troca quando a pessoa aceita. Nunca durante um treino, nem quando a troca é aceita em outra aba.

**Não há back-end, de propósito.** O link carrega o combo e os dados ficam no aparelho. Custa menos, não coleta nada de ninguém e funciona sem internet. O preço é não sincronizar entre aparelhos.

### O que ficou de fora

| Descartado                      | Por quê                                                                    |
| ------------------------------- | -------------------------------------------------------------------------- |
| Next.js                         | Nada roda no servidor. O Vite entrega menos código                         |
| Temporizador comum para o ritmo | Atrasa quando a página pesa. Era assim no protótipo                        |
| Biblioteca de estado            | `useReducer` com histórico resolve o desfazer                              |
| Biblioteca de componentes       | O visual é próprio, e ela atrapalharia                                     |
| Biblioteca de rotas             | São três telas                                                             |
| Registro do `vite-plugin-pwa`   | Na sessão da primeira visita, "Atualizar" trocaria a versão sem recarregar |
| Contas, ranking e combos por IA | Fora do objetivo                                                           |

## Medições

| O quê                                        | Resultado                                                                   |
| -------------------------------------------- | --------------------------------------------------------------------------- |
| Ritmo em 2 minutos a 160 batidas, 320 tempos | nenhum tempo perdido; no máximo 0,02 ms entre o previsto e o agendado       |
| Condições do ritmo                           | Chromium livre, ocupado, oculto e oculto e ocupado; Firefox livre e ocupado |
| Treino real de 1 minuto com pausa            | terminou com 5 ms de desvio                                                 |
| Animação                                     | 60 quadros por segundo, também com o processador 6 vezes mais lento         |
| JavaScript inicial                           | 90 KB com gzip                                                              |
| Lighthouse no celular, no site publicado     | 100 em desempenho, acessibilidade, boas práticas e SEO, nas três telas      |

Os detalhes, com o que cada navegador fez, estão em [docs/progresso.md](docs/progresso.md).

## Como rodar

Precisa do Node 22.12 ou mais novo.

```bash
npm install
npm run dev
```

Não há chaves nem variáveis obrigatórias.

## Como testar

```bash
npm run typecheck
npm run lint
npm run test:coverage            # regras, com mínimo de 90% em src/domain
npx playwright install           # uma vez
npm run build && npm run e2e     # Chromium, Firefox e WebKit
npm run test:audio               # precisão do ritmo
```

Para testar o site publicado, sem build nem servidor local:

```bash
E2E_URL=https://trocacao-ecru.vercel.app npx playwright test
```

As regras têm testes de exemplo e de propriedade, com `fast-check`: arrumar nunca deixa trava, nunca muda a quantidade de golpes e, aplicado duas vezes, dá o mesmo resultado. Os testes de navegador rodam contra o build, com os mesmos cabeçalhos de segurança da publicação, e derrubam o servidor de verdade para provar o uso sem internet.

## Limites conhecidos

- A regra do fluxo olha só o lado do corpo. Distância, guarda e defesa não entram.
- Com a tela bloqueada, o sistema do celular pode calar o som. O tempo do treino continua certo na volta.
- A tela só fica acesa onde o navegador tem Wake Lock.
- A silhueta do lutador fica abaixo de 3:1 em partes do cetim. É uma escolha de cor: a grade e o texto dizem o mesmo que ele.
- Os combos não passam sozinhos de um aparelho para outro. Para levar um, use o link.
- O ritmo não foi medido no Safari: a versão do WebKit usada nos testes não tem Web Audio.

## Projetos parecidos

- [KLINCH](https://klinch.club/) também usa uma grade de batidas para golpes.
- [FightFlow](https://fightflow.app/) trabalha com combos.

O diferencial do Trocação é mostrar onde o corpo trava e corrigir.
