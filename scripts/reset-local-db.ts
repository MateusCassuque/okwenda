/**
 * Apaga a base de dados local (SQLite) e recria-a com os conteúdos por defeito.
 * Uso: npm run local:reset
 *
 * Atenção: elimina definitivamente leads, notas, utilizadores locais e alterações
 * de conteúdo guardadas em ./data/okwenda.db.
 */
import { existsSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const configured = process.env.LOCAL_DB_PATH || "./data/okwenda.db";
  const dbPath = path.isAbsolute(configured) ? configured : path.resolve(process.cwd(), configured);

  if (!existsSync(dbPath) && !process.env.LOCAL_DB_PATH) {
    const dataDir = path.dirname(dbPath);
    if (dataDir.startsWith(process.cwd()) && !existsSync(dataDir)) {
      mkdirSync(dataDir, { recursive: true });
    }
  }

  for (const suffix of ["", "-wal", "-shm"]) {
    const file = `${dbPath}${suffix}`;
    if (existsSync(file)) rmSync(file, { force: true });
  }
  console.log(`Base de dados local removida: ${dbPath}`);

  // O import é feito depois de carregar as variáveis de ambiente (ADMIN_EMAIL/ADMIN_PASSWORD).
  const { getLocalDb } = await import("../lib/local/db");
  const db = getLocalDb();
  const counts = {
    profiles: (db.prepare("SELECT COUNT(*) AS n FROM profiles").get() as { n: number }).n,
    destinations: (db.prepare("SELECT COUNT(*) AS n FROM destinations").get() as { n: number }).n,
    services: (db.prepare("SELECT COUNT(*) AS n FROM services").get() as { n: number }).n,
    settings: (db.prepare("SELECT COUNT(*) AS n FROM site_settings").get() as { n: number }).n,
  };
  console.log(
    `Base de dados local recriada com sucesso: ${counts.profiles} utilizador(es), ${counts.destinations} destinos, ${counts.services} serviços, ${counts.settings} configurações.`,
  );
  process.exit(0);
}

main().catch((error) => {
  console.error("Falha ao recriar a base de dados local:", error);
  process.exit(1);
});
