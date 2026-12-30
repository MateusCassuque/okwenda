import "server-only";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { getLocalDb } from "@/lib/local/db";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { CreateUserOutput, UpdateUserInput } from "@/lib/validations/user";
import type { Profile } from "@/types";

type Row = Record<string, unknown>;

function mapProfile(row: Row): Profile {
  return {
    id: String(row.id),
    full_name: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    role: String(row.role ?? "agent") === "admin" ? "admin" : "agent",
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function listProfiles(): Promise<Profile[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, created_at")
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => mapProfile(row as Row));
  }
  const rows = getLocalDb()
    .prepare("SELECT id, full_name, email, role, created_at FROM profiles ORDER BY created_at ASC")
    .all() as Row[];
  return rows.map(mapProfile);
}

export async function createUser(input: CreateUserOutput): Promise<Profile> {
  const email = input.email.trim().toLowerCase();
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const existing = await listProfiles();
    if (existing.some((profile) => profile.email.toLowerCase() === email)) {
      throw new Error("Já existe um utilizador com este email.");
    }
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: true,
      user_metadata: { full_name: input.full_name.trim(), role: input.role },
    });
    if (error || !data.user) {
      throw new Error(error?.message || "Não foi possível criar o utilizador no Supabase Auth.");
    }
    // Garante o perfil mesmo que o trigger tenha sido personalizado.
    const { data: profileRow, error: profileError } = await admin
      .from("profiles")
      .upsert(
        {
          id: data.user.id,
          full_name: input.full_name.trim(),
          email,
          role: input.role,
          created_at: now,
        },
        { onConflict: "id" },
      )
      .select("id, full_name, email, role, created_at")
      .single();
    if (profileError) throw new Error(profileError.message);
    return mapProfile(profileRow as Row);
  }

  const db = getLocalDb();
  const exists = db.prepare("SELECT id FROM profiles WHERE lower(email) = lower(?)").get(email);
  if (exists) throw new Error("Já existe um utilizador com este email.");
  const profile: Profile = {
    id: randomUUID(),
    full_name: input.full_name.trim(),
    email,
    role: input.role,
    created_at: now,
  };
  db.prepare(
    "INSERT INTO profiles (id, full_name, email, role, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(profile.id, profile.full_name, profile.email, profile.role, bcrypt.hashSync(input.password, 10), now);
  return profile;
}

export async function updateUser(id: string, input: UpdateUserInput): Promise<Profile> {
  const profilePatch: Record<string, unknown> = {};
  if (input.full_name !== undefined) profilePatch.full_name = input.full_name.trim();
  if (input.role !== undefined) profilePatch.role = input.role;
  const password = input.password ? input.password : undefined;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (Object.keys(profilePatch).length > 0) {
      const { error } = await supabase.from("profiles").update(profilePatch).eq("id", id);
      if (error) throw new Error(error.message);
    }
    if (password) {
      const admin = createSupabaseAdminClient();
      const { error } = await admin.auth.admin.updateUserById(id, { password });
      if (error) throw new Error(error.message);
    }
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, created_at")
      .eq("id", id)
      .single();
    if (error) throw new Error(error.message);
    return mapProfile(data as Row);
  }

  const db = getLocalDb();
  const existing = db.prepare("SELECT * FROM profiles WHERE id = ?").get(id) as Row | undefined;
  if (!existing) throw new Error("Utilizador não encontrado.");
  if (password) profilePatch.password_hash = bcrypt.hashSync(password, 10);
  const keys = Object.keys(profilePatch);
  if (keys.length > 0) {
    const setClause = keys.map((key) => `${key} = @${key}`).join(", ");
    db.prepare(`UPDATE profiles SET ${setClause} WHERE id = @id`).run({ ...profilePatch, id });
  }
  const updated = db.prepare("SELECT * FROM profiles WHERE id = ?").get(id) as Row;
  return mapProfile(updated);
}

export async function deleteUser(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient();
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) throw new Error(error.message);
    return;
  }
  getLocalDb().prepare("DELETE FROM profiles WHERE id = ?").run(id);
}

export async function countAdmins(): Promise<number> {
  const profiles = await listProfiles();
  return profiles.filter((profile) => profile.role === "admin").length;
}
