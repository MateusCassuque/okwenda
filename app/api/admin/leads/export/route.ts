import { apiError, requireApiUser } from "@/lib/api/guard";
import { getStatusMeta } from "@/lib/constants";
import { parseLeadFilters } from "@/lib/data/lead-filters";
import { listLeads } from "@/lib/data/leads";
import { toCsvCell } from "@/lib/utils";

export const dynamic = "force-dynamic";

const HEADERS = [
  "ID",
  "Nome completo",
  "Telefone/WhatsApp",
  "Email",
  "Destino pretendido",
  "Província de origem",
  "Data prevista",
  "Nº passageiros",
  "Tipo de serviço",
  "Orçamento estimado",
  "Observações",
  "Estado",
  "Responsável",
  "Criada em",
  "Atualizada em",
];

function formatCsvDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export async function GET(request: Request) {
  try {
    await requireApiUser();
    const url = new URL(request.url);
    const filters = { ...parseLeadFilters(url.searchParams), page: 1, limit: 100 };
    // Recolhe todas as páginas que correspondem aos filtros (máx. 5000 registos).
    const all = [];
    let page = 1;
    let totalPages = 1;
    do {
      const result = await listLeads({ ...filters, page, limit: 100 });
      all.push(...result.data);
      totalPages = result.totalPages;
      page += 1;
    } while (page <= totalPages && all.length < 5000);

    const lines = [HEADERS.map(toCsvCell).join(";")];
    for (const lead of all) {
      lines.push(
        [
          lead.id,
          lead.full_name,
          lead.phone,
          lead.email,
          lead.destination,
          lead.origin_country,
          lead.travel_date ?? "",
          lead.passengers,
          lead.service_type,
          lead.budget ?? "",
          lead.observations ?? "",
          getStatusMeta(lead.status).label,
          lead.assignee?.full_name ?? "",
          formatCsvDate(lead.created_at),
          formatCsvDate(lead.updated_at),
        ]
          .map(toCsvCell)
          .join(";"),
      );
    }

    const stamp = new Date().toISOString().slice(0, 10);
    const csv = `\uFEFF${lines.join("\r\n")}\r\n`;
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="okwenda-leads-${stamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
