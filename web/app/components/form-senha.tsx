import { useEffect, useRef } from "react";
import { Form, Link, useNavigation } from "react-router";
import { Aviso } from "./aviso";

export type RetornoSenha = { ok?: true; erro?: string } | undefined;

/** Devolve a senha nova, ou o erro quando a repetição não confere. */
export function lerSenhas(formData: FormData): { senha: string } | { erro: string } {
  const senha = formData.get("senha_nova") as string;
  if (senha !== formData.get("confirmacao")) {
    return { erro: "As duas senhas não são iguais. Digite a mesma senha nos dois campos." };
  }
  return { senha };
}

interface FormSenhaProps {
  titulo: string;
  subtitulo?: string;
  cancelar: string;
  retorno: RetornoSenha;
}

export function FormSenha({ titulo, subtitulo, cancelar, retorno }: FormSenhaProps) {
  const enviando = useNavigation().state !== "idle";
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (retorno?.ok) formRef.current?.reset();
  }, [retorno]);

  return (
    <div className="cartao cartao-senha">
      <h1>{titulo}</h1>
      {subtitulo && <p className="texto-suave">{subtitulo}</p>}

      <Form method="post" ref={formRef} className="formulario">
        <div className="campo">
          <label htmlFor="senha_nova">Nova senha</label>
          <input
            id="senha_nova"
            name="senha_nova"
            type="password"
            autoComplete="new-password"
            minLength={6}
            aria-describedby="senha_dica"
            required
          />
          <span id="senha_dica" className="dica">Mínimo de 6 caracteres.</span>
        </div>

        <div className="campo">
          <label htmlFor="confirmacao">Repita a nova senha</label>
          <input
            id="confirmacao"
            name="confirmacao"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>

        {retorno?.erro && <Aviso tipo="erro">{retorno.erro}</Aviso>}
        {retorno?.ok && <Aviso tipo="sucesso">Senha alterada.</Aviso>}

        <div className="acoes-formulario">
          <Link to={cancelar} className="botao-secundario">Cancelar</Link>
          <button type="submit" disabled={enviando} className="botao-primario">
            {enviando ? "Alterando..." : "Alterar senha"}
          </button>
        </div>
      </Form>
    </div>
  );
}
