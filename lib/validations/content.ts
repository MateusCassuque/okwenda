import { z } from "zod";

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Indique o caminho ou URL da imagem.")
  .max(600, "O caminho da imagem é demasiado longo.")
  .refine(
    (value) => value.startsWith("/") || /^https?:\/\//i.test(value),
    "Use um caminho local (ex.: /images/foto.jpg) ou um URL https://.",
  );

export const destinationSchema = z.object({
  name: z.string().trim().min(2, "Indique o nome do destino.").max(80),
  country: z.string().trim().min(2, "Indique a província.").max(80),
  slug: z
    .string()
    .trim()
    .max(90)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "O slug deve usar apenas letras minúsculas, números e hífenes.")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .trim()
    .min(20, "Escreva uma descrição com pelo menos 20 caracteres.")
    .max(1500, "A descrição não pode exceder 1500 caracteres."),
  image_url: imageUrlSchema,
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export type DestinationInput = z.input<typeof destinationSchema>;
export type DestinationOutput = z.output<typeof destinationSchema>;

export const serviceSchema = z.object({
  title: z.string().trim().min(3, "Indique o título do serviço.").max(100),
  description: z
    .string()
    .trim()
    .min(20, "Escreva uma descrição com pelo menos 20 caracteres.")
    .max(1200, "A descrição não pode exceder 1200 caracteres."),
  image_url: imageUrlSchema,
  icon: z.string().trim().min(1, "Seleccione um ícone.").max(40),
  published: z.boolean().default(true),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export type ServiceInput = z.input<typeof serviceSchema>;

export const testimonialSchema = z.object({
  client_name: z.string().trim().min(2, "Indique o nome do cliente.").max(90),
  testimonial: z
    .string()
    .trim()
    .min(20, "O testemunho deve ter pelo menos 20 caracteres.")
    .max(1200, "O testemunho não pode exceder 1200 caracteres."),
  rating: z.coerce.number().int().min(1, "A avaliação mínima é 1.").max(5, "A avaliação máxima é 5."),
  image_url: z
    .string()
    .trim()
    .max(600)
    .optional()
    .nullable()
    .refine(
      (value) => !value || value.startsWith("/") || /^https?:\/\//i.test(value),
      "Use um caminho local ou um URL https://.",
    ),
  published: z.boolean().default(true),
});

export type TestimonialInput = z.input<typeof testimonialSchema>;

export const CONTENT_TYPES = ["destinations", "services", "testimonials"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const contentSchemas = {
  destinations: destinationSchema,
  services: serviceSchema,
  testimonials: testimonialSchema,
} as const;

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}
