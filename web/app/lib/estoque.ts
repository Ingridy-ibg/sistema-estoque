export type TipoMovimentacao = "entrada" | "saida";

// O banco guarda duas casas decimais. As contas são feitas em centésimos
// inteiros para não exibir sobras de ponto flutuante, como 5,499999.
function centesimos(valor: string | number): number {
  return Math.round(Number(valor) * 100);
}

export function estaBaixo(saldo: string | number, minimo: string | number): boolean {
  return centesimos(saldo) < centesimos(minimo);
}

/** Quanto falta para chegar ao mínimo; zero quando o estoque está em dia. */
export function quantoFalta(saldo: string | number, minimo: string | number): number {
  return Math.max(0, centesimos(minimo) - centesimos(saldo)) / 100;
}

/**
 * Preenchimento da régua, de 0 a 100. O mínimo fica sempre em 50, e a barra
 * enche por completo a partir do dobro dele. Sem mínimo definido não há o que
 * comparar, então devolve null.
 */
export function percentualRegua(saldo: string | number, minimo: string | number): number | null {
  const min = centesimos(minimo);
  if (min <= 0) return null;
  return Math.min(100, Math.max(0, (centesimos(saldo) / min) * 50));
}

/**
 * Lê a quantidade digitada, com vírgula ou ponto decimal e até duas casas.
 * "1.000" é recusado: não dá para saber se a pessoa quis dizer 1 ou 1000.
 * O limite de 8 dígitos é o da coluna no banco, Decimal(10, 2).
 */
export function lerQuantidade(texto: string): number | null {
  const limpo = texto.trim();
  if (!/^\d{1,8}([.,]\d{1,2})?$/.test(limpo)) return null;
  const valor = Number(limpo.replace(",", "."));
  return valor > 0 ? valor : null;
}

/** Saldo depois da movimentação; negativo quando a saída passa do disponível. */
export function preverSaldo(
  saldo: string | number,
  tipo: TipoMovimentacao,
  quantidade: number,
): number {
  const variacao = centesimos(quantidade);
  const atual = centesimos(saldo);
  return (tipo === "entrada" ? atual + variacao : atual - variacao) / 100;
}
