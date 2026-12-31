import { useEffect, useRef } from "react";
import { Link, useLoaderData, useActionData, useNavigation, Form } from "react-router";
import { apiFetch } from "../../lib/api-client";
import type { Route } from "./+types/lista";
import { Aviso } from "../../components/aviso";
import { DialogoExclusao } from "../../components/dialogo-exclusao";
import { ListaVazia } from "../../components/lista-vazia";
import { Paginacao } from "../../components/paginacao";

interface Categoria {
  id: number;
  nome: string;
  descricao: string | null;
  _count: { produtos: number };
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const pagina = new URL(request.url).searchParams.get("pagina") ?? "1";

  const dados = (await apiFetch(`/categorias?pagina=${pagina}`)) as {
    categorias: Categoria[];
    total: number;
    pagina: number;
    totalPaginas: number;
  };

  return dados;
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  try {
    if (intent === "excluir") {
      await apiFetch(`/categorias/${formData.get("id")}`, { method: "DELETE" });
      return { ok: true };
    }

    const nome = formData.get("nome") as string;
    await apiFetch("/categorias", {
      method: "POST",
      body: JSON.stringify({ nome, descricao: formData.get("descricao") || undefined }),
    });
    return { criada: nome };
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "Erro na operação";
    // cada erro aparece junto da ação que falhou: na lista ou no cadastro
    return intent === "excluir" ? { erroExclusao: mensagem } : { erroCadastro: mensagem };
  }
}

export default function ListaCategorias() {
  const { categorias, total, pagina, totalPaginas } = useLoaderData<typeof clientLoader>();
  const actionData = useActionData<typeof clientAction>();
  const enviando = useNavigation().state !== "idle";
  const cadastroRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (actionData?.criada) cadastroRef.current?.reset();
  }, [actionData]);

  return (
    <div className="pagina">
      <h1>Categorias</h1>

      <Form method="post" ref={cadastroRef} className="cartao formulario form-categoria">
        <h2>Nova categoria</h2>
        <div className="campos">
          <div className="campo">
            <label htmlFor="nome">Nome</label>
            <input id="nome" name="nome" type="text" required />
          </div>
          <div className="campo" style={{ flexGrow: 2 }}>
            <label htmlFor="descricao">Descrição <span>(opcional)</span></label>
            <input id="descricao" name="descricao" type="text" />
          </div>
        </div>

        {actionData?.erroCadastro && <Aviso tipo="erro">{actionData.erroCadastro}</Aviso>}
        {actionData?.criada && (
          <Aviso tipo="sucesso">Categoria {actionData.criada} adicionada.</Aviso>
        )}

        <div className="acoes-formulario">
          <button type="submit" disabled={enviando} className="botao-primario">
            {enviando ? "Salvando..." : "Adicionar categoria"}
          </button>
        </div>
      </Form>

      {actionData?.erroExclusao && <Aviso tipo="erro">{actionData.erroExclusao}</Aviso>}

      {categorias.length === 0 ? (
        <ListaVazia
          titulo="Ainda não há categorias"
          explicacao="Adicione a primeira acima para organizar os produtos."
        />
      ) : (
        <div className="cartao cartao-tabela">
          <table>
            <colgroup>
              <col style={{ width: "28%" }} />
              <col style={{ width: "46%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "13%" }} />
            </colgroup>

            <thead>
              <tr>
                <th scope="col">Nome</th>
                <th scope="col">Descrição</th>
                <th scope="col" className="numero">Produtos</th>
                <th scope="col" className="numero">Ação</th>
              </tr>
            </thead>

            <tbody>
              {categorias.map((categoria) => (
                <tr key={categoria.id}>
                  <td className="principal">
                    <Link to={`/produtos?categoria_id=${categoria.id}`}>{categoria.nome}</Link>
                  </td>
                  <td data-rotulo="Descrição">{categoria.descricao || "Sem descrição"}</td>
                  <td className="numero" data-rotulo="Produtos">{categoria._count.produtos}</td>
                  <td className="acoes">
                    <div>
                      <DialogoExclusao
                        id={categoria.id}
                        rotulo={`Excluir ${categoria.nome}`}
                        titulo={`Excluir a categoria ${categoria.nome}?`}
                        consequencia="A categoria será apagada e não poderá ser recuperada."
                        confirmar="Excluir categoria"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Paginacao pagina={pagina} totalPaginas={totalPaginas} total={total} rotulo="categorias" />
    </div>
  );
}
