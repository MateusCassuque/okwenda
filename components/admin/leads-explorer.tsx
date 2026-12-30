"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Inbox,
  Loader2,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/providers/toast-provider";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { LEAD_STATUSES } from "@/lib/constants";
import { cn, formatDate, formatDateTime } from "@/lib/utils";
import type { LeadListFilters, LeadListResult, LeadWithAssignee, UserRole } from "@/types";

interface LeadsExplorerProps {
  initialResult: LeadListResult;
  initialFilters: LeadListFilters;
  destinations: string[];
  currentUser: { id: string; role: UserRole };
}

type FiltersState = Required<Pick<LeadListFilters, "search" | "status" | "destination" | "period" | "sort" | "page" | "limit">>;

function toFiltersState(filters: LeadListFilters): FiltersState {
  return {
    search: filters.search ?? "",
    status: filters.status ?? "all",
    destination: filters.destination ?? "",
    period: filters.period ?? "all",
    sort: filters.sort ?? "newest",
    page: filters.page ?? 1,
    limit: filters.limit ?? 10,
  };
}

function buildQuery(filters: FiltersState, includePaging = true) {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.status !== "all") params.set("status", filters.status);
  if (filters.destination) params.set("destination", filters.destination);
  if (filters.period !== "all") params.set("period", filters.period);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  if (includePaging) {
    if (filters.page > 1) params.set("page", String(filters.page));
    if (filters.limit !== 10) params.set("limit", String(filters.limit));
  }
  return params.toString();
}

function pageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const output: (number | "ellipsis")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) output.push("ellipsis");
    output.push(page);
  });
  return output;
}

export function LeadsExplorer({ initialResult, initialFilters, destinations, currentUser }: LeadsExplorerProps) {
  const toast = useToast();
  const [filters, setFilters] = useState<FiltersState>(() => toFiltersState(initialFilters));
  const [searchInput, setSearchInput] = useState(initialFilters.search ?? "");
  const [result, setResult] = useState<LeadListResult>(initialResult);
  const [destinationOptions, setDestinationOptions] = useState(destinations);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LeadWithAssignee | null>(null);
  const firstRender = useRef(true);
  const requestId = useRef(0);

  const load = useCallback(
    async (next: FiltersState, options?: { keepPage?: boolean }) => {
      const id = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const response = await apiFetch<LeadListResult & { destinations: string[] }>(
          `/api/admin/leads?${buildQuery(next)}`,
          { cache: "no-store" },
        );
        if (id !== requestId.current) return;
        setResult({
          data: response.data,
          total: response.total,
          page: response.page,
          limit: response.limit,
          totalPages: response.totalPages,
        });
        setDestinationOptions(response.destinations);
        if (response.page !== next.page) {
          setFilters((current) => ({ ...current, page: response.page }));
        }
      } catch (err) {
        if (id !== requestId.current) return;
        const message = err instanceof ApiClientError ? err.message : "Não foi possível carregar as leads.";
        setError(message);
        if (err instanceof ApiClientError && err.status === 401) {
          window.location.href = "/admin/login";
        }
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [],
  );

  // Sincroniza os filtros com o URL (partilhável/recarregável) sem navegação Next.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const query = buildQuery(filters);
    const url = query ? `/admin/leads?${query}` : "/admin/leads";
    window.history.replaceState(null, "", url);
    void load(filters);
  }, [filters, load]);

  // Pesquisa com debounce
  useEffect(() => {
    const handle = window.setTimeout(() => {
      setFilters((current) => {
        const trimmed = searchInput.trim();
        if (current.search === trimmed) return current;
        return { ...current, search: trimmed, page: 1 };
      });
    }, 420);
    return () => window.clearTimeout(handle);
  }, [searchInput]);

  const updateFilter = <K extends keyof FiltersState>(key: K, value: FiltersState[K]) => {
    setFilters((current) => ({ ...current, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setSearchInput("");
    setFilters({ search: "", status: "all", destination: "", period: "all", sort: "newest", page: 1, limit: 10 });
  };

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== "all" ||
    Boolean(filters.destination) ||
    filters.period !== "all" ||
    filters.sort !== "newest";

  const exportHref = `/api/admin/leads/export${(() => {
    const query = buildQuery(filters, false);
    return query ? `?${query}` : "";
  })()}`;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    try {
      await apiFetch(`/api/admin/leads/${target.id}`, { method: "DELETE" });
      toast.success(`A lead de ${target.full_name} foi eliminada definitivamente.`, "Lead eliminada");
      setDeleteTarget(null);
      const isOnlyItemOnPage = result.data.length === 1 && result.page > 1;
      const nextFilters = isOnlyItemOnPage ? { ...filters, page: filters.page - 1 } : filters;
      if (isOnlyItemOnPage) setFilters(nextFilters);
      else await load(nextFilters);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível eliminar a lead.");
    }
  };

  const canDelete = currentUser.role === "admin";
  const from = result.total === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const to = Math.min(result.total, result.page * result.limit);
  const pages = pageNumbers(result.page, result.totalPages);

  const selectClass =
    "select select-sm w-auto min-w-0 pr-9 text-[13px] font-semibold text-ink-800";

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <section className="admin-card p-4 sm:p-5" aria-label="Filtros de leads">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink/60" aria-hidden="true" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Pesquisar por nome, email, telefone, destino…"
              aria-label="Pesquisar leads"
              className="input input-sm pl-10 pr-9"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slateink transition hover:bg-ink-900/[0.06] hover:text-ink-950"
                aria-label="Limpar pesquisa"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={filters.status}
              onChange={(event) => updateFilter("status", event.target.value as FiltersState["status"])}
              aria-label="Filtrar por estado"
              className={selectClass}
            >
              <option value="all">Todos os estados</option>
              {LEAD_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <select
              value={filters.destination}
              onChange={(event) => updateFilter("destination", event.target.value)}
              aria-label="Filtrar por destino"
              className={cn(selectClass, "max-w-[190px]")}
            >
              <option value="">Todos os destinos</option>
              {destinationOptions.map((destination) => (
                <option key={destination} value={destination}>
                  {destination}
                </option>
              ))}
            </select>

            <select
              value={filters.period}
              onChange={(event) => updateFilter("period", event.target.value as FiltersState["period"])}
              aria-label="Filtrar por período"
              className={selectClass}
            >
              <option value="all">Qualquer data</option>
              <option value="today">Recebidas hoje</option>
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
            </select>

            <select
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value as FiltersState["sort"])}
              aria-label="Ordenar leads"
              className={selectClass}
            >
              <option value="newest">Mais recentes</option>
              <option value="oldest">Mais antigas</option>
              <option value="name_asc">Nome (A–Z)</option>
              <option value="name_desc">Nome (Z–A)</option>
              <option value="travel_date">Data de viagem</option>
            </select>
          </div>

          <div className="flex items-center gap-2.5 xl:shrink-0">
            {hasActiveFilters ? (
              <button type="button" onClick={clearFilters} className="btn btn-ghost btn-sm">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Limpar
              </button>
            ) : null}
            <a href={exportHref} className="btn btn-outline btn-sm" download>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar CSV
            </a>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink-900/[0.06] pt-3.5 text-[12.5px] text-slateink">
          <p aria-live="polite">
            {loading ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink-800">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                A atualizar…
              </span>
            ) : (
              <>
                <span className="font-bold text-ink-950">{result.total.toLocaleString("pt-PT")}</span>{" "}
                {result.total === 1 ? "lead encontrada" : "leads encontradas"}
                {result.total > 0 ? (
                  <>
                    {" "}
                    · a mostrar {from}–{to}
                  </>
                ) : null}
              </>
            )}
          </p>
          <select
            value={filters.limit}
            onChange={(event) => setFilters((current) => ({ ...current, limit: Number(event.target.value), page: 1 }))}
            aria-label="Leads por página"
            className="select select-sm w-auto py-1.5 pr-8 text-[12px] font-semibold"
          >
            <option value={10}>10 por página</option>
            <option value={25}>25 por página</option>
            <option value={50}>50 por página</option>
          </select>
        </div>
      </section>

      {error ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-[14px] font-medium text-rose-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-[18px] w-[18px] shrink-0 text-rose-600" aria-hidden="true" />
            {error}
          </span>
          <button type="button" onClick={() => void load(filters)} className="btn btn-outline btn-sm shrink-0">
            Tentar novamente
          </button>
        </div>
      ) : null}

      {result.total === 0 && !loading ? (
        <EmptyState
          icon={hasActiveFilters ? Search : Inbox}
          title={hasActiveFilters ? "Sem resultados para estes filtros" : "Ainda não há pedidos"}
          description={
            hasActiveFilters
              ? "Tente ajustar a pesquisa ou limpar os filtros para ver todas as leads."
              : "Quando alguém submeter o formulário de orçamento no website, o pedido aparece aqui automaticamente."
          }
          action={
            hasActiveFilters ? (
              <button type="button" onClick={clearFilters} className="btn btn-navy btn-sm">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Limpar filtros
              </button>
            ) : null
          }
        />
      ) : (
        <section
          className={cn("admin-card overflow-hidden transition-opacity duration-200", loading && "opacity-60")}
          aria-label="Lista de leads"
          aria-busy={loading}
        >
          {/* Tabela (desktop) */}
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-ink-900/[0.07] bg-ivory-50 text-[11px] font-bold uppercase tracking-[0.14em] text-slateink">
                  <th scope="col" className="px-5 py-3.5">Lead</th>
                  <th scope="col" className="px-4 py-3.5">Contacto</th>
                  <th scope="col" className="px-4 py-3.5">Destino / Serviço</th>
                  <th scope="col" className="px-4 py-3.5">Viagem</th>
                  <th scope="col" className="px-4 py-3.5">Estado</th>
                  <th scope="col" className="px-4 py-3.5">Responsável</th>
                  <th scope="col" className="px-4 py-3.5">Recebida</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/[0.06]">
                <AnimatePresence initial={false} mode="popLayout">
                  {result.data.map((lead) => (
                    <motion.tr
                      key={lead.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                      className="align-top transition-colors hover:bg-ivory-50/70"
                    >
                      <td className="px-5 py-4">
                        <Link href={`/admin/leads/${lead.id}`} className="group block min-w-0">
                          <span className="block truncate text-[14px] font-bold text-ink-950 group-hover:text-brand-blue">
                            {lead.full_name}
                          </span>
                          <span className="mt-0.5 block truncate text-[12.5px] text-slateink">{lead.email}</span>
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[13px] text-ink-800">
                        <a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="hover:text-brand-blue">
                          {lead.phone}
                        </a>
                        <span className="mt-0.5 block text-[12px] text-slateink">{lead.origin_country}</span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="block text-[13.5px] font-semibold text-ink-900">{lead.destination}</span>
                        <span className="mt-0.5 block max-w-[210px] truncate text-[12px] text-slateink" title={lead.service_type}>
                          {lead.service_type}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[13px] text-ink-800">
                        {formatDate(lead.travel_date)}
                        <span className="mt-0.5 block text-[12px] text-slateink">
                          {lead.passengers} {lead.passengers === 1 ? "passageiro" : "passageiros"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td className="px-4 py-4 text-[13px] text-ink-800">
                        {lead.assignee ? (
                          lead.assignee.full_name
                        ) : (
                          <span className="text-slateink/70">Sem responsável</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[12.5px] text-slateink">
                        {formatDateTime(lead.created_at)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/leads/${lead.id}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink-900/10 px-2.5 text-[12.5px] font-semibold text-ink-800 transition hover:border-brand-blue hover:bg-brand-blue hover:text-white"
                            aria-label={`Ver detalhes da lead de ${lead.full_name}`}
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            Ver
                          </Link>
                          {canDelete ? (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(lead)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slateink transition hover:bg-rose-50 hover:text-brand-red focus-visible:ring-2 focus-visible:ring-brand-red"
                              aria-label={`Eliminar lead de ${lead.full_name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Cartões (mobile/tablet) */}
          <ul className="divide-y divide-ink-900/[0.06] lg:hidden">
            {result.data.map((lead) => (
              <li key={lead.id} className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/leads/${lead.id}`}
                      className="block truncate text-[15px] font-bold text-ink-950 hover:text-brand-blue"
                    >
                      {lead.full_name}
                    </Link>
                    <p className="mt-0.5 truncate text-[12.5px] text-slateink">{lead.email}</p>
                  </div>
                  <StatusBadge status={lead.status} className="shrink-0" />
                </div>

                <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12.5px]">
                  <div className="min-w-0">
                    <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slateink/70">Destino</dt>
                    <dd className="mt-0.5 truncate font-semibold text-ink-900">{lead.destination}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slateink/70">Telefone</dt>
                    <dd className="mt-0.5 truncate">
                      <a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="font-semibold text-ink-900 hover:text-brand-blue">
                        {lead.phone}
                      </a>
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slateink/70">Viagem</dt>
                    <dd className="mt-0.5 text-ink-800">
                      {formatDate(lead.travel_date)} · {lead.passengers} pax
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-slateink/70">Recebida</dt>
                    <dd className="mt-0.5 text-ink-800">{formatDateTime(lead.created_at)}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center gap-2">
                  <Link href={`/admin/leads/${lead.id}`} className="btn btn-navy btn-sm flex-1 justify-center">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Ver detalhes
                  </Link>
                  {canDelete ? (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(lead)}
                      className="btn btn-outline-danger btn-sm h-8 w-9 justify-center px-0"
                      aria-label={`Eliminar lead de ${lead.full_name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Paginação */}
      {result.totalPages > 1 ? (
        <nav aria-label="Paginação de leads" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-slateink">
            Página {result.page} de {result.totalPages}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, current.page - 1) }))}
              disabled={result.page <= 1 || loading}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-ink-900/10 bg-white px-3 text-[13px] font-semibold text-ink-800 transition hover:border-ink-900/30 disabled:pointer-events-none disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Anterior</span>
            </button>
            <ul className="hidden items-center gap-1 sm:flex">
              {pages.map((page, index) =>
                page === "ellipsis" ? (
                  <li key={`ellipsis-${index}`} className="px-1.5 text-slateink" aria-hidden="true">
                    …
                  </li>
                ) : (
                  <li key={page}>
                    <button
                      type="button"
                      onClick={() => setFilters((current) => ({ ...current, page }))}
                      aria-current={page === result.page ? "page" : undefined}
                      aria-label={`Ir para a página ${page}`}
                      className={cn(
                        "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-[13px] font-bold transition",
                        page === result.page
                          ? "bg-ink-950 text-brand-amber"
                          : "border border-ink-900/10 bg-white text-ink-800 hover:border-ink-900/30",
                      )}
                    >
                      {page}
                    </button>
                  </li>
                ),
              )}
            </ul>
            <button
              type="button"
              onClick={() => setFilters((current) => ({ ...current, page: Math.min(result.totalPages, current.page + 1) }))}
              disabled={result.page >= result.totalPages || loading}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-ink-900/10 bg-white px-3 text-[13px] font-semibold text-ink-800 transition hover:border-ink-900/30 disabled:pointer-events-none disabled:opacity-40"
            >
              <span className="hidden sm:inline">Seguinte</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      ) : null}

      <p className="flex items-center gap-1.5 text-[12px] text-slateink">
        <Users className="h-3.5 w-3.5" aria-hidden="true" />
        {canDelete
          ? "Como administrador, pode eliminar leads definitivamente. A ação fica registada e não pode ser revertida."
          : "Pode gerir o estado, responsável e notas de qualquer lead. A eliminação está reservada a administradores."}
      </p>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Eliminar lead definitivamente?"
        message={
          deleteTarget
            ? `Vai eliminar a lead de ${deleteTarget.full_name} (${deleteTarget.destination}), incluindo notas e histórico. Esta ação não pode ser revertida.`
            : ""
        }
        confirmLabel="Eliminar lead"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
