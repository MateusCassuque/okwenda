import { afterEach, describe, expect, it, vi } from "vitest";
import { createFormToken, verifyFormToken } from "@/lib/security/form-token";
import { rateLimit } from "@/lib/security/rate-limit";

describe("form token (HMAC)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("valida um token acabado de criar para o escopo correto", () => {
    const token = createFormToken();
    expect(token.split(".")).toHaveLength(4);
    expect(verifyFormToken(token)).toBe(true);
  });

  it("rejeita escopo errado, assinatura adulterada e formatos inválidos", () => {
    const token = createFormToken("lead");
    expect(verifyFormToken(token, "outro")).toBe(false);
    expect(verifyFormToken(`${token}x`)).toBe(false);
    const parts = token.split(".");
    const tampered = `${parts[0]}.${Number(parts[1]) + 1}.${parts[2]}.${parts[3]}`;
    expect(verifyFormToken(tampered)).toBe(false);
    expect(verifyFormToken("")).toBe(false);
    expect(verifyFormToken("a.b.c")).toBe(false);
    expect(verifyFormToken("lead.abc.nonce.sig")).toBe(false);
  });

  it("rejeita tokens expirados (mais de 4 horas)", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-10T10:00:00Z"));
    const token = createFormToken();
    vi.setSystemTime(new Date("2026-01-10T13:59:00Z"));
    expect(verifyFormToken(token)).toBe(true);
    vi.setSystemTime(new Date("2026-01-10T14:00:01Z"));
    expect(verifyFormToken(token)).toBe(false);
  });

  it("rejeita tokens emitidos no futuro", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-10T10:00:00Z"));
    const token = createFormToken();
    vi.setSystemTime(new Date("2026-01-10T09:58:00Z"));
    expect(verifyFormToken(token)).toBe(false);
  });

  it("gera tokens diferentes a cada chamada", () => {
    expect(createFormToken()).not.toBe(createFormToken());
  });
});

describe("rate limit em memória", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("permite até ao limite e bloqueia o excedente com retryAfter", () => {
    const key = `test:${Math.random()}`;
    expect(rateLimit(key, 2, 60000)).toMatchObject({ allowed: true, remaining: 1 });
    expect(rateLimit(key, 2, 60000)).toMatchObject({ allowed: true, remaining: 0 });
    const blocked = rateLimit(key, 2, 60000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("repõe o contador após a janela", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-10T10:00:00Z"));
    const key = `janela:${Math.random()}`;
    expect(rateLimit(key, 1, 10000).allowed).toBe(true);
    expect(rateLimit(key, 1, 10000).allowed).toBe(false);
    vi.setSystemTime(new Date("2026-01-10T10:00:11Z"));
    expect(rateLimit(key, 1, 10000).allowed).toBe(true);
  });

  it("chaves diferentes não se afetam", () => {
    const a = `a:${Math.random()}`;
    const b = `b:${Math.random()}`;
    expect(rateLimit(a, 1).allowed).toBe(true);
    expect(rateLimit(a, 1).allowed).toBe(false);
    expect(rateLimit(b, 1).allowed).toBe(true);
  });
});
