import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CircleX,
  Clock3,
  Inbox,
  KanbanSquare,
  MapPin,
  PhoneCall,
  Sparkles,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { DailyLeadsChart, StatusBarChart } from "@/components/admin/dashboard-charts";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/data/leads";
import { formatDate, formatTimeAgo, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard" };

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 19) return "Boa tarde";
  return "Boa noite";
}

function formatToday() {
  return new Intl.DateTimeFormat("pt-PT", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export default async function AdminDashboardPage() {
  const [user, stats] = await Promise.all([getCurrentUser(), getDashboardStats()]);
  const firstName = (user?.full_name || user?.email || "").split(/\s+/)[0] || "equipa";
  const admin = isAdmin(user);
  const maxDestination = Math.max(1, ...stats.byDestination.map((item) => item.count));

  const kpis = [
    {
      label: "Leads totais",
      value: stats.total,
      hint: `${stats.hoje} hoje · ${stats.ultimos7} nos últimos 7 dias`,
      icon: Inbox,
      tone: "bg-ink-950 text-brand-amber",
    },
    {
      label: "Novas por contactar",
      value: stats.novas,
      hint: stats.novas > 0 ? "Precisam do primeiro contacto" : "Tudo em dia",
      icon: Sparkles,
      tone: "bg-sky-50 text-brand-blue",
      href: "/admin/leads?status=nova",
    },
    {
      label: "Em atendimento",
      value: stats.emAtendimento,
      hint: "Contactadas, em negociação ou com proposta",
      icon: Clock3,
      tone: "bg-amber-50 text-amber-700",
      href: "/admin/pipeline",
    },
    {
      label: "Convertidas",
      value: stats.convertidas,
      hint: `Taxa de conversão de ${stats.conversionRate.toLocaleString("pt-PT")}%`,
      icon: Trophy,
      tone: "bg-emerald-50 text-emerald-700",
      href: "/admin/leads?status=convertida",
    },
    {
      label: "Perdidas",
      value: stats.perdidas,
      hint: "Oportunidades encerradas",
      icon: CircleX,
      tone: "bg-rose-50 text-rose-700",
      href: "/admin/leads?status=perdida",
    },
  ];

  return (
    <>
      <AdminPageHeader
        eyebrow="Visão geral"
        title={`${greeting()}, ${firstName}.`}
        description={`Hoje é ${formatToday()}. Aqui está o resumo do que está a acontecer com os pedidos de viagem.`}
        actions={
          <>
            <Link href="/admin/pipeline" className="btn btn-outline btn-sm">
              <KanbanSquare className="h-4 w-4" aria-hidden="true" />
              Pipeline
            </Link>
            <Link href="/admin/leads" className="btn btn-navy btn-sm">
              Ver todas as leads
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        }
      />

      {/* KPIs */}
      <section aria-label="Indicadores principais" className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          const inner = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.tone}`}>
                  <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
                </span>
                {kpi.href ? (
                  <ArrowUpRight
                    className="h-4 w-4 text-slateink/35 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-blue"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
              <p className="mt-5 font-display text-[2.7rem] font-medium leading-none tracking-[-0.02em] text-ink-950 tabular-nums">
                {kpi.value.toLocaleString("pt-PT")}
              </p>
              <p className="mt-2 text-[13px] font-bold text-ink-900">{kpi.label}</p>
              <p className="mt-1 text-[12px] leading-snug text-slateink">{kpi.hint}</p>
            </>
          );

          return kpi.href ? (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="admin-card group flex flex-col p-5 transition duration-300 hover:-translate-y-0.5 hover:border-brand-blue/25 hover:shadow-card focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              {inner}
            </Link>
          ) : (
            <div key={kpi.label} className="admin-card flex flex-col p-5">
              {inner}
            </div>
          );
        })}
      </section>

      {/* Gráficos */}
      <section className="mt-5 grid gap-4 xl:grid-cols-12" aria-label="Gráficos de desempenho">
        <div className="admin-card p-5 sm:p-6 xl:col-span-8">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-ink-950">Evolução dos pedidos</h2>
              <p className="mt-0.5 text-[12.5px] text-slateink">Leads recebidas e convertidas nos últimos 14 dias</p>
            </div>
            <div className="flex items-center gap-4 text-[12px] font-semibold text-slateink">
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-blue" />
                Recebidas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-amber" />
                Convertidas
              </span>
            </div>
          </div>
          <DailyLeadsChart daily={stats.daily} />
        </div>

        <div className="admin-card p-5 sm:p-6 xl:col-span-4">
          <div className="mb-4">
            <h2 className="text-[15px] font-bold text-ink-950">Leads por estado</h2>
            <p className="mt-0.5 text-[12.5px] text-slateink">Distribuição actual do pipeline</p>
          </div>
          <StatusBarChart byStatus={stats.byStatus} />
        </div>
      </section>

      {/* Destinos + recentes */}
      <section className="mt-5 grid gap-4 xl:grid-cols-12" aria-label="Destinos procurados e pedidos recentes">
        <div className="admin-card p-5 sm:p-6 xl:col-span-5">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-ink-950">Destinos mais procurados</h2>
              <p className="mt-0.5 text-[12.5px] text-slateink">Com base nos pedidos recebidos</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/10 text-brand-blue">
              <MapPin className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
          </div>

          {stats.byDestination.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="Ainda sem pedidos"
              description="Quando entrarem pedidos pelo formulário do site, os destinos mais procurados aparecem aqui."
              className="py-10"
            />
          ) : (
            <ul className="space-y-4">
              {stats.byDestination.map((item, index) => (
                <li key={item.destination}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13.5px]">
                    <span className="flex min-w-0 items-center gap-2.5 font-semibold text-ink-900">
                      <span className="font-display text-[15px] italic text-brand-blue/60">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate">{item.destination}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-[12.5px] font-bold text-slateink">
                      {item.count} {item.count === 1 ? "pedido" : "pedidos"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-ink-900/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-navy"
                      style={{ width: `${Math.max(6, Math.round((item.count / maxDestination) * 100))}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-card overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-ink-900/[0.07] px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-[15px] font-bold text-ink-950">Pedidos recentes</h2>
              <p className="mt-0.5 text-[12.5px] text-slateink">Últimas leads recebidas pelo website</p>
            </div>
            <Link href="/admin/leads" className="link-underline shrink-0 text-[13px]">
              Ver todas
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {stats.recent.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Inbox}
                title="Ainda não há pedidos"
                description="As leads submetidas no formulário de orçamento aparecem aqui automaticamente."
                className="border-0 bg-transparent py-10"
              />
            </div>
          ) : (
            <ul className="divide-y divide-ink-900/[0.06]">
              {stats.recent.map((lead) => (
                <li key={lead.id}>
                  <Link
                    href={`/admin/leads/${lead.id}`}
                    className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-ivory-50 sm:px-6"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-950 text-[12px] font-extrabold text-brand-amber"
                    >
                      {initials(lead.full_name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="truncate text-[14px] font-bold text-ink-950 group-hover:text-brand-blue">
                          {lead.full_name}
                        </span>
                        <StatusBadge status={lead.status} />
                      </span>
                      <span className="mt-1 block truncate text-[12.5px] text-slateink">
                        {lead.destination} · {lead.service_type} · {formatDate(lead.travel_date)}
                      </span>
                    </span>
                    <span className="hidden shrink-0 text-right text-[12px] text-slateink sm:block">
                      <span className="block font-semibold text-ink-800">{formatTimeAgo(lead.created_at)}</span>
                      <span className="mt-0.5 flex items-center justify-end gap-1">
                        <PhoneCall className="h-3 w-3" aria-hidden="true" />
                        {lead.assignee?.full_name.split(" ")[0] ?? "Sem responsável"}
                      </span>
                    </span>
                    <ArrowRight
                      className="hidden h-4 w-4 shrink-0 text-slateink/40 transition group-hover:translate-x-0.5 group-hover:text-brand-blue sm:block"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {admin ? (
        <p className="mt-6 text-[12.5px] text-slateink">
          Enquanto administrador, pode também gerir{" "}
          <Link href="/admin/destinos" className="font-semibold text-brand-navy underline decoration-brand-navy/30 underline-offset-2 hover:decoration-brand-navy">
            destinos
          </Link>
          ,{" "}
          <Link href="/admin/servicos" className="font-semibold text-brand-navy underline decoration-brand-navy/30 underline-offset-2 hover:decoration-brand-navy">
            serviços
          </Link>
          ,{" "}
          <Link href="/admin/configuracoes" className="font-semibold text-brand-navy underline decoration-brand-navy/30 underline-offset-2 hover:decoration-brand-navy">
            conteúdos do site
          </Link>{" "}
          e{" "}
          <Link href="/admin/utilizadores" className="font-semibold text-brand-navy underline decoration-brand-navy/30 underline-offset-2 hover:decoration-brand-navy">
            utilizadores
          </Link>
          .
        </p>
      ) : null}
    </>
  );
}
