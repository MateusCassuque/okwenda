import "server-only";
import { randomUUID } from "node:crypto";
import { DEFAULT_SETTINGS } from "@/lib/content/defaults";
import { getLocalDb } from "@/lib/local/db";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { slugify } from "@/lib/validations/content";
import type {
  Destination,
  Service,
  SettingKey,
  SiteSettings,
  Testimonial,
} from "@/types";

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

function asBool(value: unknown) {
  return value === true || value === 1 || value === "1";
}

function mapDestination(row: Record<string, unknown>): Destination {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    country: String(row.country ?? ""),
    slug: String(row.slug ?? ""),
    description: String(row.description ?? ""),
    image_url: String(row.image_url ?? ""),
    featured: asBool(row.featured),
    published: asBool(row.published),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapService(row: Record<string, unknown>): Service {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    image_url: String(row.image_url ?? ""),
    icon: String(row.icon ?? "Globe2"),
    published: asBool(row.published),
    sort_order: Number(row.sort_order ?? 0),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

function mapTestimonial(row: Record<string, unknown>): Testimonial {
  return {
    id: String(row.id),
    client_name: String(row.client_name ?? ""),
    testimonial: String(row.testimonial ?? ""),
    rating: Number(row.rating ?? 5),
    image_url: row.image_url ? String(row.image_url) : null,
    published: asBool(row.published),
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export function normalizeSettingValue<K extends SettingKey>(key: K, value: unknown): SiteSettings[K] {
  if (!value || typeof value !== "object") return DEFAULT_SETTINGS[key];
  if (key === "site_contact") {
    const defaults = DEFAULT_SETTINGS.site_contact;
    const raw = value as Partial<typeof defaults>;
    const coordinates = raw.coordinates && typeof raw.coordinates === "object" ? raw.coordinates : defaults.coordinates;
    return {
      ...defaults,
      ...raw,
      coordinates: { ...defaults.coordinates, ...coordinates },
    } as SiteSettings[K];
  }
  const defaults = DEFAULT_SETTINGS[key] as object;
  return { ...defaults, ...(value as object) } as SiteSettings[K];
}

/* -------------------------------------------------------------------------- */
/*                                Destinations                                */
/* -------------------------------------------------------------------------- */

export async function getPublishedDestinations(): Promise<Destination[]> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(`Não foi possível carregar os destinos: ${error.message}`);
    return (data ?? []).map((row) => mapDestination(row as Record<string, unknown>));
  }
  const db = getLocalDb();
  const rows = db
    .prepare("SELECT * FROM destinations WHERE published = 1 ORDER BY sort_order ASC, created_at ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapDestination);
}

export async function getAllDestinations(): Promise<Destination[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => mapDestination(row as Record<string, unknown>));
  }
  const db = getLocalDb();
  const rows = db
    .prepare("SELECT * FROM destinations ORDER BY sort_order ASC, created_at ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapDestination);
}

export async function getDestinationBySlug(slug: string): Promise<Destination | null> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("destinations")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapDestination(data as Record<string, unknown>) : null;
  }
  const db = getLocalDb();
  const row = db
    .prepare("SELECT * FROM destinations WHERE slug = ? AND published = 1")
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapDestination(row) : null;
}

async function uniqueDestinationSlug(base: string, excludeId?: string): Promise<string> {
  const baseSlug = slugify(base) || "destino";
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    let candidate = baseSlug;
    for (let suffix = 2; suffix < 100; suffix += 1) {
      let query = supabase.from("destinations").select("id").eq("slug", candidate);
      if (excludeId) query = query.neq("id", excludeId);
      const { data, error } = await query.limit(1);
      if (error) throw new Error(error.message);
      if (!data || data.length === 0) return candidate;
      candidate = `${baseSlug}-${suffix}`;
    }
    return `${baseSlug}-${Date.now()}`;
  }
  const db = getLocalDb();
  let candidate = baseSlug;
  for (let suffix = 2; suffix < 100; suffix += 1) {
    const row = excludeId
      ? db.prepare("SELECT id FROM destinations WHERE slug = ? AND id <> ?").get(candidate, excludeId)
      : db.prepare("SELECT id FROM destinations WHERE slug = ?").get(candidate);
    if (!row) return candidate;
    candidate = `${baseSlug}-${suffix}`;
  }
  return `${baseSlug}-${Date.now()}`;
}

export type DestinationData = {
  name: string;
  country: string;
  slug?: string;
  description: string;
  image_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

export async function createDestination(input: DestinationData): Promise<Destination> {
  const slug = await uniqueDestinationSlug(input.slug?.trim() || input.name);
  const now = new Date().toISOString();
  const payload = { ...input, slug, featured: Boolean(input.featured), published: Boolean(input.published) };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("destinations")
      .insert({ ...payload, created_at: now })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapDestination(data as Record<string, unknown>);
  }

  const db = getLocalDb();
  const destination: Destination = {
    id: randomUUID(),
    ...payload,
    created_at: now,
  };
  db.prepare(`
    INSERT INTO destinations (id, name, country, slug, description, image_url, featured, published, sort_order, created_at)
    VALUES (@id, @name, @country, @slug, @description, @image_url, @featured, @published, @sort_order, @created_at)
  `).run({
    ...destination,
    featured: destination.featured ? 1 : 0,
    published: destination.published ? 1 : 0,
  });
  return destination;
}

export async function updateDestination(id: string, input: Partial<DestinationData>): Promise<Destination> {
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = { ...input };
  if (typeof input.slug === "string" || typeof input.name === "string") {
    if (input.slug !== undefined) {
      patch.slug = await uniqueDestinationSlug(input.slug.trim() || input.name || "destino", id);
    }
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("destinations")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapDestination(data as Record<string, unknown>);
  }

  const db = getLocalDb();
  const existing = db.prepare("SELECT * FROM destinations WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) throw new Error("Destino não encontrado.");
  if (patch.slug === undefined && typeof input.name === "string" && input.name !== existing.name) {
    patch.slug = await uniqueDestinationSlug(input.name, id);
  }
  const current = mapDestination(existing);
  const next: Destination = {
    ...current,
    ...input,
    slug: typeof patch.slug === "string" ? patch.slug : current.slug,
    featured: input.featured !== undefined ? Boolean(input.featured) : current.featured,
    published: input.published !== undefined ? Boolean(input.published) : current.published,
    sort_order: input.sort_order !== undefined ? Number(input.sort_order) : current.sort_order,
  };
  db.prepare(`
    UPDATE destinations SET name=@name, country=@country, slug=@slug, description=@description,
      image_url=@image_url, featured=@featured, published=@published, sort_order=@sort_order
    WHERE id=@id
  `).run({
    ...next,
    featured: next.featured ? 1 : 0,
    published: next.published ? 1 : 0,
  });
  return next;
}

export async function deleteDestination(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("destinations").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  getLocalDb().prepare("DELETE FROM destinations WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/*                                  Services                                  */
/* -------------------------------------------------------------------------- */

export async function getPublishedServices(): Promise<Service[]> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(`Não foi possível carregar os serviços: ${error.message}`);
    return (data ?? []).map((row) => mapService(row as Record<string, unknown>));
  }
  const rows = getLocalDb()
    .prepare("SELECT * FROM services WHERE published = 1 ORDER BY sort_order ASC, created_at ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapService);
}

export async function getAllServices(): Promise<Service[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => mapService(row as Record<string, unknown>));
  }
  const rows = getLocalDb()
    .prepare("SELECT * FROM services ORDER BY sort_order ASC, created_at ASC")
    .all() as Record<string, unknown>[];
  return rows.map(mapService);
}

export type ServiceData = {
  title: string;
  description: string;
  image_url: string;
  icon: string;
  published: boolean;
  sort_order: number;
};

export async function createService(input: ServiceData): Promise<Service> {
  const now = new Date().toISOString();
  const payload = { ...input, published: Boolean(input.published) };
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("services")
      .insert({ ...payload, created_at: now })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapService(data as Record<string, unknown>);
  }
  const service: Service = { id: randomUUID(), ...payload, created_at: now };
  getLocalDb()
    .prepare(`
      INSERT INTO services (id, title, description, image_url, icon, published, sort_order, created_at)
      VALUES (@id, @title, @description, @image_url, @icon, @published, @sort_order, @created_at)
    `)
    .run({ ...service, published: service.published ? 1 : 0 });
  return service;
}

export async function updateService(id: string, input: Partial<ServiceData>): Promise<Service> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("services")
      .update({ ...input })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapService(data as Record<string, unknown>);
  }
  const db = getLocalDb();
  const existing = db.prepare("SELECT * FROM services WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) throw new Error("Serviço não encontrado.");
  const current = mapService(existing);
  const next: Service = {
    ...current,
    ...input,
    published: input.published !== undefined ? Boolean(input.published) : current.published,
    sort_order: input.sort_order !== undefined ? Number(input.sort_order) : current.sort_order,
  };
  db.prepare(`
    UPDATE services SET title=@title, description=@description, image_url=@image_url, icon=@icon,
      published=@published, sort_order=@sort_order WHERE id=@id
  `).run({ ...next, published: next.published ? 1 : 0 });
  return next;
}

export async function deleteService(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  getLocalDb().prepare("DELETE FROM services WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/*                                Testimonials                                */
/* -------------------------------------------------------------------------- */

export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => mapTestimonial(row as Record<string, unknown>));
  }
  const rows = getLocalDb()
    .prepare("SELECT * FROM testimonials WHERE published = 1 ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapTestimonial);
}

export async function getAllTestimonials(): Promise<Testimonial[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => mapTestimonial(row as Record<string, unknown>));
  }
  const rows = getLocalDb()
    .prepare("SELECT * FROM testimonials ORDER BY created_at DESC")
    .all() as Record<string, unknown>[];
  return rows.map(mapTestimonial);
}

export type TestimonialData = {
  client_name: string;
  testimonial: string;
  rating: number;
  image_url?: string | null;
  published: boolean;
};

export async function createTestimonial(input: TestimonialData): Promise<Testimonial> {
  const now = new Date().toISOString();
  const payload = {
    ...input,
    image_url: input.image_url?.trim() || null,
    rating: Number(input.rating),
    published: Boolean(input.published),
  };
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("testimonials")
      .insert({ ...payload, created_at: now })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapTestimonial(data as Record<string, unknown>);
  }
  const testimonial: Testimonial = { id: randomUUID(), ...payload, created_at: now };
  getLocalDb()
    .prepare(`
      INSERT INTO testimonials (id, client_name, testimonial, rating, image_url, published, created_at)
      VALUES (@id, @client_name, @testimonial, @rating, @image_url, @published, @created_at)
    `)
    .run({ ...testimonial, published: testimonial.published ? 1 : 0 });
  return testimonial;
}

export async function updateTestimonial(id: string, input: Partial<TestimonialData>): Promise<Testimonial> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const patch: Record<string, unknown> = { ...input };
    if (input.image_url !== undefined) patch.image_url = input.image_url?.trim() || null;
    const { data, error } = await supabase
      .from("testimonials")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapTestimonial(data as Record<string, unknown>);
  }
  const db = getLocalDb();
  const existing = db.prepare("SELECT * FROM testimonials WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  if (!existing) throw new Error("Testemunho não encontrado.");
  const current = mapTestimonial(existing);
  const next: Testimonial = {
    ...current,
    ...input,
    image_url:
      input.image_url !== undefined ? input.image_url?.trim() || null : current.image_url,
    rating: input.rating !== undefined ? Number(input.rating) : current.rating,
    published: input.published !== undefined ? Boolean(input.published) : current.published,
  };
  db.prepare(`
    UPDATE testimonials SET client_name=@client_name, testimonial=@testimonial, rating=@rating,
      image_url=@image_url, published=@published WHERE id=@id
  `).run({ ...next, published: next.published ? 1 : 0 });
  return next;
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("testimonials").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }
  getLocalDb().prepare("DELETE FROM testimonials WHERE id = ?").run(id);
}

/* -------------------------------------------------------------------------- */
/*                             Site settings (CMS)                            */
/* -------------------------------------------------------------------------- */

export async function getSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase.from("site_settings").select("setting_key, setting_value");
    if (error) throw new Error(`Não foi possível carregar as configurações: ${error.message}`);
    const result = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
    for (const row of data ?? []) {
      const key = (row as { setting_key: string }).setting_key as SettingKey;
      if (key in DEFAULT_SETTINGS) {
        result[key] = normalizeSettingValue(key, (row as { setting_value: unknown }).setting_value);
      }
    }
    return result as unknown as SiteSettings;
  }

  const rows = getLocalDb()
    .prepare("SELECT setting_key, setting_value FROM site_settings")
    .all() as { setting_key: string; setting_value: string }[];
  const result = { ...DEFAULT_SETTINGS } as Record<string, unknown>;
  for (const row of rows) {
    const key = row.setting_key as SettingKey;
    if (!(key in DEFAULT_SETTINGS)) continue;
    try {
      result[key] = normalizeSettingValue(key, JSON.parse(row.setting_value));
    } catch {
      // mantém o valor por defeito se o JSON estiver corrompido
    }
  }
  return result as unknown as SiteSettings;
}

export async function updateSetting<K extends SettingKey>(key: K, value: SiteSettings[K]): Promise<SiteSettings[K]> {
  const now = new Date().toISOString();
  const normalized = normalizeSettingValue(key, value);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("site_settings").upsert(
      { setting_key: key, setting_value: normalized, updated_at: now },
      { onConflict: "setting_key" },
    );
    if (error) throw new Error(error.message);
    return normalized;
  }

  getLocalDb()
    .prepare(`
      INSERT INTO site_settings (id, setting_key, setting_value, updated_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value, updated_at = excluded.updated_at
    `)
    .run(randomUUID(), key, JSON.stringify(normalized), now);
  return normalized;
}
