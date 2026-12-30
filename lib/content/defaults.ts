import type {
  Destination,
  HomeAboutSettings,
  HomeCtaSettings,
  HomeExperienceSettings,
  HomeHeroSettings,
  PromoSettings,
  SeoSettings,
  Service,
  SiteContactSettings,
  SiteSettings,
  SiteSocialSettings,
  Testimonial,
} from "@/types";

/**
 * Conteúdos iniciais do site. São apenas pontos de partida editoriais:
 * tudo (destinos, serviços, testemunhos, textos, imagens e CTAs) pode ser
 * alterado no painel /admin. Não existem testemunhos fictícios.
 */

const SEED_DATE = "2026-01-01T00:00:00.000Z";

export const DEFAULT_DESTINATIONS: Destination[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    name: "Lubango",
    country: "Huíla",
    slug: "lubango",
    description:
      "Serra da Leba, Tundavala, Miradouro da Lua e o Cristo Rei: em Lubango a Huíla mostra-se em miradouros, serras e uma mesa cheia de sabores. O ponto de partida ideal para conhecer o sul de Angola.",
    image_url: "/images/destino-lubango.jpg",
    featured: true,
    published: true,
    sort_order: 1,
    created_at: SEED_DATE,
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    name: "Namibe",
    country: "Namibe",
    slug: "namibe",
    description:
      "Dunas vermelhas do Deserto do Iona, a Praia do Bero e o mar frio do Atlântico: o Namibe é um país de contrastes entre deserto e costa, a poucas horas de Lubango.",
    image_url: "/images/destino-namibe.jpg",
    featured: true,
    published: true,
    sort_order: 2,
    created_at: SEED_DATE,
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    name: "Lobito",
    country: "Benguela",
    slug: "lobito",
    description:
      "Uma baía em forma de crescente, a Restinga e o ritmo tranquilo da cidade jardim: o Lobito é praia, pôr do sol e boa mesa à beira-mar.",
    image_url: "/images/destino-lobito.jpg",
    featured: true,
    published: true,
    sort_order: 3,
    created_at: SEED_DATE,
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    name: "Benguela",
    country: "Benguela",
    slug: "benguela",
    description:
      "Praia Morena, o Forte de São Filipe e as águas mornas da baía: Benguela combina história colonial, pesca e dias de sol na costa mais antiga do país.",
    image_url: "/images/destino-benguela.jpg",
    featured: true,
    published: true,
    sort_order: 4,
    created_at: SEED_DATE,
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    name: "Luanda",
    country: "Luanda",
    slug: "luanda",
    description:
      "A Marginal, a Ilha do Mussulo, a Cidade Velha e a Fortaleza de São Miguel: a capital é o ponto de partida de quase todas as viagens pelo país.",
    image_url: "/images/destino-luanda.jpg",
    featured: true,
    published: true,
    sort_order: 5,
    created_at: SEED_DATE,
  },
  {
    id: "10000000-0000-4000-8000-000000000006",
    name: "Malanje",
    country: "Malanje",
    slug: "malanje",
    description:
      "A Cascata do Kalandula, uma das maiores de África, e o verde fértil do Cuanza: Malanje é natureza em grande escala a poucas horas de Luanda.",
    image_url: "/images/destino-malanje.jpg",
    featured: true,
    published: true,
    sort_order: 6,
    created_at: SEED_DATE,
  },
  {
    id: "10000000-0000-4000-8000-000000000007",
    name: "Huambo",
    country: "Huambo",
    slug: "huambo",
    description:
      "O Planalto Central, a floresta do Kumbira e as serras do Huambo: frescor, café e paisagens de altitude no coração de Angola.",
    image_url: "/images/destino-huambo.jpg",
    featured: false,
    published: true,
    sort_order: 7,
    created_at: SEED_DATE,
  },
  {
    id: "10000000-0000-4000-8000-000000000008",
    name: "M'banza Kongo",
    country: "Zaire",
    slug: "mbanza-kongo",
    description:
      "Cidade real e Património Mundial da UNESCO: em M'banza Kongo ficam as ruínas da sé, a Fortaleza de São Miguel e a história do Reino do Kongo.",
    image_url: "/images/destino-mbanza-kongo.jpg",
    featured: false,
    published: true,
    sort_order: 8,
    created_at: SEED_DATE,
  },
];

export const DEFAULT_SERVICES: Service[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    title: "Roteiros e pacotes nacionais",
    description:
      "Criamos roteiros fechados ou à medida para Lubango, Namibe, Lobito, Benguela e resto do país — com dias, paragens e ritmo a definir consigo.",
    image_url: "/images/servico-pacotes.jpg",
    icon: "Palmtree",
    published: true,
    sort_order: 1,
    created_at: SEED_DATE,
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    title: "Reservas de hotéis e alojamento",
    description:
      "Seleccionamos hotéis, guesthouses e lodges adequados ao seu orçamento, perto da praia, da serra ou do centro da cidade.",
    image_url: "/images/servico-hoteis.jpg",
    icon: "Hotel",
    published: true,
    sort_order: 2,
    created_at: SEED_DATE,
  },
  {
    id: "20000000-0000-4000-8000-000000000003",
    title: "Transporte e transfers",
    description:
      "Voo doméstico, viatura com condutor, transfer para o aeroporto e deslocações entre cidades: organizamos o trajecto para chegar sempre a horas.",
    image_url: "/images/servico-transporte.jpg",
    icon: "Route",
    published: true,
    sort_order: 3,
    created_at: SEED_DATE,
  },
  {
    id: "20000000-0000-4000-8000-000000000004",
    title: "Guias e experiências locais",
    description:
      "Guias que conhecem os miradouros, as praias e as histórias de cada sítio: passeios a pé, gastronomia, cultura e natureza ao ritmo de quem visita.",
    image_url: "/images/servico-guias.jpg",
    icon: "Compass",
    published: true,
    sort_order: 4,
    created_at: SEED_DATE,
  },
  {
    id: "20000000-0000-4000-8000-000000000005",
    title: "Passagens aéreas nacionais",
    description:
      "Comparamos horários e tarifas das ligações domésticas — Luanda, Lubango, Benguela, Namibe, Huambo — e emitimos a sua passagem.",
    image_url: "/images/servico-passagens.jpg",
    icon: "Plane",
    published: true,
    sort_order: 5,
    created_at: SEED_DATE,
  },
  {
    id: "20000000-0000-4000-8000-000000000006",
    title: "Viagens de negócios",
    description:
      "Deslocações nacionais para empresas: voos, alojamento, transporte e documentação de facturação, com o acompanhamento que a agenda exige.",
    image_url: "/images/servico-negocios.jpg",
    icon: "BriefcaseBusiness",
    published: true,
    sort_order: 6,
    created_at: SEED_DATE,
  },
  {
    id: "20000000-0000-4000-8000-000000000007",
    title: "Seguros e assistência em viagem",
    description:
      "Seguro de viagem, assistência em estrada e apoio 24 horas — antes, durante e depois da viagem, para viajar com tranquilidade.",
    image_url: "/images/servico-seguros.jpg",
    icon: "ShieldCheck",
    published: true,
    sort_order: 7,
    created_at: SEED_DATE,
  },
];

/** Sem testemunhos inventados. O administrador publica depoimentos reais. */
export const DEFAULT_TESTIMONIALS: Testimonial[] = [];

export const DEFAULT_HOME_HERO: HomeHeroSettings = {
  eyebrow: "Agência de Turismo • Lubango, Angola",
  title: "Angola está",
  highlight: "à sua espera.",
  subtitle:
    "Descubra o seu país: da Serra da Leba ao Deserto do Iona, das praias do Lobito às cachoeiras do Kalandula. Deixe o planeamento da sua viagem connosco.",
  primary_cta_label: "Planear a minha viagem",
  primary_cta_href: "/orcamento",
  secondary_cta_label: "Explorar destinos",
  secondary_cta_href: "/destinos",
  slides: [
    {
      image: "/images/hero-lubango.jpg",
      location: "Lubango",
      caption: "Huíla",
    },
    {
      image: "/images/hero-namibe.jpg",
      location: "Namibe",
      caption: "Deserto do Iona",
    },
    {
      image: "/images/hero-lobito.jpg",
      location: "Lobito",
      caption: "Benguela",
    },
  ],
};

export const DEFAULT_HOME_ABOUT: HomeAboutSettings = {
  eyebrow: "Quem somos",
  title: "Mais do que viagens,",
  highlight: "criamos experiências.",
  paragraphs: [
    "A Okwenda é uma agência de turismo sediada em Lubango, Huíla, criada para aproximar quem sonha viajar de quem sabe transformar esse sonho num plano real — aqui mesmo, em Angola.",
    "De Lubango ao Namibe, do Lobito ao Kalandula, tratamos do transporte, dos alojamentos, dos guias e de cada detalhe do itinerário. Em cada etapa, o compromisso é o mesmo: clareza, proximidade e tranquilidade para que só tenha de aproveitar a viagem.",
  ],
  image_primary: "/images/sobre-principal.jpg",
  image_secondary: "/images/sobre-secundaria.jpg",
  badge_value: "1",
  badge_label: "equipa dedicada a cada etapa da sua viagem",
  cta_label: "Conheça a Okwenda",
  cta_href: "/sobre",
};

export const DEFAULT_HOME_EXPERIENCE: HomeExperienceSettings = {
  slides: [
    {
      image: "/images/experiencia-lugares.jpg",
      eyebrow: "Lugares",
      location: "Lubango",
      title: "Há lugares que merecem ser",
      highlight: "descobertos.",
    },
    {
      image: "/images/experiencia-experiencias.jpg",
      eyebrow: "Experiências",
      location: "Namibe",
      title: "Há experiências que merecem ser",
      highlight: "vividas.",
    },
    {
      image: "/images/experiencia-memorias.jpg",
      eyebrow: "Memórias",
      location: "Benguela",
      title: "Há viagens que ficam",
      highlight: "para sempre.",
    },
  ],
};

export const DEFAULT_HOME_CTA: HomeCtaSettings = {
  eyebrow: "A sua próxima partida",
  title: "A sua próxima viagem",
  highlight: "começa aqui.",
  text: "Conte-nos aonde quer ir e com quem viaja. A Okwenda transforma o seu plano nacional num roteiro real, claro e sem surpresas.",
  button_label: "Solicitar proposta de viagem",
  button_href: "/orcamento",
  image: "/images/cta-viagem.jpg",
};

export const DEFAULT_PROMO: PromoSettings = {
  enabled: false,
  label: "Novidade",
  text: "Novos roteiros nacionais disponíveis. Fale connosco para saber mais.",
  link_label: "Falar com a equipa",
  link_href: "/contactos",
};

export const DEFAULT_SITE_CONTACT: SiteContactSettings = {
  phone: "+244947823260",
  phone_display: "+244 947 823 260",
  whatsapp: "244947823260",
  address: "Nossa Senhora do Monte",
  city: "Lubango, Huíla — Angola",
  hours: "Aberto 24 horas, todos os dias",
  map_url:
    "https://www.google.com/maps/place/Okwenda+-+Ag%C3%AAncia+de+Turismo,+Nossa+Senhora+do+Monte,+Lubango/data=!4m2!3m1!1s0x1ba34bdb477d9441:0x754967b3afc83414",
  map_embed_url:
    "https://www.google.com/maps?q=Okwenda%20-%20Ag%C3%AAncia%20de%20Turismo%2C%20Nossa%20Senhora%20do%20Monte%2C%20Lubango&z=15&output=embed",
  coordinates: { lat: -14.918614, lng: 13.532123 },
};

/** Deixe vazio o que não existir: não são apresentados ícones de redes sociais sem URL. */
export const DEFAULT_SITE_SOCIAL: SiteSocialSettings = {
  facebook: "",
  instagram: "",
  linkedin: "",
  tiktok: "",
  youtube: "",
  x: "",
};

export const DEFAULT_SEO: SeoSettings = {
  title: "Okwenda — Agência de Turismo em Lubango, Angola | Viagens nacionais",
  description:
    "A Okwenda é a sua agência de turismo em Lubango, Huíla. Roteiros nacionais, hotéis, transporte e guias para Lubango, Namibe, Lobito, Benguela e todo o país.",
  og_image: "/images/og-okwenda.jpg",
};

export const DEFAULT_SETTINGS: SiteSettings = {
  home_hero: DEFAULT_HOME_HERO,
  home_about: DEFAULT_HOME_ABOUT,
  home_experience: DEFAULT_HOME_EXPERIENCE,
  home_cta: DEFAULT_HOME_CTA,
  promo: DEFAULT_PROMO,
  site_contact: DEFAULT_SITE_CONTACT,
  site_social: DEFAULT_SITE_SOCIAL,
  seo: DEFAULT_SEO,
};

export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[];

export const SETTING_LABELS: Record<keyof SiteSettings, string> = {
  home_hero: "Hero",
  home_about: "Sobre nós",
  home_experience: "Experiência imersiva",
  home_cta: "CTA final",
  promo: "Promoção",
  site_contact: "Contactos",
  site_social: "Redes sociais",
  seo: "SEO",
};
