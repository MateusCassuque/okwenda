import { jwtVerify, SignJWT } from "jose";
import type { UserRole } from "@/types";

export const LOCAL_SESSION_COOKIE = "okwenda_local_session";

export interface LocalSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: UserRole;
}

function getSecret() {
  return new TextEncoder().encode(
    process.env.APP_SECRET || "okwenda-dev-secret-altere-em-producao",
  );
}

export async function signLocalSession(payload: LocalSessionPayload) {
  return new SignJWT({ email: payload.email, name: payload.name, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyLocalSession(token: string | undefined | null): Promise<LocalSessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub || typeof payload.email !== "string" || typeof payload.role !== "string") {
      return null;
    }
    return {
      sub: payload.sub,
      email: payload.email,
      name: typeof payload.name === "string" ? payload.name : payload.email,
      role: payload.role === "admin" ? "admin" : "agent",
    };
  } catch {
    return null;
  }
}
