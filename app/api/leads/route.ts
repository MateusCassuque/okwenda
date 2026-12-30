import { NextResponse } from "next/server";
import { LEAD_SUCCESS_MESSAGE } from "@/lib/constants";
import { createPublicLead } from "@/lib/data/leads";
import { verifyFormToken } from "@/lib/security/form-token";
import { getClientIp, rateLimit } from "@/lib/security/rate-limit";
import { leadApiSchema } from "@/lib/validations/lead";

export const dynamic = "force-dynamic";

/** Tempo mínimo (ms) entre a emissão do token e a submissão — travão simples contra bots. */
const MIN_FILL_MS = 300;

function firstFieldErrors(errors: Record<string, string[] | undefined>) {
  const result: Record<string, string> = {};
  for (const [key, messages] of Object.entries(errors)) {
    if (messages && messages.length > 0) result[key] = messages[0];
  }
  return result;
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const limit = rateLimit(`lead:${ip}`, 6, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error:
          "Recebemos vários pedidos seus em pouco tempo. Aguarde alguns minutos ou fale connosco directamente pelo WhatsApp.",
      },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }

  // Honeypot: se o campo invisível "website" tiver conteúdo, é um bot.
  // Respondemos como sucesso para não dar pistas, mas não gravamos nada.
  if (
    raw &&
    typeof raw === "object" &&
    typeof (raw as Record<string, unknown>).website === "string" &&
    ((raw as Record<string, unknown>).website as string).trim().length > 0
  ) {
    return NextResponse.json({ ok: true, message: LEAD_SUCCESS_MESSAGE }, { status: 201 });
  }

  const parsed = leadApiSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors = firstFieldErrors(parsed.error.flatten().fieldErrors);
    return NextResponse.json(
      {
        error: "Verifique os campos assinalados e tente novamente.",
        fieldErrors,
      },
      { status: 422 },
    );
  }

  const { formToken, website: _honeypot, ...lead } = parsed.data;

  if (!verifyFormToken(formToken, "lead")) {
    return NextResponse.json(
      {
        error: "A sessão do formulário expirou. Recarregue a página e tente novamente.",
        fieldErrors: { formToken: "Sessão do formulário inválida ou expirada." },
      },
      { status: 422 },
    );
  }

  const issuedAt = Number(formToken.split(".")[1]);
  if (Number.isFinite(issuedAt) && Date.now() - issuedAt < MIN_FILL_MS) {
    return NextResponse.json(
      {
        error: "O formulário foi submetido demasiado rapidamente. Tente novamente dentro de momentos.",
        fieldErrors: { formToken: "Submissão demasiado rápida." },
      },
      { status: 422 },
    );
  }

  try {
    await createPublicLead({
      full_name: lead.full_name,
      phone: lead.phone,
      email: lead.email,
      destination: lead.destination,
      origin_country: lead.origin_country,
      travel_date: lead.travel_date,
      passengers: lead.passengers,
      service_type: lead.service_type,
      budget: lead.budget ?? null,
      observations: lead.observations ?? null,
    });
    return NextResponse.json({ ok: true, message: LEAD_SUCCESS_MESSAGE }, { status: 201 });
  } catch (error) {
    console.error("[api/leads] Falha ao registar lead:", error);
    return NextResponse.json(
      {
        error:
          "Não foi possível registar o seu pedido neste momento. Tente novamente dentro de momentos ou contacte-nos pelo WhatsApp.",
      },
      { status: 500 },
    );
  }
}
