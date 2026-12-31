import { useId, useRef } from "react";
import { Form } from "react-router";
import { Icone } from "./icone";

interface DialogoExclusaoProps {
  id: number;
  /** Nome acessível do botão que abre o diálogo, ex.: "Excluir Cimento". */
  rotulo: string;
  titulo: string;
  consequencia: string;
  /** Texto do botão que confirma, ex.: "Excluir produto". */
  confirmar: string;
}

/** Botão de lixeira com a confirmação. Envia `intent=excluir` e o `id`. */
export function DialogoExclusao({
  id,
  rotulo,
  titulo,
  consequencia,
  confirmar,
}: DialogoExclusaoProps) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const tituloId = useId();
  const textoId = useId();
  const fechar = () => dialogoRef.current?.close();

  return (
    <>
      <button
        type="button"
        className="botao-icone perigo"
        title={rotulo}
        aria-label={rotulo}
        onClick={() => dialogoRef.current?.showModal()}
      >
        <Icone nome="excluir" />
      </button>

      {/* o <dialog> nativo já prende o foco, fecha com Esc e devolve o foco
          para o botão que o abriu */}
      <dialog
        ref={dialogoRef}
        className="dialogo"
        aria-labelledby={tituloId}
        aria-describedby={textoId}
      >
        <h2 id={tituloId}>{titulo}</h2>
        <p id={textoId}>{consequencia}</p>
        <Form method="post" className="acoes-formulario" onSubmit={fechar}>
          <input type="hidden" name="intent" value="excluir" />
          <input type="hidden" name="id" value={id} />
          <button type="button" className="botao-secundario" autoFocus onClick={fechar}>
            Cancelar
          </button>
          <button type="submit" className="botao-perigo">
            {confirmar}
          </button>
        </Form>
      </dialog>
    </>
  );
}
