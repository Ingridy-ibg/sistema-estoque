# identidade-visual Specification

## Purpose

Define a aparência e a navegação comuns a todas as telas do sistema de estoque, para que ele seja reconhecível, fácil de usar e legível em qualquer aparelho e tema.

## Requirements

### Requirement: Tema claro e tema escuro
O sistema SHALL apresentar todas as telas em um tema claro e em um tema escuro, escolhidos pela preferência de cor do aparelho. Os dois temas MUST manter a mesma estrutura, os mesmos textos e os mesmos controles.

#### Scenario: Aparelho em modo escuro
- **WHEN** a pessoa abre qualquer tela com o aparelho em modo escuro
- **THEN** a tela aparece no tema escuro, incluindo campos, listas de opções e diálogos

#### Scenario: Preferência muda com o sistema aberto
- **WHEN** a preferência de cor do aparelho muda enquanto uma tela está aberta
- **THEN** a tela troca de tema sem recarregar e sem perder o que foi digitado

### Requirement: Identidade consistente em todas as telas
O sistema SHALL usar a mesma tipografia, o mesmo símbolo e o mesmo estilo de botões, campos, cartões e tabelas em todas as telas, inclusive no login e nas telas de carregamento e de erro.

#### Scenario: Navegação entre telas
- **WHEN** a pessoa percorre as telas do sistema
- **THEN** a ação principal, os campos e as tabelas têm a mesma aparência em todas elas

#### Scenario: Fonte indisponível
- **WHEN** a fonte da identidade não pode ser carregada
- **THEN** o sistema usa uma fonte sem serifa do aparelho e continua legível e utilizável

### Requirement: Menu lateral no computador
Em janelas com mais de 900 px de largura, o sistema SHALL mostrar um menu lateral sempre visível com Início, Produtos, Categorias, Histórico, Usuários, Minha senha e Sair, destacando a seção atual. Usuários MUST aparecer somente para administradores.

#### Scenario: Seção atual destacada
- **WHEN** a pessoa está em Produtos, no cadastro, na edição ou na lista de produtos excluídos
- **THEN** o item Produtos aparece destacado no menu

#### Scenario: Pessoa sem papel de administrador
- **WHEN** um operador entra no sistema
- **THEN** o menu não mostra o item Usuários

### Requirement: Menu em gaveta no celular
Em janelas com até 900 px de largura, o sistema SHALL recolher o menu em uma gaveta aberta por um botão. A gaveta MUST fechar ao escolher um item, ao tocar fora dela, pelo botão de fechar e pela tecla Esc.

#### Scenario: Abrir e fechar pelo teclado
- **WHEN** a pessoa abre a gaveta e pressiona Esc
- **THEN** a gaveta fecha e o foco volta para o botão que a abriu

### Requirement: Acesso às movimentações
O sistema SHALL oferecer o registro de movimentações por botões no Início e no Histórico, e não por um item do menu.

#### Scenario: Registrar saída pelo Início
- **WHEN** a pessoa aciona "Registrar saída" no Início
- **THEN** a tela Nova movimentação abre com o tipo Saída já selecionado

### Requirement: Uso em telas pequenas
O sistema SHALL permitir todas as tarefas em uma tela de 360 px de largura sem rolagem horizontal da página. Tabelas MUST virar cartões com o rótulo de cada valor em janelas com até 700 px.

#### Scenario: Lista de produtos no celular
- **WHEN** a pessoa abre Produtos em uma tela de 360 px
- **THEN** cada produto aparece em um cartão com seus valores rotulados e suas ações, sem rolagem lateral

### Requirement: Acessibilidade visual
O sistema SHALL ter contraste mínimo de 4,5:1 nos textos e de 3:1 nas bordas de campos, no indicador de foco e nas partes da régua, nos dois temas. Controles MUST ter área de toque de pelo menos 44 px no celular, e nenhuma informação MUST depender somente da cor.

#### Scenario: Navegação por teclado
- **WHEN** a pessoa percorre a tela com a tecla Tab
- **THEN** o controle em foco tem um contorno visível no tema em uso

#### Scenario: Botão só com ícone
- **WHEN** um leitor de tela chega a uma ação representada apenas por ícone
- **THEN** ele anuncia a ação e o item afetado, como "Editar Cimento CP II 50 kg"
