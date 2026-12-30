import { NextResponse } from "next/server";
import { ApiError, apiError, readJson, requireApiUser } from "@/lib/api/guard";
import { addLeadNote, getLeadDetail } from "@/lib/data/leads";
import { leadNoteSchema } from "@/lib/validations/lead";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const body = await readJson(request);
    const parsed = leadNoteSchema.safeParse(body);
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Nota inválida.";
      return NextResponse.json({ error: message, fieldErrors: { note: message } }, { status: 422 });
    }
    const detail = await getLeadDetail(id);
    if (!detail) throw new ApiError("Lead não encontrada.", 404);
    const note = await addLeadNote(id, parsed.data.note, user);
    return NextResponse.json({ ok: true, data: note }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
