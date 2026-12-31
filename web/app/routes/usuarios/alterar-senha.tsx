import { useActionData, useLoaderData } from "react-router";
import { FormSenha, lerSenhas } from "../../components/form-senha";
import { apiFetch } from "../../lib/api-client";
import type { Route } from "./+types/alterar-senha";

interface Usuario {
  id: number;
  nome: string;
  email: string;
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
    const usuarios: Usuario[] = await apiFetch("/usuarios/selecao");
    const usuario = usuarios.find((u) => String(u.id) === params.id);
    
    if(!usuario){
        throw new Error("Usuário não encontrado");
    }

    return { usuario };
}

export async function clientAction({ request, params }: Route.ClientActionArgs) {
  const leitura = lerSenhas(await request.formData());
  if ("erro" in leitura) return { erro: leitura.erro };

  try {
    await apiFetch(`/usuarios/${params.id}/senha`, {
      method: "PATCH",
      body: JSON.stringify({ senha_nova: leitura.senha }),
    });
    return { ok: true as const };
  } catch (erro) {
    return { erro: erro instanceof Error ? erro.message : "Erro ao alterar senha" };
  }
}

export default function SenhaUsuarios() {
  const { usuario } = useLoaderData<typeof clientLoader>();
  const actionData = useActionData<typeof clientAction>();

  return (
    <FormSenha
      titulo="Redefinir senha"
      subtitulo={`${usuario.nome}, ${usuario.email}`}
      cancelar="/usuarios"
      retorno={actionData}
    />
  );
}
