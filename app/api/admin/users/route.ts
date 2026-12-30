import { NextResponse } from "next/server";
import { ApiError, apiError, readJson, requireApiAdmin } from "@/lib/api/guard";
import { validationErrorResponse } from "@/lib/api/validation";
import { createUser, listProfiles } from "@/lib/data/users";
import { createUserSchema } from "@/lib/validations/user";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireApiAdmin();
    const users = await listProfiles();
    return NextResponse.json({ ok: true, data: users });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireApiAdmin();
    const body = await readJson(request);
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) return validationErrorResponse(parsed.error);

    const existing = await listProfiles();
    if (existing.some((profile) => profile.email.toLowerCase() === parsed.data.email.toLowerCase())) {
      return NextResponse.json({ error: "Já existe um utilizador com este email." }, { status: 409 });
    }

    const profile = await createUser(parsed.data);
    return NextResponse.json({ ok: true, data: profile }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && /já existe/i.test(error.message)) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof ApiError) return apiError(error);
    const message = error instanceof Error ? error.message : "Não foi possível criar o utilizador.";
    console.error("[admin/users] POST:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
