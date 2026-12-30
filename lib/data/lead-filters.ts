import { LEAD_STATUS_VALUES } from "@/lib/constants";
import type { LeadListFilters, LeadStatus } from "@/types";

const SORTS: NonNullable<LeadListFilters["sort"]>[] = ["newest", "oldest", "name_asc", "name_desc", "travel_date"];
const PERIODS: NonNullable<LeadListFilters["period"]>[] = ["all", "today", "7d", "30d"];

/** Converte query string em filtros de leads, com valores sempre dentro das allowlists. */
export function parseLeadFilters(searchParams: URLSearchParams): LeadListFilters {
  const statusParam = searchParams.get("status") ?? "all";
  const status: LeadStatus | "all" = (LEAD_STATUS_VALUES as string[]).includes(statusParam)
    ? (statusParam as LeadStatus)
    : "all";
  const sortParam = searchParams.get("sort") ?? "newest";
  const sort = SORTS.includes(sortParam as NonNullable<LeadListFilters["sort"]>)
    ? (sortParam as LeadListFilters["sort"])
    : "newest";
  const periodParam = searchParams.get("period") ?? "all";
  const period = PERIODS.includes(periodParam as NonNullable<LeadListFilters["period"]>)
    ? (periodParam as LeadListFilters["period"])
    : "all";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const rawLimit = Number.parseInt(searchParams.get("limit") ?? "10", 10) || 10;
  const limit = Math.min(100, Math.max(1, rawLimit));
  const dateFrom = searchParams.get("date_from")?.trim() || undefined;
  const dateTo = searchParams.get("date_to")?.trim() || undefined;

  return {
    search: (searchParams.get("search") ?? "").trim().slice(0, 120),
    status,
    destination: (searchParams.get("destination") ?? "").trim().slice(0, 120),
    period,
    date_from: dateFrom,
    date_to: dateTo,
    sort,
    page,
    limit,
  };
}
