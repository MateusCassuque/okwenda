"use client";

import { useMemo, useRef, useState, type DragEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  GripVertical,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Users,
  X,
} from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { LEAD_STATUSES, getStatusMeta, whatsappUrl } from "@/lib/constants";
import { cn, formatDate, formatTimeAgo, initials } from "@/lib/utils";
import type { LeadStatus, LeadWithAssignee } from "@/types";

interface PipelineBoardProps {
  initialLeads: LeadWithAssignee[];
  currentUserId: string;
}

export function PipelineBoard({ initialLeads, currentUserId }: PipelineBoardProps) {
  const toast = useToast();
  const [leads, setLeads] = useState<LeadWithAssignee[]>(initialLeads);
  const [search, setSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<LeadStatus | null>(null);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [announcement, setAnnouncement] = useState("");
  const leadsRef = useRef(leads);
  leadsRef.current = leads;

  const visibleLeads = useMemo(() => {
    const term = search
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return leads.filter((lead) => {
      if (onlyMine && lead.assigned_to !== currentUserId) return false;
      if (!term) return true;
      const haystack = `${lead.full_name} ${lead.destination} ${lead.email} ${lead.phone} ${lead.service_type}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      return haystack.includes(term);
    });
  }, [leads, onlyMine, currentUserId, search]);

  const moveLead = async (leadId: string, nextStatus: LeadStatus) => {
    const current = leadsRef.current.find((lead) => lead.id === leadId);
    if (!current || current.status === nextStatus || savingIds.has(leadId)) return;

    const previousStatus = current.status;
    const meta = getStatusMeta(nextStatus);
    setLeads((list) => list.map((lead) => (lead.id === leadId ? { ...lead, status: nextStatus } : lead)));
    setSavingIds((ids) => new Set(ids).add(leadId));
    setAnnouncement(`${current.full_name} movida para ${meta.label}.`);

    try {
      await apiFetch(`/api/admin/leads/${leadId}`, { method: "PATCH", json: { status: nextStatus } });
      setLeads((list) =>
        list.map((lead) => (lead.id === leadId ? { ...lead, updated_at: new Date().toISOString() } : lead)),
      );
      toast.success(`${current.full_name} passou para “${meta.label}”.`, "Lead movida");
    } catch (err) {
      setLeads((list) =>
        list.map((lead) => (lead.id === leadId ? { ...lead, status: previousStatus } : lead)),
      );
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível mover a lead.");
      setAnnouncement(`Não foi possível mover ${current.full_name}.`);
    } finally {
      setSavingIds((ids) => {
        const next = new Set(ids);
        next.delete(leadId);
        return next;
      });
    }
  };

  const handleDragStart = (event: DragEvent<HTMLElement>, leadId: string) => {
    setDragId(leadId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", leadId);
    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.style.opacity = "0.55";
    }
  };

  const handleDragEnd = (event: DragEvent<HTMLElement>) => {
    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.style.opacity = "";
    }
    setDragId(null);
    setDragOver(null);
  };

  const handleDrop = (event: DragEvent<HTMLElement>, status: LeadStatus) => {
    event.preventDefault();
    const leadId = event.dataTransfer.getData("text/plain") || dragId;
    setDragId(null);
    setDragOver(null);
    if (leadId) void moveLead(leadId, status);
  };

  const hasActiveFilters = Boolean(search.trim()) || onlyMine;

  return (
    <div className="space-y-4">
      <div className="admin-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slateink/60" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Filtrar por nome, destino, email…"
            aria-label="Filtrar leads no pipeline"
            className="input input-sm pl-10 pr-9"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slateink transition hover:bg-ink-900/[0.06]"
              aria-label="Limpar filtro"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink-900/10 px-3 py-2 text-[13px] font-semibold text-ink-800 transition hover:border-ink-900/25">
            <input
              type="checkbox"
              checked={onlyMine}
              onChange={(event) => setOnlyMine(event.target.checked)}
              className="h-4 w-4 rounded border-ink-900/25 accent-[#0C6FE8]"
            />
            Só minhas leads
          </label>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setOnlyMine(false);
              }}
              className="btn btn-ghost btn-sm"
            >
              Limpar filtros
            </button>
          ) : null}
          <p className="text-[12.5px] text-slateink">
            <span className="font-bold text-ink-950">{visibleLeads.length}</span>{" "}
            {visibleLeads.length === 1 ? "lead visível" : "leads visíveis"}
          </p>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {leads.length === 0 ? (
        <div className="admin-card flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-blue/10 text-brand-blue">
            <Users className="h-[22px] w-[22px]" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-[1.7rem] font-medium text-ink-950">O funil está vazio</h2>
          <p className="mt-1.5 max-w-md text-[14px] leading-relaxed text-slateink">
            Quando chegarem pedidos pelo website, cada lead aparece automaticamente na coluna “Nova”.
          </p>
        </div>
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <div className="flex min-w-max items-start gap-4">
            {LEAD_STATUSES.map((meta) => {
              const columnLeads = visibleLeads.filter((lead) => lead.status === meta.value);
              const isOver = dragOver === meta.value;
              const columnTotal = leads.filter((lead) => lead.status === meta.value).length;
              return (
                <section
                  key={meta.value}
                  aria-label={`Coluna ${meta.label}: ${columnTotal} ${columnTotal === 1 ? "lead" : "leads"}`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                    if (dragOver !== meta.value) setDragOver(meta.value);
                  }}
                  onDragLeave={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                      setDragOver((current) => (current === meta.value ? null : current));
                    }
                  }}
                  onDrop={(event) => handleDrop(event, meta.value)}
                  className={cn(
                    "flex w-[292px] shrink-0 flex-col rounded-2xl border bg-ivory-100/70 transition-colors duration-200 sm:w-[304px]",
                    isOver ? "border-brand-blue bg-sky-50" : "border-ink-900/[0.07]",
                  )}
                >
                  <header className="rounded-t-2xl border-b border-ink-900/[0.06] bg-white/70 px-4 pb-3.5 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 text-[13.5px] font-bold text-ink-950">
                        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.hex }} />
                        {meta.label}
                      </h2>
                      <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-ink-950 px-2 text-[11.5px] font-extrabold text-ivory">
                        {columnLeads.length}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-slateink">{meta.description}</p>
                  </header>

                  <ul className="flex min-h-[140px] flex-1 flex-col gap-2.5 p-3" role="list">
                    <AnimatePresence initial={false}>
                      {columnLeads.map((lead) => {
                        const saving = savingIds.has(lead.id);
                        const isDragging = dragId === lead.id;
                        return (
                          <motion.li
                            key={lead.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={{ duration: 0.2 }}
                            role="listitem"
                            draggable
                            onDragStart={(event) => handleDragStart(event as unknown as DragEvent<HTMLElement>, lead.id)}
                            onDragEnd={(event) => handleDragEnd(event as unknown as DragEvent<HTMLElement>)}
                            className={cn(
                              "group relative rounded-xl border border-ink-900/[0.07] bg-white p-3.5 shadow-[0_1px_2px_rgba(7,28,51,0.04),0_10px_24px_-20px_rgba(7,28,51,0.35)] transition",
                              "cursor-grab active:cursor-grabbing",
                              isDragging && "rotate-[0.6deg] ring-2 ring-brand-blue/40",
                              saving && "opacity-70",
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/admin/leads/${lead.id}`}
                                className="min-w-0 text-[14px] font-bold leading-snug text-ink-950 transition-colors hover:text-brand-blue"
                              >
                                {lead.full_name}
                              </Link>
                              <span className="flex shrink-0 items-center gap-1">
                                {saving ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-blue" aria-label="A guardar" />
                                ) : null}
                                <GripVertical className="h-4 w-4 text-slateink/35 transition group-hover:text-slateink/70" aria-hidden="true" />
                              </span>
                            </div>

                            <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-800">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-blue" aria-hidden="true" />
                              <span className="truncate">{lead.destination}</span>
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-[12px] text-slateink">
                              <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              {formatDate(lead.travel_date, "Data a definir")} · {lead.passengers}{" "}
                              {lead.passengers === 1 ? "pax" : "pax"}
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-2 border-t border-ink-900/[0.06] pt-2.5">
                              <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] text-slateink">
                                {lead.assignee ? (
                                  <>
                                    <span
                                      aria-hidden="true"
                                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink-950 text-[8.5px] font-extrabold text-brand-amber"
                                    >
                                      {initials(lead.assignee.full_name)}
                                    </span>
                                    <span className="truncate">{lead.assignee.full_name.split(" ")[0]}</span>
                                  </>
                                ) : (
                                  <>
                                    <span aria-hidden="true" className="h-5 w-5 rounded-full border border-dashed border-ink-900/25" />
                                    <span className="truncate">Sem responsável</span>
                                  </>
                                )}
                              </span>
                              <span className="shrink-0 text-[11px] text-slateink/80">{formatTimeAgo(lead.created_at)}</span>
                            </div>

                            <div className="mt-3 flex items-center gap-1.5">
                              <label htmlFor={`move-${lead.id}`} className="sr-only">
                                Mover {lead.full_name} para…
                              </label>
                              <select
                                id={`move-${lead.id}`}
                                value={lead.status}
                                disabled={saving}
                                onChange={(event) => void moveLead(lead.id, event.target.value as LeadStatus)}
                                className="select h-8 min-w-0 flex-1 py-1 pl-2.5 pr-7 text-[11.5px] font-semibold text-ink-800"
                              >
                                {LEAD_STATUSES.map((status) => (
                                  <option key={status.value} value={status.value}>
                                    {status.label}
                                  </option>
                                ))}
                              </select>
                              <a
                                href={whatsappUrl(
                                  lead.phone,
                                  `Olá ${lead.full_name.trim().split(/\s+/)[0] ?? ""}, aqui é da Okwenda — Agência de Turismo. Recebemos o seu pedido de viagem para ${lead.destination} e gostaríamos de falar consigo.`,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1FA855]/10 text-[#178f47] transition hover:bg-[#1FA855] hover:text-white"
                                aria-label={`Enviar WhatsApp a ${lead.full_name}`}
                              >
                                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                              </a>
                              <a
                                href={`tel:${lead.phone.replace(/\s/g, "")}`}
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-900/[0.05] text-ink-800 transition hover:bg-ink-950 hover:text-brand-amber"
                                aria-label={`Ligar a ${lead.full_name}`}
                              >
                                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>

                    {columnLeads.length === 0 ? (
                      <li
                        className={cn(
                          "flex flex-1 items-center justify-center rounded-xl border border-dashed px-4 py-8 text-center text-[12.5px] transition-colors",
                          isOver
                            ? "border-brand-blue bg-sky-50 text-brand-blue"
                            : "border-ink-900/10 text-slateink/75",
                        )}
                        aria-hidden="true"
                      >
                        {isOver ? "Largue a lead aqui" : hasActiveFilters && columnTotal > 0 ? "Sem resultados com estes filtros" : "Arraste uma lead para aqui"}
                      </li>
                    ) : null}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-[12px] text-slateink">
        Dica: no telemóvel ou tablet, use o seletor no cartão de cada lead para a mover entre etapas.
      </p>
    </div>
  );
}
