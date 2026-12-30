import "server-only";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import {
  DEFAULT_DESTINATIONS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "@/lib/content/defaults";

const LOCAL_ADMIN_ID = "00000000-0000-4000-8000-000000000001";

declare global {
  // eslint-disable-next-line no-var
  var __okwendaLocalDb: Database.Database | undefined;
}

export function getLocalDbPath() {
  const configured = process.env.LOCAL_DB_PATH || "./data/okwenda.db";
  return path.isAbsolute(configured) ? configured : path.resolve(process.cwd(), configured);
}

function createSchema(db: Database.Database) {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'agent' CHECK (role IN ('admin', 'agent')),
      password_hash TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      destination TEXT NOT NULL,
      origin_country TEXT NOT NULL,
      travel_date TEXT,
      passengers INTEGER NOT NULL DEFAULT 1,
      service_type TEXT NOT NULL,
      budget TEXT,
      observations TEXT,
      status TEXT NOT NULL DEFAULT 'nova' CHECK (status IN ('nova','contactada','em_negociacao','proposta_enviada','convertida','perdida')),
      assigned_to TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
    CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON leads(assigned_to);

    CREATE TABLE IF NOT EXISTS lead_notes (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      note TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_lead_notes_lead_id ON lead_notes(lead_id);

    CREATE TABLE IF NOT EXISTS lead_activities (
      id TEXT PRIMARY KEY,
      lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
      user_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_lead_activities_lead_id ON lead_activities(lead_id);

    CREATE TABLE IF NOT EXISTS destinations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      country TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'Globe2',
      published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id TEXT PRIMARY KEY,
      client_name TEXT NOT NULL,
      testimonial TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
      image_url TEXT,
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      setting_key TEXT NOT NULL UNIQUE,
      setting_value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function seedDatabase(db: Database.Database) {
  const now = new Date().toISOString();
  const seed = db.transaction(() => {
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@okwenda.local").trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "Okwenda@2026";
    db.prepare(
      "INSERT OR IGNORE INTO profiles (id, full_name, email, role, password_hash, created_at) VALUES (?, ?, ?, 'admin', ?, ?)",
    ).run(LOCAL_ADMIN_ID, "Administrador Okwenda", adminEmail, bcrypt.hashSync(adminPassword, 10), now);

    const insertDestination = db.prepare(`
      INSERT OR IGNORE INTO destinations (id, name, country, slug, description, image_url, featured, published, sort_order, created_at)
      VALUES (@id, @name, @country, @slug, @description, @image_url, @featured, @published, @sort_order, @created_at)
    `);
    for (const item of DEFAULT_DESTINATIONS) {
      insertDestination.run({ ...item, featured: item.featured ? 1 : 0, published: item.published ? 1 : 0 });
    }

    const insertService = db.prepare(`
      INSERT OR IGNORE INTO services (id, title, description, image_url, icon, published, sort_order, created_at)
      VALUES (@id, @title, @description, @image_url, @icon, @published, @sort_order, @created_at)
    `);
    for (const item of DEFAULT_SERVICES) {
      insertService.run({ ...item, published: item.published ? 1 : 0 });
    }

    const insertSetting = db.prepare(`
      INSERT OR IGNORE INTO site_settings (id, setting_key, setting_value, updated_at)
      VALUES (?, ?, ?, ?)
    `);
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      insertSetting.run(randomUUID(), key, JSON.stringify(value), now);
    }
  });
  seed();
}

export function getLocalDb() {
  if (globalThis.__okwendaLocalDb) return globalThis.__okwendaLocalDb;
  const dbPath = getLocalDbPath();
  const isNew = !existsSync(dbPath);
  if (isNew) mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  createSchema(db);
  if (isNew) seedDatabase(db);
  globalThis.__okwendaLocalDb = db;
  return db;
}

export function resetLocalDb() {
  if (globalThis.__okwendaLocalDb) {
    try {
      globalThis.__okwendaLocalDb.close();
    } catch {
      // ignore
    }
    globalThis.__okwendaLocalDb = undefined;
  }
  const dbPath = getLocalDbPath();
  for (const suffix of ["", "-wal", "-shm"]) {
    const file = `${dbPath}${suffix}`;
    if (existsSync(file)) rmSync(file, { force: true });
  }
}

export { LOCAL_ADMIN_ID };
