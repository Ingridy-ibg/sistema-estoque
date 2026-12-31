# registro-de-movimentacao Specification

## Purpose

Orienta o registro de entradas e saídas mostrando o efeito no estoque antes da confirmação, para reduzir erros de lançamento.

## Requirements

### Requirement: Escolha do produto
A tela Nova movimentação SHALL permitir buscar um produto pelo nome, sem diferenciar maiúsculas e minúsculas, e mostrar o saldo e a unidade de cada produto da lista. O produto escolhido MUST ficar destacado.

#### Scenario: Buscar produto
- **WHEN** a pessoa digita "cimento" na busca
- **THEN** a lista mostra somente os produtos cujo nome contém "cimento", com seus saldos

#### Scenario: Abrir com produto definido
- **WHEN** a tela é aberta a partir da ação "Repor" de um produto
- **THEN** esse produto já aparece selecionado

#### Scenario: Produto escolhido no celular
- **WHEN** a pessoa escolhe um produto em uma tela com até 700 px de largura
- **THEN** a lista dá lugar ao produto escolhido, com a opção "Trocar" para voltar a ela

### Requirement: Tipo e quantidade
A tela SHALL oferecer Entrada e Saída como duas opções visíveis, com Entrada como padrão, e um campo de quantidade com botões para aumentar e diminuir uma unidade. A quantidade MUST aceitar vírgula ou ponto como separador decimal, com até duas casas.

#### Scenario: Quantidade com vírgula
- **WHEN** a pessoa digita "2,5" e registra
- **THEN** a movimentação é gravada com a quantidade 2,5

#### Scenario: Quantidade inválida
- **WHEN** a quantidade está vazia, é zero, não é um número ou tem mais de duas casas decimais
- **THEN** o registro fica indisponível e a tela informa como corrigir

### Requirement: Previsão do saldo
A tela SHALL mostrar o saldo atual, o saldo resultante e a régua correspondente a cada mudança de produto, tipo ou quantidade, antes do registro.

#### Scenario: Previsão de entrada
- **WHEN** o produto tem saldo 8 e mínimo 20 e a pessoa informa uma entrada de 12
- **THEN** a tela informa que o estoque passa de 8 para 20 e a régua chega à marca do mínimo

#### Scenario: Saída que deixa o estoque baixo
- **WHEN** o produto tem saldo 28 e mínimo 12 e a pessoa informa uma saída de 20
- **THEN** a tela informa que o estoque passa de 28 para 8, abaixo do mínimo, e permite registrar

### Requirement: Saída limitada ao saldo
O sistema SHALL impedir o registro de uma saída maior que o saldo e informar o saldo disponível. A verificação da API MUST continuar valendo quando o saldo mudar depois que a tela foi aberta.

#### Scenario: Saída maior que o saldo na tela
- **WHEN** o produto tem saldo 8 e a pessoa informa uma saída de 12
- **THEN** o registro fica indisponível e a tela informa que só há 8 em estoque

#### Scenario: Saldo mudou depois da abertura
- **WHEN** a API recusa a saída porque outra pessoa já retirou parte do estoque
- **THEN** a tela mostra o motivo, mantém o que foi preenchido e atualiza o saldo exibido

### Requirement: Confirmação do registro
Depois de um registro aceito, o sistema SHALL permanecer na tela, informar o que foi registrado, atualizar o saldo e limpar a quantidade e o motivo. Um mesmo acionamento MUST gerar no máximo uma movimentação.

#### Scenario: Registro concluído
- **WHEN** uma entrada de 12 é aceita
- **THEN** a tela informa que a entrada de 12 foi registrada, mostra o novo saldo e fica pronta para outro lançamento

#### Scenario: Acionamento repetido
- **WHEN** a pessoa aciona o registro outra vez enquanto o primeiro está sendo enviado
- **THEN** apenas uma movimentação é registrada
