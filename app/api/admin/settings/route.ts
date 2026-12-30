import { NextResponse } from "next/server";
import type { ZodTypeAny } from "zod";
import { ApiError, apiError, readJson, requireApiAdmin } from "@/lib/api/guard";
import { validationErrorResponse } from "@/lib/api/validation";
import { updateSetting } from "@/lib/data/content";
import {
  homeAboutSchema,
  homeCtaSchema,
  homeExperienceSchema,
  homeHeroSchema,
  promoSchema,
  seoSchema,
  settingsUpdateSchema,
  siteContactSchema,
  siteSocialSchema,
} from "@/lib/validations/settings";

export const dynamic = "force-dynamic";

const SCHEMAS: Record<string, ZodTypeAny> = {
  home_hero: homeHeroSchema,
  home_about: homeAboutSchema,
  home_experience: homeExperienceSchema,
  home_cta: homeCtaSchema,
  promo: promoSchema,
  site_contact: siteContactSchema,
  site_social: siteSocialSchema,
  seo: seoSchema,
};

export async function PATCH(request: Request) {
  try {
    await requireApiAdmin();
    const body = await readJson(request);
    const envelope = settingsUpdateSchema.safeParse(body);
    if (!envelope.success) {
      throw new ApiError("Pedido de configuração inválido.", 400);
    }

    const { key, value } = envelope.data;
    const schema = SCHEMAS[key];
    const parsed = schema.safeParse(value);
    if (!parsed.success) return validationErrorResponse(parsed.error);
    if (!parsed.data || typeof parsed.data !== "object") {
      throw new ApiError("Valor de configuração inválido.", 400);
    }

    const saved = await (updateSetting as (k: typeof key, v: unknown) => Promise<unknown>)(key, parsed.data);
    return NextResponse.json({ ok: true, data: saved });
  } catch (error) {
    return apiError(error);
  }
}
