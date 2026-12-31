import { useEffect, useRef } from "react";
import { useLoaderData, useActionData, useNavigation, Form, Link } from "react-router";
import { apiFetch } from "../../lib/api-client";
import type { Route } from "./+types/lista";
import { getUsuarioId } from "../../lib/session";
import { Aviso } from "../../components/aviso";
import { DialogoExclusao } from "../../components/dialogo-exclusao";
import { Icone } from "../../components/icone";
import { ListaVazia } from "../../components/lista-vazia";
import { Paginacao } from "../../components/paginacao";

interface Usuario {
    id: number;
    nome: string;
    email: string;
}

export async function clientLoader({ request }: Route.ClientLoaderArgs){
    const pagina = new URL(request.url).searchParams.get("pagina") ?? "1";

    const dados = (await apiFetch(`/usuarios?pagina=${pagina}`)) as {
        usuarios: Usuario[];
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
      await apiFetch(`/usuarios/${formData.get("id")}`, { method: "DELETE" });
      return { ok: true };
    }

    const nome = formData.get("nome") as string;
    await apiFetch("/usuarios", {
      method: "POST",
      body: JSON.stringify({ nome, email: formData.get("email"), senha: formData.get("senha") }),
    });
    return { criado: nome };
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : "Erro na operação";
    // cada erro aparece junto da ação que falhou: na lista ou no cadastro
    return intent === "excluir" ? { erroExclusao: mensagem } : { erroCadastro: mensagem };
  }
}

export default function ListaUsuarios() {
  const { usuarios, total, pagina, totalPaginas } = useLoaderData<typeof clientLoader>();
  const actionData = useActionData<typeof clientAction>();
  const enviando = useNavigation().state !== "idle";
  const usuarioLogadoId = getUsuarioId();
  const cadastroRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (actionData?.criado) cadastroRef.current?.reset();
  }, [actionData]);

  return (
    <div className="pagina">
      <h1>Usuários</h1>

      {actionData?.erroExclusao && <Aviso tipo="erro">{actionData.erroExclusao}</Aviso>}

      <div className="lado-a-lado">
        <div className="pagina principal-lado">
          <section className="cartao cartao-tabela">
            <div className="cabecalho-secao">
              <h2>{total === 1 ? "1 usuário ativo" : `${total} usuários ativos`}</h2>
              <Link to="/usuarios/excluidos" className="link">Ver excluídos</Link>
            </div>

            {usuarios.length === 0 ? (
              <ListaVazia titulo="Nenhum usuário ativo" />
            ) : (
              <table>
                <thead>
                  <tr>
                    <th scope="col">Nome</th>
                    <th scope="col">E-mail</th>
                    <th scope="col" className="numero">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((u) => {
                    const ehVoce = u.id === usuarioLogadoId;
                    const rotuloSenha = ehVoce
                      ? "Alterar minha senha"
                      : `Redefinir senha de ${u.nome}`;
                    return (
                      <tr key={u.id}>
                        <td className="principal">
                          {u.nome}
                          {ehVoce && <span className="detalhe">Você</span>}
                        </td>
                        <td data-rotulo="E-mail">{u.email}</td>
                        <td className="acoes">
                          <div>
                            <Link
                              to={ehVoce ? "/minha-senha" : `/usuarios/${u.id}/senha`}
                              className="botao-icone"
                              title={rotuloSenha}
                              aria-label={rotuloSenha}
                            >
                              <Icone nome="senha" />
                            </Link>
                            {!ehVoce && (
                              <DialogoExclusao
                                id={u.id}
                                rotulo={`Remover acesso de ${u.nome}`}
                                titulo={`Remover o acesso de ${u.nome}?`}
                                consequencia="A pessoa deixa de entrar no sistema. Você pode reativá-la em Usuários excluídos."
                                confirmar="Remover acesso"
                              />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>

          <Paginacao pagina={pagina} totalPaginas={totalPaginas} total={total} rotulo="usuários" />
        </div>

        <Form method="post" ref={cadastroRef} className="cartao formulario apoio-lado">
          <h2>Novo usuário</h2>
          <div className="campo">
            <label htmlFor="nome">Nome</label>
            <input id="nome" name="nome" type="text" autoComplete="off" required />
          </div>
          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" autoComplete="off" required />
          </div>
          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              name="senha"
              type="password"
              autoComplete="new-password"
              minLength={6}
              aria-describedby="senha_dica"
              required
            />
            <span id="senha_dica" className="dica">Mínimo de 6 caracteres.</span>
          </div>

          {actionData?.erroCadastro && <Aviso tipo="erro">{actionData.erroCadastro}</Aviso>}
          {actionData?.criado && (
            <Aviso tipo="sucesso">{actionData.criado} já pode entrar no sistema.</Aviso>
          )}

          <button type="submit" disabled={enviando} className="botao-primario">
            {enviando ? "Criando..." : "Criar usuário"}
          </button>
        </Form>
      </div>
    </div>
  );
}
