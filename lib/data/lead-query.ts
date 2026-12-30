import { LEAD_STATUSES, getStatusMeta } from "@/lib/constants";
import type {
  DashboardStats,
  LeadListFilters,
  LeadListResult,
  LeadStatus,
  LeadWithAssignee,
} from "@/types";

export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function startOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function daysAgo(days: number) {
  const date = startOfDay(new Date());
  date.setDate(date.getDate() - days);
  return date;
}

export function queryLeads(leads: LeadWithAssignee[], filters: LeadListFilters = {}): LeadListResult {
  const {
    search = "",
    status = "all",
    destination = "",
    period = "all",
    date_from,
    date_to,
    sort = "newest",
    page = 1,
    limit = 10,
  } = filters;

  const term = normalizeText(search);
  const now = new Date();
  let from: Date | null = null;
  let to: Date | null = null;

  if (date_from) {
    const parsed = new Date(`${date_from}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) from = parsed;
  }
  if (date_to) {
    const parsed = new Date(`${date_to}T23:59:59.999`);
    if (!Number.isNaN(parsed.getTime())) to = parsed;
  }
  if (!from && period === "today") from = startOfDay(now);
  if (!from && period === "7d") from = daysAgo(6);
  if (!from && period === "30d") from = daysAgo(29);

  let result = leads.filter((lead) => {
    if (status !== "all" && lead.status !== status) return false;
    if (destination && lead.destination !== destination) return false;
    const createdAt = new Date(lead.created_at);
    if (from && createdAt < from) return false;
    if (to && createdAt > to) return false;
    if (term) {
      const haystack = normalizeText(
        [
          lead.full_name,
          lead.email,
          lead.phone,
          lead.destination,
          lead.service_type,
          lead.origin_country,
          lead.assignee?.full_name ?? "",
        ].join(" "),
      );
      if (!haystack.includes(term)) return false;
    }
    return true;
  });

  result = [...result].sort((a, b) => {
    switch (sort) {
      case "oldest":
        return +new Date(a.created_at) - +new Date(b.created_at);
      case "name_asc":
        return a.full_name.localeCompare(b.full_name, "pt");
      case "name_desc":
        return b.full_name.localeCompare(a.full_name, "pt");
      case "travel_date": {
        const aTime = a.travel_date ? +new Date(`${a.travel_date}T00:00:00`) : Number.MAX_SAFE_INTEGER;
        const bTime = b.travel_date ? +new Date(`${b.travel_date}T00:00:00`) : Number.MAX_SAFE_INTEGER;
        return aTime - bTime;
      }
      case "newest":
      default:
        return +new Date(b.created_at) - +new Date(a.created_at);
    }
  });

  const safeLimit = Math.min(Math.max(1, limit), 100);
  const safePage = Math.max(1, page);
  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const currentPage = Math.min(safePage, totalPages);
  const start = (currentPage - 1) * safeLimit;

  return {
    data: result.slice(start, start + safeLimit),
    total,
    page: currentPage,
    limit: safeLimit,
    totalPages,
  };
}

export function computeDashboardStats(leads: LeadWithAssignee[]): DashboardStats {
  const total = leads.length;
  const countBy = (status: LeadStatus) => leads.filter((lead) => lead.status === status).length;
  const todayStart = startOfDay(new Date()).getTime();
  const weekStart = daysAgo(6).getTime();
  const now = Date.now();

  const convertidas = countBy("convertida");
  const byStatus = LEAD_STATUSES.map((status) => ({
    status: status.value,
    label: status.label,
    count: countBy(status.value),
  }));

  const destinationMap = new Map<string, number>();
  for (const lead of leads) {
    const key = lead.destination?.trim() || "Sem destino";
    destinationMap.set(key, (destinationMap.get(key) ?? 0) + 1);
  }
  const byDestination = [...destinationMap.entries()]
    .map(([destination, count]) => ({ destination, count }))
    .sort((a, b) => b.count - a.count || a.destination.localeCompare(b.destination, "pt"))
    .slice(0, 8);

  const daily: DashboardStats["daily"] = [];
  for (let index = 13; index >= 0; index -= 1) {
    const day = daysAgo(index);
    const next = new Date(day);
    next.setDate(next.getDate() + 1);
    const dayLeads = leads.filter((lead) => {
      const created = new Date(lead.created_at).getTime();
      return created >= day.getTime() && created < next.getTime();
    });
    daily.push({
      date: day.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "2-digit" }).format(day),
      count: dayLeads.length,
      convertidas: dayLeads.filter((lead) => lead.status === "convertida").length,
    });
  }

  const recent = [...leads]
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
    .slice(0, 6);

  return {
    total,
    novas: countBy("nova"),
    emAtendimento: countBy("contactada") + countBy("em_negociacao") + countBy("proposta_enviada"),
    convertidas,
    perdidas: countBy("perdida"),
    hoje: leads.filter((lead) => {
      const created = new Date(lead.created_at).getTime();
      return created >= todayStart && created <= now;
    }).length,
    ultimos7: leads.filter((lead) => {
      const created = new Date(lead.created_at).getTime();
      return created >= weekStart && created <= now;
    }).length,
    byStatus,
    byDestination,
    daily,
    recent,
    conversionRate: total > 0 ? Math.round((convertidas / total) * 1000) / 10 : 0,
  };
}

export function statusLabel(status: LeadStatus) {
  return getStatusMeta(status).label;
}
