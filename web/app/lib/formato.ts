export function moeda(valor: string | number): string {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** Quantidade com vírgula decimal e sem casas desnecessárias: 8, 2,5. */
export function quantidade(valor: string | number): string {
  return Number(valor).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

export function dataHora(valor: string): string {
  return new Date(valor).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
