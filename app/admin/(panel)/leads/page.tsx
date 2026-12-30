import { AdminPageHeader } from "@/components/admin/page-header";
import { LeadsExplorer } from "@/components/admin/leads-explorer";
import { getCurrentUser } from "@/lib/auth/session";
import { parseLeadFilters } from "@/lib/data/lead-filters";
import { getLeadFilterOptions, listLeads } from "@/lib/data/leads";

export const dynamic = "force-dynamic";

export const metadata = { title: "Leads" };

type SearchParams = Record<string, string | string[] | undefined>;

function toUrlSearchParams(raw: SearchParams) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(raw)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (typeof first === "string" && first.length > 0) params.set(key, first);
  }
  return params;
}

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const raw = await searchParams;
  const filters = parseLeadFilters(toUrlSearchParams(raw));
  const [user, result, options] = await Promise.all([getCurrentUser(), listLeads(filters), getLeadFilterOptions()]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Gestão comercial"
        title="Pedidos de viagem"
        description="Consulte, filtre e acompanhe todos os pedidos recebidos pelo website. Clique numa lead para ver os detalhes, notas e histórico."
      />
      <LeadsExplorer
        initialResult={result}
        initialFilters={filters}
        destinations={options.destinations}
        currentUser={{ id: user?.id ?? "", role: user?.role ?? "agent" }}
      />
    </>
  );
}
