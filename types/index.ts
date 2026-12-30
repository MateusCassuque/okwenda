export type UserRole = "admin" | "agent";

export type LeadStatus =
  | "nova"
  | "contactada"
  | "em_negociacao"
  | "proposta_enviada"
  | "convertida"
  | "perdida";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface Lead {
  id: string;
  full_name: string;
  phone: string;
  email: string;
  destination: string;
  origin_country: string;
  travel_date: string | null;
  passengers: number;
  service_type: string;
  budget: string | null;
  observations: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadWithAssignee extends Lead {
  assignee?: Pick<Profile, "id" | "full_name" | "email"> | null;
}

export interface LeadNote {
  id: string;
  lead_id: string;
  user_id: string;
  note: string;
  created_at: string;
  author?: Pick<Profile, "id" | "full_name" | "email" | "role"> | null;
}

export type LeadActivityType =
  | "created"
  | "status_changed"
  | "assigned"
  | "updated"
  | "note_added";

export interface LeadActivity {
  id: string;
  lead_id: string;
  user_id: string | null;
  type: LeadActivityType;
  description: string;
  created_at: string;
  author?: Pick<Profile, "id" | "full_name" | "email"> | null;
}

export interface Destination {
  id: string;
  name: string;
  country: string;
  slug: string;
  description: string;
  image_url: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  image_url: string;
  icon: string;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  testimonial: string;
  rating: number;
  image_url: string | null;
  published: boolean;
  created_at: string;
}

export interface SiteSetting {
  id: string;
  setting_key: string;
  setting_value: unknown;
  updated_at: string;
}

export interface HeroSlide {
  image: string;
  location: string;
  caption: string;
}

export interface HomeHeroSettings {
  eyebrow: string;
  title: string;
  highlight: string;
  subtitle: string;
  primary_cta_label: string;
  primary_cta_href: string;
  secondary_cta_label: string;
  secondary_cta_href: string;
  slides: HeroSlide[];
}

export interface HomeAboutSettings {
  eyebrow: string;
  title: string;
  highlight: string;
  paragraphs: string[];
  image_primary: string;
  image_secondary: string;
  badge_value: string;
  badge_label: string;
  cta_label: string;
  cta_href: string;
}

export interface ExperienceSlide {
  image: string;
  eyebrow: string;
  location: string;
  title: string;
  highlight: string;
}

export interface HomeExperienceSettings {
  slides: ExperienceSlide[];
}

export interface HomeCtaSettings {
  eyebrow: string;
  title: string;
  highlight: string;
  text: string;
  button_label: string;
  button_href: string;
  image: string;
}

export interface PromoSettings {
  enabled: boolean;
  label: string;
  text: string;
  link_label: string;
  link_href: string;
}

export interface SiteContactSettings {
  phone: string;
  phone_display: string;
  whatsapp: string;
  address: string;
  city: string;
  hours: string;
  map_url: string;
  map_embed_url: string;
  coordinates: { lat: number; lng: number };
}

export interface SiteSocialSettings {
  facebook: string;
  instagram: string;
  linkedin: string;
  tiktok: string;
  youtube: string;
  x: string;
}

export interface SeoSettings {
  title: string;
  description: string;
  og_image: string;
}

export interface SiteSettings {
  home_hero: HomeHeroSettings;
  home_about: HomeAboutSettings;
  home_experience: HomeExperienceSettings;
  home_cta: HomeCtaSettings;
  promo: PromoSettings;
  site_contact: SiteContactSettings;
  site_social: SiteSocialSettings;
  seo: SeoSettings;
}

export type SettingKey = keyof SiteSettings;

export interface LeadInput {
  full_name: string;
  phone: string;
  email: string;
  destination: string;
  origin_country: string;
  travel_date: string;
  passengers: number;
  service_type: string;
  budget?: string | null;
  observations?: string | null;
}

/** Campos editáveis de uma lead no painel (validados por `leadUpdateSchema`). */
export type LeadUpdateInput = Partial<Omit<LeadInput, "travel_date" | "budget" | "observations">> & {
  status?: LeadStatus;
  assigned_to?: string | null;
  travel_date?: string | null;
  budget?: string | null;
  observations?: string | null;
};

export interface LeadListFilters {
  search?: string;
  status?: LeadStatus | "all";
  destination?: string;
  period?: "all" | "today" | "7d" | "30d";
  date_from?: string;
  date_to?: string;
  sort?: "newest" | "oldest" | "name_asc" | "name_desc" | "travel_date";
  page?: number;
  limit?: number;
}

export interface LeadListResult {
  data: LeadWithAssignee[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  total: number;
  novas: number;
  emAtendimento: number;
  convertidas: number;
  perdidas: number;
  hoje: number;
  ultimos7: number;
  byStatus: { status: LeadStatus; label: string; count: number }[];
  byDestination: { destination: string; count: number }[];
  daily: { date: string; label: string; count: number; convertidas: number }[];
  recent: LeadWithAssignee[];
  conversionRate: number;
}

export interface LeadDetail {
  lead: LeadWithAssignee;
  notes: LeadNote[];
  activities: LeadActivity[];
}

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message?: string;
  data?: T;
  fieldErrors?: Record<string, string>;
}
