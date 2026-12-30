import { NextResponse } from "next/server";
import { ApiError, apiError, readJson, requireApiAdmin, requireApiUser } from "@/lib/api/guard";
import { deleteLead, getLeadDetail, updateLead } from "@/lib/data/leads";
import { leadUpdateSchema } from "@/lib/validations/lead";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    await requireApiUser();
    const { id } = await params;
    const detail = await getLeadDetail(id);
    if (!detail) throw new ApiError("Lead não encontrada.", 404);
    return NextResponse.json({ ok: true, data: detail }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const body = await readJson(request);
    const parsed = leadUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        { error: "Verifique os dados introduzidos.", fieldErrors },
        { status: 422 },
      );
    }
    if (Object.keys(parsed.data).length === 0) {
      throw new ApiError("Nada para atualizar.", 400);
    }
    const updated = await updateLead(id, parsed.data, user);
    return NextResponse.json({ ok: true, data: updated });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await requireApiAdmin();
    const { id } = await params;
    const detail = await getLeadDetail(id);
    if (!detail) throw new ApiError("Lead não encontrada.", 404);
    await deleteLead(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
