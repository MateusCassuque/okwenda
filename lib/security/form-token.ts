import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const MAX_AGE_MS = 4 * 60 * 60 * 1000;

function getSecret() {
  return process.env.APP_SECRET || "okwenda-dev-secret-altere-em-producao";
}

function sign(payload: string) {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

/**
 * Token assinado (HMAC) para o formulário público de leads.
 * Não depende de cookies nem de estado no servidor.
 */
export function createFormToken(scope = "lead") {
  const payload = `${scope}.${Date.now()}.${randomBytes(10).toString("base64url")}`;
  return `${payload}.${sign(payload)}`;
}

export function verifyFormToken(token: string, scope = "lead") {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 4) return false;
  const [tokenScope, timestamp, nonce, signature] = parts;
  if (tokenScope !== scope) return false;
  const issuedAt = Number(timestamp);
  if (!Number.isFinite(issuedAt)) return false;
  if (Date.now() - issuedAt > MAX_AGE_MS) return false;
  if (issuedAt - Date.now() > 60_000) return false;

  const expected = sign(`${tokenScope}.${timestamp}.${nonce}`);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
