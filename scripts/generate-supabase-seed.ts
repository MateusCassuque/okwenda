/**
 * Gera supabase/seed.sql a partir dos conteúdos por defeito (lib/content/defaults.ts).
 * Uso: npx tsx scripts/generate-supabase-seed.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  DEFAULT_DESTINATIONS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "../lib/content/defaults";

function sqlString(value: string) {
  return `'${value.replace(/'/g, "''")}'`;
}

function jsonLiteral(value: unknown) {
  return `$json$${JSON.stringify(value, null, 2)}$json$::jsonb`;
}

const lines: string[] = [];
lines.push("-- ============================================================================");
lines.push("-- Okwenda — seed inicial (gerado por scripts/generate-supabase-seed.ts)");
lines.push("-- Execute DEPOIS de supabase/migrations/0001_init.sql.");
lines.push("-- Não inclui testemunhos: apenas depoimentos reais devem ser publicados no painel.");
lines.push("-- ============================================================================");
lines.push("");
lines.push("-- Destinos iniciais");
lines.push("insert into public.destinations (id, name, country, slug, description, image_url, featured, published, sort_order, created_at)");
lines.push("values");
lines.push(
  DEFAULT_DESTINATIONS.map((item) => {
    const cols = [
      sqlString(item.id),
      sqlString(item.name),
      sqlString(item.country),
      sqlString(item.slug),
      sqlString(item.description),
      sqlString(item.image_url),
      String(item.featured),
      String(item.published),
      String(item.sort_order),
      `${sqlString(item.created_at)}::timestamptz`,
    ];
    return `  (${cols.join(", ")})`;
  }).join(",\n"),
);
lines.push("on conflict (id) do nothing;");
lines.push("");
lines.push("-- Serviços iniciais");
lines.push("insert into public.services (id, title, description, image_url, icon, published, sort_order, created_at)");
lines.push("values");
lines.push(
  DEFAULT_SERVICES.map((item) => {
    const cols = [
      sqlString(item.id),
      sqlString(item.title),
      sqlString(item.description),
      sqlString(item.image_url),
      sqlString(item.icon),
      String(item.published),
      String(item.sort_order),
      `${sqlString(item.created_at)}::timestamptz`,
    ];
    return `  (${cols.join(", ")})`;
  }).join(",\n"),
);
lines.push("on conflict (id) do nothing;");
lines.push("");
lines.push("-- Configurações do site (JSON)");
lines.push("insert into public.site_settings (id, setting_key, setting_value, updated_at)");
lines.push("values");
lines.push(
  Object.entries(DEFAULT_SETTINGS)
    .map(
      ([key, value], index) =>
        `  ('30000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}', ${sqlString(key)}, ${jsonLiteral(value)}, now())`,
    )
    .join(",\n"),
);
lines.push("on conflict (setting_key) do nothing;");
lines.push("");
lines.push("-- ============================================================================");
lines.push("-- Promover o primeiro administrador (executar manualmente, após criar o utilizador");
lines.push("-- em Authentication → Users, ou através do primeiro registo):");
lines.push("--");
lines.push("--   update public.profiles set role = 'admin' where email = 'o-seu-email@exemplo.com';");
lines.push("--");
lines.push("-- O trigger handle_new_user cria sempre os perfis como 'agent'; a promoção a");
lines.push("-- administrador é intencionalmente manual (ou feita por um admin existente no painel).");
lines.push("-- ============================================================================");
lines.push("");

const target = path.join(process.cwd(), "supabase", "seed.sql");
mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, lines.join("\n"), "utf8");
console.log(`seed.sql gerado em ${target}`);
