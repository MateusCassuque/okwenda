import sharp from "sharp";
import { mkdir, readdir, rename, rm, copyFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const imgDir = path.join(root, "public", "images");
const brandDir = path.join(imgDir, "brand");

const clamp = (value, min = 0, max = 255) => Math.min(max, Math.max(min, value));
const smooth = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));

async function extractLogo() {
  const source = path.join(imgDir, "okwenda-logo-original.jpg");
  await mkdir(brandDir, { recursive: true });
  await copyFile(source, path.join(brandDir, "okwenda-logo-original.jpg"));

  const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const out = Buffer.alloc(width * height * 4);
  const colors = new Map();

  for (let i = 0; i < width * height; i += 1) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    // Remove o fundo claro/acinzentado e calcula alpha pelas bordas do logotipo.
    const alpha = smooth(chroma, 24, 68);
    if (alpha <= 0.01) continue;
    const fgR = clamp(255 + (r - 255) / alpha);
    const fgG = clamp(255 + (g - 255) / alpha);
    const fgB = clamp(255 + (b - 255) / alpha);
    out[i * 4] = fgR;
    out[i * 4 + 1] = fgG;
    out[i * 4 + 2] = fgB;
    out[i * 4 + 3] = Math.round(alpha * 255);

    if (alpha > 0.95) {
      const key = `${Math.round(fgR / 8) * 8},${Math.round(fgG / 8) * 8},${Math.round(fgB / 8) * 8}`;
      colors.set(key, (colors.get(key) ?? 0) + 1);
    }
  }

  const raw = sharp(out, { raw: { width, height, channels: 4 } });
  // Limpa ruído isolado do fundo e calcula a caixa do logotipo.
  const cleaned = Buffer.from(out);
  let minX = width, minY = height, maxX = 0, maxY = 0;
  const occupiedRows = new Uint16Array(height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * 4 + 3;
      if (cleaned[idx] >= 70) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        occupiedRows[y] += 1;
      }
    }
  }
  const pad = 18;
  const cropX = Math.max(0, minX - pad);
  const cropY = Math.max(0, minY - pad);
  const cropW = Math.min(width - cropX, maxX - minX + 1 + pad * 2);
  const cropH = Math.min(height - cropY, maxY - minY + 1 + pad * 2);

  const full = await raw.clone().extract({ left: cropX, top: cropY, width: cropW, height: cropH }).png().toBuffer();
  await sharp(full).toFile(path.join(imgDir, "logo-okwenda.png"));

  // Versão branca (para fundos escuros), preservando exactamente a geometria.
  const rgba = await sharp(full).raw().toBuffer();
  const white = Buffer.from(rgba);
  for (let i = 0; i < cropW * cropH; i += 1) {
    white[i * 4] = 255;
    white[i * 4 + 1] = 253;
    white[i * 4 + 2] = 247;
  }
  const whiteBuffer = await sharp(white, { raw: { width: cropW, height: cropH, channels: 4 } }).png().toBuffer();
  await sharp(whiteBuffer).toFile(path.join(imgDir, "logo-okwenda-branco.png"));

  // Símbolo (mapa + avião + swooshes), sem o texto.
  const absTop = cropY;
  const absBottom = cropY + cropH;
  let splitAbs = Math.round(absTop + cropH * 0.8);
  let longestGap = 0;
  let gapStart = -1;
  for (let y = absTop; y < absBottom - Math.round(cropH * 0.12); y += 1) {
    if (occupiedRows[y] === 0) {
      if (gapStart === -1) gapStart = y;
    } else if (gapStart !== -1) {
      const length = y - gapStart;
      if (length > longestGap) {
        longestGap = length;
        splitAbs = Math.floor((gapStart + y) / 2);
      }
      gapStart = -1;
    }
  }
  const markHeight = Math.min(cropH, Math.max(50, splitAbs - cropY + 6));
  const mark = await sharp(full).extract({ left: 0, top: 0, width: cropW, height: markHeight }).png().toBuffer();
  await sharp(mark).toFile(path.join(imgDir, "logo-okwenda-mark.png"));
  const markWhite = await sharp(whiteBuffer).extract({ left: 0, top: 0, width: cropW, height: markHeight }).png().toBuffer();
  await sharp(markWhite).toFile(path.join(imgDir, "logo-okwenda-mark-branco.png"));

  // Ícones da aplicação (fundo azul-marinho + símbolo branco).
  const iconSize = 512;
  const markResized = await sharp(markWhite)
    .resize({ width: Math.round(iconSize * 0.74), height: Math.round(iconSize * 0.62), fit: "inside" })
    .toBuffer();
  const markMeta = await sharp(markResized).metadata();
  const icon = await sharp({
    create: { width: iconSize, height: iconSize, channels: 4, background: "#071C33" },
  })
    .composite([
      {
        input: markResized,
        left: Math.round((iconSize - (markMeta.width ?? 0)) / 2),
        top: Math.round((iconSize - (markMeta.height ?? 0)) / 2),
      },
    ])
    .png()
    .toBuffer();
  await mkdir(path.join(root, "app"), { recursive: true });
  await sharp(icon).resize(512, 512).png().toFile(path.join(root, "app", "icon.png"));
  await sharp(icon).resize(180, 180).png().toFile(path.join(root, "app", "apple-icon.png"));
  await mkdir(path.join(root, "public", "icons"), { recursive: true });
  await sharp(icon).resize(192, 192).png().toFile(path.join(root, "public", "icons", "icon-192.png"));
  await sharp(icon).resize(512, 512).png().toFile(path.join(root, "public", "icons", "icon-512.png"));

  console.log("Logo extraído:", { cropX, cropY, cropW, cropH, markHeight, width, height });
  const palette = [...colors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  for (const [key, count] of palette) {
    const [r, g, b] = key.split(",").map(Number);
    console.log(`  #${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")} (${count}px)`);
  }
}

async function processPhotos() {
  const jobs = [
    ["src-lubango.jpg", "destino-lubango.jpg", 1600],
    ["src-namibe.jpg", "destino-namibe.jpg", 1600],
    ["src-lobito.jpg", "destino-lobito.jpg", 1600],
    ["src-benguela.jpg", "destino-benguela.jpg", 1600],
    ["src-luanda.jpg", "destino-luanda.jpg", 1600],
    ["src-malanje.jpg", "destino-malanje.jpg", 1600],
    ["src-huambo.jpg", "destino-huambo.jpg", 1600],
    ["src-mbanza-kongo.jpg", "destino-mbanza-kongo.jpg", 1600],
    ["src-viagem.jpg", "sobre-principal.jpg", 1600],
    ["src-planeamento.jpg", "sobre-secundaria.jpg", 1400],
    ["src-lugares.jpg", "experiencia-lugares.jpg", 1800],
    ["src-experiencias.jpg", "experiencia-experiencias.jpg", 1600],
    ["src-memorias.jpg", "experiencia-memorias.jpg", 1800],
    ["src-pacotes.jpg", "servico-pacotes.jpg", 1600],
    ["src-transporte.jpg", "servico-transporte.jpg", 1600],
    ["src-guias.jpg", "servico-guias.jpg", 1400],
    ["src-hotel.jpg", "servico-hoteis.jpg", 1600],
    ["src-voo.jpg", "servico-passagens.jpg", 1600],
    ["src-estrada.jpg", "servico-negocios.jpg", 1400],
    ["src-seguros.jpg", "servico-seguros.jpg", 1400],
  ];
  for (const [from, to, width] of jobs) {
    await sharp(path.join(imgDir, from))
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true, progressive: true })
      .toFile(path.join(imgDir, to));
  }
  // Hero e CTA já estão em alta resolução (2400px) — apenas recomprime.
  for (const hero of ["hero-lubango.jpg", "hero-namibe.jpg", "hero-lobito.jpg", "cta-viagem.jpg"]) {
    const buffer = await sharp(path.join(imgDir, hero)).jpeg({ quality: 84, mozjpeg: true, progressive: true }).toBuffer();
    await sharp(buffer).toFile(path.join(imgDir, `${hero}.tmp`));
    await rename(path.join(imgDir, `${hero}.tmp`), path.join(imgDir, hero));
  }
  console.log("Fotografias processadas.");
}

async function buildOgImage() {
  const width = 1200;
  const height = 630;
  const background = await sharp(path.join(imgDir, "hero-lubango.jpg"))
    .resize(width, height, { fit: "cover", position: "centre" })
    .modulate({ brightness: 0.72, saturation: 1.05 })
    .toBuffer();
  const overlay = Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stop-color="#04121F" stop-opacity="0.92"/>
          <stop offset="0.55" stop-color="#071C33" stop-opacity="0.62"/>
          <stop offset="1" stop-color="#071C33" stop-opacity="0.25"/>
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)"/>
      <rect x="64" y="470" width="72" height="4" fill="#F29F05"/>
      <text x="64" y="522" font-family="Segoe UI, Arial, sans-serif" font-size="29" fill="#F7F4EE" opacity="0.9">Agência de Turismo · Lubango, Angola</text>
      <text x="64" y="575" font-family="Segoe UI, Arial, sans-serif" font-size="23" fill="#B9D4F2">okwenda · viagens nacionais à medida</text>
    </svg>
  `);
  const logo = await sharp(path.join(imgDir, "logo-okwenda-branco.png")).resize({ width: 330 }).toBuffer();
  const logoMeta = await sharp(logo).metadata();
  const title = Buffer.from(`
    <svg width="${width}" height="260" xmlns="http://www.w3.org/2000/svg">
      <text x="64" y="120" font-family="Georgia, 'Times New Roman', serif" font-size="76" fill="#F7F4EE">Angola está</text>
      <text x="64" y="205" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="80" fill="#F2B34B">à sua espera.</text>
    </svg>
  `);
  await sharp(background)
    .composite([
      { input: overlay, top: 0, left: 0 },
      { input: logo, top: 52, left: 60 },
      { input: title, top: 230, left: 0 },
    ])
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(path.join(imgDir, "og-okwenda.jpg"));
  console.log("OG image criada.", logoMeta.width, logoMeta.height);
}

async function cleanupSources() {
  const files = await readdir(imgDir);
  for (const file of files) {
    if (file.startsWith("src-") || file.startsWith("hero-") && (file.endsWith(".tmp") || false)) {
      await rm(path.join(imgDir, file), { force: true });
    }
  }
  await rm(path.join(imgDir, "okwenda-logo-original.jpg"), { force: true });
}

await extractLogo();
await processPhotos();
await buildOgImage();
await cleanupSources();
console.log("Concluído.");
