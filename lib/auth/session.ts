import "server-only";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { getLocalDb } from "@/lib/local/db";
import {
  LOCAL_SESSION_COOKIE,
  signLocalSession,
  verifyLocalSession,
} from "@/lib/local/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { AuthUser } from "@/types";

export function isAdmin(user: AuthUser | null | undefined) {
  return user?.role === "admin";
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("id", user.id)
        .maybeSingle();
      if (!profile) return null;
      return {
        id: String(profile.id),
        email: String(profile.email ?? user.email ?? ""),
        full_name: String(profile.full_name ?? user.email ?? ""),
        role: profile.role === "admin" ? "admin" : "agent",
      };
    } catch {
      return null;
    }
  }

  const cookieStore = await cookies();
  const session = await verifyLocalSession(cookieStore.get(LOCAL_SESSION_COOKIE)?.value);
  if (!session) return null;
  // Confirma que o perfil ainda existe (remoção/desactivação invalida a sessão).
  const row = getLocalDb()
    .prepare("SELECT id, full_name, email, role FROM profiles WHERE id = ?")
    .get(session.sub) as { id: string; full_name: string; email: string; role: string } | undefined;
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    role: row.role === "admin" ? "admin" : "agent",
  };
}

export async function loginWithPassword(email: string, password: string): Promise<{ ok: boolean; message?: string }> {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) {
      return { ok: false, message: "Email ou palavra-passe incorrectos." };
    }
    return { ok: true };
  }

  const db = getLocalDb();
  const row = db
    .prepare("SELECT id, full_name, email, role, password_hash FROM profiles WHERE lower(email) = lower(?)")
    .get(cleanEmail) as
    | { id: string; full_name: string; email: string; role: string; password_hash: string | null }
    | undefined;
  if (!row?.password_hash || !bcrypt.compareSync(password, row.password_hash)) {
    return { ok: false, message: "Email ou palavra-passe incorrectos." };
  }
  const token = await signLocalSession({
    sub: row.id,
    email: row.email,
    name: row.full_name,
    role: row.role === "admin" ? "admin" : "agent",
  });
  const cookieStore = await cookies();
  cookieStore.set(LOCAL_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return { ok: true };
}

export async function logout() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
  }
  const cookieStore = await cookies();
  cookieStore.delete(LOCAL_SESSION_COOKIE);
}
