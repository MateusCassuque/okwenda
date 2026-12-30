import { describe, expect, it } from "vitest";
import { firstZodErrors } from "@/lib/api/validation";
import { DEFAULT_SETTINGS } from "@/lib/content/defaults";
import {
  destinationSchema,
  serviceSchema,
  slugify,
  testimonialSchema,
} from "@/lib/validations/content";
import {
  leadApiSchema,
  leadFormSchema,
  leadNoteSchema,
  leadUpdateSchema,
} from "@/lib/validations/lead";
import {
  homeAboutSchema,
  homeCtaSchema,
  homeExperienceSchema,
  homeHeroSchema,
  promoSchema,
  seoSchema,
  siteContactSchema,
  siteSocialSchema,
} from "@/lib/validations/settings";
import { createUserSchema, updateUserSchema } from "@/lib/validations/user";

function tomorrow() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

function yesterday() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

const validLead = {
  full_name: "Ana Manuel",
  phone: "+244 947 823 260",
  email: "ana@example.com",
  destination: "Dubai",
  origin_country: "Angola",
  travel_date: tomorrow(),
  passengers: 2,
  service_type: "Pacote completo",
  budget: "2.000 – 5.000 USD",
  observations: "Prefiro voo direto.",
};

describe("lead validations", () => {
  it("aceita uma lead pública válida e converte passageiros para número", () => {
    const parsed = leadFormSchema.safeParse({ ...validLead, passengers: "3", accepted_terms: true });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.passengers).toBe(3);
      expect(parsed.data.email).toBe("ana@example.com");
    }
  });

  it("exige a autorização de tratamento de dados", () => {
    const parsed = leadFormSchema.safeParse({ ...validLead, accepted_terms: false });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(firstZodErrors(parsed.error)).toHaveProperty("accepted_terms");
    }
  });

  it("rejeita campos em falta e telefones/emails inválidos", () => {
    const parsed = leadFormSchema.safeParse({
      full_name: "",
      phone: "123",
      email: "nao-e-email",
      destination: "",
      origin_country: "",
      travel_date: "",
      passengers: "",
      service_type: "",
      accepted_terms: false,
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = firstZodErrors(parsed.error);
      for (const field of ["full_name", "phone", "email", "destination", "origin_country", "travel_date", "passengers", "service_type"]) {
        expect(errors[field]).toBeTruthy();
      }
    }
  });

  it("rejeita números com mais de 15 dígitos ou letras", () => {
    expect(leadFormSchema.safeParse({ ...validLead, phone: "+1234567890123456" }).success).toBe(false);
    expect(leadFormSchema.safeParse({ ...validLead, phone: "telefone" }).success).toBe(false);
    expect(leadFormSchema.safeParse({ ...validLead, full_name: "Ana 123" }).success).toBe(false);
  });

  it("rejeita datas no passado no formulário público", () => {
    const parsed = leadFormSchema.safeParse({ ...validLead, travel_date: yesterday(), accepted_terms: true });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(firstZodErrors(parsed.error).travel_date).toMatch(/data futura/i);
    }
  });

  it("limita passageiros entre 1 e 30 e exige inteiros", () => {
    const base = { ...validLead, accepted_terms: true };
    expect(leadFormSchema.safeParse({ ...base, passengers: 0 }).success).toBe(false);
    expect(leadFormSchema.safeParse({ ...base, passengers: 31 }).success).toBe(false);
    expect(leadFormSchema.safeParse({ ...base, passengers: 2.5 }).success).toBe(false);
    expect(leadFormSchema.safeParse({ ...base, passengers: 30 }).success).toBe(true);
  });

  it("exige token e rejeita honeypot preenchido na API", () => {
    expect(leadApiSchema.safeParse({ ...validLead, formToken: "curto" }).success).toBe(false);
    const filled = leadApiSchema.safeParse({ ...validLead, formToken: "x".repeat(20), website: "http://spam" });
    expect(filled.success).toBe(false);
    expect(leadApiSchema.safeParse({ ...validLead, formToken: "x".repeat(20), website: "" }).success).toBe(true);
  });

  it("na edição interna permite datas passadas e estados válidos", () => {
    const ok = leadUpdateSchema.safeParse({ travel_date: yesterday(), status: "em_negociacao" });
    expect(ok.success).toBe(true);
    expect(leadUpdateSchema.safeParse({ travel_date: null }).success).toBe(true);
    expect(leadUpdateSchema.safeParse({ travel_date: "31/01/2026" }).success).toBe(false);
    expect(leadUpdateSchema.safeParse({ status: "invalido" }).success).toBe(false);
    expect(leadUpdateSchema.safeParse({ assigned_to: "nao-uuid" }).success).toBe(false);
    expect(leadUpdateSchema.safeParse({ assigned_to: null }).success).toBe(true);
  });

  it("valida notas", () => {
    expect(leadNoteSchema.safeParse({ note: "ok" }).success).toBe(true);
    expect(leadNoteSchema.safeParse({ note: "x" }).success).toBe(false);
    expect(leadNoteSchema.safeParse({ note: "a".repeat(2001) }).success).toBe(false);
  });
});

describe("content validations", () => {
  const validDestination = {
    name: "Dubai",
    country: "Emirados Árabes Unidos",
    slug: "dubai",
    description: "Uma cidade de contrastes entre o deserto e arranha-céus.",
    image_url: "/images/destinos/dubai.jpg",
    featured: true,
    published: true,
    sort_order: "3",
  };

  it("aceita destino válido e converte sort_order", () => {
    const parsed = destinationSchema.safeParse(validDestination);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.sort_order).toBe(3);
  });

  it("rejeita slug e imagem inválidos", () => {
    const parsed = destinationSchema.safeParse({
      ...validDestination,
      slug: "Dubai 2026!",
      image_url: "ftp://exemplo.com/foto.jpg",
      description: "curta",
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = firstZodErrors(parsed.error);
      expect(errors.slug).toBeTruthy();
      expect(errors.image_url).toBeTruthy();
      expect(errors.description).toBeTruthy();
    }
  });

  it("aceita slug vazio (gerado automaticamente)", () => {
    expect(destinationSchema.safeParse({ ...validDestination, slug: "" }).success).toBe(true);
  });

  it("valida serviços", () => {
    const service = {
      title: "Pacotes completos",
      description: "Organizamos voos, alojamento, transfers e actividades.",
      image_url: "https://images.unsplash.com/photo-1",
      icon: "Plane",
      published: true,
      sort_order: 0,
    };
    expect(serviceSchema.safeParse(service).success).toBe(true);
    expect(serviceSchema.safeParse({ ...service, icon: "", title: "ab" }).success).toBe(false);
    expect(serviceSchema.safeParse({ ...service, sort_order: 1000 }).success).toBe(false);
  });

  it("valida testemunhos, incluindo rating e imagem opcional", () => {
    const base = {
      client_name: "Cliente real",
      testimonial: "Foi uma experiência muito bem organizada do início ao fim.",
      rating: "5",
      image_url: "",
      published: false,
    };
    const parsed = testimonialSchema.safeParse(base);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.rating).toBe(5);
    expect(testimonialSchema.safeParse({ ...base, rating: 6 }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...base, rating: 0 }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...base, image_url: "javascript:alert(1)" }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...base, testimonial: "curto" }).success).toBe(false);
  });

  it("slugify remove acentos e caracteres especiais", () => {
    expect(slugify("São Tomé e Príncipe")).toBe("sao-tome-e-principe");
    expect(slugify("  Cabo Verde!! ")).toBe("cabo-verde");
    expect(slugify("África do Sul 2026")).toBe("africa-do-sul-2026");
  });
});

describe("settings validations", () => {
  it("os valores por defeito são válidos em todos os esquemas", () => {
    expect(homeHeroSchema.safeParse(DEFAULT_SETTINGS.home_hero).success).toBe(true);
    expect(homeAboutSchema.safeParse(DEFAULT_SETTINGS.home_about).success).toBe(true);
    expect(homeExperienceSchema.safeParse(DEFAULT_SETTINGS.home_experience).success).toBe(true);
    expect(homeCtaSchema.safeParse(DEFAULT_SETTINGS.home_cta).success).toBe(true);
    expect(promoSchema.safeParse(DEFAULT_SETTINGS.promo).success).toBe(true);
    expect(siteContactSchema.safeParse(DEFAULT_SETTINGS.site_contact).success).toBe(true);
    expect(siteSocialSchema.safeParse(DEFAULT_SETTINGS.site_social).success).toBe(true);
    expect(seoSchema.safeParse(DEFAULT_SETTINGS.seo).success).toBe(true);
  });

  it("mapeia erros de slides para caminhos com pontos", () => {
    const parsed = homeHeroSchema.safeParse({
      ...DEFAULT_SETTINGS.home_hero,
      slides: [{ image: "", location: "", caption: "" }],
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = firstZodErrors(parsed.error);
      expect(errors["slides.0.image"]).toBeTruthy();
      expect(errors["slides.0.location"]).toBeTruthy();
    }
  });

  it("limita o número de slides do hero e da experiência", () => {
    const slide = DEFAULT_SETTINGS.home_hero.slides[0];
    expect(homeHeroSchema.safeParse({ ...DEFAULT_SETTINGS.home_hero, slides: [] }).success).toBe(false);
    expect(homeHeroSchema.safeParse({ ...DEFAULT_SETTINGS.home_hero, slides: Array(7).fill(slide) }).success).toBe(false);
    expect(homeHeroSchema.safeParse({ ...DEFAULT_SETTINGS.home_hero, slides: Array(6).fill(slide) }).success).toBe(true);
    const exp = DEFAULT_SETTINGS.home_experience.slides[0];
    expect(homeExperienceSchema.safeParse({ ...DEFAULT_SETTINGS.home_experience, slides: Array(6).fill(exp) }).success).toBe(false);
  });

  it("valida contactos: telefone, whatsapp só dígitos e coordenadas", () => {
    const bad = siteContactSchema.safeParse({
      ...DEFAULT_SETTINGS.site_contact,
      phone: "123",
      whatsapp: "+244 947",
      coordinates: { lat: "200", lng: "abc" },
    });
    expect(bad.success).toBe(false);
    if (!bad.success) {
      const errors = firstZodErrors(bad.error);
      expect(errors.phone).toBeTruthy();
      expect(errors.whatsapp).toBeTruthy();
      expect(errors["coordinates.lat"]).toBeTruthy();
    }
    const good = siteContactSchema.safeParse({
      ...DEFAULT_SETTINGS.site_contact,
      coordinates: { lat: -14.918614, lng: 13.532123 },
    });
    expect(good.success).toBe(true);
  });

  it("redes sociais aceitam vazio mas rejeitam URLs inválidos", () => {
    const empty = { facebook: "", instagram: "", linkedin: "", tiktok: "", youtube: "", x: "" };
    expect(siteSocialSchema.safeParse(empty).success).toBe(true);
    const bad = siteSocialSchema.safeParse({ ...empty, instagram: "instagram.com/okwenda" });
    expect(bad.success).toBe(false);
    if (!bad.success) expect(firstZodErrors(bad.error).instagram).toBeTruthy();
    expect(siteSocialSchema.safeParse({ ...empty, instagram: "https://www.instagram.com/okwenda" }).success).toBe(true);
  });

  it("SEO exige título e descrição dentro dos limites", () => {
    expect(seoSchema.safeParse({ ...DEFAULT_SETTINGS.seo, title: "curto", description: "curta" }).success).toBe(false);
    expect(seoSchema.safeParse({ ...DEFAULT_SETTINGS.seo, title: "a".repeat(71), description: "a".repeat(166) }).success).toBe(false);
  });

  it("promo aceita qualquer combinação de textos dentro dos limites", () => {
    expect(promoSchema.safeParse({ enabled: false, label: "", text: "", link_label: "", link_href: "" }).success).toBe(true);
    expect(promoSchema.safeParse({ enabled: true, label: "a".repeat(41), text: "", link_label: "", link_href: "" }).success).toBe(false);
  });
});

describe("user validations", () => {
  it("exige nome, email válido, palavra-passe forte e papel válido", () => {
    expect(
      createUserSchema.safeParse({
        full_name: "Equipa Okwenda",
        email: "equipa@okwenda.local",
        password: "Password123",
        role: "agent",
      }).success,
    ).toBe(true);
    expect(
      createUserSchema.safeParse({ full_name: "ab", email: "x", password: "curta", role: "root" }).success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ full_name: "Nome Válido", email: "a@b.co", password: "sóletras", role: "agent" })
        .success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ full_name: "Nome Válido", email: "a@b.co", password: "12345678", role: "agent" })
        .success,
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ full_name: "Nome Válido", email: "a@b.co", password: "a".repeat(73) + "1", role: "agent" })
        .success,
    ).toBe(false);
  });

  it("update aceita campos parciais e password vazia", () => {
    expect(updateUserSchema.safeParse({}).success).toBe(true);
    expect(updateUserSchema.safeParse({ full_name: "Novo Nome", role: "admin" }).success).toBe(true);
    expect(updateUserSchema.safeParse({ password: "" }).success).toBe(true);
    expect(updateUserSchema.safeParse({ password: "fraca" }).success).toBe(false);
    expect(updateUserSchema.safeParse({ role: "super" }).success).toBe(false);
  });
});
