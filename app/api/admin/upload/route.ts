import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ApiError, apiError, requireApiAdmin } from "@/lib/api/guard";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseServiceRole, isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

const MAX_BYTES = 6 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(request: Request) {
  try {
    await requireApiAdmin();

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new ApiError("Pedido de carregamento inválido.", 400);
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new ApiError("Selecione uma imagem para carregar.", 400);
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new ApiError("Formato não suportado. Utilize JPG, PNG, WebP ou AVIF.", 415);
    }
    if (file.size > MAX_BYTES) {
      throw new ApiError("A imagem não pode exceder 6 MB.", 413);
    }

    const input = Buffer.from(await file.arrayBuffer());
    let processed: Buffer;
    try {
      processed = await sharp(input, { failOn: "none" })
        .rotate()
        .resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
    } catch {
      throw new ApiError("Não foi possível processar a imagem. Verifique se o ficheiro é válido.", 422);
    }

    const filename = `${Date.now()}-${randomBytes(5).toString("hex")}.webp`;

    if (isSupabaseConfigured()) {
      if (!hasSupabaseServiceRole()) {
        throw new ApiError(
          "O carregamento de imagens no Supabase requer a variável SUPABASE_SERVICE_ROLE_KEY.",
          501,
        );
      }
      const admin = createSupabaseAdminClient();
      const objectPath = `uploads/${filename}`;
      const { error } = await admin.storage
        .from("media")
        .upload(objectPath, processed, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
      if (error) {
        throw new ApiError(`Falha ao carregar a imagem para o Supabase Storage: ${error.message}`, 502);
      }
      const { data } = admin.storage.from("media").getPublicUrl(objectPath);
      return NextResponse.json({ ok: true, url: data.publicUrl }, { status: 201 });
    }

    // Modo local: guarda em /public/uploads (disco do servidor).
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), processed);
    return NextResponse.json({ ok: true, url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
