import { Link, useLoaderData, useActionData, Form } from "react-router";
import { apiFetch } from "../../lib/api-client";
import { Aviso } from "../../components/aviso";
import { Icone } from "../../components/icone";
import { ListaVazia } from "../../components/lista-vazia";
import type { Route } from "./+types/excluidos";

interface Usuario {
    id: number;
    nome: string;
    email: string;
}

export async function clientLoader() {
  const usuarios: Usuario[] = await apiFetch("/usuarios/inativos");
  return { usuarios };
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();

  try {
    await apiFetch(`/usuarios/${formData.get("id")}/reativar`, { method: "PATCH" });
    return { ok: true };
  } catch (erro) {
    return { erro: erro instanceof Error ? erro.message : "Erro ao reativar" };
  }
}

export default function UsuariosExcluidos() {
  const { usuarios } = useLoaderData<typeof clientLoader>();
  const actionData = useActionData<typeof clientAction>();

  return (
    <div className="pagina">
      <div className="cabecalho-pagina">
        <h1>Usuários excluídos</h1>
        <Link to="/usuarios" className="botao-secundario">
          <Icone nome="voltar" />Voltar para usuários
        </Link>
      </div>

      {actionData?.erro && <Aviso tipo="erro">{actionData.erro}</Aviso>}

      {usuarios.length === 0 ? (
        <ListaVazia titulo="Nenhum usuário excluído" />
      ) : (
        <>
          <p className="texto-suave">Eles não conseguem entrar no sistema. Reative para devolver o acesso.</p>
          <div className="cartao cartao-tabela">
            <table>
              <colgroup>
                <col style={{ width: "42%" }} />
                <col style={{ width: "38%" }} />
                <col style={{ width: "20%" }} />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col">Nome</th>
                  <th scope="col">E-mail</th>
                  <th scope="col" className="numero">Ação</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td className="principal">{u.nome}</td>
                    <td data-rotulo="E-mail">{u.email}</td>
                    <td className="acoes">
                      <div>
                        <Form method="post">
                          <input type="hidden" name="id" value={u.id} />
                          <button
                            type="submit"
                            className="botao-secundario"
                            aria-label={`Reativar ${u.nome}`}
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
