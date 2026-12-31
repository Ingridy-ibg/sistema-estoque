## Why

O front-end funciona, mas não tem identidade: usa a fonte padrão do navegador, cores soltas em cada tela e tabelas que obrigam a pessoa a comparar números para descobrir o que está faltando. A direção "Régua" foi escolhida em mockups, com um tema claro e um escuro, e precisa chegar ao sistema de forma consistente em todas as telas.

## What Changes

- Nova identidade visual nas 13 telas: cores, tipografia, símbolo, botões, campos, cartões e tabelas, em tema claro e escuro. O tema continua seguindo a configuração do aparelho.
- Menu lateral fixo no computador, no lugar do menu horizontal. No celular, o menu continua em gaveta.
- "Nova movimentação" sai do menu e vira botão no Início ("Registrar entrada" e "Registrar saída") e no Histórico.
- Régua de nível: uma barra com a marca do estoque mínimo sempre no meio, no Início, em Produtos e em Nova movimentação.
- Nova movimentação passa a mostrar o saldo dos produtos e o saldo resultante antes de confirmar, e a impedir na tela uma saída maior que o saldo. Depois de registrar, a pessoa continua na tela e vê a confirmação, em vez de ir para Produtos.
- Cadastro de produto dividido em "Identificação" e "Estoque e preços"; em Usuários, a lista vem antes do cadastro.
- Diálogo próprio para confirmar exclusões, no lugar do `confirm` do navegador, e padrão único para erros, sucesso e listas vazias.
- API: `GET /produtos/em-falta` passa a incluir `unidade_medida` e `GET /produtos/selecao` passa a incluir `quantidade_minima`. São campos adicionais, sem quebra de compatibilidade.

Fora do escopo: botão para trocar de tema, novos campos de cadastro, mudanças em permissões, regras de estoque ou banco de dados.

## Capabilities

### New Capabilities

- `identidade-visual`: temas claro e escuro, tipografia, navegação, adaptação ao celular e acessibilidade visual comuns a todas as telas.
- `nivel-de-estoque`: representação do estoque de um produto em relação ao mínimo e onde ela aparece.
- `registro-de-movimentacao`: escolha do produto, previsão do saldo, validação e confirmação ao registrar entradas e saídas.
- `retorno-ao-usuario`: confirmação de exclusões, mensagens de erro e sucesso e listas vazias.

### Modified Capabilities

Nenhuma. O projeto ainda não tem specs em `openspec/specs/`.

## Impact

- **Front-end (`web/app`)**: `app.css`, `root.tsx`, `routes/protected-layout.tsx`, todas as rotas em `routes/` e os componentes em `components/`. Novos componentes compartilhados.
- **API (`api/src/produtos/produtos.service.ts`)**: duas consultas passam a devolver um campo a mais. Sem migration.
- **Dependências**: `vitest` como dependência de desenvolvimento do front-end, que hoje não tem testes. A fonte carregada do Google Fonts passa de Inter para Barlow e Barlow Semi Condensed.
- **Deploy**: a API deve ser publicada antes do front-end, que passa a ler os campos novos.
