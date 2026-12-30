import { NextResponse } from "next/server";
import { ApiError, apiError, readJson, requireApiAdmin } from "@/lib/api/guard";
import { validationErrorResponse } from "@/lib/api/validation";
import {
  deleteDestination,
  deleteService,
  deleteTestimonial,
  updateDestination,
  updateService,
  updateTestimonial,
  type DestinationData,
  type ServiceData,
  type TestimonialData,
} from "@/lib/data/content";
import { stripUndefined } from "@/lib/utils";
import {
  CONTENT_TYPES,
  destinationSchema,
  serviceSchema,
  testimonialSchema,
  type ContentType,
} from "@/lib/validations/content";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ type: string; id: string }>;
}

function parseType(value: string): ContentType {
  if (!(CONTENT_TYPES as readonly string[]).includes(value)) {
    throw new ApiError("Tipo de conteúdo inválido.", 404);
  }
  return value as ContentType;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    await requireApiAdmin();
    const { type: rawType, id } = await params;
    const type = parseType(rawType);
    const body = await readJson(request);

    if (type === "destinations") {
      const parsed = destinationSchema.partial().safeParse(body);
      if (!parsed.success) return validationErrorResponse(parsed.error);
      const p = parsed.data;
      const patch = stripUndefined({
        name: p.name,
        country: p.country,
        slug: p.slug ? p.slug : undefined,
        description: p.description,
        image_url: p.image_url,
        featured: p.featured,
        published: p.published,
        sort_order: p.sort_order,
      }) as Partial<DestinationData>;
      if (Object.keys(patch).length === 0) throw new ApiError("Nada para atualizar.", 400);
      const data = await updateDestination(id, patch);
      return NextResponse.json({ ok: true, data });
    }

    if (type === "services") {
      const parsed = serviceSchema.partial().safeParse(body);
      if (!parsed.success) return validationErrorResponse(parsed.error);
      const patch = stripUndefined(parsed.data) as Partial<ServiceData>;
      if (Object.keys(patch).length === 0) throw new ApiError("Nada para atualizar.", 400);
      const data = await updateService(id, patch);
      return NextResponse.json({ ok: true, data });
    }

    const parsed = testimonialSchema.partial().safeParse(body);
    if (!parsed.success) return validationErrorResponse(parsed.error);
    const patch = stripUndefined({
      ...parsed.data,
      image_url: parsed.data.image_url === "" ? null : parsed.data.image_url,
    }) as Partial<TestimonialData>;
    if (Object.keys(patch).length === 0) throw new ApiError("Nada para atualizar.", 400);
    const data = await updateTestimonial(id, patch);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await requireApiAdmin();
    const { type: rawType, id } = await params;
    const type = parseType(rawType);
    if (type === "destinations") await deleteDestination(id);
    else if (type === "services") await deleteService(id);
    else await deleteTestimonial(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
