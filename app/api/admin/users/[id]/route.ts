import { NextResponse } from "next/server";
import { ApiError, apiError, readJson, requireApiAdmin } from "@/lib/api/guard";
import { validationErrorResponse } from "@/lib/api/validation";
import { countAdmins, deleteUser, listProfiles, updateUser } from "@/lib/data/users";
import { updateUserSchema } from "@/lib/validations/user";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const actor = await requireApiAdmin();
    const { id } = await params;
    const body = await readJson(request);
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) return validationErrorResponse(parsed.error);

    const users = await listProfiles();
    const target = users.find((profile) => profile.id === id);
    if (!target) throw new ApiError("Utilizador não encontrado.", 404);

    if (parsed.data.role === "agent" && target.role === "admin") {
      if (id === actor.id) {
        throw new ApiError("Não pode alterar o seu próprio perfil de administrador.", 400);
      }
      if ((await countAdmins()) <= 1) {
        throw new ApiError("Tem de existir pelo menos um administrador.", 400);
      }
    }

    const input = {
      full_name: parsed.data.full_name,
      role: parsed.data.role,
      password: parsed.data.password ? parsed.data.password : undefined,
    };
    const updated = await updateUser(id, input);
    return NextResponse.json({ ok: true, data: updated });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const actor = await requireApiAdmin();
    const { id } = await params;
    if (id === actor.id) {
      throw new ApiError("Não pode eliminar a sua própria conta.", 400);
    }
    const users = await listProfiles();
    const target = users.find((profile) => profile.id === id);
    if (!target) throw new ApiError("Utilizador não encontrado.", 404);
    if (target.role === "admin" && (await countAdmins()) <= 1) {
      throw new ApiError("Tem de existir pelo menos um administrador.", 400);
    }
    await deleteUser(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
