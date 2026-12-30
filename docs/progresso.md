# Progresso

**Agora:** etapa 2, regras do combo.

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

- [ ] `feat: identifica travas no fluxo do combo`
- [ ] `feat: arruma golpes do mesmo lado`
- [ ] `feat: completa pausas do combo`
- [ ] `test: verifica propriedades do fluxo`
- [ ] Portão

### 3. Áudio

- [ ] `feat: agenda sons pelo relógio de áudio`
- [ ] `feat: sintetiza as oito armas`
- [ ] `test: mede precisão do ritmo`
- [ ] Portão extra: 2 minutos a 160 batidas, em segundo plano e com o processador ocupado
- [ ] Portão

### 4. Compor

- [ ] `feat: cria grade de oito tempos`
- [ ] `feat: anima lutador no ritmo`
- [ ] `feat: mostra e corrige travas`
- [ ] `feat: desfaz e refaz mudanças`
- [ ] `fix(a11y): navega na grade pelas setas`
- [ ] Portão extra: fidelidade à referência em 1280 e 390 px
- [ ] Portão

### 5. Guardar e compartilhar

- [ ] `feat: guarda combos no aparelho`
- [ ] `feat: compartilha combo por link`
- [ ] `test: valida códigos inválidos e antigos`
- [ ] Portão

### 6. Treinar

- [ ] `feat: controla rounds e descanso`
- [ ] `feat: cria tela de treino`
- [ ] `feat: mantém tela acesa no treino`
- [ ] Portão

### 7. Sem internet

- [ ] `feat: instala e funciona sem internet`
- [ ] `feat: avisa sobre versão nova`
- [ ] `test: cobre uso offline`
- [ ] Portão

### 8. Refinamento

- [ ] Todos os estados com desenho próprio
- [ ] `fix(a11y): ...`
- [ ] `perf: ...`
- [ ] `feat: adiciona imagem de compartilhamento`
- [ ] Revisão dos textos
- [ ] Revisão crítica do visual, com antes e depois
- [ ] Portão

### 9. Publicação

- [ ] `docs: escreve README com decisões e limites`, com vídeo curto ou GIF
- [ ] Deploy na Vercel e teste no endereço público
- [ ] `chore: prepara versão 1.0.0` e marca `v1.0.0`
- [ ] Relatório final e roteiro de 5 minutos para o celular
- [ ] Portão

## Depende da Dryelle

- [ ] Criar o repositório vazio no GitHub e passar o endereço
- [ ] Criar o projeto na Vercel
- [ ] Revisar as regras de fluxo com o treinador
- [ ] Testar som, instalação e treino em um celular de verdade

## Critérios de conclusão

A prova de cada um entra ao lado quando existir.

**Funcionalidade**

- [ ] Montar, tocar, arrumar, completar, desfazer, guardar, compartilhar e treinar no endereço público
- [ ] Valores da seção 4 exatos
- [ ] Som sem atraso acumulado em 2 minutos, até 5 ms, com registro por navegador
- [ ] Treino completo termina no tempo certo, mesmo com pausas
- [ ] Tudo funciona em modo avião depois da primeira visita
- [ ] Sem áudio, armazenamento ou Wake Lock, o resto funciona

**Desempenho**

- [ ] Lighthouse no celular: desempenho 95+, acessibilidade 100, boas práticas 95+, SEO 95+
- [ ] Animação a 60 quadros por segundo
- [ ] JavaScript inicial de até 120 KB comprimido

**Qualidade visual**

- [ ] Fidelidade à referência em 1280 e 390 px
- [ ] Todos os estados com desenho próprio
- [ ] Ícone, título, descrição e imagem de compartilhamento próprios

**Responsividade**

- [ ] Sem rolagem horizontal nem texto cortado nas sete larguras e com zoom de 200%

**Acessibilidade**

- [ ] Tudo pelo teclado, com foco visível e ordem lógica
- [ ] Zero violação do axe
- [ ] Contraste de 4,5:1 e 3:1, e nada só pela cor
- [ ] Mudanças anunciadas e movimento reduzido respeitado

**Código e testes**

- [ ] TypeScript estrito, sem código morto e sem aviso no console
- [ ] Regras com 90% de linhas cobertas ou mais
- [ ] Playwright em Chromium, Firefox e WebKit, computador e celular
- [ ] GitHub Actions verde

**Entrega**

- [ ] No ar na Vercel, testado no endereço público
- [ ] README completo
- [ ] Nenhum segredo no histórico do Git

## O que o protótipo faz (medido em 29/12/2026)

- Inicial: trava só no tempo 5. Arrumar: 7 golpes, 5 armas. Completar: cotovelo direito no tempo 6, 8 golpes, 6 armas. Os valores batem com a especificação.
- Defeito fora da lista original: "Completar" desiste na primeira pausa sem saída e deixa vazias as seguintes, mesmo as que têm solução. Exemplo: jab, pausa, direto, chute esquerdo, direto, chute esquerdo, direto, pausa. O tempo 8 aceitaria um golpe esquerdo e fica vazio.
- Defeito fora da lista original: botão desativado tem a mesma aparência do ativo.
- Contraste: casas vazias em 1,43:1 e 1,18:1; texto na faixa mais clara do gradiente em 4,17:1.

## Versões conferidas em 29/12/2026

react 19.3.1, vite 8.4.6, @vitejs/plugin-react 6.4.0, typescript 6.0.3, typescript-eslint 8.79.0 (aceita TypeScript abaixo de 6.1), eslint 10.17.0, vitest 5.1.2, fast-check 5.0.1, @playwright/test 1.66.1, @axe-core/playwright 4.14.1, vite-plugin-pwa 2.0.0 (aceita Vite 8), idb 8.0.4, @fontsource-variable/anybody 6.0.1. Node 24.19.0.

`eslint-plugin-jsx-a11y` 6.10.2 ainda não aceita ESLint 10. Fica de fora, e o axe cobre a acessibilidade nas telas reais.
