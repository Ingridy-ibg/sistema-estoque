import { redirect, Form, useActionData, useNavigation } from "react-router";
import { apiFetch } from "../lib/api-client";
import { Aviso } from "../components/aviso";
import { Marca } from "../components/marca";
import { setToken } from "../lib/session";
import type { Route } from "./+types/login";

export async function clientAction({ request }: Route.ClientActionArgs){
    const formData = await request.formData();
    const email = formData.get("email") as string;
    const senha = formData.get("senha") as string;

    try {
        const data = await apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, senha}),
        });
        setToken(data.access_token);
        return redirect("/");

    }catch (erro){
        return {erro: erro instanceof Error ? erro.message : "Erro ao fazer login" };

    }
}

// ilustração: a régua do sistema, com um dos produtos abaixo do mínimo
const REGUAS = [82, 30, 66, 92, 74];

export default function Login() {
  const actionData = useActionData<typeof clientAction>();
  const enviando = useNavigation().state !== "idle";

  return (
    <div className="login">
      <div className="login-painel">
        <Marca />
        <div className="login-reguas" aria-hidden="true">
          {REGUAS.map((nivel) => (
            <div key={nivel}>
              <span className={nivel < 50 ? "baixo" : undefined} style={{ width: `${nivel}%` }} />
            </div>
          ))}
        </div>
      </div>

      <main>
        <Form method="post" className="formulario">
          <h1>Entrar no estoque</h1>

          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" autoComplete="username" required />
          </div>

          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              name="senha"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>

          {actionData?.erro && <Aviso tipo="erro">{actionData.erro}</Aviso>}

          <button type="submit" disabled={enviando} className="botao-primario">
            {enviando ? "Entrando..." : "Entrar"}
          </button>
        </Form>
      </main>
    </div>
  );
}
