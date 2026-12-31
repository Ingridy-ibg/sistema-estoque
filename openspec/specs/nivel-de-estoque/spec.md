# nivel-de-estoque Specification

## Purpose

Permite perceber de relance se um produto está abaixo do estoque mínimo, sem precisar comparar números, e agir sobre os que precisam de reposição.

## Requirements

### Requirement: Régua de nível
O sistema SHALL representar o estoque de um produto por uma barra cuja marca central corresponde ao estoque mínimo. O preenchimento MUST ser proporcional ao saldo, de zero até o dobro do mínimo, e ficar completo acima disso.

#### Scenario: Estoque abaixo do mínimo
- **WHEN** um produto tem saldo 8 e mínimo 20
- **THEN** a barra é preenchida em 20% do comprimento, antes da marca, com a aparência de estoque baixo

#### Scenario: Estoque igual ao mínimo
- **WHEN** um produto tem saldo 20 e mínimo 20
- **THEN** a barra chega exatamente à marca e tem a aparência de estoque em dia

#### Scenario: Estoque acima do dobro do mínimo
- **WHEN** um produto tem saldo 90 e mínimo 20
- **THEN** a barra aparece totalmente preenchida, sem ultrapassar o limite

#### Scenario: Produto sem mínimo definido
- **WHEN** um produto tem mínimo 0
- **THEN** a régua não é exibida e o saldo aparece apenas como número

### Requirement: Nível também em texto
O sistema SHALL mostrar junto à régua o saldo com a unidade cadastrada e, quando o saldo for menor que o mínimo, um texto que informe isso. A unidade MUST aparecer como foi cadastrada, sem flexão automática.

#### Scenario: Leitor de tela em produto com estoque baixo
- **WHEN** um leitor de tela percorre um produto com saldo abaixo do mínimo
- **THEN** ele anuncia o saldo, a unidade e que está abaixo do mínimo, sem depender da barra

### Requirement: Reposição no Início
O Início SHALL mostrar em primeiro lugar quantos produtos precisam de reposição e listá-los com régua, saldo, unidade, mínimo e quanto falta. Cada produto MUST ter uma ação "Repor" que abre uma entrada com ele selecionado.

#### Scenario: Repor um produto
- **WHEN** a pessoa aciona "Repor" em um produto da lista
- **THEN** a tela Nova movimentação abre com o produto selecionado e o tipo Entrada

#### Scenario: Muitos produtos em falta
- **WHEN** há mais produtos em falta do que cabem em uma página da lista
- **THEN** o título mostra o total e a lista permite avançar pelas páginas

#### Scenario: Nenhum produto em falta
- **WHEN** nenhum produto está abaixo do mínimo
- **THEN** o Início informa que todos os produtos estão com estoque em dia

### Requirement: Nível na lista de produtos
A lista de produtos SHALL mostrar a régua de cada produto e manter a busca, o filtro por categoria, o filtro "Apenas em falta", a paginação e as ações de histórico, edição e exclusão.

#### Scenario: Filtrar produtos em falta
- **WHEN** a pessoa marca "Apenas em falta"
- **THEN** a lista mostra somente produtos com saldo menor que o mínimo
