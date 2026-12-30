import { NextResponse } from "next/server";
import { ApiError, apiError, readJson, requireApiAdmin } from "@/lib/api/guard";
import { validationErrorResponse } from "@/lib/api/validation";
import { createDestination, createService, createTestimonial } from "@/lib/data/content";
import {
  CONTENT_TYPES,
  destinationSchema,
  serviceSchema,
  testimonialSchema,
  type ContentType,
} from "@/lib/validations/content";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ type: string }>;
}

function parseContentType(value: string): ContentType {
  if (!(CONTENT_TYPES as readonly string[]).includes(value)) {
    throw new ApiError("Tipo de conteúdo inválido.", 404);
  }
  return value as ContentType;
}

export async function POST(request: Request, { params }: RouteContext) {
  try {
    await requireApiAdmin();
    const { type: rawType } = await params;
    const type = parseContentType(rawType);
    const body = await readJson(request);

    if (type === "destinations") {
      const parsed = destinationSchema.safeParse(body);
      if (!parsed.success) return validationErrorResponse(parsed.error);
      const { slug, ...rest } = parsed.data;
      const data = await createDestination({ ...rest, slug: slug || undefined });
      return NextResponse.json({ ok: true, data }, { status: 201 });
    }

    if (type === "services") {
      const parsed = serviceSchema.safeParse(body);
      if (!parsed.success) return validationErrorResponse(parsed.error);
      const data = await createService({ ...parsed.data });
      return NextResponse.json({ ok: true, data }, { status: 201 });
    }

    const parsed = testimonialSchema.safeParse(body);
    if (!parsed.success) return validationErrorResponse(parsed.error);
    const data = await createTestimonial({ ...parsed.data, image_url: parsed.data.image_url ?? null });
    return NextResponse.json({ ok: true, data }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
