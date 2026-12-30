import { z } from "zod";

const imageSchema = z
  .string()
  .trim()
  .min(1, "Imagem obrigatória.")
  .refine((v) => v.startsWith("/") || /^https?:\/\//i.test(v), "Use um caminho local ou URL https://.");

const optionalUrl = z
  .string()
  .trim()
  .max(600)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Indique um URL completo (https://...).");

export const homeHeroSchema = z.object({
  eyebrow: z.string().trim().max(120),
  title: z.string().trim().min(2, "Indique o título principal.").max(90),
  highlight: z.string().trim().max(90),
  subtitle: z.string().trim().min(10, "Escreva um subtítulo.").max(500),
  primary_cta_label: z.string().trim().min(2, "Indique o texto do botão principal.").max(60),
  primary_cta_href: z.string().trim().min(1).max(200),
  secondary_cta_label: z.string().trim().min(2).max(60),
  secondary_cta_href: z.string().trim().min(1).max(200),
  slides: z
    .array(
      z.object({
        image: imageSchema,
        location: z.string().trim().min(2, "Indique a localização.").max(80),
        caption: z.string().trim().max(100),
      }),
    )
    .min(1, "Adicione pelo menos uma imagem ao hero.")
    .max(6, "Máximo de 6 imagens no hero."),
});

export const homeAboutSchema = z.object({
  eyebrow: z.string().trim().max(80),
  title: z.string().trim().min(2, "Indique o título.").max(90),
  highlight: z.string().trim().max(90),
  paragraphs: z
    .array(z.string().trim().min(20, "Cada parágrafo deve ter pelo menos 20 caracteres.").max(900))
    .min(1, "Adicione pelo menos um parágrafo.")
    .max(4, "Máximo de 4 parágrafos."),
  image_primary: imageSchema,
  image_secondary: imageSchema,
  badge_value: z.string().trim().min(1).max(12),
  badge_label: z.string().trim().min(3).max(120),
  cta_label: z.string().trim().min(2).max(60),
  cta_href: z.string().trim().min(1).max(200),
});

export const homeExperienceSchema = z.object({
  slides: z
    .array(
      z.object({
        image: imageSchema,
        eyebrow: z.string().trim().max(60),
        location: z.string().trim().max(80),
        title: z.string().trim().min(2, "Indique a mensagem.").max(100),
        highlight: z.string().trim().max(80),
      }),
    )
    .min(1, "Adicione pelo menos uma imagem.")
    .max(5, "Máximo de 5 imagens."),
});

export const homeCtaSchema = z.object({
  eyebrow: z.string().trim().max(80),
  title: z.string().trim().min(2, "Indique o título.").max(90),
  highlight: z.string().trim().max(90),
  text: z.string().trim().min(10, "Escreva o texto de apoio.").max(500),
  button_label: z.string().trim().min(2).max(60),
  button_href: z.string().trim().min(1).max(200),
  image: imageSchema,
});

export const promoSchema = z.object({
  enabled: z.boolean(),
  label: z.string().trim().max(40),
  text: z.string().trim().max(240),
  link_label: z.string().trim().max(40),
  link_href: z.string().trim().max(200),
});

export const siteContactSchema = z.object({
  phone: z.string().trim().min(7, "Indique o telefone.").max(24),
  phone_display: z.string().trim().min(7, "Indique o telefone a apresentar.").max(30),
  whatsapp: z
    .string()
    .trim()
    .min(7, "Indique o número de WhatsApp.")
    .max(20)
    .regex(/^\d+$/, "Use apenas dígitos, com indicativo (ex.: 244947823260)."),
  address: z.string().trim().min(2, "Indique a morada.").max(160),
  city: z.string().trim().min(2).max(120),
  hours: z.string().trim().min(2).max(120),
  map_url: optionalUrl,
  map_embed_url: optionalUrl,
  coordinates: z.object({
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
  }),
});

export const siteSocialSchema = z.object({
  facebook: optionalUrl,
  instagram: optionalUrl,
  linkedin: optionalUrl,
  tiktok: optionalUrl,
  youtube: optionalUrl,
  x: optionalUrl,
});

export const seoSchema = z.object({
  title: z.string().trim().min(10, "O título SEO deve ter pelo menos 10 caracteres.").max(70, "Recomendado: até 70 caracteres."),
  description: z
    .string()
    .trim()
    .min(50, "A descrição SEO deve ter pelo menos 50 caracteres.")
    .max(165, "Recomendado: até 165 caracteres."),
  og_image: imageSchema,
});

export const siteSettingsSchema = z.object({
  home_hero: homeHeroSchema,
  home_about: homeAboutSchema,
  home_experience: homeExperienceSchema,
  home_cta: homeCtaSchema,
  promo: promoSchema,
  site_contact: siteContactSchema,
  site_social: siteSocialSchema,
  seo: seoSchema,
});

export const settingsUpdateSchema = z.object({
  key: z.enum([
    "home_hero",
    "home_about",
    "home_experience",
    "home_cta",
    "promo",
    "site_contact",
    "site_social",
    "seo",
  ]),
  value: z.unknown(),
});
