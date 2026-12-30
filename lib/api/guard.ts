import { NextResponse } from "next/server";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import type { AuthUser } from "@/types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function requireApiUser(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) throw new ApiError("Não autenticado. Inicie sessão novamente.", 401);
  return user;
}

export async function requireApiAdmin(): Promise<AuthUser> {
  const user = await requireApiUser();
  if (!isAdmin(user)) throw new ApiError("Sem permissão para esta operação.", 403);
  return user;
}

export function apiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  const message = error instanceof Error ? error.message : "Ocorreu um erro inesperado.";
  console.error("[api]", error);
  return NextResponse.json({ error: message }, { status: 500 });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError("Pedido inválido.", 400);
  }
}
