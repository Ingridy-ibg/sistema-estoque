# 📦 Sistema de Estoque

Aplicação full stack para controle de estoque de pequenos negócios: cadastro de produtos e categorias, registro de entradas e saídas, alertas de estoque baixo e gestão de usuários com níveis de acesso.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS_11-E0234E?logo=nestjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?logo=react&logoColor=black)
![React Router](https://img.shields.io/badge/React_Router_8-CA4245?logo=reactrouter&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

<!-- 🔗 Adicione aqui o link da aplicação publicada: **[Ver demo](https://...)** -->

<!-- 📸 Adicione aqui um print ou GIF do dashboard:
![Dashboard](docs/dashboard.png)
-->

---

## ✨ Funcionalidades

- **Início** com os produtos que precisam de reposição, quanto falta em cada um e um atalho para repor, além do valor total do estoque e das últimas movimentações.
- **Régua de nível**: uma barra com o estoque mínimo marcado no meio mostra de relance quais produtos estão baixos.
- **Produtos**: cadastro com preço de custo/venda, unidade de medida e estoque mínimo; busca por nome, filtro por categoria e por "em falta"; exclusão lógica com tela para reativar.
- **Movimentações**: entradas e saídas com previsão do saldo antes de registrar e atualização automática do estoque, com histórico filtrável por produto, tipo e período (hoje, 7 dias, 30 dias).
- **Categorias** para organizar os produtos.
- **Usuários** com papéis `admin` e `operador`: só administradores criam, desativam, reativam e redefinem senhas; qualquer usuário troca a própria senha.
- **Autenticação JWT** com rotas protegidas na API e no front-end.
- **Tema claro e escuro**, conforme a preferência do aparelho, e **layout responsivo**, utilizável no celular.

## 🧠 Decisões técnicas que valem destaque

**Consistência do estoque com transações.** Uma movimentação faz três coisas: valida o saldo, atualiza a quantidade do produto e grava o registro no histórico. Tudo roda dentro de um `prisma.$transaction`, então ou acontece tudo, ou nada. Uma saída maior que o saldo disponível é rejeitada com uma mensagem clara, e o estoque nunca fica negativo.

**Exclusão lógica (soft delete).** Produtos e usuários não são apagados, apenas marcados como inativos. O histórico de movimentações continua íntegro, sem referências quebradas, e o registro pode ser reativado depois.

**Duplicidade sem diferenciar maiúsculas e minúsculas.** "Arroz" e "arroz" contam como o mesmo produto. Se o nome pertence a um produto excluído, a API orienta o usuário a reativá-lo em vez de criar um duplicado.

**Paginação robusta e testada.** A lógica de paginação foi isolada em uma função pura ([`api/src/common/paginacao.ts`](api/src/common/paginacao.ts)) que normaliza páginas inválidas (zero, negativa, fracionada ou além do total) e é coberta por testes unitários com Jest.

**Validação em todas as camadas.**
- DTOs com `class-validator` e `ValidationPipe` global com `whitelist` e `forbidNonWhitelisted`: campos desconhecidos são rejeitados.
- A API se recusa a subir se `JWT_SECRET` ou `DATABASE_URL` não estiverem definidas, em vez de falhar silenciosamente no primeiro login.
- Mensagem de login genérica ("E-mail ou senha inválidos") para não revelar quais e-mails estão cadastrados.

**Autorização por papel verificada no banco.** O `AdminGuard` consulta o papel e o status do usuário a cada requisição, em vez de confiar só no token. Um admin rebaixado ou desativado perde o acesso na hora, sem esperar o JWT expirar.

**Pronto para produção.**
- `Dockerfile` multi-stage para a API, que aplica as migrations (`prisma migrate deploy`) antes de aceitar tráfego.
- Front-end configurado para deploy na Vercel.
- Compatível com Postgres gerenciado (Neon, Supabase) via driver adapter `@prisma/adapter-pg`.
- Script para criar o primeiro administrador que lê a senha de variável de ambiente, não de argumento de linha de comando, para que ela não fique no histórico do shell.

## 🏗️ Arquitetura

```
sistema-estoque/
├── api/                  # Back-end — NestJS + Prisma
│   ├── prisma/           # schema e migrations
│   ├── scripts/          # criação do primeiro admin
│   └── src/
│       ├── auth/         # login, JWT guard e admin guard
│       ├── produtos/
│       ├── categorias/
│       ├── movimentacoes/
│       ├── usuarios/
│       ├── common/       # utilitários compartilhados (paginação)
│       └── prisma/       # PrismaService
├── web/                  # Front-end — React Router 8 (SPA) + Tailwind
│   └── app/
│       ├── routes/       # telas, com dados carregados via clientLoader
│       ├── components/
│       └── lib/          # cliente HTTP, sessão e cálculos de estoque
└── docker-compose.yml    # PostgreSQL para desenvolvimento
```

A API segue a arquitetura modular do NestJS (um módulo por domínio, com controller, service e DTOs). O front-end usa os `clientLoader`s do React Router para buscar os dados de cada rota, com requisições em paralelo (`Promise.all`) no início.

### Modelo de dados

```mermaid
erDiagram
    categorias ||--o{ produtos : agrupa
    produtos ||--o{ movimentacoes : possui
    usuarios ||--o{ movimentacoes : registra

    produtos {
        int id
        string nome
        string unidade_medida
        decimal quantidade_atual
        decimal quantidade_minima
        decimal preco_custo
        decimal preco_venda
        bool ativo
    }
    movimentacoes {
        int id
        string tipo "entrada | saida"
        decimal quantidade
        string motivo
        datetime criado_em
    }
    usuarios {
        int id
        string nome
        string email
        string papel "admin | operador"
        bool ativo
    }
    categorias {
        int id
        string nome
        string descricao
    }
```

## 🚀 Como rodar localmente

**Pré-requisitos:** Node.js 22+ e Docker.

### 1. Banco de dados

```bash
docker compose up -d
```

O PostgreSQL sobe na porta `5434`.

### 2. API

```bash
cd api
cp .env.example .env        # preencha o JWT_SECRET (ex.: openssl rand -base64 48)
npm install
npx prisma migrate deploy
npm run prisma:generate
ADMIN_EMAIL="admin@exemplo.com" ADMIN_SENHA="troque-esta-senha" ADMIN_NOME="Admin" npm run seed:admin
npm run start:dev
```

A API fica em `http://localhost:3000`.

### 3. Front-end

```bash
cd web
cp .env.example .env
npm install
npm run dev
```

Acesse `http://localhost:5173` e entre com o administrador criado no passo anterior.

### Testes

```bash
cd api
npm test
```

```bash
cd web
npm test            # cálculos da régua, da quantidade e do saldo previsto
npm run typecheck
```

## 🔌 Principais endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/auth/login` | Autentica e devolve o token JWT |
| `GET` | `/produtos` | Lista paginada com busca e filtros |
| `GET` | `/produtos/em-falta` | Produtos abaixo do estoque mínimo |
| `GET` | `/produtos/valor-total` | Valor total do estoque |
| `GET` | `/produtos/:id/historico` | Movimentações de um produto |
| `PATCH` | `/produtos/:id/reativar` | Reativa um produto excluído |
| `POST` | `/movimentacoes` | Registra entrada ou saída |
| `GET` | `/movimentacoes` | Histórico com filtros de período e tipo |
| `GET` | `/categorias` | Lista de categorias |
| `POST` | `/usuarios` | Cria usuário *(admin)* |
| `PATCH` | `/usuarios/minha-senha` | Altera a própria senha |

Todas as rotas, exceto o login, exigem `Authorization: Bearer <token>`.

## 🛣️ Próximos passos

- [ ] Documentação interativa da API com Swagger
- [ ] Testes end-to-end dos fluxos de movimentação
- [ ] Pipeline de CI com lint e testes a cada push
- [ ] Exportação de relatórios em CSV

---

Desenvolvido por **Ingridy** · [GitHub](https://github.com/Ingridy-ibg)
<!-- Adicione aqui o seu LinkedIn: · [LinkedIn](https://linkedin.com/in/...) -->
