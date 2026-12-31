import { estaBaixo, percentualRegua } from "../lib/estoque";

interface ReguaProps {
  saldo: string | number;
  minimo: string | number;
}

/**
 * Barra com a marca do estoque mínimo sempre no meio. É decorativa: a tela que
 * a usa precisa informar o saldo e o "abaixo do mínimo" em texto.
 */
export function Regua({ saldo, minimo }: ReguaProps) {
  const percentual = percentualRegua(saldo, minimo);
  if (percentual === null) return null;

  return (
    <div className={estaBaixo(saldo, minimo) ? "regua regua-baixa" : "regua"} aria-hidden="true">
      <div className="regua-trilho">
        <div className="regua-nivel" style={{ width: `${percentual}%` }} />
      </div>
      <div className="regua-marca" />
    </div>
  );
}
