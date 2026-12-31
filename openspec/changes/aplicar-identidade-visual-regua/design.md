## Context

Motivação e escopo estão em `proposal.md`. O que condiciona a solução:

- O front-end é uma SPA em React Router 8 (`ssr: false`). Os dados vêm de `clientLoader` e `clientAction`.
- O estilo está em `web/app/app.css`, com variáveis CSS e `prefers-color-scheme`, mais estilos inline espalhados pelas rotas. O plugin do Tailwind está instalado, mas o `app.css` não o importa.
- `GET /produtos/em-falta` não devolve `unidade_medida`, e `GET /produtos/selecao` não devolve `quantidade_minima`. As telas novas precisam dos dois.
- `unidade_medida` é texto livre ("saco", "kg").
- Valores `Decimal` chegam como texto no JSON.
- O front-end não tem testes automatizados.

Referência visual: https://claude.ai/artifact/9SMyHHXpa1NHn9Kzf7PNF2 (privada), página "Escolhida: Régua clara e escura". Em caso de divergência, valem as specs e este documento.

## Goals / Non-Goals

**Goals:**

- Concentrar cores e medidas em variáveis, sem cor literal nas rotas.
- Reaproveitar a lógica atual de rotas, loaders e gaveta do menu.
- Isolar os cálculos da régua e do saldo em funções puras e testadas.

**Non-Goals:**

- Migrar o estilo para Tailwind ou adotar uma biblioteca de componentes.
- Reproduzir as direções B e C dos mockups.
- Criar testes de ponta a ponta automatizados.

## Decisions

### 1. Variáveis CSS com nomes por função

O `app.css` continua sendo a única fonte de estilo. As variáveis atuais são substituídas por estas, com o tema escuro no mesmo `@media (prefers-color-scheme: dark)`:

| Variável | Claro | Escuro | Uso |
|---|---|---|---|
| `--fundo` | `#EDF1F2` | `#1F2D37` | fundo da página |
| `--superficie` | `#FFFFFF` | `#2B3C48` | cartões e tabelas |
| `--campo` | `#FFFFFF` | `#1F2D37` | fundo de campos |
| `--destaque` | `#DCE7E9` | `#3A4E5B` | seleção, avisos neutros |
| `--texto` | `#16282D` | `#F0F4F6` | texto e marca da régua |
| `--texto-suave` | `#506369` | `#B4C3CC` | texto secundário |
| `--linha` | `#D3DCDE` | `#435764` | divisórias |
| `--borda` | `#6F878E` | `#8299A7` | borda de campos e botões secundários |
| `--primaria` | `#17454F` | `#F2A97C` | botão principal, links |
| `--sobre-primaria` | `#FFFFFF` | `#2A1B12` | texto no botão principal |
| `--lateral` | `#17454F` | `#18242C` | menu lateral |
| `--lateral-texto` | `#FFFFFF` | `#F0F4F6` | texto do menu |
| `--lateral-ativo` | `#2A5B66` | `#3A4E5B` | item atual do menu |
| `--marca` | `#F2B33D` | `#F2A97C` | símbolo |
| `--foco` | `#17454F` | `#F0F4F6` | contorno de foco; no menu lateral, usar `--marca` |
| `--trilho` | `#DFE6E8` | `#506674` | fundo da régua |
| `--nivel-ok` | `#2E7F8C` | `#8FCBDA` | régua em dia |
| `--nivel-baixo` | `#D4562B` | `#F2A97C` | régua abaixo do mínimo |
| `--texto-baixo` | `#A83C1A` | `#F2A97C` | texto de estoque baixo |
| `--texto-entrada` | `#1C6472` | `#8FCBDA` | tipo Entrada |
| `--perigo` | `#A83C1A` | `#FFA698` | excluir |
| `--alerta-fundo` | `#FBE7DF` | `#4C3B36` | fundo de erro e alerta |
| `--alerta-texto` | `#8C2F12` | `#FFD0B5` | texto de erro e alerta |

Duas cores do mockup claro mudam de propósito: a borda (`#8FA5AB`, 2,6:1 sobre branco) e o foco (`#F2B33D`, 1,6:1 sobre o fundo) não atingiam 3:1.

Raio de 8 px em controles e 12 px em cartões. Controles com 48 px de altura e botões de ícone com 44 px.

*Alternativa:* migrar para Tailwind. Descartada porque reescreveria tudo sem ganho para o objetivo e o projeto não o usa de fato.

### 2. Barlow e Barlow Semi Condensed pelo Google Fonts

Barlow (400, 500, 600) no texto e Barlow Semi Condensed (600, 700) em títulos e números de destaque, com `sans-serif` como alternativa. Substituem a Inter, que hoje é carregada sem ser usada. O `lang` do documento passa a `pt-BR`.

*Alternativa:* hospedar as fontes no projeto. Dá mais privacidade, mas o projeto já depende do Google Fonts; pode ser feito depois sem mudar as telas.

### 3. Menu lateral com a mesma marcação da gaveta

`protected-layout.tsx` mantém uma única lista de links e a lógica atual de foco, Esc e rolagem. Acima de 900 px, o CSS a mostra como coluna de 216 px; até 900 px, como gaveta. O destaque de seção vem do `NavLink` sem `end`, exceto no Início, para que `/produtos/novo` destaque Produtos. `/movimentacoes/nova` destaca Histórico.

### 4. Componentes compartilhados pequenos

- `Icone`: os SVGs hoje repetidos nas rotas.
- `Regua`: recebe saldo e mínimo; é decorativa (`aria-hidden`), e o texto ao lado carrega a informação.
- `DialogoExclusao`: usa o elemento nativo `<dialog>` com `showModal()`, que já resolve foco preso, Esc e fundo.
- `Aviso`: erro com `role="alert"` e sucesso com `role="status"`.
- `ListaVazia`: título, explicação e ação opcional.
- `FormSenha`: comum às duas telas de senha.

Botões, campos e cartões continuam sendo classes CSS, sem componente próprio.

### 5. Cálculos em `web/app/lib/estoque.ts`

Funções puras para o percentual da régua (`saldo / mínimo × 50`, limitado a 0–100, ou nulo com mínimo 0), leitura da quantidade digitada e saldo previsto. As contas são feitas em centésimos inteiros, porque o banco guarda duas casas e somas de ponto flutuante mostrariam valores como 5,499999.

A quantidade aceita apenas dígitos com uma vírgula ou um ponto e até duas casas. "1.000" é recusado, em vez de virar 1 ou 1000 por adivinhação.

Testes com Vitest, que usa a configuração do Vite já existente. *Alternativa:* Jest, como na API; exigiria configuração própria para ESM e TypeScript.

### 6. API com dois campos adicionais

`findEmFalta` inclui `unidade_medida` e `listarParaSelecao` inclui `quantidade_minima`. *Alternativa:* buscar cada produto por `GET /produtos/:id`; geraria uma requisição por item.

O total de produtos cadastrados no Início vem do campo `total` de `GET /produtos?por_pagina=1`, sem endpoint novo.

### 7. Nova movimentação permanece na tela

O `clientAction` devolve sucesso em vez de redirecionar. O React Router revalida o loader após a ação, o que atualiza os saldos. Em caso de erro, o loader também é revalidado, para mostrar o saldo atual. O botão fica desabilitado enquanto a navegação não estiver ociosa.

O tipo inicial vem de `?tipo=entrada|saida`; qualquer outro valor resulta em Entrada. "Repor" usa `?produto_id=<id>&tipo=entrada`.

### 8. Textos sem flexão de unidade

Como a unidade é texto livre, as frases evitam concordância: "Faltam 12 para o mínimo", "O estoque passa de 8 para 20". A unidade aparece ao lado do número, como cadastrada. Difere do mockup ("Faltam 12 sacos"), que supunha o plural.

## Risks / Trade-offs

- [No tema escuro, o cobre indica tanto ação quanto estoque baixo] → O estoque baixo sempre vem escrito, e a régua tem forma própria.
- [Trocar as variáveis quebra telas ainda não migradas] → As variáveis antigas viram apelidos das novas no início e são removidas na última etapa, com busca que comprove que não sobrou uso.
- [Quem usava o item "Nova movimentação" no menu pode estranhar] → Os botões ficam no topo do Início, a primeira tela após o login.
- [Quem esperava voltar para Produtos após registrar] → A tela confirma o registro e o menu continua à vista.
- [Front-end novo com API antiga deixaria unidade e mínimo indefinidos] → Publicar a API primeiro.
- [Não há testes visuais automatizados] → Verificação manual nos dois temas em 360, 768 e 1280 px, registrada nas tarefas.

## Migration Plan

1. Publicar a API com os campos adicionais. O front-end atual os ignora.
2. Publicar o front-end.
3. Para reverter, basta voltar a versão do front-end. Não há mudança de banco.
