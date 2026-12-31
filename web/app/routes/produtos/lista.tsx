import { Link, useActionData, useLoaderData, useSubmit, Form } from "react-router";
import { apiFetch } from "../../lib/api-client";
import type { Route } from "./+types/lista";
import { useCamposDaUrl } from "../../lib/filtros";
import { estaBaixo } from "../../lib/estoque";
import { moeda, quantidade } from "../../lib/formato";
import { Aviso } from "../../components/aviso";
import { DialogoExclusao } from "../../components/dialogo-exclusao";
import { Icone } from "../../components/icone";
import { ListaVazia } from "../../components/lista-vazia";
import { Paginacao } from "../../components/paginacao";
import { Regua } from "../../components/regua";

interface Produto {
  id: number;
  nome: string;
  unidade_medida: string;
  quantidade_atual: string;
  quantidade_minima: string;
  preco_custo: string;
  preco_venda: string;
  categorias: { nome: string } | null;
}

interface Categoria {
  id: number;
  nome: string;
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();

  try {
    await apiFetch(`/produtos/${formData.get("id")}`, { method: "DELETE" });
    return { ok: true };
  } catch (erro) {
    return { erro: erro instanceof Error ? erro.message : "Erro ao excluir produto" };
  }
}

export async function clientLoader( { request }: Route.ClientLoaderArgs) {
  const url = new URL(request.url);
  const categoriaId = url.searchParams.get("categoria_id") ?? "";
  const busca = url.searchParams.get("busca") ?? "";
  const emFalta = url.searchParams.get("em_falta") === "1";
  const pagina = url.searchParams.get("pagina") ?? "1";

  const params = new URLSearchParams();
  if (categoriaId) params.set("categoria_id", categoriaId);
  if (busca) params.set("busca", busca);
  if (emFalta) params.set("em_falta", "1");
  params.set("pagina", pagina);

  const [resposta, categorias] = await Promise.all([
   apiFetch(`/produtos?${params.toString()}`),
   apiFetch("/categorias/selecao"),
  ]);

    const dados = resposta as {
    produtos: Produto[];
    total: number;
    pagina: number;
    totalPaginas: number;
  };


  return {
    produtos: dados.produtos,
    total: dados.total,
    pagina: dados.pagina,
    totalPaginas: dados.totalPaginas,
    categorias: categorias as Categoria[],
    categoriaId,
    busca,
    emFalta,
  };

} 

export default function ListaProdutos() {
  const { produtos, total, pagina, totalPaginas, categorias, categoriaId, busca, emFalta } =
    useLoaderData<typeof clientLoader>();
  const actionData = useActionData<typeof clientAction>();
  const submit = useSubmit();
  const filtrosRef = useCamposDaUrl({ busca, categoria_id: categoriaId, em_falta: emFalta });
  const temFiltro = Boolean(busca || categoriaId || emFalta);

  // digitar troca a URL a cada tecla: `replace` evita encher o histórico de voltas
  const aoMudarFiltro = (evento: React.FormEvent<HTMLFormElement>) => {
    const digitando = (evento.target as HTMLElement).id === "busca";
    submit(evento.currentTarget, { replace: digitando });
  };

  return (
    <div className="pagina">
      <div className="cabecalho-pagina">
        <h1>Produtos</h1>
        <Link to="/produtos/novo" className="botao-primario">
          <Icone nome="mais" />Novo produto
        </Link>
      </div>

      <div className="filtros">
        <Form method="get" ref={filtrosRef} onChange={aoMudarFiltro}>
          <input type="hidden" name="pagina" value="1" />

          <input
            id="busca"
            name="busca"
            type="search"
            defaultValue={busca}
            placeholder="Pesquisar produto"
            aria-label="Pesquisar produto"
          />

          <select
            id="categoria_id"
            name="categoria_id"
            defaultValue={categoriaId}
            aria-label="Filtrar por categoria"
          >
            <option value="">Todas as categorias</option>
            <option value="sem">Sem categoria</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>

          <label htmlFor="em_falta" className="pilula">
            <input
              id="em_falta"
              name="em_falta"
              type="checkbox"
              value="1"
              defaultChecked={emFalta}
            />
            Apenas em falta
          </label>
        </Form>

        <Link to="/produtos/excluidos" className="link">Ver excluídos</Link>
      </div>

      {actionData?.erro && <Aviso tipo="erro">{actionData.erro}</Aviso>}

      {produtos.length === 0 ? (
        temFiltro ? (
          <ListaVazia titulo="Nenhum produto encontrado com esses filtros">
            <Link to="/produtos" className="botao-secundario">Limpar filtros</Link>
          </ListaVazia>
        ) : (
          <ListaVazia
            titulo="Ainda não há produtos"
            explicacao="Cadastre o primeiro para começar a controlar o estoque."
          >
            <Link to="/produtos/novo" className="botao-primario">
              <Icone nome="mais" />Novo produto
            </Link>
          </ListaVazia>
        )
      ) : (
        <div className="cartao cartao-tabela">
          <table>
            <colgroup>
              <col style={{ width: "26%" }} />
              <col style={{ width: "24%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "16%" }} />
            </colgroup>

            <thead>
              <tr>
                <th scope="col">Produto</th>
                <th scope="col">Estoque</th>
                <th scope="col" className="numero">Mínimo</th>
                <th scope="col" className="numero">Custo</th>
                <th scope="col" className="numero">Venda</th>
                <th scope="col" className="numero">Ações</th>
              </tr>
            </thead>

            <tbody>
              {produtos.map((produto) => {
                const baixo = estaBaixo(produto.quantidade_atual, produto.quantidade_minima);
                return (
                  <tr key={produto.id}>
                    <td className="principal">
                      <Link
                        to={`/movimentacoes/nova?produto_id=${produto.id}`}
                        className="link-discreto"
                      >
                        {produto.nome}
                      </Link>
                      <span className="detalhe">{produto.categorias?.nome ?? "Sem categoria"}</span>
                    </td>
                    <td className="nivel">
                      <span className={baixo ? "texto-baixo" : undefined}>
                        {quantidade(produto.quantidade_atual)} {produto.unidade_medida}
                        {baixo && ", abaixo do mínimo"}
                      </span>
                      <Regua saldo={produto.quantidade_atual} minimo={produto.quantidade_minima} />
                    </td>
                    <td className="numero" data-rotulo="Mínimo">
                      {quantidade(produto.quantidade_minima)}
                    </td>
                    <td className="numero" data-rotulo="Custo">{moeda(produto.preco_custo)}</td>
                    <td className="numero" data-rotulo="Venda">{moeda(produto.preco_venda)}</td>
                    <td className="acoes">
                      <div>
                        <Link
                          to={`/movimentacoes?produto_id=${produto.id}&periodo=todos`}
                          className="botao-icone"
                          title={`Histórico de ${produto.nome}`}
                          aria-label={`Histórico de ${produto.nome}`}
                        >
                          <Icone nome="historico" />
                        </Link>
                        <Link
                          to={`/produtos/${produto.id}/editar`}
                          className="botao-icone"
                          title={`Editar ${produto.nome}`}
                          aria-label={`Editar ${produto.nome}`}
                        >
                          <Icone nome="editar" />
                        </Link>
                        <DialogoExclusao
                          id={produto.id}
                          rotulo={`Excluir ${produto.nome}`}
                          titulo={`Excluir ${produto.nome}?`}
                          consequencia="O produto sai da lista, mas o histórico continua guardado. Você pode reativá-lo em Produtos excluídos."
                          confirmar="Excluir produto"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {total > 0 && totalPaginas <= 1 && (
        <p className="texto-suave">{total} {total === 1 ? "produto" : "produtos"}</p>
      )}
      <Paginacao pagina={pagina} totalPaginas={totalPaginas} total={total} rotulo="produtos" />
    </div>
  );
}
