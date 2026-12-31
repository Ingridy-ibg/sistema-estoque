## 1. API

- [x] 1.1 Incluir `unidade_medida` em `findEmFalta` e `quantidade_minima` em `listarParaSelecao` (`api/src/produtos/produtos.service.ts`) e verificar com `npm test`, `npm run build` e uma chamada autenticada a `/produtos/em-falta` e `/produtos/selecao` que mostre os campos novos

## 2. Base visual

- [x] 2.1 Substituir as variáveis de `web/app/app.css` pela tabela do design, nos dois temas, mantendo as antigas como apelidos temporários, e verificar que todas as telas abrem sem cor ausente em claro e escuro
- [x] 2.2 Trocar a fonte para Barlow e Barlow Semi Condensed e o `lang` para `pt-BR` em `web/app/root.tsx` e verificar no navegador a fonte aplicada e a alternativa com o Google Fonts bloqueado
- [x] 2.3 Reestilizar no `app.css` botões, campos, cartões, tabelas, filtros, foco e movimento reduzido e verificar, percorrendo Produtos com Tab, o foco visível nos dois temas
- [x] 2.4 Criar os componentes `Icone`, `Aviso` e `ListaVazia` e verificar com `npm run typecheck`
- [x] 2.5 Refazer `ErrorBoundary` e `HydrateFallback` em português e na nova identidade e verificar abrindo uma rota inexistente

## 3. Navegação

- [x] 3.1 Transformar o menu de `protected-layout.tsx` em lateral acima de 900 px, com símbolo, ícones e seção atual destacada, sem "Nova movimentação", e verificar o destaque em `/produtos/novo` e `/movimentacoes/nova`
- [x] 3.2 Adaptar a gaveta do celular à nova identidade e verificar em 360 px que ela fecha por item, toque fora, botão e Esc, devolvendo o foco
- [x] 3.3 Verificar com uma conta de operador que Usuários não aparece no menu

## 4. Cálculos e régua

- [x] 4.1 Adicionar `vitest` e o script `test` em `web/package.json` e verificar que `npm test` executa
- [x] 4.2 Criar `web/app/lib/estoque.ts` com percentual da régua, leitura da quantidade e saldo previsto, e verificar com testes que cubram mínimo 0, saldo igual ao mínimo, acima do dobro, "2,5", "2.5", "1.000", vazio, zero e saída maior que o saldo
- [x] 4.3 Criar o componente `Regua` e verificar nos dois temas os casos de 20%, 50%, 100% e mínimo 0

## 5. Início e produtos

- [x] 5.1 Refazer `dashboard.tsx` com reposição, "Repor", botões de entrada e saída, últimas movimentações e valor em estoque formatado em reais, e verificar com produtos em falta, sem nenhum em falta e com mais de uma página
- [x] 5.2 Refazer `produtos/lista.tsx` com régua, filtros e ações nomeadas por produto e verificar busca, categoria, "Apenas em falta" e paginação
- [x] 5.3 Dividir `produto-form.tsx` em "Identificação" e "Estoque e preços" e verificar criação, edição e o erro de nome repetido com os campos preservados
- [x] 5.4 Atualizar `produtos/excluidos.tsx` e verificar a reativação e o erro quando já existe um ativo com o mesmo nome

## 6. Movimentações

- [x] 6.1 Refazer `movimentacoes/nova.tsx` com busca e saldo dos produtos, Entrada e Saída, quantidade com botões, `?tipo=` e `?produto_id=`, e verificar a abertura por "Repor" e por "Registrar saída"
- [x] 6.2 Adicionar previsão do saldo, bloqueio de quantidade inválida e de saída maior que o saldo, e verificar os cenários da spec `registro-de-movimentacao`
- [x] 6.3 Fazer o `clientAction` devolver sucesso sem redirecionar, limpar quantidade e motivo e atualizar o saldo, e verificar que um clique duplo gera uma única movimentação e que a recusa da API mantém os campos
- [x] 6.4 Implementar a troca entre lista e produto escolhido até 700 px e verificar o fluxo completo em 360 px
- [x] 6.5 Atualizar `movimentacoes/historico.tsx` com o botão "Nova movimentação" e verificar os três filtros e a paginação

## 7. Demais telas

- [x] 7.1 Refazer `login.tsx` e verificar login válido, credencial errada e exibição em 360 px
- [x] 7.2 Atualizar `categorias/lista.tsx` e verificar criação, erro de nome repetido e link para os produtos da categoria
- [x] 7.3 Reorganizar `usuarios/lista.tsx` com a lista antes do cadastro, informar o usuário criado e atualizar `usuarios/excluidos.tsx`, e verificar criação e reativação
- [x] 7.4 Criar `FormSenha`, usá-lo em `minha-senha.tsx` e `usuarios/alterar-senha.tsx` e verificar sucesso e confirmação diferente nas duas telas

## 8. Exclusões, erros e listas vazias

- [x] 8.1 Criar `DialogoExclusao` com `<dialog>` e verificar foco inicial em Cancelar, Esc e retorno do foco
- [x] 8.2 Substituir os três `confirm` em produtos, categorias e usuários e verificar que `grep -rn "confirm(" web/app` não encontra ocorrências
- [x] 8.3 Exibir erros de exclusão e reativação em todas as listas e verificar com uma recusa da API
- [x] 8.4 Diferenciar lista sem cadastros de filtro sem resultado, com a ação adequada, e verificar os dois casos em Produtos e Histórico
- [x] 8.5 Atualizar `paginacao.tsx` com "Anterior", "Próxima" e o total e verificar na primeira, na intermediária e na última página

## 9. Fechamento

- [x] 9.1 Remover os apelidos de variáveis e os estilos inline com cor e verificar por busca que não resta uso de nome antigo nem cor literal nas rotas
- [x] 9.2 Executar `npm test`, `npm run typecheck` e `npm run build` em `web` e `npm test` e `npm run build` em `api` e verificar que todos passam
- [x] 9.3 Conferir as 13 telas em claro e escuro, em 360, 768 e 1280 px, e verificar ausência de rolagem lateral, contraste e nomes acessíveis nos botões de ícone
- [x] 9.4 Atualizar o README com os testes do front-end e a nova experiência e verificar que os comandos descritos funcionam
