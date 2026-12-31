import { describe, expect, it } from "vitest";
import {
  estaBaixo,
  lerQuantidade,
  percentualRegua,
  preverSaldo,
  quantoFalta,
} from "./estoque";

describe("percentualRegua", () => {
  it.each([
    ["8", "20", 20],
    ["20", "20", 50],
    ["40", "20", 100],
    ["90", "20", 100],
    ["0", "20", 0],
  ])("saldo %s com mínimo %s preenche %d%%", (saldo, minimo, esperado) => {
    expect(percentualRegua(saldo, minimo)).toBe(esperado);
  });

  it("não tem régua quando o mínimo é zero", () => {
    expect(percentualRegua("10", "0")).toBeNull();
  });
});

describe("estaBaixo e quantoFalta", () => {
  it("saldo igual ao mínimo está em dia", () => {
    expect(estaBaixo("20", "20")).toBe(false);
    expect(quantoFalta("20", "20")).toBe(0);
  });

  it("compara como número, não como texto", () => {
    expect(estaBaixo("9", "10")).toBe(true);
    expect(estaBaixo("100", "20")).toBe(false);
  });

  it("calcula a falta sem sobra de ponto flutuante", () => {
    expect(quantoFalta("0.1", "0.3")).toBe(0.2);
  });
});

describe("lerQuantidade", () => {
  it.each([
    ["12", 12],
    ["2,5", 2.5],
    ["2.5", 2.5],
    [" 0,01 ", 0.01],
    ["99999999,99", 99999999.99],
  ])("aceita %j", (texto, esperado) => {
    expect(lerQuantidade(texto)).toBe(esperado);
  });

  it.each(["", "0", "0,00", "1.000", "1,234", "-3", "abc", "1,2,3", "1e3", "5,", "100000000"])(
    "recusa %j",
    (texto) => {
      expect(lerQuantidade(texto)).toBeNull();
    },
  );
});

describe("preverSaldo", () => {
  it("soma a entrada", () => {
    expect(preverSaldo("8", "entrada", 12)).toBe(20);
  });

  it("subtrai a saída sem sobra de ponto flutuante", () => {
    expect(preverSaldo("0.3", "saida", 0.1)).toBe(0.2);
  });

  it("fica negativo quando a saída passa do saldo", () => {
    expect(preverSaldo("8", "saida", 12)).toBe(-4);
  });
});
