import assert from "node:assert/strict";
import { chromium } from "playwright";
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

import os from "node:os";
const base = (process.env.E2E_BASE_URL || "http://localhost:3100").replace(/\/$/, "");
const projectDir = process.cwd();
const shotDir = process.env.E2E_SHOT_DIR || path.join(os.tmpdir(), "okwenda-e2e");
fs.mkdirSync(shotDir, { recursive: true });
const channel = process.env.E2E_CHANNEL || "chrome";
const SUCCESS =
  "Obrigado por contactar a Okwenda! Recebemos o seu pedido. A nossa equipa entrará em contacto consigo brevemente.";

const results = [];
async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS  ${name}`);
  } catch (error) {
    results.push({ name, ok: false, error: error.message });
    console.log(`FAIL  ${name}\n      ${String(error.message).split("\n").slice(0, 6).join("\n      ")}`);
  }
}

async function waitUntil(fn, timeout = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      if (await fn()) return true;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return false;
}

const browser = await chromium.launch({ channel, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() !== "error") return;
  // O teste da página 404 provoca naturalmente um erro de rede 404 no browser.
  if (page.url().includes("pagina-inexistente") && msg.text().includes("status of 404")) return;
  consoleErrors.push(`[${page.url()}] ${msg.text().slice(0, 300)}`);
});
page.on("pageerror", (err) => consoleErrors.push(`[pageerror ${page.url()}] ${err.message.slice(0, 300)}`));

// ---------------------------------------------------------------- Home -----
await step("Home: hero visível com título e CTAs", async () => {
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  const h1 = (await page.locator("h1").innerText()).replace(/\s+/g, " ").trim();
  assert.match(h1, /Angola está/);
  assert.match(h1, /sua espera/);
  const cta = page.locator('main a[href="/orcamento"]').first();
  assert.equal(await cta.isVisible(), true);
  await page.screenshot({ path: path.join(shotDir, "home-hero.png") });
});

await step("Home: cabeçalho transparente no topo e sólido após scroll", async () => {
  const bar = page.locator("header > div").last();
  const before = await bar.getAttribute("class");
  const bgBefore = await bar.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.waitForTimeout(700);
  const after = await bar.getAttribute("class");
  const bgAfter = await bar.evaluate((el) => getComputedStyle(el).backgroundColor);
  console.log("      header before:", before, "| bg:", bgBefore);
  console.log("      header after :", after, "| bg:", bgAfter);
  assert.notEqual(before, after);
  assert.ok(before.includes("bg-transparent"));
  assert.ok(after.includes("bg-ivory-50/95"));
  assert.notEqual(bgBefore, bgAfter);
  await page.evaluate(() => window.scrollTo(0, 0));
});

await step("Home: secções principais e animação imersiva", async () => {
  const h2s = (await page.locator("h2").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  for (const expected of [
    "Mais do que viagens, criamos experiências.",
    "Inspire-se para a próxima paragem.",
    "Tudo o que precisa para viajar, num só lugar.",
    "Viajar bem começa com boas escolhas.",
    "A sua próxima viagem começa aqui.",
  ]) {
    assert.ok(h2s.some((h) => h.includes(expected)), `H2 em falta: ${expected}`);
  }
  const pinned = page.locator(".immersive-pinned");
  const fallback = page.locator(".immersive-fallback");
  assert.equal(await pinned.isVisible(), true, "pinned deve estar visível em desktop");
  assert.equal(await fallback.isVisible(), false, "fallback deve estar oculto em desktop");
  const html = await page.content();
  assert.ok(html.includes("Testemunhos") === false || (await page.locator("#testemunhos-titulo").count()) === 0, "testemunhos não devem existir sem publicados");
  assert.equal(await page.locator("#testemunhos-titulo").count(), 0);
  assert.ok(html.includes("+244 947 823 260"));
  assert.ok(html.includes("Nossa Senhora do Monte"));
  assert.ok(html.includes("Aberto 24 horas"));
  assert.ok(html.includes("wa.me/244947823260"));
});

await step("Home: não inventa redes sociais nem email", async () => {
  const html = await page.content();
  for (const network of ["facebook.com", "instagram.com", "linkedin.com", "tiktok.com", "twitter.com", "x.com/", "youtube.com"]) {
    assert.equal(html.includes(network), false, `não deve conter ${network}`);
  }
});

await step("Home: barra de promo oculta por defeito", async () => {
  const promoText = await page.locator("body").innerText();
  assert.equal(promoText.includes("Novos roteiros"), false);
});

await step("Home mobile: menu abre e fecha", async () => {
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mpage = await mobile.newPage();
  await mpage.goto(base + "/", { waitUntil: "networkidle" });
  await mpage.waitForTimeout(800);
  const fallback = mpage.locator(".immersive-fallback");
  assert.equal(await fallback.isVisible(), true, "fallback visível em mobile");
  assert.equal(await mpage.locator(".immersive-pinned").isVisible(), false, "pinned oculto em mobile");
  await mpage.screenshot({ path: path.join(shotDir, "home-mobile.png") });
  const menuButton = mpage.locator('button[aria-label*="menu" i], button[aria-controls]').first();
  await menuButton.click();
  await mpage.waitForTimeout(600);
  const dialog = mpage.locator('[role="dialog"]').first();
  assert.equal(await dialog.isVisible(), true, "diálogo do menu deve abrir");
  await mpage.screenshot({ path: path.join(shotDir, "home-mobile-menu.png") });
  await dialog.getByRole("link", { name: /Destinos/ }).first().click();
  const navigated = await waitUntil(() => mpage.url().endsWith("/destinos"), 12000);
  assert.equal(navigated, true, `deve navegar para /destinos (URL: ${mpage.url()})`);
  await mpage.locator("h1").first().waitFor({ timeout: 10000 });
  assert.match(await mpage.locator("h1").innerText(), /Onde quer ir/);
  await mobile.close();
});

await step("Destinos: listagem e página de detalhe", async () => {
  const response = await page.goto(base + "/destinos", { waitUntil: "networkidle" });
  assert.equal(response.status(), 200);
  const body = await page.locator("main").innerText();
  for (const name of ["Lubango", "Namibe", "Lobito", "Benguela"]) assert.ok(body.includes(name), `destino em falta: ${name}`);
  await page.goto(base + "/destinos/lubango", { waitUntil: "networkidle" });
  const detail = await page.locator("main").innerText();
  assert.ok(detail.includes("Lubango"));
  assert.ok((await page.locator('a[href^="/orcamento"]').count()) > 0);
});

await step("Sobre, Serviços, Contactos e páginas legais", async () => {
  for (const [route, needle] of [
    ["/sobre", "Caminhamos consigo"],
    ["/servicos", "Tudo para a sua viagem"],
    ["/contactos", "+244 947 823 260"],
    ["/privacidade", "Política de Privacidade"],
    ["/termos", "Termos e Condições"],
    ["/cookies", "Política de Cookies"],
  ]) {
    // /contactos inclui um iframe do Google Maps (terceiros), por isso não esperamos por "networkidle".
    const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 60000 });
    assert.equal(response.status(), 200, `${route} status`);
    await page.locator("main").waitFor({ timeout: 15000 });
    const text = await page.locator("main").innerText();
    assert.ok(text.includes(needle), `${route} deve conter ${needle}`);
  }
  // páginas legais mencionam tratamento de dados/contacto verificado
  await page.goto(base + "/contactos", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.locator("main").waitFor({ timeout: 15000 });
  const cont = await page.locator("main").innerText();
  assert.ok(cont.includes("Nossa Senhora do Monte"));
  assert.ok(cont.includes("Lubango"));
  assert.ok(cont.includes("Aberto 24 horas"));
});

await step("404 personalizada", async () => {
  const response = await page.goto(base + "/pagina-inexistente-xyz", { waitUntil: "networkidle" });
  assert.equal(response.status(), 404);
  assert.ok((await page.locator("h1").innerText()).includes("mapa"));
});

await step("SEO técnico: robots, sitemap, manifest e JSON-LD", async () => {
  const robots = await (await context.request.get(base + "/robots.txt")).text();
  assert.ok(robots.includes("Sitemap:"));
  assert.ok(robots.includes("Disallow: /admin"));
  const sitemap = await (await context.request.get(base + "/sitemap.xml")).text();
  assert.ok(sitemap.includes("/destinos/lubango"));
  assert.ok(!sitemap.includes("/admin"));
  const manifest = await (await context.request.get(base + "/manifest.webmanifest")).json();
  assert.equal(manifest.name.includes("Okwenda"), true);
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
  assert.ok(jsonLd.length >= 1);
  const parsed = JSON.parse(jsonLd.join(""));
  const text = JSON.stringify(parsed);
  assert.ok(text.includes("TravelAgency") || text.includes("LocalBusiness"));
  assert.ok(text.includes("+244947823260"));
  assert.ok(text.includes("Nossa Senhora do Monte"));
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  assert.ok(canonical?.startsWith("http://localhost:3000"), `canonical: ${canonical}`);
  const og = await page.locator('meta[property="og:title"]').getAttribute("content");
  assert.ok(og && og.includes("Okwenda"));
});

// --------------------------------------------------------------- Form ------
let leadId = null;
await step("Orçamento: validação de campos vazios", async () => {
  await page.goto(base + "/orcamento", { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  await page.locator('form button[type="submit"]').click();
  await page.waitForTimeout(700);
  const alerts = (await page.locator("form .field-error, form [role=alert]").allInnerTexts()).join(" | ");
  for (const needle of ["nome completo", "telefone", "email", "destino", "data prevista", "serviço", "autorizar o tratamento"]) {
    assert.ok(alerts.toLowerCase().includes(needle.toLowerCase()), `erro em falta: ${needle} :: ${alerts}`);
  }
});

await step("Orçamento: envio válido mostra mensagem exata + WhatsApp", async () => {
  const fill = async (selector, value) => {
    await page.locator(selector).fill(value);
    await page.waitForTimeout(90);
  };
  await fill('input[name="full_name"]', "Cliente Teste Silva");
  await fill('input[name="phone"]', "+244 923 111 222");
  await fill('input[name="email"]', "e2e.cliente@example.com");
  await fill('input[name="destination"]', "Lubango");
  await fill('input[name="origin_country"]', "Huíla");
  await fill('input[name="travel_date"]', "2027-06-15");
  await fill('input[name="passengers"]', "2");
  await page.locator('select[name="service_type"]').selectOption({ index: 1 });
  await page.locator('select[name="budget"]').selectOption({ index: 1 });
  await fill('textarea[name="observations"]', "Pedido criado pelo teste E2E. Preferência por partida de manhã.");
  await page.locator('input[name="accepted_terms"]').check();
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(shotDir, "orcamento-preenchido.png"), fullPage: true });
  await page.locator('form button[type="submit"]').click();
  await page.getByText(SUCCESS, { exact: true }).waitFor({ timeout: 20000 });
  const body = await page.locator("body").innerText();
  assert.ok(body.includes("Obrigado por contactar a Okwenda!"));
  const wa = page.locator('a[href^="https://wa.me/244947823260"]').last();
  assert.ok((await wa.getAttribute("href")).includes("text="));
  await page.screenshot({ path: path.join(shotDir, "orcamento-sucesso.png"), fullPage: true });
});

await step("Base de dados: lead inserida com status nova e dados corretos", async () => {
  const db = new Database(path.join(projectDir, "data/okwenda.db"), { readonly: true });
  const row = db.prepare("SELECT * FROM leads WHERE email = ?").get("e2e.cliente@example.com");
  db.close();
  assert.ok(row, "lead não encontrada na base de dados");
  assert.equal(row.status, "nova");
  assert.equal(row.assigned_to, null);
  assert.equal(row.full_name, "Cliente Teste Silva");
  assert.equal(row.passengers, 2);
  assert.equal(row.travel_date, "2027-06-15");
  assert.equal(row.origin_country, "Huíla");
  assert.ok(row.service_type.length > 2);
  leadId = row.id;
  console.log("      leadId:", leadId);
});

await step("Base de dados: atividades e nota inicial registadas", async () => {
  const db = new Database(path.join(projectDir, "data/okwenda.db"), { readonly: true });
  const acts = db.prepare("SELECT type, description FROM lead_activities WHERE lead_id = ?").all(leadId);
  db.close();
  assert.ok(acts.length >= 1, "deve existir atividade 'created'");
  assert.equal(acts[0].type, "created");
});

await step("API pública: honeypot devolve sucesso falso sem inserir", async () => {
  const tokenRes = await context.request.get(base + "/api/form-token");
  const { token } = await tokenRes.json();
  const before = countLeads("honeypot@example.com");
  const res = await context.request.post(base + "/api/leads", {
    data: {
      full_name: "Bot Spam",
      phone: "+244 900 000 000",
      email: "honeypot@example.com",
      destination: "Lubango",
      origin_country: "Huíla",
      travel_date: "2027-07-01",
      passengers: 1,
      service_type: "Pacote completo",
      accepted_terms: true,
      website: "http://spam.example",
      formToken: token,
    },
  });
  assert.equal(res.status(), 201);
  assert.equal(countLeads("honeypot@example.com"), before, "honeypot não deve inserir");
});

await step("API pública: token inválido/em falta é rejeitado (422)", async () => {
  const res = await context.request.post(base + "/api/leads", {
    data: {
      full_name: "Sem Token",
      phone: "+244 900 000 001",
      email: "semtoken@example.com",
      destination: "Lubango",
      origin_country: "Huíla",
      travel_date: "2027-07-01",
      passengers: 1,
      service_type: "Pacote completo",
      accepted_terms: true,
      website: "",
      formToken: "invalido.123.abc.def",
    },
  });
  assert.equal(res.status(), 422);
  assert.equal(countLeads("semtoken@example.com"), 0);
});

await step("API pública: data no passado e passageiros inválidos rejeitados", async () => {
  const token = (await (await context.request.get(base + "/api/form-token")).json()).token;
  const res = await context.request.post(base + "/api/leads", {
    data: {
      full_name: "Data Passada",
      phone: "+244 900 000 002",
      email: "passado@example.com",
      destination: "Lubango",
      origin_country: "Huíla",
      travel_date: "2020-01-01",
      passengers: 99,
      service_type: "Pacote completo",
      accepted_terms: true,
      website: "",
      formToken: token,
    },
  });
  assert.equal(res.status(), 422);
  const body = await res.json();
  assert.ok(body.fieldErrors.travel_date);
  assert.ok(body.fieldErrors.passengers);
  assert.equal(countLeads("passado@example.com"), 0);
});

await step("API pública: submissão demasiado rápida é rejeitada", async () => {
  const token = (await (await context.request.get(base + "/api/form-token")).json()).token;
  const res = await context.request.post(base + "/api/leads", {
    data: {
      full_name: "Muito Rápido",
      phone: "+244 900 000 003",
      email: "rapido@example.com",
      destination: "Lubango",
      origin_country: "Huíla",
      travel_date: "2027-07-01",
      passengers: 1,
      service_type: "Pacote completo",
      accepted_terms: true,
      website: "",
      formToken: token,
    },
  });
  console.log("      status submissão rápida:", res.status(), JSON.stringify(await res.json()).slice(0, 160));
  assert.ok([429, 400, 422].includes(res.status()), "submissão rápida deve ser travada");
  assert.equal(countLeads("rapido@example.com"), 0);
});

await step("API admin sem sessão: 401", async () => {
  for (const [method, url] of [
    ["GET", "/api/admin/leads"],
    ["GET", "/api/admin/leads/export"],
    ["PATCH", "/api/admin/settings"],
    ["POST", "/api/admin/content/destinations"],
    ["GET", "/api/admin/users"],
    ["POST", "/api/admin/upload"],
  ]) {
    const res = await context.request.fetch(base + url, { method, data: method === "GET" ? undefined : {} });
    assert.equal(res.status(), 401, `${method} ${url} deveria devolver 401 (obtido ${res.status()})`);
  }
  const adminPage = await page.goto(base + "/admin/leads", { waitUntil: "networkidle" });
  assert.ok(page.url().includes("/admin/login"), "deve redirecionar para login");
  assert.equal(adminPage.status(), 200);
});

function countLeads(email) {
  const db = new Database(path.join(projectDir, "data/okwenda.db"), { readonly: true });
  const row = db.prepare("SELECT COUNT(*) AS n FROM leads WHERE email = ?").get(email);
  db.close();
  return row.n;
}

// ---------------------------------------------------------- Console --------
await step("Sem erros de consola nas páginas visitadas", async () => {
  assert.equal(consoleErrors.length, 0, consoleErrors.join("\n"));
});

console.log("\n===== RESUMO PÚBLICO =====");
const failed = results.filter((r) => !r.ok);
console.log(`${results.length - failed.length}/${results.length} passaram`);
for (const f of failed) console.log(`FALHOU: ${f.name} -> ${f.error}`);
await context.storageState({ path: path.join(shotDir, "public-state.json") });
await browser.close();
process.exit(failed.length ? 1 : 0);
