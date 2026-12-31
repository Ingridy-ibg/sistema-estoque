import { Link, useLoaderData, useActionData, Form } from "react-router";
import { apiFetch } from "../../lib/api-client";
import { Aviso } from "../../components/aviso";
import { Icone } from "../../components/icone";
import { ListaVazia } from "../../components/lista-vazia";
import type { Route } from "./+types/excluidos";

interface Produto {
  id: number;
  nome: string;
  unidade_medida: string;
  categorias: { nome: string } | null;
}

export async function clientLoader() {
  const produtos: Produto[] = await apiFetch("/produtos/inativos");
  return { produtos };
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();

  try {
    await apiFetch(`/produtos/${formData.get("id")}/reativar`, { method: "PATCH" });
    return { ok: true };
  } catch (erro) {
    return { erro: erro instanceof Error ? erro.message : "Erro ao reativar" };
  }
}

export default function ProdutosExcluidos() {
  const { produtos } = useLoaderData<typeof clientLoader>();
  const actionData = useActionData<typeof clientAction>();

  return (
    <div className="pagina">
      <div className="cabecalho-pagina">
        <h1>Produtos excluídos</h1>
        <Link to="/produtos" className="botao-secundario">
          <Icone nome="voltar" />Voltar para produtos
        </Link>
      </div>

      {actionData?.erro && <Aviso tipo="erro">{actionData.erro}</Aviso>}

      {produtos.length === 0 ? (
        <ListaVazia titulo="Nenhum produto excluído" />
      ) : (
        <>
          <p className="texto-suave">O histórico deles continua guardado. Reative para voltar a movimentar.</p>
          <div className="cartao cartao-tabela">
            <table>
              <colgroup>
                <col style={{ width: "42%" }} />
                <col style={{ width: "38%" }} />
                <col style={{ width: "20%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Produto</th>
                  <th scope="col">Categoria</th>
                  <th scope="col" className="numero">Ação</th>
                </tr>
              </thead>
              <tbody>
                {produtos.map((p) => (
                  <tr key={p.id}>
                    <td className="principal">{p.nome}</td>
                    <td data-rotulo="Categoria">{p.categorias?.nome ?? "Sem categoria"}</td>
                    <td className="acoes">
                      <div>
                        <Form method="post">
                          <input type="hidden" name="id" value={p.id} />
                          <button
                            type="submit"
                            className="botao-secundario"
                            aria-label={`Reativar ${p.nome}`}
                          >
                            Reativar
                          </button>
                        </Form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
