import { useActionData } from "react-router";
import { FormSenha, lerSenhas } from "../components/form-senha";
import { apiFetch } from "../lib/api-client";
import type { Route } from "./+types/minha-senha";

export async function clientAction({ request }: Route.ClientActionArgs) {
  const leitura = lerSenhas(await request.formData());
  if ("erro" in leitura) return { erro: leitura.erro };

  try {
    await apiFetch("/usuarios/minha-senha", {
      method: "PATCH",
      body: JSON.stringify({ senha_nova: leitura.senha }),
    });
    return { ok: true as const };
  } catch (erro) {
    return { erro: erro instanceof Error ? erro.message : "Erro ao alterar senha" };
  }
}

export default function MinhaSenha() {
  const actionData = useActionData<typeof clientAction>();

  return <FormSenha titulo="Alterar minha senha" cancelar="/" retorno={actionData} />;
}
