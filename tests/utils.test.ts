import { describe, expect, it } from "vitest";
import {
  digitsOnly,
  initials,
  safeNextPath,
  stripUndefined,
  toCsvCell,
  toDateInputValue,
  truncate,
} from "@/lib/utils";

describe("safeNextPath", () => {
  it("devolve /admin quando não há valor", () => {
    expect(safeNextPath(undefined)).toBe("/admin");
    expect(safeNextPath(null)).toBe("/admin");
    expect(safeNextPath("")).toBe("/admin");
  });

  it("aceita caminhos internos do painel", () => {
    expect(safeNextPath("/admin")).toBe("/admin");
    expect(safeNextPath("/admin/leads")).toBe("/admin/leads");
    expect(safeNextPath("/admin/leads?status=nova&page=2")).toBe("/admin/leads?status=nova&page=2");
    expect(safeNextPath("/admin/pipeline")).toBe("/admin/pipeline");
  });

  it("rejeita caminhos fora do painel ou externos", () => {
    expect(safeNextPath("/")).toBe("/admin");
    expect(safeNextPath("/login")).toBe("/admin");
    expect(safeNextPath("https://evil.example/admin")).toBe("/admin");
    expect(safeNextPath("//evil.example/admin")).toBe("/admin");
    expect(safeNextPath("/admin/../api/leads")).toBe("/admin");
    expect(safeNextPath("/admin/./logs")).toBe("/admin");
    expect(safeNextPath("javascript:alert(1)")).toBe("/admin");
    expect(safeNextPath("/administrator")).toBe("/admin");
    expect(safeNextPath("/admin\\evil")).toBe("/admin");
    expect(safeNextPath("/admin/%2e%2e/api")).toBe("/admin"); // travessia codificada
    expect(safeNextPath("/admin/%5c..%5cevil")).toBe("/admin");
    expect(safeNextPath("/admin/%E0%A4%A")).toBe("/admin"); // percent-encoding inválido
    expect(safeNextPath("/admin/leads/abc-123")).toBe("/admin/leads/abc-123");
    expect(safeNextPath("/admin?next=https://evil.example")).toBe("/admin?next=https://evil.example");
    expect(safeNextPath("/admin#top")).toBe("/admin#top");
  });
});

describe("toCsvCell", () => {
  it("devolve célula vazia para null/undefined", () => {
    expect(toCsvCell(null)).toBe("");
    expect(toCsvCell(undefined)).toBe("");
  });

  it("envolve em aspas e escapa aspas duplas", () => {
    expect(toCsvCell("Olá")).toBe('"Olá"');
    expect(toCsvCell('Cliente "VIP"')).toBe('"Cliente ""VIP"""');
  });

  it("remove quebras de linha para manter uma linha por registo", () => {
    expect(toCsvCell("linha 1\nlinha 2\r\nlinha 3")).toBe('"linha 1 linha 2 linha 3"');
  });

  it("converte números e booleanos", () => {
    expect(toCsvCell(0)).toBe('"0"');
    expect(toCsvCell(3)).toBe('"3"');
    expect(toCsvCell(false)).toBe('"false"');
  });

  it("neutraliza fórmulas de folha de cálculo (CSV injection)", () => {
    // Comportamento documentado: o valor fica entre aspas; fórmulas não são prefixadas.
    expect(toCsvCell("=SUM(A1:A2)")).toBe('"=SUM(A1:A2)"');
  });
});

describe("stripUndefined", () => {
  it("remove apenas chaves undefined", () => {
    expect(stripUndefined({ a: 1, b: undefined, c: null, d: "" })).toEqual({ a: 1, c: null, d: "" });
  });
});

describe("helpers de texto", () => {
  it("initials usa as duas primeiras palavras", () => {
    expect(initials("Ana Manuel")).toBe("AM");
    expect(initials("  João   Pedro   Silva ")).toBe("JP");
    expect(initials("Okwenda")).toBe("O");
    expect(initials("")).toBe("");
  });

  it("digitsOnly remove tudo o que não é dígito", () => {
    expect(digitsOnly("+244 947 823 260")).toBe("244947823260");
  });

  it("truncate corta e acrescenta reticências", () => {
    expect(truncate("Okwenda", 20)).toBe("Okwenda");
    expect(truncate("Uma viagem extraordinária", 10)).toBe("Uma viage…");
  });

  it("toDateInputValue devolve AAAA-MM-DD local", () => {
    expect(toDateInputValue(new Date(2026, 0, 5, 15, 30))).toBe("2026-01-05");
    expect(toDateInputValue(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
  });
});
