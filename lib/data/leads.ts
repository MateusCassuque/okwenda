import "server-only";
import { randomUUID } from "node:crypto";
import { getStatusMeta } from "@/lib/constants";
import { getLocalDb } from "@/lib/local/db";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { computeDashboardStats, queryLeads } from "@/lib/data/lead-query";
import type {
  AuthUser,
  DashboardStats,
  Lead,
  LeadActivity,
  LeadDetail,
  LeadListFilters,
  LeadListResult,
  LeadNote,
  LeadStatus,
  LeadUpdateInput,
  LeadWithAssignee,
  Profile,
} from "@/types";

type LeadRow = Record<string, unknown>;

function mapLead(row: LeadRow): Lead {
  return {
    id: String(row.id),
    full_name: String(row.full_name ?? ""),
    phone: String(row.phone ?? ""),
    email: String(row.email ?? ""),
    destination: String(row.destination ?? ""),
    origin_country: String(row.origin_country ?? ""),
    travel_date: row.travel_date ? String(row.travel_date) : null,
    passengers: Number(row.passengers ?? 1),
    service_type: String(row.service_type ?? ""),
    budget: row.budget ? String(row.budget) : null,
    observations: row.observations ? String(row.observations) : null,
    status: String(row.status ?? "nova") as LeadStatus,
    assigned_to: row.assigned_to ? String(row.assigned_to) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function mapProfile(row: LeadRow): Profile {
  return {
    id: String(row.id),
    full_name: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    role: String(row.role ?? "agent") === "admin" ? "admin" : "agent",
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapNote(row: LeadRow): LeadNote {
  return {
    id: String(row.id),
    lead_id: String(row.lead_id),
    user_id: String(row.user_id ?? ""),
    note: String(row.note ?? ""),
    created_at: String(row.created_at),
  };
}

function mapActivity(row: LeadRow): LeadActivity {
  return {
    id: String(row.id),
    lead_id: String(row.lead_id),
    user_id: row.user_id ? String(row.user_id) : null,
    type: String(row.type ?? "updated") as LeadActivity["type"],
    description: String(row.description ?? ""),
    created_at: String(row.created_at),
  };
}

async function fetchProfilesLite(): Promise<Pick<Profile, "id" | "full_name" | "email" | "role">[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("profiles").select("id, full_name, email, role");
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => {
      const profile = mapProfile(row as LeadRow);
      return { id: profile.id, full_name: profile.full_name, email: profile.email, role: profile.role };
    });
  }
  const rows = getLocalDb().prepare("SELECT id, full_name, email, role FROM profiles").all() as LeadRow[];
  return rows.map((row) => {
    const profile = mapProfile(row);
    return { id: profile.id, full_name: profile.full_name, email: profile.email, role: profile.role };
  });
}

export async function getAllLeadsWithAssignee(): Promise<LeadWithAssignee[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [{ data: leadRows, error: leadsError }, { data: profileRows, error: profilesError }] =
      await Promise.all([
        supabase.from("leads").select("*").order("created_at", { ascending: false }),
        supabase.from("profiles").select("id, full_name, email, role"),
      ]);
    if (leadsError) throw new Error(leadsError.message);
    if (profilesError) throw new Error(profilesError.message);
    const profiles = new Map(
      (profileRows ?? []).map((row) => {
        const profile = mapProfile(row as LeadRow);
        return [profile.id, { id: profile.id, full_name: profile.full_name, email: profile.email }];
      }),
    );
    return (leadRows ?? []).map((row) => {
      const lead = mapLead(row as LeadRow);
      return { ...lead, assignee: lead.assigned_to ? profiles.get(lead.assigned_to) ?? null : null };
    });
  }

  const db = getLocalDb();
  const leadRows = db.prepare("SELECT * FROM leads ORDER BY created_at DESC").all() as LeadRow[];
  const profileRows = db.prepare("SELECT id, full_name, email, role FROM profiles").all() as LeadRow[];
  const profiles = new Map(
    profileRows.map((row) => {
      const profile = mapProfile(row);
      return [profile.id, { id: profile.id, full_name: profile.full_name, email: profile.email }];
    }),
  );
  return leadRows.map((row) => {
    const lead = mapLead(row);
    return { ...lead, assignee: lead.assigned_to ? profiles.get(lead.assigned_to) ?? null : null };
  });
}

export async function listLeads(filters: LeadListFilters): Promise<LeadListResult> {
  const leads = await getAllLeadsWithAssignee();
  return queryLeads(leads, filters);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const leads = await getAllLeadsWithAssignee();
  return computeDashboardStats(leads);
}

export async function getLeadDetail(id: string): Promise<LeadDetail | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const [{ data: leadRow, error }, { data: profileRows }, { data: noteRows, error: notesError }, { data: activityRows, error: activitiesError }] =
      await Promise.all([
        supabase.from("leads").select("*").eq("id", id).maybeSingle(),
        supabase.from("profiles").select("id, full_name, email, role"),
        supabase.from("lead_notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
        supabase.from("lead_activities").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
      ]);
    if (error) throw new Error(error.message);
    if (!leadRow) return null;
    if (notesError) throw new Error(notesError.message);
    if (activitiesError) throw new Error(activitiesError.message);
    const profiles = new Map(
      (profileRows ?? []).map((row) => {
        const profile = mapProfile(row as LeadRow);
        return [profile.id, profile];
      }),
    );
    const lead = mapLead(leadRow as LeadRow);
    return {
      lead: { ...lead, assignee: lead.assigned_to ? profiles.get(lead.assigned_to) ?? null : null },
      notes: (noteRows ?? []).map((row) => {
        const note = mapNote(row as LeadRow);
        const author = profiles.get(note.user_id);
        return { ...note, author: author ? { id: author.id, full_name: author.full_name, email: author.email, role: author.role } : null };
      }),
      activities: (activityRows ?? []).map((row) => {
        const activity = mapActivity(row as LeadRow);
        const author = activity.user_id ? profiles.get(activity.user_id) : undefined;
        return { ...activity, author: author ? { id: author.id, full_name: author.full_name, email: author.email } : null };
      }),
    };
  }

  const db = getLocalDb();
  const leadRow = db.prepare("SELECT * FROM leads WHERE id = ?").get(id) as LeadRow | undefined;
  if (!leadRow) return null;
  const profileRows = db.prepare("SELECT id, full_name, email, role FROM profiles").all() as LeadRow[];
  const profiles = new Map(
    profileRows.map((row) => {
      const profile = mapProfile(row);
      return [profile.id, profile];
    }),
  );
  const lead = mapLead(leadRow);
  const notes = (db.prepare("SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at DESC").all(id) as LeadRow[]).map(
    (row) => {
      const note = mapNote(row);
      const author = profiles.get(note.user_id);
      return { ...note, author: author ? { id: author.id, full_name: author.full_name, email: author.email, role: author.role } : null };
    },
  );
  const activities = (
    db.prepare("SELECT * FROM lead_activities WHERE lead_id = ? ORDER BY created_at DESC").all(id) as LeadRow[]
  ).map((row) => {
    const activity = mapActivity(row);
    const author = activity.user_id ? profiles.get(activity.user_id) : undefined;
    return { ...activity, author: author ? { id: author.id, full_name: author.full_name, email: author.email } : null };
  });
  return {
    lead: { ...lead, assignee: lead.assigned_to ? profiles.get(lead.assigned_to) ?? null : null },
    notes,
    activities,
  };
}

export interface PublicLeadData {
  full_name: string;
  phone: string;
  email: string;
  destination: string;
  origin_country: string;
  travel_date: string;
  passengers: number;
  service_type: string;
  budget?: string | null;
  observations?: string | null;
}

export async function createPublicLead(input: PublicLeadData): Promise<{ id: string }> {
  const id = randomUUID();
  const now = new Date().toISOString();
  const payload = {
    id,
    full_name: input.full_name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    destination: input.destination.trim(),
    origin_country: input.origin_country.trim(),
    travel_date: input.travel_date,
    passengers: Math.trunc(Number(input.passengers)),
    service_type: input.service_type.trim(),
    budget: input.budget?.trim() || null,
    observations: input.observations?.trim() || null,
    status: "nova" as const,
    assigned_to: null,
    created_at: now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    // O público só tem permissão de INSERT nas colunas do formulário:
    // status ('nova'), assigned_to (null), created_at e updated_at ficam com os defaults.
    const { error } = await supabase.from("leads").insert({
      id: payload.id,
      full_name: payload.full_name,
      phone: payload.phone,
      email: payload.email,
      destination: payload.destination,
      origin_country: payload.origin_country,
      travel_date: payload.travel_date,
      passengers: payload.passengers,
      service_type: payload.service_type,
      budget: payload.budget,
      observations: payload.observations,
    });
    if (error) {
      console.error("[leads] Erro ao inserir lead pública:", error.message);
      throw new Error("Não foi possível registar o pedido.");
    }
    return { id };
  }

  const db = getLocalDb();
  const insert = db.transaction(() => {
    db.prepare(`
      INSERT INTO leads (id, full_name, phone, email, destination, origin_country, travel_date, passengers,
        service_type, budget, observations, status, assigned_to, created_at, updated_at)
      VALUES (@id, @full_name, @phone, @email, @destination, @origin_country, @travel_date, @passengers,
        @service_type, @budget, @observations, @status, @assigned_to, @created_at, @updated_at)
    `).run(payload);
    db.prepare(`
      INSERT INTO lead_activities (id, lead_id, user_id, type, description, created_at)
      VALUES (?, ?, NULL, 'created', ?, ?)
    `).run(randomUUID(), id, "Lead recebida através do formulário público do site.", now);
  });
  insert();
  return { id };
}

const FIELD_LABELS: Record<string, string> = {
  full_name: "nome",
  phone: "telefone",
  email: "email",
  destination: "destino",
  origin_country: "província de origem",
  travel_date: "data prevista",
  passengers: "passageiros",
  service_type: "serviço",
  budget: "orçamento",
  observations: "observações",
};

function normalizePatch(patch: LeadUpdateInput) {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    if (key === "budget" || key === "observations") {
      clean[key] = typeof value === "string" && value.trim() === "" ? null : value;
    } else if (key === "travel_date") {
      clean[key] = value || null;
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export async function updateLead(id: string, patchInput: LeadUpdateInput, actor: AuthUser): Promise<Lead> {
  const patch = normalizePatch(patchInput);
  const now = new Date().toISOString();
  const detail = await getLeadDetail(id);
  if (!detail) throw new Error("Lead não encontrada.");
  const existing = detail.lead;

  if (Object.keys(patch).length === 0) return existing;

  const profiles = await fetchProfilesLite();
  const newAssignee =
    typeof patch.assigned_to === "string" ? profiles.find((profile) => profile.id === patch.assigned_to) : null;
  if (typeof patch.assigned_to === "string" && !newAssignee) {
    throw new Error("O responsável seleccionado não existe.");
  }

  const activities: { type: LeadActivity["type"]; description: string }[] = [];

  if (typeof patch.status === "string" && patch.status !== existing.status) {
    const from = getStatusMeta(existing.status).label;
    const to = getStatusMeta(patch.status as LeadStatus).label;
    activities.push({ type: "status_changed", description: `Estado alterado de "${from}" para "${to}".` });
  }

  if (patch.assigned_to !== undefined && (patch.assigned_to ?? null) !== existing.assigned_to) {
    if (patch.assigned_to) {
      activities.push({
        type: "assigned",
        description: `Responsável definido: ${newAssignee?.full_name ?? "utilizador"}.`,
      });
    } else {
      activities.push({ type: "assigned", description: "Lead ficou sem responsável atribuído." });
    }
  }

  const changedFields = Object.keys(FIELD_LABELS).filter((key) => {
    if (patch[key] === undefined) return false;
    const before = (existing as unknown as Record<string, unknown>)[key] ?? null;
    const after = patch[key] ?? null;
    return String(before ?? "") !== String(after ?? "");
  });
  if (changedFields.length > 0) {
    activities.push({
      type: "updated",
      description: `Dados atualizados: ${changedFields.map((field) => FIELD_LABELS[field]).join(", ")}.`,
    });
  }

  const updatePayload = { ...patch, updated_at: now };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.from("leads").update(updatePayload).eq("id", id).select("*").single();
    if (error) throw new Error(error.message);
    if (activities.length > 0) {
      const rows = activities.map((activity, index) => ({
        id: randomUUID(),
        lead_id: id,
        user_id: actor.id,
        type: activity.type,
        description: activity.description,
        created_at: new Date(Date.now() + index).toISOString(),
      }));
      const { error: activityError } = await supabase.from("lead_activities").insert(rows);
      if (activityError) console.error("[leads] Erro ao registar histórico:", activityError.message);
    }
    return mapLead(data as LeadRow);
  }

  const db = getLocalDb();
  const tx = db.transaction(() => {
    const keys = Object.keys(patch);
    if (keys.length > 0) {
      const setClause = [...keys, "updated_at"].map((key) => `${key} = @${key}`).join(", ");
      db.prepare(`UPDATE leads SET ${setClause} WHERE id = @id`).run({
        ...patch,
        updated_at: now,
        id,
      });
    } else {
      db.prepare("UPDATE leads SET updated_at = ? WHERE id = ?").run(now, id);
    }
    const insertActivity = db.prepare(`
      INSERT INTO lead_activities (id, lead_id, user_id, type, description, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    activities.forEach((activity, index) => {
      insertActivity.run(
        randomUUID(),
        id,
        actor.id,
        activity.type,
        activity.description,
        new Date(Date.now() + index).toISOString(),
      );
    });
  });
  tx();
  const updated = db.prepare("SELECT * FROM leads WHERE id = ?").get(id) as LeadRow;
  return mapLead(updated);
}

export async function deleteLead(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("leads").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  getLocalDb().prepare("DELETE FROM leads WHERE id = ?").run(id);
}

export async function addLeadNote(leadId: string, noteText: string, actor: AuthUser): Promise<LeadNote> {
  const now = new Date().toISOString();
  const id = randomUUID();
  const note = noteText.trim();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("lead_notes")
      .insert({ id, lead_id: leadId, user_id: actor.id, note, created_at: now })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    await supabase.from("lead_activities").insert({
      id: randomUUID(),
      lead_id: leadId,
      user_id: actor.id,
      type: "note_added",
      description: "Nota interna adicionada.",
      created_at: now,
    });
    const mapped = mapNote(data as LeadRow);
    return {
      ...mapped,
      author: { id: actor.id, full_name: actor.full_name, email: actor.email, role: actor.role },
    };
  }

  const db = getLocalDb();
  const tx = db.transaction(() => {
    db.prepare("INSERT INTO lead_notes (id, lead_id, user_id, note, created_at) VALUES (?, ?, ?, ?, ?)").run(
      id,
      leadId,
      actor.id,
      note,
      now,
    );
    db.prepare(
      "INSERT INTO lead_activities (id, lead_id, user_id, type, description, created_at) VALUES (?, ?, ?, 'note_added', ?, ?)",
    ).run(randomUUID(), leadId, actor.id, "Nota interna adicionada.", now);
    db.prepare("UPDATE leads SET updated_at = ? WHERE id = ?").run(now, leadId);
  });
  tx();
  return {
    id,
    lead_id: leadId,
    user_id: actor.id,
    note,
    created_at: now,
    author: { id: actor.id, full_name: actor.full_name, email: actor.email, role: actor.role },
  };
}

export async function getLeadFilterOptions(): Promise<{ destinations: string[] }> {
  const leads = await getAllLeadsWithAssignee();
  const destinations = [...new Set(leads.map((lead) => lead.destination).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, "pt"),
  );
  return { destinations };
}
