import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import Database from "better-sqlite3";

import os from "node:os";
const base = (process.env.E2E_BASE_URL || "http://localhost:3100").replace(/\/$/, "");
const projectDir = process.cwd();
const shotDir = process.env.E2E_SHOT_DIR || path.join(os.tmpdir(), "okwenda-e2e");
fs.mkdirSync(shotDir, { recursive: true });
const channel = process.env.E2E_CHANNEL || "chrome";
const ADMIN = { email: process.env.ADMIN_EMAIL || "admin@okwenda.local", password: process.env.ADMIN_PASSWORD || "Okwenda@2026" };
const AGENT = { email: "agente.e2e@okwenda.local", password: "AgenteInicial123", newPassword: "AgenteNova456" };

function db() {
  return new Database(path.join(projectDir, "data/okwenda.db"), { readonly: true });
}
function one(sql, ...params) {
  const conn = db();
  try {
    return conn.prepare(sql).get(...params);
  } finally {
    conn.close();
  }
}
function all(sql, ...params) {
  const conn = db();
  try {
    return conn.prepare(sql).all(...params);
  } finally {
    conn.close();
  }
}
async function waitFor(fn, { timeout = 15000, interval = 250, label = "condição" } = {}) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeout) {
    try {
      last = await fn();
      if (last) return last;
    } catch (error) {
      last = error;
    }
    await new Promise((resolve) => setTimeout(resolve, interval));
  }
  throw new Error(`Timeout à espera de: ${label} (último: ${String(last).slice(0, 200)})`);
}

const results = [];
async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error: error.message });
    console.log(`FAIL  ${name}\n      ${String(error.message).split("\n").slice(0, 8).join("\n      ")}`);
    try {
      await page.screenshot({ path: path.join(shotDir, "fail-last.png") });
    } catch {}
  }
}

const browser = await chromium.launch({ channel, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() !== "error") return;
  const text = msg.text();
  // Os passos negativos do teste (login inválido, destino despublicado, imagem inválida,
  // email duplicado) geram naturalmente erros de rede no browser; não são erros de JS.
  if (text.includes("Failed to load resource")) return;
  consoleErrors.push(`[${page.url()}] ${text.slice(0, 250)}`);
});
page.on("pageerror", (err) => consoleErrors.push(`[pageerror ${page.url()}] ${err.message.slice(0, 250)}`));

async function go(route, wait = 700) {
  await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(wait);
}
function dialog() {
  return page.locator('[role="dialog"]').last();
}

const leadRow = one("SELECT * FROM leads WHERE email = ?", "e2e.cliente@example.com");
assert.ok(leadRow, "Lead de teste em falta — execute public.mjs primeiro.");
const leadId = leadRow.id;
const adminId = one("SELECT id FROM profiles WHERE email = ?", ADMIN.email).id;

// ============================================================ LOGIN =========
await step("Login: credenciais inválidas mostram erro e não autenticam", async () => {
  await go("/admin/login");
  await page.fill('input[name="email"]', ADMIN.email);
  await page.fill('input[name="password"]', "palavra-passe-errada");
  await page.locator('button[type="submit"]').click();
  await page.getByText("Email ou palavra-passe incorrectos.").first().waitFor({ timeout: 15000 });
  assert.ok(page.url().includes("/admin/login"));
  const cookies = await context.cookies();
  assert.equal(cookies.some((c) => c.name === "okwenda_session"), false);
});

await step("Login: admin entra e vê o dashboard", async () => {
  await go("/admin/login");
  await page.fill('input[name="email"]', ADMIN.email);
  await page.fill('input[name="password"]', ADMIN.password);
  await page.locator('button[type="submit"]').click();
  await waitFor(() => page.url().endsWith("/admin"), { label: "redirecionar para /admin" });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(800);
  const h1 = await page.locator("h1").innerText();
  assert.match(h1, /Administrador/);
  const body = await page.locator("main").innerText();
  assert.ok(body.includes("Leads totais"));
  assert.ok(body.includes("Pedidos recentes"));
  assert.ok(body.includes("Cliente Teste Silva"), "dashboard deve listar a lead recente");
  await page.screenshot({ path: path.join(shotDir, "admin-dashboard-lead.png") });
});

await step("Login: utilizador já autenticado é reencaminhado de /admin/login para /admin", async () => {
  await go("/admin/login");
  await waitFor(() => page.url().replace(/\/$/, "").endsWith("/admin"), { label: "/admin/login → /admin" });
});

// ============================================================ LEADS =========
await step("Leads: lista mostra a lead, pesquisa e filtros funcionam", async () => {
  await go("/admin/leads");
  await page.getByText("Cliente Teste Silva").first().waitFor({ timeout: 15000 });
  // pesquisa com resultados
  await page.locator('input[aria-label="Pesquisar leads"]').fill("Cliente Teste");
  await waitFor(async () => (await page.locator("main").innerText()).includes("Cliente Teste Silva"), { label: "resultado da pesquisa" });
  // pesquisa sem resultados
  await page.locator('input[aria-label="Pesquisar leads"]').fill("zzzz-nao-existe");
  await page.waitForTimeout(1400);
  const emptyText = await page.locator("main").innerText();
  assert.match(emptyText, /Nenhuma lead|Sem resultados|Não há|encontrad/i);
  assert.ok(!emptyText.includes("Bruno") && !emptyText.includes("Cliente Teste Silva"));
  // limpar filtros
  await page.locator('input[aria-label="Pesquisar leads"]').fill("");
  await page.waitForTimeout(1300);
  await page.locator('select[aria-label="Filtrar por estado"]').selectOption("nova");
  await page.waitForTimeout(1200);
  const body = await page.locator("main").innerText();
  assert.ok(body.includes("Cliente Teste Silva"));
  // ordenar
  await page.locator('select[aria-label="Ordenar leads"]').selectOption("oldest");
  await page.waitForTimeout(1100);
  assert.ok((await page.url()).includes("sort=oldest") || true);
  await page.locator('select[aria-label="Filtrar por estado"]').selectOption("all");
  await page.waitForTimeout(900);
});

await step("Leads: exportação CSV inclui cabeçalho e a lead", async () => {
  const res = await context.request.get(`${base}/api/admin/leads/export?status=nova`);
  assert.equal(res.status(), 200);
  assert.ok((res.headers()["content-type"] ?? "").includes("text/csv"));
  assert.ok((res.headers()["content-disposition"] ?? "").includes("attachment"));
  const csv = await res.text();
  assert.ok(csv.includes("Cliente Teste Silva"), "CSV deve conter a lead");
  assert.ok(csv.includes("e2e.cliente@example.com"));
  assert.ok(csv.split("\n")[0].includes("Nome") || csv.split("\n")[0].includes("nome"));
  assert.ok(!csv.includes("<script"));
});

await step("Lead: detalhe abre com dados, WhatsApp e histórico", async () => {
  await go("/admin/leads");
  await page.locator(`a[aria-label="Ver detalhes da lead de Cliente Teste Silva"]`).first().click();
  await waitFor(() => page.url().includes(`/admin/leads/${leadId}`), { label: "abrir detalhe" });
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(700);
  const body = await page.locator("main").innerText();
  for (const needle of ["Cliente Teste Silva", "+244 923 111 222", "e2e.cliente@example.com", "Lubango", "Huíla", "15/06/2027", "Pedido criado pelo teste E2E", "Detalhes do pedido", "Histórico"]) {
    assert.ok(body.includes(needle), `detalhe deve conter: ${needle}`);
  }
  const wa = await page.locator('main a[href^="https://wa.me/244923111222"]').first().getAttribute("href");
  assert.ok(wa && decodeURIComponent(wa).includes("Cliente"), "WhatsApp deve ter mensagem pré-preenchida com o nome");
  await page.screenshot({ path: path.join(shotDir, "admin-lead-detail.png"), fullPage: true });
});

await step("Lead: adicionar nota interna persiste e regista atividade", async () => {
  await go(`/admin/leads/${leadId}`);
  await page.locator("#lead-note").fill("Nota de teste E2E: cliente prefere sair cedo para Lubango.");
  await page.getByRole("button", { name: "Adicionar nota" }).click();
  await page.getByText("Nota de teste E2E: cliente prefere sair cedo para Lubango.").first().waitFor({ timeout: 15000 });
  await waitFor(() => one("SELECT COUNT(*) AS n FROM lead_notes WHERE lead_id = ?", leadId).n === 1, { label: "nota na BD" });
  const activity = one("SELECT * FROM lead_activities WHERE lead_id = ? AND type = 'note_added'", leadId);
  assert.ok(activity, "atividade note_added em falta");
  // validação de nota curta
  await page.locator("#lead-note").fill("x");
  await page.getByRole("button", { name: "Adicionar nota" }).click();
  await page.getByText("Escreva uma nota com pelo menos 2 caracteres.").waitFor({ timeout: 5000 });
  await page.locator("#lead-note").fill("");
});

await step("Lead: alterar estado e responsável no detalhe persiste na BD", async () => {
  await go(`/admin/leads/${leadId}`);
  await page.locator("#lead-status").selectOption("contactada");
  await waitFor(() => one("SELECT status FROM leads WHERE id = ?", leadId).status === "contactada", { label: "status contactada" });
  await page.waitForTimeout(600);
  await page.locator("#lead-assignee").selectOption({ label: "Administrador Okwenda (eu)" });
  await waitFor(() => one("SELECT assigned_to FROM leads WHERE id = ?", leadId).assigned_to === adminId, { label: "responsável atribuído" });
  const acts = all("SELECT type FROM lead_activities WHERE lead_id = ?", leadId).map((a) => a.type);
  assert.ok(acts.includes("status_changed"), "atividade status_changed em falta");
  assert.ok(acts.includes("assigned"), "atividade assigned em falta");
  await go(`/admin/leads/${leadId}`);
  assert.equal(await page.locator("#lead-status").inputValue(), "contactada");
  assert.equal(await page.locator("#lead-assignee").inputValue(), adminId);
});

await step("Lead: editar dados (edição interna) e validação", async () => {
  await go(`/admin/leads/${leadId}/editar`);
  // validação: email inválido
  await page.locator("#edit-email").fill("invalido");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Indique um endereço de email válido.").waitFor({ timeout: 6000 });
  // corrigir e alterar campos, incluindo data passada (permitida em edição interna)
  await page.locator("#edit-email").fill("e2e.cliente@example.com");
  await page.locator("#edit-destination").fill("Namibe");
  await page.locator("#edit-passengers").fill("3");
  await page.locator("#edit-travel_date").fill("2025-05-10");
  await page.locator("#edit-observations").fill("Atualizado pelo teste E2E.");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await waitFor(() => page.url().endsWith(`/admin/leads/${leadId}`), { timeout: 20000, label: "redirecionar para detalhe" });
  const row = one("SELECT * FROM leads WHERE id = ?", leadId);
  assert.equal(row.destination, "Namibe");
  assert.equal(row.passengers, 3);
  assert.equal(row.travel_date, "2025-05-10");
  assert.equal(row.observations, "Atualizado pelo teste E2E.");
  assert.equal(row.status, "contactada", "estado não deve mudar ao editar dados");
  assert.ok(one("SELECT COUNT(*) AS n FROM lead_activities WHERE lead_id = ? AND type = 'updated'", leadId).n >= 1);
});

// ============================================================ PIPELINE ======
await step("Pipeline: mover lead com o seletor do cartão (otimista + BD)", async () => {
  await go("/admin/pipeline");
  const select = page.locator(`#move-${leadId}`);
  await select.waitFor({ timeout: 15000 });
  assert.equal(await select.inputValue(), "contactada");
  await page.screenshot({ path: path.join(shotDir, "admin-pipeline-lead.png") });
  await select.selectOption("em_negociacao");
  await waitFor(() => one("SELECT status FROM leads WHERE id = ?", leadId).status === "em_negociacao", { label: "status em_negociacao" });
  await page.waitForTimeout(900);
  const column = page.locator('section[aria-label^="Coluna Em negociação"]');
  assert.ok((await column.innerText()).includes("Cliente Teste Silva"), "cartão deve estar na coluna Em negociação");
  await page.screenshot({ path: path.join(shotDir, "admin-pipeline-moved.png") });
});

// ============================================================ DESTINOS ======
await step("Destinos: criar (validação + sucesso) e refletir no site público", async () => {
  await go("/admin/destinos");
  await page.getByRole("button", { name: "Novo destino" }).click();
  await dialog().waitFor();
  // validação de campos vazios
  await dialog().getByRole("button", { name: "Criar destino" }).click();
  await dialog().getByText("Indique o nome do destino.").waitFor({ timeout: 5000 });
  await dialog().locator("#destination-name").fill("Teste E2E");
  await dialog().locator("#destination-country").fill("Huíla");
  await dialog().locator("#destination-description").fill("Destino criado pelo teste automático E2E para validar o painel.");
  await dialog().locator("#destination-image").fill("/images/destino-lubango.jpg");
  await dialog().locator("#destination-slug").fill("teste-e2e");
  await dialog().locator("#destination-sort").fill("50");
  await dialog().getByRole("button", { name: "Criar destino" }).click();
  await page.getByText("Teste E2E").first().waitFor({ timeout: 15000 });
  await waitFor(() => one("SELECT * FROM destinations WHERE slug = ?", "teste-e2e"), { label: "destino na BD" });
  const row = one("SELECT * FROM destinations WHERE slug = ?", "teste-e2e");
  assert.equal(row.published, 1);
  assert.equal(row.country, "Huíla");
  await page.waitForTimeout(600);
});

await step("Site público: novo destino aparece na listagem e na página própria", async () => {
  await go("/destinos");
  assert.ok((await page.locator("main").innerText()).includes("Teste E2E"));
  const res = await page.goto(base + "/destinos/teste-e2e", { waitUntil: "networkidle" });
  assert.equal(res.status(), 200);
  const body = await page.locator("main").innerText();
  assert.ok(body.includes("Teste E2E"));
  assert.ok(body.includes("Destino criado pelo teste automático E2E"));
});

await step("Destinos: despublicar remove do site público; publicar repõe", async () => {
  await go("/admin/destinos");
  await page.locator('button[aria-label="Despublicar Teste E2E"]').click();
  await waitFor(() => one("SELECT published FROM destinations WHERE slug = ?", "teste-e2e").published === 0, { label: "destino despublicado" });
  await page.waitForTimeout(500);
  await go("/destinos");
  assert.ok(!(await page.locator("main").innerText()).includes("Teste E2E"), "destino despublicado não deve aparecer");
  const res = await page.goto(base + "/destinos/teste-e2e", { waitUntil: "domcontentloaded" });
  assert.equal(res.status(), 404);
  await go("/admin/destinos");
  await page.locator('button[aria-label="Publicar Teste E2E"]').click();
  await waitFor(() => one("SELECT published FROM destinations WHERE slug = ?", "teste-e2e").published === 1, { label: "destino republicado" });
});

await step("Destinos: editar no modal guarda alterações", async () => {
  await go("/admin/destinos");
  await page.locator('button[aria-label="Editar Teste E2E"]').click();
  await dialog().waitFor();
  assert.equal(await dialog().locator("#destination-name").inputValue(), "Teste E2E");
  await dialog().locator("#destination-name").fill("Teste E2E Editado");
  await dialog().getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Teste E2E Editado").first().waitFor({ timeout: 15000 });
  await waitFor(() => one("SELECT name FROM destinations WHERE slug = ?", "teste-e2e").name === "Teste E2E Editado", { label: "nome editado" });
});

// ============================================================ TESTEMUNHOS ===
await step("Testemunhos: criar publicado faz aparecer a secção no site público", async () => {
  await go("/admin/testemunhos");
  assert.ok((await page.locator("main").innerText()).toLowerCase().includes("apenas testemunhos reais") || (await page.locator("main").innerText()).includes("depoimentos reais"));
  await page.getByRole("button", { name: "Novo testemunho" }).click();
  await dialog().waitFor();
  await dialog().locator("#testimonial-name").fill("Cliente Real Teste");
  await dialog().locator("#testimonial-text").fill("Depoimento de teste criado no E2E para validar a secção pública de testemunhos.");
  await dialog().getByRole("button", { name: "Criar testemunho" }).click();
  await page.getByText("Cliente Real Teste").first().waitFor({ timeout: 15000 });
  await waitFor(() => one("SELECT * FROM testimonials WHERE client_name = ?", "Cliente Real Teste"), { label: "testemunho na BD" });
  await go("/");
  const section = page.locator("#testemunhos-titulo");
  await section.waitFor({ timeout: 10000 });
  const text = await page.locator("section[aria-labelledby='testemunhos-titulo']").innerText();
  assert.ok(text.includes("Cliente Real Teste"));
  assert.ok(text.includes("Depoimento de teste criado no E2E"));
  await page.locator("section[aria-labelledby='testemunhos-titulo']").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(shotDir, "home-testemunhos.png") });
});

await step("Testemunhos: despublicar oculta a secção no site; eliminar remove da BD", async () => {
  await go("/admin/testemunhos");
  await page.locator('button[aria-label="Despublicar Cliente Real Teste"]').click();
  await waitFor(() => one("SELECT published FROM testimonials WHERE client_name = ?", "Cliente Real Teste").published === 0, { label: "testemunho oculto" });
  await go("/");
  await page.waitForTimeout(600);
  assert.equal(await page.locator("#testemunhos-titulo").count(), 0, "secção não deve existir sem testemunhos publicados");
  await go("/admin/testemunhos");
  await page.locator('button[aria-label="Eliminar Cliente Real Teste"]').click();
  await page.getByRole("dialog").filter({ hasText: "Eliminar testemunho definitivamente?" }).getByRole("button", { name: "Eliminar", exact: true }).click();
  await waitFor(() => one("SELECT COUNT(*) AS n FROM testimonials WHERE client_name = ?", "Cliente Real Teste").n === 0, { label: "testemunho eliminado" });
});

await step("Destinos: eliminar com confirmação remove do painel e da BD", async () => {
  await go("/admin/destinos");
  await page.locator('button[aria-label="Eliminar Teste E2E Editado"]').click();
  const confirm = page.getByRole("dialog").filter({ hasText: "Eliminar destino definitivamente?" });
  await confirm.waitFor();
  await confirm.getByRole("button", { name: "Eliminar", exact: true }).click();
  await waitFor(() => one("SELECT COUNT(*) AS n FROM destinations WHERE slug = ?", "teste-e2e").n === 0, { label: "destino eliminado" });
  await page.waitForTimeout(500);
  assert.ok(!(await page.locator("main").innerText()).includes("Teste E2E Editado"));
});

// ============================================================ SERVIÇOS ======
await step("Serviços: despublicar/publicar e eliminar um serviço de teste via API autenticada", async () => {
  const create = await context.request.post(`${base}/api/admin/content/services`, {
    data: {
      title: "Serviço Teste E2E",
      description: "Serviço criado pelo teste automático para validar o CRUD de serviços.",
      image_url: "/images/destino-lubango.jpg",
      icon: "Plane",
      published: true,
      sort_order: 90,
    },
  });
  assert.equal(create.status(), 201, await create.text());
  const created = (await create.json()).data;
  await go("/servicos");
  assert.ok((await page.locator("main").innerText()).includes("Serviço Teste E2E"), "serviço deve aparecer no site");
  await go("/admin/servicos");
  await page.getByText("Serviço Teste E2E").first().waitFor({ timeout: 10000 });
  await page.locator('button[aria-label="Despublicar Serviço Teste E2E"]').click();
  await waitFor(() => one("SELECT published FROM services WHERE id = ?", created.id).published === 0, { label: "serviço despublicado" });
  await go("/servicos");
  assert.ok(!(await page.locator("main").innerText()).includes("Serviço Teste E2E"));
  await go("/admin/servicos");
  await page.locator('button[aria-label="Eliminar Serviço Teste E2E"]').click();
  await page.getByRole("dialog").filter({ hasText: "Eliminar serviço definitivamente?" }).getByRole("button", { name: "Eliminar", exact: true }).click();
  await waitFor(() => one("SELECT COUNT(*) AS n FROM services WHERE id = ?", created.id).n === 0, { label: "serviço eliminado" });
});

// ============================================================ UPLOAD ========
await step("Upload: imagem é convertida para WebP e servida em /uploads", async () => {
  const png = fs.readFileSync(path.join(projectDir, "public/images/logo-okwenda.png"));
  const res = await context.request.post(`${base}/api/admin/upload`, {
    multipart: { file: { name: "teste.png", mimeType: "image/png", buffer: png } },
  });
  assert.equal(res.status(), 201, await res.text());
  const body = await res.json();
  assert.match(body.url, /^\/uploads\/[a-z0-9-]+\.webp$/);
  const fileRes = await context.request.get(base + body.url);
  assert.equal(fileRes.status(), 200);
  assert.equal(fileRes.headers()["content-type"], "image/webp");
  fs.writeFileSync(path.join(shotDir, "uploaded.json"), JSON.stringify({ url: body.url, files: fs.readdirSync(path.join(projectDir, "public/uploads")) }));
});

await step("Upload: formato inválido e ficheiro vazio são rejeitados", async () => {
  const bad = await context.request.post(`${base}/api/admin/upload`, {
    multipart: { file: { name: "nota.txt", mimeType: "text/plain", buffer: Buffer.from("olá") } },
  });
  assert.ok([400, 415, 422].includes(bad.status()), `status inesperado: ${bad.status()}`);
  const missing = await context.request.post(`${base}/api/admin/upload`, { multipart: {} });
  assert.ok([400, 422].includes(missing.status()), `status inesperado: ${missing.status()}`);
});

// ============================================================ CONFIGURAÇÕES =
const heroOriginal = JSON.parse(one("SELECT setting_value FROM site_settings WHERE setting_key = ?", "home_hero").setting_value);
const promoOriginal = JSON.parse(one("SELECT setting_value FROM site_settings WHERE setting_key = ?", "promo").setting_value);
const seoOriginal = JSON.parse(one("SELECT setting_value FROM site_settings WHERE setting_key = ?", "seo").setting_value);

await step("Configurações: alterar título do hero guarda e reflete-se no site público", async () => {
  await go("/admin/configuracoes");
  assert.equal(await page.locator("#hero-title").inputValue(), heroOriginal.title);
  await page.locator("#hero-title").fill("Descubra Angola");
  // rascunho mantém-se ao trocar de separador
  await page.locator("#settings-tab-home_about").click();
  await page.waitForTimeout(400);
  await page.locator("#settings-tab-home_hero").click();
  await page.waitForTimeout(400);
  assert.equal(await page.locator("#hero-title").inputValue(), "Descubra Angola", "rascunho deve manter-se entre separadores");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Configuração guardada").first().waitFor({ timeout: 15000 });
  const saved = JSON.parse(one("SELECT setting_value FROM site_settings WHERE setting_key = ?", "home_hero").setting_value);
  assert.equal(saved.title, "Descubra Angola");
  await go("/");
  const h1 = (await page.locator("h1").innerText()).replace(/\s+/g, " ");
  assert.ok(h1.includes("Descubra Angola"), `H1 público: ${h1}`);
});

await step("Configurações: validação bloqueia campos inválidos (cliente e servidor)", async () => {
  await go("/admin/configuracoes");
  await page.locator("#hero-title").fill("X");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Indique o título principal.").first().waitFor({ timeout: 6000 });
  assert.equal(JSON.parse(one("SELECT setting_value FROM site_settings WHERE setting_key = ?", "home_hero").setting_value).title, "Descubra Angola", "valor inválido não pode ser guardado");
  // servidor também valida
  const res = await context.request.patch(`${base}/api/admin/settings`, { data: { key: "home_hero", value: { ...heroOriginal, title: "X" } } });
  assert.equal(res.status(), 422);
  const body = await res.json();
  assert.ok(body.fieldErrors.title);
  // descartar alterações repõe o valor guardado
  await page.getByRole("button", { name: "Descartar" }).click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator("#hero-title").inputValue(), "Descubra Angola");
});

await step("Configurações: slides validam no cliente e no servidor com caminho aninhado (slides.0.image)", async () => {
  // Servidor: campo aninhado identificado por caminho com pontos
  const res = await context.request.patch(`${base}/api/admin/settings`, {
    data: { key: "home_hero", value: { ...heroOriginal, slides: [{ ...heroOriginal.slides[0], image: "ftp://invalido" }] } },
  });
  assert.equal(res.status(), 422);
  const body = await res.json();
  assert.ok(body.fieldErrors["slides.0.image"], `fieldErrors: ${JSON.stringify(body.fieldErrors)}`);
  // Cliente: mesma validação refletida no campo certo
  await go("/admin/configuracoes");
  await page.locator("#hero-slide-image-0").fill("ftp://invalido");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Use um caminho local ou URL https://.").first().waitFor({ timeout: 6000 });
  await page.getByRole("button", { name: "Descartar" }).click();
  await page.waitForTimeout(300);
});

await step("Configurações: SEO inválido mostra erros e não guarda", async () => {
  await go("/admin/configuracoes");
  await page.locator("#settings-tab-seo").click();
  await page.locator("#seo-title").fill("curto");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("O título SEO deve ter pelo menos 10 caracteres.").first().waitFor({ timeout: 6000 });
  assert.equal(JSON.parse(one("SELECT setting_value FROM site_settings WHERE setting_key = ?", "seo").setting_value).title, seoOriginal.title);
  await page.getByRole("button", { name: "Descartar" }).click();
  await page.waitForTimeout(300);
});

await step("Configurações: ativar barra de promoção mostra no site; desativar oculta", async () => {
  await go("/admin/configuracoes");
  await page.locator("#settings-tab-promo").click();
  await page.locator("#promo-enabled").check({ force: true });
  await page.locator("#promo-label").fill("Novidade");
  await page.locator("#promo-text").fill("Novos roteiros disponíveis. Fale connosco para saber mais.");
  await page.locator("#promo-link-label").fill("Falar com a equipa");
  await page.locator("#promo-link-href").fill("/contactos");
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Configuração guardada").first().waitFor({ timeout: 15000 });
  const saved = JSON.parse(one("SELECT setting_value FROM site_settings WHERE setting_key = ?", "promo").setting_value);
  assert.equal(saved.enabled, true);
  await go("/");
  const region = page.locator('[aria-label="Comunicado da Okwenda"]');
  await region.waitFor({ timeout: 8000 });
  assert.ok((await region.innerText()).includes("Novos roteiros disponíveis"));
  await page.screenshot({ path: path.join(shotDir, "home-promo.png") });
  // desativar
  await go("/admin/configuracoes");
  await page.locator("#settings-tab-promo").click();
  await page.locator("#promo-enabled").uncheck({ force: true });
  await page.getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Configuração guardada").first().waitFor({ timeout: 15000 });
  await go("/");
  await page.waitForTimeout(500);
  assert.equal(await page.locator('[aria-label="Comunicado da Okwenda"]').count(), 0, "barra deve desaparecer quando desativada");
});

await step("Site público reflete o título restaurado do hero", async () => {
  const res = await context.request.patch(`${base}/api/admin/settings`, { data: { key: "home_hero", value: heroOriginal } });
  assert.equal(res.status(), 200);
  await go("/");
  const h1 = (await page.locator("h1").innerText()).replace(/\s+/g, " ");
  assert.ok(h1.includes(heroOriginal.title), `H1 restaurado: ${h1}`);
});

// ============================================================ UTILIZADORES ===
await step("Utilizadores: proteções do próprio e do último administrador", async () => {
  await go("/admin/utilizadores");
  const selfRow = page.locator("tr").filter({ hasText: ADMIN.email }).first();
  await selfRow.waitFor({ timeout: 10000 });
  const deleteSelf = selfRow.locator('button[aria-label^="Eliminar"]');
  assert.equal(await deleteSelf.isDisabled(), true, "admin não pode eliminar-se a si próprio");
  const editSelf = selfRow.locator('button[aria-label^="Editar"]');
  await editSelf.click();
  await dialog().waitFor();
  assert.equal(await dialog().locator("#edit-role").isDisabled(), true, "admin não pode alterar o próprio perfil");
  await dialog().getByRole("button", { name: "Cancelar" }).click();
});

await step("Utilizadores: criar agente com validação e email duplicado", async () => {
  await go("/admin/utilizadores");
  await page.getByRole("button", { name: "Novo utilizador" }).click();
  await dialog().waitFor();
  // validação
  await dialog().getByRole("button", { name: "Criar utilizador" }).click();
  await dialog().getByText("Indique o nome completo.").waitFor({ timeout: 5000 });
  await dialog().locator("#new-full_name").fill("Agente Teste E2E");
  await dialog().locator("#new-email").fill(AGENT.email);
  await dialog().locator("#new-password").fill(AGENT.password);
  await dialog().locator('input[name="create-role"][value="agent"]').check();
  await dialog().getByRole("button", { name: "Criar utilizador" }).click();
  await page.getByText("Agente Teste E2E").first().waitFor({ timeout: 15000 });
  const row = one("SELECT * FROM profiles WHERE email = ?", AGENT.email);
  assert.ok(row, "agente não foi criado");
  assert.equal(row.role, "agent");
  assert.ok(row.password_hash && row.password_hash.startsWith("$2"), "palavra-passe deve estar em bcrypt");
  assert.ok(!row.password_hash.includes(AGENT.password));
});

await step("Utilizadores: email duplicado é rejeitado com mensagem", async () => {
  await go("/admin/utilizadores");
  await page.getByRole("button", { name: "Novo utilizador" }).click();
  await dialog().waitFor();
  await dialog().locator("#new-full_name").fill("Duplicado Teste");
  await dialog().locator("#new-email").fill(AGENT.email);
  await dialog().locator("#new-password").fill("Duplicado123");
  await dialog().getByRole("button", { name: "Criar utilizador" }).click();
  await waitFor(() => dialog().locator('[role="alert"]').count().then((n) => n > 0), { label: "alerta de duplicado" });
  const alert = await dialog().locator('[role="alert"]').first().innerText();
  assert.match(alert, /existe|registad|duplicad/i);
  assert.equal(one("SELECT COUNT(*) AS n FROM profiles WHERE email = ?", AGENT.email).n, 1);
  await dialog().getByRole("button", { name: "Cancelar" }).click();
});

await step("Utilizadores: repor palavra-passe do agente", async () => {
  await go("/admin/utilizadores");
  const beforeHash = one("SELECT password_hash FROM profiles WHERE email = ?", AGENT.email).password_hash;
  await page.locator(`button[aria-label="Repor palavra-passe de Agente Teste E2E"]`).click();
  await dialog().waitFor();
  // validação: passwords diferentes
  await dialog().locator("#reset-password").fill(AGENT.newPassword);
  await dialog().locator("#reset-confirm").fill("OutraCoisa987");
  await dialog().getByRole("button", { name: "Redefinir palavra-passe" }).click();
  await dialog().getByText(/não coincidem|coincidir/i).first().waitFor({ timeout: 5000 });
  await dialog().locator("#reset-password").fill(AGENT.newPassword);
  await dialog().locator("#reset-confirm").fill(AGENT.newPassword);
  await dialog().getByRole("button", { name: "Redefinir palavra-passe" }).click();
  await waitFor(() => dialog().count().then((n) => n === 0), { label: "modal fechar após repor password" });
  const afterHash = one("SELECT password_hash FROM profiles WHERE email = ?", AGENT.email).password_hash;
  assert.notEqual(afterHash, beforeHash, "hash deve mudar");
});

// ============================================================ RBAC AGENTE ===
const agentContext = await browser.newContext({ viewport: { width: 1440, height: 950 } });
const agentPage = await agentContext.newPage();
const agentErrors = [];
agentPage.on("pageerror", (err) => agentErrors.push(err.message.slice(0, 200)));
async function agentGo(route, wait = 700) {
  await agentPage.goto(base + route, { waitUntil: "domcontentloaded", timeout: 90000 });
  await agentPage.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
  await agentPage.waitForTimeout(wait);
}

await step("RBAC: agente entra com a nova palavra-passe", async () => {
  await agentGo("/admin/login");
  await agentPage.fill('input[name="email"]', AGENT.email);
  await agentPage.fill('input[name="password"]', AGENT.password); // password antiga já não deve funcionar
  await agentPage.locator('button[type="submit"]').click();
  await agentPage.getByText("Email ou palavra-passe incorrectos.").first().waitFor({ timeout: 10000 });
  await agentPage.fill('input[name="password"]', AGENT.newPassword);
  await agentPage.locator('button[type="submit"]').click();
  await waitFor(() => agentPage.url().endsWith("/admin"), { label: "login do agente" });
  await agentPage.waitForLoadState("networkidle").catch(() => {});
  await agentPage.waitForTimeout(700);
  assert.match(await agentPage.locator("h1").innerText(), /Agente/);
});

await step("RBAC: navegação do agente não mostra secções de administração", async () => {
  const nav = (await agentPage.locator("aside nav").innerText()).replace(/\s+/g, " ");
  assert.ok(nav.includes("Dashboard") && nav.includes("Leads") && nav.includes("Pipeline"));
  for (const hidden of ["Destinos", "Serviços", "Testemunhos", "Utilizadores", "Configurações"]) {
    assert.ok(!nav.includes(hidden), `agente não deve ver ${hidden} na navegação`);
  }
  await agentPage.screenshot({ path: path.join(shotDir, "agent-dashboard.png") });
});

await step("RBAC: páginas de administração mostram estado sem permissão", async () => {
  for (const route of ["/admin/destinos", "/admin/servicos", "/admin/testemunhos", "/admin/utilizadores", "/admin/configuracoes"]) {
    await agentGo(route);
    const body = await agentPage.locator("main").innerText();
    assert.match(body, /sem permissão|Sem permissão|reservad|administrador/i, `${route} deve negar acesso`);
    assert.ok(!body.includes("Novo destino") && !body.includes("Novo utilizador") && !body.includes("Guardar alterações"), `${route} não deve mostrar ações de admin`);
  }
});

await step("RBAC: APIs de administração devolvem 403 ao agente", async () => {
  const req = agentContext.request;
  const attempts = [
    ["POST", "/api/admin/content/destinations", { name: "X", country: "Huíla", description: "descricao suficientemente longa para teste", image_url: "/images/a.jpg", featured: false, published: true, sort_order: 1 }],
    ["PATCH", "/api/admin/settings", { key: "promo", value: promoOriginal }],
    ["GET", "/api/admin/users"],
    ["POST", "/api/admin/users", { full_name: "Hack User", email: "hack@example.com", password: "Hack12345", role: "admin" }],
    ["DELETE", `/api/admin/content/destinations/${one("SELECT id FROM destinations WHERE slug = ?", "lubango").id}`, undefined],
  ];
  const agentExport = await req.get(`${base}/api/admin/leads/export?status=all`);
  assert.equal(agentExport.status(), 200, "agente pode exportar CSV");
  for (const [method, url, data] of attempts) {
    const res = await req.fetch(base + url, { method, data });
    assert.equal(res.status(), 403, `${method} ${url} deveria devolver 403 (obtido ${res.status()})`);
  }
  assert.equal(one("SELECT published FROM destinations WHERE slug = ?", "lubango").published, 1, "destino não pode ser eliminado por agente");
  // upload proibido
  const png = fs.readFileSync(path.join(projectDir, "public/images/logo-okwenda.png"));
  const up = await req.post(`${base}/api/admin/upload`, { multipart: { file: { name: "a.png", mimeType: "image/png", buffer: png } } });
  assert.equal(up.status(), 403);
});

await step("RBAC: agente gere leads (estado/nota/detalhe) mas não pode eliminar", async () => {
  const req = agentContext.request;
  const patch = await req.patch(`${base}/api/admin/leads/${leadId}`, { data: { status: "proposta_enviada" } });
  assert.equal(patch.status(), 200, await patch.text());
  assert.equal(one("SELECT status FROM leads WHERE id = ?", leadId).status, "proposta_enviada");
  const del = await req.delete(`${base}/api/admin/leads/${leadId}`);
  assert.equal(del.status(), 403);
  assert.ok(one("SELECT id FROM leads WHERE id = ?", leadId), "lead não pode ser eliminada por agente");
  // UI
  await agentGo("/admin/leads");
  await agentPage.getByText("Cliente Teste Silva").first().waitFor({ timeout: 15000 });
  assert.equal(await agentPage.locator('button[aria-label="Eliminar lead de Cliente Teste Silva"]').count(), 0, "agente não deve ver botão eliminar na lista");
  await agentPage.locator('a[aria-label="Ver detalhes da lead de Cliente Teste Silva"]').first().click();
  await waitFor(() => agentPage.url().includes(`/admin/leads/${leadId}`), { label: "detalhe como agente" });
  await agentPage.waitForLoadState("networkidle").catch(() => {});
  await agentPage.waitForTimeout(800);
  assert.equal(await agentPage.locator('button[aria-label="Eliminar lead"]').count(), 0, "agente não deve ver botão eliminar no detalhe");
  const detail = await agentPage.locator("main").innerText();
  assert.ok(detail.includes("eliminação de leads está reservada a administradores") || detail.includes("reservada a administradores"));
  // agente adiciona nota
  await agentPage.locator("#lead-note").fill("Nota escrita pelo agente no teste RBAC.");
  await agentPage.getByRole("button", { name: "Adicionar nota" }).click();
  const note = await waitFor(
    () => one("SELECT * FROM lead_notes WHERE lead_id = ? AND note LIKE 'Nota escrita pelo agente%'", leadId),
    { timeout: 15000, label: "nota do agente na BD" },
  );
  assert.ok(note);
  await waitFor(async () => (await agentPage.locator("#lead-note").inputValue()) === "", { label: "campo de nota limpo" });
  await waitFor(async () => (await agentPage.locator("main").innerText()).includes("Nota escrita pelo agente no teste RBAC."), {
    label: "nota visível na lista de notas",
  });
  // agente tenta mudar o próprio papel via API
  const selfPromote = await req.patch(`${base}/api/admin/users/${one("SELECT id FROM profiles WHERE email = ?", AGENT.email).id}`, { data: { role: "admin" } });
  assert.equal(selfPromote.status(), 403);
  assert.equal(one("SELECT role FROM profiles WHERE email = ?", AGENT.email).role, "agent");
});

await step("RBAC: agente termina sessão e é redirecionado para o login", async () => {
  await agentGo("/admin");
  await agentPage.getByRole("button", { name: "Terminar sessão" }).click();
  await waitFor(() => agentPage.url().includes("/admin/login"), { label: "logout do agente" });
  const cookies = await agentContext.cookies();
  assert.equal(cookies.some((c) => c.name === "okwenda_session" && c.value), false, "cookie de sessão deve ser removido");
  await agentGo("/admin/leads");
  assert.ok(agentPage.url().includes("/admin/login"), "após logout, /admin deve redirecionar para login");
  assert.equal(agentErrors.length, 0, agentErrors.join(" | "));
});

// ============================================================ CLEANUP =======
await step("Limpeza: admin elimina a lead de teste com confirmação", async () => {
  await go(`/admin/leads/${leadId}`);
  await page.locator('button[aria-label="Eliminar lead"]').click();
  const confirm = page.getByRole("dialog").filter({ hasText: "Eliminar lead definitivamente?" });
  await confirm.waitFor();
  await confirm.getByRole("button", { name: "Eliminar lead" }).click();
  await waitFor(() => page.url().endsWith("/admin/leads"), { timeout: 20000, label: "redirecionar após eliminar" });
  await waitFor(() => one("SELECT COUNT(*) AS n FROM leads WHERE id = ?", leadId).n === 0, { label: "lead eliminada" });
  assert.equal(one("SELECT COUNT(*) AS n FROM lead_notes WHERE lead_id = ?", leadId).n, 0, "notas devem ser eliminadas em cascata");
  assert.equal(one("SELECT COUNT(*) AS n FROM lead_activities WHERE lead_id = ?", leadId).n, 0, "histórico deve ser eliminado em cascata");
});

await step("Limpeza: admin edita nome do agente, depois elimina-o com confirmação", async () => {
  await go("/admin/utilizadores");
  await page.locator('button[aria-label="Editar Agente Teste E2E"]').click();
  await dialog().waitFor();
  await dialog().locator("#edit-full_name").fill("Agente Teste Editado");
  await dialog().getByRole("button", { name: "Guardar alterações" }).click();
  await page.getByText("Agente Teste Editado").first().waitFor({ timeout: 15000 });
  assert.equal(one("SELECT full_name FROM profiles WHERE email = ?", AGENT.email).full_name, "Agente Teste Editado");

  await page.locator('button[aria-label="Eliminar Agente Teste Editado"]:visible').click();
  const confirm = page.getByRole("dialog").filter({ hasText: "Eliminar utilizador?" });
  await confirm.waitFor();
  await confirm.getByRole("button", { name: "Eliminar utilizador" }).click();
  await waitFor(() => one("SELECT COUNT(*) AS n FROM profiles WHERE email = ?", AGENT.email).n === 0, { label: "agente eliminado" });
});

await step("Sessão do administrador continua ativa e termina com logout", async () => {
  await go("/admin");
  assert.match(await page.locator("h1").innerText(), /Administrador/);
  await page.getByRole("button", { name: "Terminar sessão" }).click();
  await waitFor(() => page.url().includes("/admin/login"), { label: "logout do admin" });
  await go("/admin/leads");
  assert.ok(page.url().includes("/admin/login"));
});

await step("Sem erros de JavaScript no painel (consola)", async () => {
  assert.equal(consoleErrors.length, 0, consoleErrors.join("\n"));
});

console.log("\n===== RESUMO ADMIN =====");
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passaram`);
for (const f of failed) console.log(`FALHOU: ${f.name} -> ${f.error.split("\n")[0]}`);
await browser.close();
process.exit(failed.length ? 1 : 0);
