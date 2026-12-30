import { describe, expect, it } from "vitest";
import { parseLeadFilters } from "@/lib/data/lead-filters";
import { computeDashboardStats, normalizeText, queryLeads } from "@/lib/data/lead-query";
import type { LeadStatus, LeadWithAssignee } from "@/types";

function daysAgoIso(days: number, hour = 10) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  // Evita timestamps no futuro quando o teste corre antes da hora marcada (ex.: 01:00–09:59).
  if (date.getTime() > Date.now()) {
    date.setTime(Date.now() - 60_000);
  }
  return date.toISOString();
}

function makeLead(index: number, overrides: Partial<LeadWithAssignee> = {}): LeadWithAssignee {
  return {
    id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
    full_name: `Cliente ${index}`,
    phone: `+2449478232${String(index).padStart(2, "0")}`,
    email: `cliente${index}@example.com`,
    destination: "Dubai",
    origin_country: "Angola",
    travel_date: "2026-12-20",
    passengers: 2,
    service_type: "Pacote completo",
    budget: null,
    observations: null,
    status: "nova",
    assigned_to: null,
    created_at: daysAgoIso(index),
    updated_at: daysAgoIso(index),
    assignee: null,
    ...overrides,
  };
}

const leads: LeadWithAssignee[] = [
  makeLead(0, { full_name: "Ana Manuel", destination: "Dubai", status: "nova", created_at: daysAgoIso(0) }),
  makeLead(1, { full_name: "Bruno Silva", destination: "Lisboa", status: "contactada", created_at: daysAgoIso(1, 9) }),
  makeLead(2, { full_name: "Carla Domingos", destination: "Cidade do Cabo", status: "em_negociacao", created_at: daysAgoIso(3, 12) }),
  makeLead(3, { full_name: "Dário Neto", destination: "Dubai", status: "convertida", created_at: daysAgoIso(10, 8) }),
  makeLead(4, { full_name: "Eva Costa", destination: "Lisboa", status: "perdida", created_at: daysAgoIso(40, 8), travel_date: null }),
  makeLead(5, {
    full_name: "Fábio José",
    destination: "Dubai",
    status: "proposta_enviada",
    created_at: daysAgoIso(20, 8),
    travel_date: "2026-11-01",
    assignee: { id: "u1", full_name: "Rui Santos", email: "rui@okwenda.local" },
  }),
];

describe("normalizeText", () => {
  it("remove acentos, baixa para minúsculas e apara espaços", () => {
    expect(normalizeText("  Fábio JOSÉ  ")).toBe("fabio jose");
    expect(normalizeText("Cidade do Cabo")).toBe("cidade do cabo");
  });
});

describe("queryLeads", () => {
  it("devolve por defeito as mais recentes primeiro, paginadas", () => {
    const result = queryLeads(leads, { limit: 4 });
    expect(result.total).toBe(6);
    expect(result.totalPages).toBe(2);
    expect(result.page).toBe(1);
    expect(result.data.map((lead) => lead.full_name)).toEqual([
      "Ana Manuel",
      "Bruno Silva",
      "Carla Domingos",
      "Dário Neto",
    ]);
    const page2 = queryLeads(leads, { limit: 4, page: 2 });
    expect(page2.data.map((lead) => lead.full_name)).toEqual(["Fábio José", "Eva Costa"]);
  });

  it("limita a página ao total de páginas e o limite a 100", () => {
    expect(queryLeads(leads, { limit: 4, page: 99 }).page).toBe(2);
    expect(queryLeads(leads, { limit: 1000 }).limit).toBe(100);
    expect(queryLeads(leads, { limit: 0 }).limit).toBe(1);
    expect(queryLeads(leads, { page: -3 }).page).toBe(1);
    expect(queryLeads([], {}).data).toEqual([]);
    expect(queryLeads([], {}).totalPages).toBe(1);
  });

  it("filtra por estado e por destino", () => {
    expect(queryLeads(leads, { status: "nova" }).data.map((l) => l.id)).toEqual([leads[0].id]);
    expect(queryLeads(leads, { destination: "Lisboa" }).total).toBe(2);
    expect(queryLeads(leads, { destination: "Lisboa", status: "perdida" }).total).toBe(1);
    expect(queryLeads(leads, { status: "all", destination: "Inexistente" }).total).toBe(0);
  });

  it("pesquisa sem acentos e sem distinguir maiúsculas, incluindo responsável", () => {
    expect(queryLeads(leads, { search: "fabio" }).data[0].full_name).toBe("Fábio José");
    expect(queryLeads(leads, { search: "FÁBIO" }).total).toBe(1);
    expect(queryLeads(leads, { search: "rui santos" }).total).toBe(1);
    expect(queryLeads(leads, { search: "cidade do cabo" }).total).toBe(1);
    expect(queryLeads(leads, { search: "nada-a-encontrar" }).total).toBe(0);
  });

  it("filtra por período (hoje, 7 dias, 30 dias) e por intervalo explícito", () => {
    expect(queryLeads(leads, { period: "today" }).total).toBe(1);
    expect(queryLeads(leads, { period: "7d" }).data.map((l) => l.full_name)).toEqual([
      "Ana Manuel",
      "Bruno Silva",
      "Carla Domingos",
    ]);
    expect(queryLeads(leads, { period: "30d" }).total).toBe(5);
    const from = daysAgoIso(11).slice(0, 10);
    const to = daysAgoIso(2).slice(0, 10);
    const range = queryLeads(leads, { date_from: from, date_to: to });
    expect(range.data.map((l) => l.full_name)).toEqual(["Carla Domingos", "Dário Neto"]);
    expect(queryLeads(leads, { date_from: "data-invalida" }).total).toBe(6);
  });

  it("ordena por antigas, nome e data de viagem (sem data no fim)", () => {
    expect(queryLeads(leads, { sort: "oldest" }).data[0].full_name).toBe("Eva Costa");
    expect(queryLeads(leads, { sort: "name_asc" }).data.map((l) => l.full_name)).toEqual([
      "Ana Manuel",
      "Bruno Silva",
      "Carla Domingos",
      "Dário Neto",
      "Eva Costa",
      "Fábio José",
    ]);
    expect(queryLeads(leads, { sort: "name_desc" }).data[0].full_name).toBe("Fábio José");
    const byTravel = queryLeads(leads, { sort: "travel_date" }).data.map((l) => l.full_name);
    expect(byTravel[0]).toBe("Fábio José");
    expect(byTravel[byTravel.length - 1]).toBe("Eva Costa");
  });
});

describe("computeDashboardStats", () => {
  it("calcula KPIs, taxa de conversão, destinos e série diária de 14 dias", () => {
    const stats = computeDashboardStats(leads);
    expect(stats.total).toBe(6);
    expect(stats.novas).toBe(1);
    expect(stats.emAtendimento).toBe(3);
    expect(stats.convertidas).toBe(1);
    expect(stats.perdidas).toBe(1);
    expect(stats.hoje).toBe(1);
    expect(stats.ultimos7).toBe(3);
    expect(stats.conversionRate).toBeCloseTo(16.7, 1);
    expect(stats.byStatus).toHaveLength(6);
    expect(stats.byStatus.find((s) => s.status === "contactada")?.count).toBe(1);
    expect(stats.byDestination[0]).toEqual({ destination: "Dubai", count: 3 });
    expect(stats.daily).toHaveLength(14);
    expect(stats.daily[13].count).toBe(1);
    expect(stats.daily.reduce((sum, day) => sum + day.count, 0)).toBeGreaterThanOrEqual(3);
    expect(stats.recent.map((l) => l.full_name)).toEqual([
      "Ana Manuel",
      "Bruno Silva",
      "Carla Domingos",
      "Dário Neto",
      "Fábio José",
      "Eva Costa",
    ]);
  });

  it("lida com lista vazia sem dividir por zero", () => {
    const stats = computeDashboardStats([]);
    expect(stats.total).toBe(0);
    expect(stats.conversionRate).toBe(0);
    expect(stats.byDestination).toEqual([]);
    expect(stats.daily).toHaveLength(14);
    expect(stats.byStatus.every((s) => s.count === 0)).toBe(true);
  });

  it("agrupa leads sem destino como 'Sem destino'", () => {
    const stats = computeDashboardStats([
      makeLead(0, { destination: "" }),
      makeLead(1, { destination: "   " }),
      makeLead(2, { destination: "Sal" }),
    ]);
    expect(stats.byDestination[0]).toEqual({ destination: "Sem destino", count: 2 });
  });

  it("a série diária só conta leads dos últimos 14 dias", () => {
    const stats = computeDashboardStats([makeLead(0), makeLead(1), makeLead(20)]);
    expect(stats.daily.reduce((sum, day) => sum + day.count, 0)).toBe(2);
    expect(stats.daily[13].convertidas).toBe(0);
    const statuses: LeadStatus[] = ["nova", "contactada"];
    expect(statuses).toHaveLength(2);
  });
});

describe("parseLeadFilters", () => {
  it("usa valores por defeito e descarta valores fora das allowlists", () => {
    const defaults = parseLeadFilters(new URLSearchParams());
    expect(defaults).toMatchObject({ search: "", status: "all", sort: "newest", period: "all", page: 1, limit: 10 });

    const dirty = parseLeadFilters(
      new URLSearchParams({
        search: "  ana  ",
        status: "hacked",
        sort: "drop table",
        period: "ontem",
        destination: " Dubai ",
        page: "-4",
        limit: "5000",
      }),
    );
    expect(dirty.search).toBe("ana");
    expect(dirty.status).toBe("all");
    expect(dirty.sort).toBe("newest");
    expect(dirty.period).toBe("all");
    expect(dirty.destination).toBe("Dubai");
    expect(dirty.page).toBe(1);
    expect(dirty.limit).toBe(100);
  });

  it("aceita filtros válidos e limita a pesquisa", () => {
    const parsed = parseLeadFilters(
      new URLSearchParams({
        search: "x".repeat(300),
        status: "em_negociacao",
        sort: "name_asc",
        period: "30d",
        page: "3",
        limit: "25",
      }),
    );
    expect(parsed.search).toHaveLength(120);
    expect(parsed.status).toBe("em_negociacao");
    expect(parsed.sort).toBe("name_asc");
    expect(parsed.period).toBe("30d");
    expect(parsed.page).toBe(3);
    expect(parsed.limit).toBe(25);
  });
});
