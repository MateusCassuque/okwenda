import { NextResponse } from "next/server";
import { apiError, requireApiUser } from "@/lib/api/guard";
import { parseLeadFilters } from "@/lib/data/lead-filters";
import { getLeadFilterOptions, listLeads } from "@/lib/data/leads";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const user = await requireApiUser();
    const url = new URL(request.url);
    const filters = parseLeadFilters(url.searchParams);
    const [result, options] = await Promise.all([listLeads(filters), getLeadFilterOptions()]);
    return NextResponse.json(
      {
        ...result,
        destinations: options.destinations,
        currentUser: { id: user.id, role: user.role },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
