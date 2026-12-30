import { NextResponse } from "next/server";
import { logout } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await logout();
  } catch (error) {
    console.error("[auth/logout] Erro:", error);
  }
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
