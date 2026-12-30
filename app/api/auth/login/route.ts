import { NextResponse } from "next/server";
import { z } from "zod";
import { loginWithPassword } from "@/lib/auth/session";
import { getClientIp, rateLimit } from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Indique um email válido.").max(160),
  password: z.string().min(1, "Indique a palavra-passe.").max(200),
});

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const ipLimit = rateLimit(`login-ip:${ip}`, 25, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "Demasiadas tentativas de início de sessão. Aguarde alguns minutos." },
      { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados de acesso inválidos." },
      { status: 422 },
    );
  }

  const emailLimit = rateLimit(`login-email:${parsed.data.email}`, 8, 10 * 60 * 1000);
  if (!emailLimit.allowed) {
    return NextResponse.json(
      { error: "Demasiadas tentativas para esta conta. Aguarde alguns minutos e tente novamente." },
      { status: 429, headers: { "Retry-After": String(emailLimit.retryAfterSeconds) } },
    );
  }

  try {
    const result = await loginWithPassword(parsed.data.email, parsed.data.password);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.message ?? "Email ou palavra-passe incorrectos." },
        { status: 401 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[auth/login] Erro:", error);
    return NextResponse.json(
      { error: "Não foi possível iniciar sessão neste momento. Tente novamente." },
      { status: 500 },
    );
  }
}
