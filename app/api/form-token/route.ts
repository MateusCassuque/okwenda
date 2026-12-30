import { NextResponse } from "next/server";
import { createFormToken } from "@/lib/security/form-token";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { token: createFormToken("lead") },
    { headers: { "Cache-Control": "no-store" } },
  );
}
