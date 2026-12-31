import { Link, useLoaderData, useSubmit, Form } from "react-router";
import { apiFetch } from "../../lib/api-client";
import type { Route } from "./+types/historico";
import { useCamposDaUrl } from "../../lib/filtros";
import { dataHora, quantidade } from "../../lib/formato";
import { Icone } from "../../components/icone";
import { ListaVazia } from "../../components/lista-vazia";
import { Paginacao } from "../../components/paginacao";
import { TipoMovimentacao } from "../../components/tipo-movimentacao";

interface Movimentacao {
  id: number;
  tipo: string;
  quantidade: string;
  motivo: string | null;
  criado_em: string;
  produtos: { nome: string; unidade_medida: string };
  usuarios: { nome: string };
}

interface Produto {
  id: number;
  nome: string;
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const url = new URL(request.url);
  const produtoId = url.searchParams.get("produto_id") ?? "";
  const periodo = url.searchParams.get("periodo") ?? "hoje";
  const tipo = url.searchParams.get("tipo") ?? "";
  const params = new URLSearchParams();

  if (produtoId) params.set("produto_id", produtoId);
  if (periodo) params.set("periodo", periodo);
  params.set("pagina", url.searchParams.get("pagina") ?? "1");
  if (tipo) params.set("tipo", tipo);


  const [resposta, produtos] = await Promise.all([
    apiFetch(`/movimentacoes?${params.toString()}`),
    apiFetch("/produtos/selecao"),
  ]);

  const dados = resposta as {
    movimentacoes: Movimentacao[];
    total: number;
    pagina: number;
    totalPaginas: number;
  };

  return {
    movimentacoes: dados.movimentacoes,
    total: dados.total,
    pagina: dados.pagina,
    totalPaginas: dados.totalPaginas,
    produtos: produtos as Produto[],
    produtoId,
    periodo,
    tipo,
  };
}

export default function Historico() {
  const { movimentacoes, total, pagina, totalPaginas, produtos, produtoId, periodo, tipo } =
    useLoaderData<typeof clientLoader>();
  const submit = useSubmit();
  const filtrosRef = useCamposDaUrl({ produto_id: produtoId, tipo, periodo });
  const temFiltro = Boolean(produtoId || tipo || periodo !== "todos");

  return (
    <div className="pagina">
      <div className="cabecalho-pagina">
        <h1>Histórico</h1>
        <Link to="/movimentacoes/nova" className="botao-primario">
          <Icone nome="mais" />Nova movimentação
        </Link>
      </div>

      <div className="filtros">
        <Form method="get" ref={filtrosRef} onChange={(e) => submit(e.currentTarget)}>
          <input type="hidden" name="pagina" value="1" />

          <select
            id="produto_id"
            name="produto_id"
            defaultValue={produtoId}
            aria-label="Filtrar por produto"
          >
            <option value="">Todos os produtos</option>
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>

          <select name="tipo" defaultValue={tipo} aria-label="Filtrar por tipo">
            <option value="">Entradas e saídas</option>
            <option value="entrada">Só entradas</option>
            <option value="saida">Só saídas</option>
          </select>

          <select
            id="periodo"
            name="periodo"
            defaultValue={periodo}
            aria-label="Filtrar por período"
          >
            <option value="hoje">Hoje</option>
            <option value="semana">Últimos 7 dias</option>
            <option value="mes">Últimos 30 dias</option>
            <option value="todos">Todo o período</option>
          </select>
        </Form>
      </div>

      {movimentacoes.length === 0 ? (
        temFiltro ? (
          <ListaVazia
            titulo={
              periodo === "hoje" && !produtoId && !tipo
                ? "Nenhuma movimentação hoje"
                : "Nenhuma movimentação com esses filtros"
            }
          >
            <Link to="/movimentacoes?periodo=todos" className="botao-secundario">
              Limpar filtros
            </Link>
          </ListaVazia>
        ) : (
          <ListaVazia
            titulo="Ainda não há movimentações"
            explicacao="As entradas e saídas registradas aparecem aqui."
          >
            <Link to="/movimentacoes/nova" className="botao-primario">
              <Icone nome="mais" />Nova movimentação
            </Link>
          </ListaVazia>
        )
      ) : (
        <div className="cartao cartao-tabela">
          <table>
            <colgroup>
              <col style={{ width: "26%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "14%" }} />
              <col style={{ width: "17%" }} />
              <col style={{ width: "18%" }} />
              <col style={{ width: "13%" }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col">Produto</th>
                <th scope="col">Tipo</th>
                <th scope="col" className="numero">Quantidade</th>
                <th scope="col">Quando</th>
                <th scope="col">Motivo</th>
                <th scope="col">Quem</th>
              </tr>
            </thead>
            <tbody>
              {movimentacoes.map((m) => (
                <tr key={m.id}>
                  <td className="principal">{m.produtos.nome}</td>
                  <td data-rotulo="Tipo"><TipoMovimentacao tipo={m.tipo} /></td>
                  <td className="numero" data-rotulo="Quantidade">
                    {quantidade(m.quantidade)} {m.produtos.unidade_medida}
                  </td>
                  <td data-rotulo="Quando">{dataHora(m.criado_em)}</td>
                  <td data-rotulo="Motivo">{m.motivo ?? "Não informado"}</td>
                  <td data-rotulo="Quem">{m.usuarios.nome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && totalPaginas <= 1 && (
        <p className="texto-suave">
          {total} {total === 1 ? "movimentação" : "movimentações"}
        </p>
      )}
      <Paginacao
        pagina={pagina}
        totalPaginas={totalPaginas}
        total={total}
        rotulo="movimentações"
      />
    </div>
  );
}
