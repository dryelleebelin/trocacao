# Trocação

Bateria eletrônica de Muay Thai: monta combos de oito tempos, toca, mostra onde o corpo trava e corrige. Aplicativo só de navegador, sem back-end.

**Ao começar uma sessão nova ou depois de resumir a conversa, leia `docs/especificacao.md` e `docs/progresso.md` antes de qualquer outra coisa.** A especificação está aprovada: não reabra decisões nem proponha outra direção visual.

## Comandos

| Comando                                                     | Para quê                                                 |
| ----------------------------------------------------------- | -------------------------------------------------------- |
| `npm run dev`                                               | servidor de desenvolvimento                              |
| `npm run typecheck`, `npm run lint`, `npm run format:check` | tipos, lint e formatação                                 |
| `npm test`, `npm run test:coverage`                         | testes de regra, com mínimo de 90% em `src/domain/`      |
| `npm run build && npm run e2e`                              | Playwright em Chromium, Firefox e WebKit, contra o build |
| `npx playwright install`                                    | baixa os navegadores de teste, uma vez                   |

## Regras

- Siga as etapas de `docs/progresso.md` em ordem. Uma etapa só termina com o portão dela aprovado e o arquivo atualizado.
- Pare e pergunte antes de: criar conta, gastar dinheiro, enviar ao GitHub pela primeira vez, colocar no ar ou mudar o escopo.
- Regra de negócio: teste antes do código, no mesmo commit.
- Não apague, pule nem enfraqueça teste para o portão passar. Não diga que funciona sem ter rodado.
- Consulte a documentação da versão instalada antes de usar uma biblioteca. Versões exatas no `package.json`.
- `src/domain/` não importa React, áudio nem navegador. `src/audio/` e `src/fighter/` não conhecem a regra de fluxo.
- Nada de botão sem função, "em breve", `TODO` ou dado inventado.
- Interface, documentação e commits em português do Brasil. Nomes no código em inglês. Números e datas no formato brasileiro.
- `referencia/` é só leitura. Compare o visual com as capturas em 1280 × 900 e 390 × 800.

## Git

- Uma branch curta por etapa, unida à `main` com `--no-ff`. A `main` sempre funciona.
- Conventional Commits em português, no presente, uma mudança por commit. Veja o `git diff` antes.
- Use a identidade do Git já configurada. Não reescreva histórico enviado. Nunca grave segredo: só nomes, em `.env.example`.
