"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  History,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Pencil,
  Phone,
  Plane,
  Send,
  StickyNote,
  Trash2,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { StatusBadge } from "@/components/admin/status-badge";
import { useToast } from "@/components/providers/toast-provider";
import { ApiClientError, apiFetch } from "@/lib/api-client";
import { LEAD_STATUSES, getStatusMeta, whatsappUrl } from "@/lib/constants";
import { cn, formatDate, formatDateTime, formatTimeAgo, initials } from "@/lib/utils";
import type { AuthUser, LeadDetail, LeadStatus, UserRole } from "@/types";

interface AssigneeOption {
  id: string;
  full_name: string;
  role: UserRole;
}

interface LeadDetailClientProps {
  initialDetail: LeadDetail;
  profiles: AssigneeOption[];
  currentUser: AuthUser;
}

export function LeadDetailClient({ initialDetail, profiles, currentUser }: LeadDetailClientProps) {
  const router = useRouter();
  const toast = useToast();
  const [detail, setDetail] = useState<LeadDetail>(initialDetail);
  const [statusSaving, setStatusSaving] = useState(false);
  const [assignSaving, setAssignSaving] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { lead, notes, activities } = detail;
  const canDelete = currentUser.role === "admin";
  const isAdmin = currentUser.role === "admin";
  const statusMeta = getStatusMeta(lead.status);

  const whatsappHref = useMemo(() => {
    const firstName = lead.full_name.trim().split(/\s+/)[0] ?? "";
    const message = `Olá ${firstName}, aqui é da Okwenda — Agência de Turismo. Recebemos o seu pedido de viagem para ${lead.destination} e gostaríamos de falar consigo para preparar a melhor proposta.`;
    return whatsappUrl(lead.phone, message);
  }, [lead.destination, lead.full_name, lead.phone]);

  const refreshDetail = async () => {
    const response = await apiFetch<{ ok: boolean; data: LeadDetail }>(`/api/admin/leads/${lead.id}`, {
      cache: "no-store",
    });
    setDetail(response.data);
  };

  const handleStatusChange = async (nextStatus: LeadStatus) => {
    if (nextStatus === lead.status || statusSaving) return;
    const previous = lead.status;
    setLeadStatus(nextStatus);
    setStatusSaving(true);
    try {
      await apiFetch(`/api/admin/leads/${lead.id}`, { method: "PATCH", json: { status: nextStatus } });
      toast.success(`Estado atualizado para “${getStatusMeta(nextStatus).label}”.`, "Lead atualizada");
      await refreshDetail();
    } catch (err) {
      setLeadStatus(previous);
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível atualizar o estado.");
      if (err instanceof ApiClientError && err.status === 401) router.replace("/admin/login");
    } finally {
      setStatusSaving(false);
    }
  };

  const setLeadStatus = (status: LeadStatus) => {
    setDetail((current) => ({ ...current, lead: { ...current.lead, status } }));
  };

  const handleAssignChange = async (value: string) => {
    if (assignSaving) return;
    const next = value || null;
    if (next === lead.assigned_to) return;
    const previousAssignee = lead.assignee ?? null;
    const previousAssignedTo = lead.assigned_to;
    const option = profiles.find((profile) => profile.id === next);
    setDetail((current) => ({
      ...current,
      lead: {
        ...current.lead,
        assigned_to: next,
        assignee: option ? { id: option.id, full_name: option.full_name, email: "" } : null,
      },
    }));
    setAssignSaving(true);
    try {
      await apiFetch(`/api/admin/leads/${lead.id}`, { method: "PATCH", json: { assigned_to: next } });
      toast.success(next ? `Lead atribuída a ${option?.full_name ?? "colega"}.` : "Lead ficou sem responsável.", "Responsável atualizado");
      await refreshDetail();
    } catch (err) {
      setDetail((current) => ({
        ...current,
        lead: { ...current.lead, assigned_to: previousAssignedTo, assignee: previousAssignee },
      }));
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível atualizar o responsável.");
    } finally {
      setAssignSaving(false);
    }
  };

  const handleAddNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = noteText.trim();
    if (text.length < 2) {
      setNoteError("Escreva uma nota com pelo menos 2 caracteres.");
      return;
    }
    setNoteError(null);
    setNoteSaving(true);
    try {
      await apiFetch(`/api/admin/leads/${lead.id}/notes`, { method: "POST", json: { note: text } });
      setNoteText("");
      toast.success("A nota interna foi adicionada ao histórico da lead.");
      await refreshDetail();
    } catch (err) {
      if (err instanceof ApiClientError && err.fieldErrors?.note) setNoteError(err.fieldErrors.note);
      else toast.error(err instanceof ApiClientError ? err.message : "Não foi possível adicionar a nota.");
    } finally {
      setNoteSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await apiFetch(`/api/admin/leads/${lead.id}`, { method: "DELETE" });
      toast.success("A lead foi eliminada definitivamente.");
      router.push("/admin/leads");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Não foi possível eliminar a lead.");
      setDeleteOpen(false);
    }
  };

  const infoItems = [
    { icon: Phone, label: "Telefone / WhatsApp", value: lead.phone, href: `tel:${lead.phone.replace(/\s/g, "")}` },
    { icon: Mail, label: "Email", value: lead.email, href: `mailto:${lead.email}` },
    { icon: MapPin, label: "Destino pretendido", value: lead.destination },
    { icon: Plane, label: "Província de origem", value: lead.origin_country },
    { icon: CalendarDays, label: "Data prevista da viagem", value: formatDate(lead.travel_date, "Não indicada") },
    {
      icon: Users,
      label: "Nº de passageiros",
      value: `${lead.passengers} ${lead.passengers === 1 ? "passageiro" : "passageiros"}`,
    },
    { icon: StickyNote, label: "Tipo de serviço", value: lead.service_type },
    { icon: Wallet, label: "Orçamento estimado", value: lead.budget || "Ainda não definido" },
  ];

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div>
        <Link
          href="/admin/leads"
          className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slateink transition-colors hover:text-brand-blue"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar às leads
        </Link>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-ink-950 font-display text-[1.5rem] font-semibold text-brand-amber sm:h-16 sm:w-16 sm:text-[1.8rem]"
            >
              {initials(lead.full_name)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="truncate font-display text-[clamp(1.9rem,3.4vw,2.7rem)] font-medium leading-[1.02] tracking-[-0.02em] text-ink-950">
                  {lead.full_name}
                </h1>
                <StatusBadge status={lead.status} />
              </div>
              <p className="mt-1 text-[13px] text-slateink">
                Lead recebida em {formatDateTime(lead.created_at)} · {formatTimeAgo(lead.created_at)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn bg-[#1FA855] text-white shadow-[0_14px_34px_-16px_rgba(31,168,85,0.8)] hover:-translate-y-0.5 hover:bg-[#178f47]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
            <a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="btn btn-outline">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Ligar
            </a>
            <Link href={`/admin/leads/${lead.id}/editar`} className="btn btn-navy">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Editar dados
            </Link>
            {canDelete ? (
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="btn btn-outline-danger"
                aria-label="Eliminar lead"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Eliminar</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Coluna principal */}
        <div className="space-y-5 xl:col-span-8">
          <section className="admin-card overflow-hidden" aria-labelledby="detalhes-titulo">
            <div className="flex items-center justify-between gap-3 border-b border-ink-900/[0.07] px-5 py-4 sm:px-6">
              <h2 id="detalhes-titulo" className="text-[15px] font-bold text-ink-950">
                Detalhes do pedido
              </h2>
              <span className="rounded-full bg-ink-900/[0.05] px-2.5 py-1 font-mono text-[10.5px] text-slateink" title={lead.id}>
                #{lead.id.slice(0, 8)}
              </span>
            </div>

            <dl className="grid gap-x-6 gap-y-5 px-5 py-6 sm:grid-cols-2 sm:px-6">
              {infoItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex min-w-0 items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ivory-100 text-brand-navy">
                      <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-slateink/75">{item.label}</dt>
                      <dd className="mt-1 break-words text-[14.5px] font-semibold text-ink-950">
                        {item.href ? (
                          <a href={item.href} className="transition-colors hover:text-brand-blue">
                            {item.value}
                          </a>
                        ) : (
                          item.value
                        )}
                      </dd>
                    </div>
                  </div>
                );
              })}
            </dl>

            <div className="border-t border-ink-900/[0.07] px-5 py-5 sm:px-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slateink/75">Observações do cliente</p>
              {lead.observations ? (
                <p className="mt-2 whitespace-pre-wrap rounded-2xl bg-ivory-50 p-4 text-pretty text-[14.5px] leading-relaxed text-ink-800">
                  {lead.observations}
                </p>
              ) : (
                <p className="mt-2 text-[14px] italic text-slateink/80">O cliente não deixou observações adicionais.</p>
              )}
            </div>
          </section>

          {/* Notas internas */}
          <section className="admin-card overflow-hidden" aria-labelledby="notas-titulo">
            <div className="flex items-center justify-between gap-3 border-b border-ink-900/[0.07] px-5 py-4 sm:px-6">
              <div>
                <h2 id="notas-titulo" className="text-[15px] font-bold text-ink-950">
                  Notas internas
                </h2>
                <p className="mt-0.5 text-[12.5px] text-slateink">Visíveis apenas para a equipa Okwenda.</p>
              </div>
              <span className="rounded-full bg-brand-blue/10 px-2.5 py-1 text-[12px] font-bold text-brand-blue">
                {notes.length}
              </span>
            </div>

            <form onSubmit={handleAddNote} className="border-b border-ink-900/[0.07] px-5 py-5 sm:px-6" noValidate>
              <label htmlFor="lead-note" className="label">
                Adicionar nota
              </label>
              <textarea
                id="lead-note"
                value={noteText}
                onChange={(event) => {
                  setNoteText(event.target.value);
                  if (noteError) setNoteError(null);
                }}
                rows={3}
                maxLength={2000}
                placeholder="Ex.: Cliente contactado por WhatsApp; pediu opções com partida de manhã para o Namibe."
                aria-invalid={Boolean(noteError)}
                aria-describedby={noteError ? "lead-note-error" : "lead-note-hint"}
                className={cn("textarea min-h-[96px]", noteError && "input-invalid")}
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <p id="lead-note-hint" className="text-[12px] text-slateink/80">
                  {noteText.length}/2000 caracteres
                </p>
                <button type="submit" disabled={noteSaving} className="btn btn-navy btn-sm">
                  {noteSaving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {noteSaving ? "A guardar…" : "Adicionar nota"}
                </button>
              </div>
              {noteError ? (
                <p id="lead-note-error" role="alert" className="field-error">
                  <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {noteError}
                </p>
              ) : null}
            </form>

            {notes.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-10 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ivory-100 text-brand-navy">
                  <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-[14px] font-semibold text-ink-900">Ainda não há notas nesta lead</p>
                <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-slateink">
                  Registe aqui o resultado das conversas com o cliente para que toda a equipa esteja a par.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-ink-900/[0.06]">
                <AnimatePresence initial={false}>
                  {notes.map((note) => (
                    <motion.li
                      key={note.id}
                      layout
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3.5 px-5 py-4 sm:px-6"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-950 text-[11px] font-extrabold text-brand-amber"
                      >
                        {initials(note.author?.full_name || "Equipa")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12.5px]">
                          <span className="font-bold text-ink-950">{note.author?.full_name || "Utilizador removido"}</span>
                          <span className="text-slateink">{formatDateTime(note.created_at)}</span>
                        </p>
                        <p className="mt-1.5 whitespace-pre-wrap text-pretty text-[14px] leading-relaxed text-ink-800">
                          {note.note}
                        </p>
                      </div>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </section>
        </div>

        {/* Coluna lateral */}
        <aside className="space-y-5 xl:col-span-4">
          <section className="admin-card p-5 sm:p-6" aria-labelledby="acompanhamento-titulo">
            <h2 id="acompanhamento-titulo" className="text-[15px] font-bold text-ink-950">
              Acompanhamento
            </h2>
            <p className="mt-0.5 text-[12.5px] text-slateink">As alterações são guardadas automaticamente.</p>

            <div className="mt-5">
              <label htmlFor="lead-status" className="label">
                Estado da lead
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className={cn("pointer-events-none absolute left-3.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full", statusMeta.dotClass)}
                />
                <select
                  id="lead-status"
                  value={lead.status}
                  disabled={statusSaving}
                  onChange={(event) => void handleStatusChange(event.target.value as LeadStatus)}
                  className="select py-2.5 pl-8 pr-10 text-[14px] font-semibold"
                >
                  {LEAD_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label} — {status.description}
                    </option>
                  ))}
                </select>
                {statusSaving ? (
                  <Loader2
                    className="pointer-events-none absolute right-9 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-blue"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="lead-assignee" className="label">
                Responsável
              </label>
              <div className="relative">
                <select
                  id="lead-assignee"
                  value={lead.assigned_to ?? ""}
                  disabled={assignSaving}
                  onChange={(event) => void handleAssignChange(event.target.value)}
                  className="select py-2.5 pr-10 text-[14px] font-semibold"
                >
                  <option value="">Sem responsável</option>
                  {profiles.map((profile) => (
                    <option key={profile.id} value={profile.id}>
                      {profile.full_name}
                      {profile.id === currentUser.id ? " (eu)" : ""}
                    </option>
                  ))}
                </select>
                {assignSaving ? (
                  <Loader2
                    className="pointer-events-none absolute right-9 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-blue"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
              {lead.assignee ? (
                <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-slateink">
                  <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Atribuída a <strong className="font-semibold text-ink-900">{lead.assignee.full_name}</strong>
                </p>
              ) : (
                <p className="mt-2 text-[12.5px] text-slateink">Ninguém assumiu esta lead ainda.</p>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 border-t border-ink-900/[0.07] pt-5">
              <a
                href={`mailto:${lead.email}?subject=${encodeURIComponent(`O seu pedido de viagem para ${lead.destination} — Okwenda`)}`}
                className="btn btn-outline btn-sm justify-center"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Email
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm justify-center bg-[#1FA855] text-white hover:bg-[#178f47]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </section>

          <section className="admin-card overflow-hidden" aria-labelledby="historico-titulo">
            <div className="flex items-center gap-2.5 border-b border-ink-900/[0.07] px-5 py-4 sm:px-6">
              <History className="h-[18px] w-[18px] text-brand-blue" aria-hidden="true" />
              <h2 id="historico-titulo" className="text-[15px] font-bold text-ink-950">
                Histórico de atividade
              </h2>
            </div>

            {activities.length === 0 ? (
              <p className="px-5 py-6 text-[13.5px] text-slateink sm:px-6">Sem atividade registada.</p>
            ) : (
              <ol className="px-5 py-5 sm:px-6">
                {activities.map((activity, index) => (
                  <li key={activity.id} className="relative flex gap-3.5 pb-5 last:pb-0">
                    {index < activities.length - 1 ? (
                      <span aria-hidden="true" className="absolute left-[13px] top-7 h-[calc(100%-1.25rem)] w-px bg-ink-900/10" />
                    ) : null}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative z-10 mt-0.5 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full ring-4 ring-white",
                        activity.type === "note_added"
                          ? "bg-brand-blue/10 text-brand-blue"
                          : activity.type === "status_changed"
                            ? "bg-amber-100 text-amber-700"
                            : activity.type === "assigned"
                              ? "bg-violet-100 text-violet-700"
                              : activity.type === "created"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-ink-900/[0.06] text-ink-700",
                      )}
                    >
                      {activity.type === "status_changed" ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : activity.type === "note_added" ? (
                        <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : activity.type === "assigned" ? (
                        <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-pretty text-[13.5px] leading-snug text-ink-900">{activity.description}</p>
                      <p className="mt-1 text-[12px] text-slateink">
                        {activity.author?.full_name ? `${activity.author.full_name} · ` : ""}
                        {formatDateTime(activity.created_at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {!isAdmin ? (
            <p className="rounded-2xl border border-ink-900/[0.07] bg-white/70 px-4 py-3 text-[12.5px] leading-relaxed text-slateink">
              A eliminação de leads está reservada a administradores.
            </p>
          ) : null}
        </aside>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Eliminar lead definitivamente?"
        message={`Vai eliminar a lead de ${lead.full_name} (${lead.destination}), incluindo ${notes.length} ${notes.length === 1 ? "nota" : "notas"} e todo o histórico. Esta ação não pode ser revertida.`}
        confirmLabel="Eliminar lead"
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
