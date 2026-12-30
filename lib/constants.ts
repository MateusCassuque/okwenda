import type { LeadStatus, UserRole } from "@/types";

export const SITE_NAME = "Okwenda";
export const SITE_LEGAL_NAME = "Okwenda — Agência de Turismo";
export const SITE_TAGLINE = "Agência de Turismo";

/** Dados públicos da Okwenda (fonte: percurso público do Google Maps fornecido). */
export const COMPANY = {
  name: "Okwenda — Agência de Turismo",
  shortName: "Okwenda",
  phone: "+244947823260",
  phoneDisplay: "+244 947 823 260",
  whatsapp: "244947823260",
  address: "Nossa Senhora do Monte",
  city: "Lubango, Huíla — Angola",
  hours: "Aberto 24 horas, todos os dias",
  coordinates: { lat: -14.918614, lng: 13.532123 },
  mapUrl:
    "https://www.google.com/maps/place/Okwenda+-+Ag%C3%AAncia+de+Turismo,+Nossa+Senhora+do+Monte,+Lubango/data=!4m2!3m1!1s0x1ba34bdb477d9441:0x754967b3afc83414",
} as const;

export const NAV_LINKS = [
  { label: "Início", href: "/" },
  { label: "Sobre nós", href: "/sobre" },
  { label: "Destinos", href: "/destinos" },
  { label: "Serviços", href: "/servicos" },
  { label: "Contactos", href: "/contactos" },
] as const;

export const LEAD_STATUSES: {
  value: LeadStatus;
  label: string;
  description: string;
  hex: string;
  badgeClass: string;
  dotClass: string;
  columnClass: string;
}[] = [
  {
    value: "nova",
    label: "Nova",
    description: "Lead acabada de entrar",
    hex: "#0C6FE8",
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-600/20",
    dotClass: "bg-sky-500",
    columnClass: "border-sky-200 bg-sky-50/60",
  },
  {
    value: "contactada",
    label: "Contactada",
    description: "Primeiro contacto realizado",
    hex: "#0E9F9A",
    badgeClass: "bg-teal-50 text-teal-700 ring-teal-600/20",
    dotClass: "bg-teal-500",
    columnClass: "border-teal-200 bg-teal-50/60",
  },
  {
    value: "em_negociacao",
    label: "Em negociação",
    description: "Necessidades a ser levantadas",
    hex: "#E59A00",
    badgeClass: "bg-amber-50 text-amber-800 ring-amber-600/20",
    dotClass: "bg-amber-500",
    columnClass: "border-amber-200 bg-amber-50/60",
  },
  {
    value: "proposta_enviada",
    label: "Proposta enviada",
    description: "Orçamento apresentado ao cliente",
    hex: "#7C5CE6",
    badgeClass: "bg-violet-50 text-violet-700 ring-violet-600/20",
    dotClass: "bg-violet-500",
    columnClass: "border-violet-200 bg-violet-50/60",
  },
  {
    value: "convertida",
    label: "Convertida",
    description: "Viagem confirmada",
    hex: "#1B9A63",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dotClass: "bg-emerald-500",
    columnClass: "border-emerald-200 bg-emerald-50/60",
  },
  {
    value: "perdida",
    label: "Perdida",
    description: "Oportunidade encerrada",
    hex: "#C64545",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-600/20",
    dotClass: "bg-rose-500",
    columnClass: "border-rose-200 bg-rose-50/60",
  },
];

export const LEAD_STATUS_VALUES = LEAD_STATUSES.map((s) => s.value) as [
  LeadStatus,
  ...LeadStatus[],
];

export function getStatusMeta(status: LeadStatus) {
  return LEAD_STATUSES.find((s) => s.value === status) ?? LEAD_STATUSES[0];
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrador",
  agent: "Agente comercial",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  admin: "Acesso total: leads, conteúdos, configurações e utilizadores.",
  agent: "Consulta e gestão de leads, pipeline e notas internas.",
};

export const BUDGET_OPTIONS = [
  "Ainda não definido",
  "Até 500.000 Kz",
  "500.000 – 1.500.000 Kz",
  "1.500.000 – 3.000.000 Kz",
  "3.000.000 – 6.000.000 Kz",
  "Acima de 6.000.000 Kz",
] as const;

export const ORIGIN_COUNTRIES = [
  "Luanda",
  "Huíla",
  "Benguela",
  "Namibe",
  "Huambo",
  "Malanje",
  "Zaire",
  "Cunene",
  "Cuanza-Sul",
  "Cuanza-Norte",
  "Bié",
  "Cuando Cubango",
  "Lunda-Norte",
  "Lunda-Sul",
  "Bengo",
  "Cabinda",
  "Outro lugar",
] as const;

export const SERVICE_ICON_OPTIONS = [
  { value: "Plane", label: "Avião" },
  { value: "FileCheck2", label: "Documento" },
  { value: "Hotel", label: "Hotel" },
  { value: "Palmtree", label: "Roteiro / Praia" },
  { value: "Route", label: "Transporte" },
  { value: "Car", label: "Viatura" },
  { value: "BriefcaseBusiness", label: "Negócios" },
  { value: "FileText", label: "Documentação" },
  { value: "Globe2", label: "Nacional" },
  { value: "ShieldCheck", label: "Seguro" },
  { value: "Compass", label: "Guia / Descoberta" },
] as const;

export const DEFAULT_SERVICE_TYPES = [
  "Roteiros e pacotes nacionais",
  "Reservas de hotéis e alojamento",
  "Transporte e transfers",
  "Guias e experiências locais",
  "Passagens aéreas nacionais",
  "Viagens de negócios",
  "Seguros e assistência em viagem",
  "Outro serviço",
] as const;

export const WHATSAPP_DEFAULT_MESSAGE =
  "Olá, Okwenda! Gostaria de mais informações sobre viagens e roteiros nacionais.";

/** Mensagem de sucesso exigida para o formulário de orçamento (não alterar sem atualizar os testes). */
export const LEAD_SUCCESS_MESSAGE =
  "Obrigado por contactar a Okwenda! Recebemos o seu pedido. A nossa equipa entrará em contacto consigo brevemente.";

export function whatsappUrl(number: string, message?: string) {
  const clean = number.replace(/\D/g, "");
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${clean}${query}`;
}

export const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: "LayoutDashboard", exact: true },
  { label: "Leads", href: "/admin/leads", icon: "Users", exact: false },
  { label: "Pipeline", href: "/admin/pipeline", icon: "KanbanSquare", exact: false },
  { label: "Destinos", href: "/admin/destinos", icon: "MapPin", exact: false, adminOnly: true },
  { label: "Serviços", href: "/admin/servicos", icon: "Briefcase", exact: false, adminOnly: true },
  { label: "Testemunhos", href: "/admin/testemunhos", icon: "MessageSquareQuote", exact: false, adminOnly: true },
  { label: "Utilizadores", href: "/admin/utilizadores", icon: "UserCog", exact: false, adminOnly: true },
  { label: "Configurações", href: "/admin/configuracoes", icon: "Settings", exact: false, adminOnly: true },
] as const;
