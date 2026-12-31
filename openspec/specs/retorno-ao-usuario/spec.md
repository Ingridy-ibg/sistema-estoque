# retorno-ao-usuario Specification

## Purpose

Padroniza como o sistema confirma ações que removem algo, explica erros, informa sucesso e orienta quando não há dados para mostrar.

## Requirements

### Requirement: Confirmação antes de excluir
O sistema SHALL pedir confirmação em um diálogo próprio antes de excluir um produto ou uma categoria ou de remover o acesso de um usuário. O diálogo MUST citar o nome do item e a consequência, e cancelar MUST ser a opção com foco inicial.

#### Scenario: Cancelar a exclusão
- **WHEN** a pessoa pressiona Esc ou aciona Cancelar no diálogo
- **THEN** nada é excluído e o foco volta para o botão que abriu o diálogo

#### Scenario: Excluir um produto
- **WHEN** a pessoa confirma a exclusão de um produto
- **THEN** o produto sai da lista e pode ser encontrado em Produtos excluídos

### Requirement: Erros explicados no contexto
O sistema SHALL mostrar a mensagem de erro da API na própria tela, perto da ação que falhou, mantendo o que foi preenchido, e anunciá-la a leitores de tela. Falhas ao excluir ou reativar também MUST ser exibidas.

#### Scenario: Nome de produto repetido
- **WHEN** a pessoa salva um produto com um nome já existente
- **THEN** a mensagem aparece no formulário e os campos continuam preenchidos

#### Scenario: Exclusão recusada
- **WHEN** a API recusa a exclusão de uma categoria
- **THEN** a categoria continua na lista e a tela mostra o motivo

### Requirement: Sucesso informado
O sistema SHALL informar o sucesso quando a pessoa continua na mesma tela depois de uma ação, como ao alterar uma senha ou criar um usuário.

#### Scenario: Senha alterada
- **WHEN** a alteração de senha é aceita
- **THEN** a tela informa que a senha foi alterada e limpa os campos

### Requirement: Listas vazias orientam o próximo passo
O sistema SHALL diferenciar uma lista sem cadastros de uma busca sem resultado e oferecer uma ação adequada a cada caso.

#### Scenario: Primeiro uso
- **WHEN** a pessoa abre Produtos sem nenhum produto cadastrado e sem filtros
- **THEN** a tela informa que ainda não há produtos e oferece "Novo produto"

#### Scenario: Filtro sem resultado
- **WHEN** os filtros aplicados não encontram nenhum item
- **THEN** a tela informa isso e oferece limpar os filtros
