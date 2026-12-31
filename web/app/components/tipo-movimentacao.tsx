import { Icone } from "./icone";

export function TipoMovimentacao({ tipo }: { tipo: string }) {
  const entrada = tipo === "entrada";

  return (
    <span className={entrada ? "tipo tipo-entrada" : "tipo"}>
      <Icone nome={entrada ? "entrada" : "saida"} tamanho={17} />
      {entrada ? "Entrada" : "Saída"}
    </span>
  );
}
