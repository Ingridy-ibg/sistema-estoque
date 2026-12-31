import { Link, useLoaderData } from "react-router";
import { apiFetch } from "../lib/api-client";
import type { Route } from "./+types/dashboard";
import { Icone } from "../components/icone";
import { ListaVazia } from "../components/lista-vazia";
import { Paginacao } from "../components/paginacao";
import { Regua } from "../components/regua";
import { TipoMovimentacao } from "../components/tipo-movimentacao";
import { quantoFalta } from "../lib/estoque";
import { dataHora, moeda, quantidade } from "../lib/formato";

type Pagina<Chave extends string, Item> = {
  [K in Chave]: Item[];
} & {
  total: number;
  pagina: number;
  totalPaginas: number;
};

interface ProdutoEmFalta {
  id: number;
  nome: string;
  unidade_medida: string;
  quantidade_atual: string;
  quantidade_minima: string;
}

interface Movimentacao {
  id: number;
  tipo: string;
  quantidade: string;
  motivo: string | null;
  criado_em: string;
  produtos: { nome: string; unidade_medida: string };
  usuarios: { nome: string };
}

const POR_PAGINA = 5;

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const paginaFalta = new URL(request.url).searchParams.get("pagina_falta") ?? "1";

  const [emFalta, valorTotal, movimentacoes, produtos] = await Promise.all([
    apiFetch(`/produtos/em-falta?pagina=${paginaFalta}&por_pagina=${POR_PAGINA}`),
    apiFetch("/produtos/valor-total"),
    apiFetch(`/movimentacoes?limite=${POR_PAGINA}`),
    // só interessa o total de produtos cadastrados
    apiFetch("/produtos?por_pagina=1"),
  ]);

  return {
    emFalta: emFalta as Pagina<"produtos", ProdutoEmFalta>,
    valorTotal: valorTotal as { valor_total: string | null },
    // sem paginação aqui: só as últimas movimentações
    ultimasMovimentacoes: (movimentacoes as Pagina<"movimentacoes", Movimentacao>).movimentacoes,
    totalProdutos: (produtos as { total: number }).total,
  };
}

export default function Dashboard() {
  const { emFalta, valorTotal, ultimasMovimentacoes, totalProdutos } =
    useLoaderData<typeof clientLoader>();

  return (
    <div className="pagina">
      <div className="cabecalho-pagina">
        <h1>Início</h1>
        <div>
          <Link to="/movimentacoes/nova?tipo=saida" className="botao-secundario">
            <Icone nome="saida" />Registrar saída
          </Link>
          <Link to="/movimentacoes/nova?tipo=entrada" className="botao-primario">
            <Icone nome="entrada" />Registrar entrada
          </Link>
        </div>
      </div>

      {totalProdutos === 0 ? (
        <ListaVazia
          titulo="Ainda não há produtos"
          explicacao="Cadastre o primeiro para começar a controlar o estoque."
        >
          <Link to="/produtos/novo" className="botao-primario">
            <Icone nome="mais" />Novo produto
          </Link>
        </ListaVazia>
      ) : emFalta.total === 0 ? (
        <ListaVazia
          titulo="Todos os produtos estão com estoque em dia"
          explicacao="Quando algum ficar abaixo do mínimo, ele aparece aqui."
        />
      ) : (
        <section className="cartao cartao-tabela">
          <div className="cabecalho-secao">
            <h2>
              {emFalta.total === 1
                ? "1 produto precisa de reposição"
                : `${emFalta.total} produtos precisam de reposição`}
            </h2>
            <span className="legenda-marca">Marca do estoque mínimo</span>
          </div>

          <ul className="reposicao">
            {emFalta.produtos.map((p) => (
              <li key={p.id}>
                <div>
                  <h3>{p.nome}</h3>
                  <span className="texto-baixo">
                    Faltam {quantidade(quantoFalta(p.quantidade_atual, p.quantidade_minima))} para
                    o mínimo
                  </span>
                </div>
                <Regua saldo={p.quantidade_atual} minimo={p.quantidade_minima} />
                <div className="numero">
                  <span className="saldo-destaque">{quantidade(p.quantidade_atual)}</span>{" "}
                  <span className="texto-suave">{p.unidade_medida}</span>
                  <span className="detalhe">mínimo {quantidade(p.quantidade_minima)}</span>
                </div>
                <Link
                  to={`/movimentacoes/nova?produto_id=${p.id}&tipo=entrada`}
                  className="botao-secundario"
                  aria-label={`Repor ${p.nome}`}
                >
                  Repor
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Paginacao
        pagina={emFalta.pagina}
        totalPaginas={emFalta.totalPaginas}
        total={emFalta.total}
        rotulo="produtos em falta"
        param="pagina_falta"
      />

      <div className="lado-a-lado">
        <section className="cartao cartao-tabela principal-lado">
          <div className="cabecalho-secao">
            <h2>Últimas movimentações</h2>
            <Link to="/movimentacoes" className="link">Ver histórico</Link>
          </div>
          {ultimasMovimentacoes.length === 0 ? (
            <ListaVazia titulo="Nenhuma movimentação registrada" />
          ) : (
            <table>
              <thead>
                <tr>
                  <th scope="col">Produto</th>
                  <th scope="col">Tipo</th>
                  <th scope="col" className="numero">Quantidade</th>
                  <th scope="col">Quando</th>
                  <th scope="col">Quem</th>
                </tr>
              </thead>
              <tbody>
                {ultimasMovimentacoes.map((m) => (
                  <tr key={m.id}>
                    <td className="principal">{m.produtos.nome}</td>
                    <td data-rotulo="Tipo"><TipoMovimentacao tipo={m.tipo} /></td>
                    <td className="numero" data-rotulo="Quantidade">
                      {quantidade(m.quantidade)} {m.produtos.unidade_medida}
                    </td>
                    <td data-rotulo="Quando">{dataHora(m.criado_em)}</td>
                    <td data-rotulo="Quem">{m.usuarios.nome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="cartao valor-estoque apoio-lado">
          <h2>Valor em estoque</h2>
          <strong>{moeda(valorTotal.valor_total ?? 0)}</strong>
          <p>
            {totalProdutos} {totalProdutos === 1 ? "produto cadastrado" : "produtos cadastrados"}
          </p>
        </section>
      </div>
    </div>
  );
}
