-- ============================================================================
-- Okwenda — Agência de Turismo
-- 0001_init.sql — Esquema, funções de autorização (RBAC), RLS, triggers e Storage
-- ============================================================================
-- Modelo de segurança (resumo):
--   • anon            → só pode INSERIR leads (status forçado a 'nova', sem responsável)
--                       e LER conteúdos publicados (destinos, serviços, testemunhos) e settings.
--   • authenticated    → se tiver perfil em public.profiles (equipa):
--                         - lê/actualiza leads, cria notas e histórico;
--                         - lê destinos/serviços/testemunhos (incluindo rascunhos) e settings.
--                       se for administrador (profiles.role = 'admin'):
--                         - elimina leads, gere conteúdos, settings e utilizadores.
--   • service_role     → apenas no servidor (criar utilizadores, upload de imagens); ignora RLS.
-- ============================================================================

create extension if not exists "pgcrypto" with schema extensions;

-- ----------------------------------------------------------------------------
-- 1. Tabelas
-- ----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role text not null default 'agent' check (role in ('admin', 'agent')),
  created_at timestamptz not null default now()
);

comment on table public.profiles is 'Perfis da equipa Okwenda. role=admin tem acesso total; role=agent gere leads e pipeline.';

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 7 and 24),
  email text not null check (char_length(email) between 5 and 160),
  destination text not null check (char_length(destination) between 2 and 120),
  origin_country text not null check (char_length(origin_country) between 2 and 80),
  travel_date date,
  passengers integer not null default 1 check (passengers between 1 and 30),
  service_type text not null check (char_length(service_type) between 2 and 120),
  budget text,
  observations text check (observations is null or char_length(observations) <= 1500),
  status text not null default 'nova'
    check (status in ('nova', 'contactada', 'em_negociacao', 'proposta_enviada', 'convertida', 'perdida')),
  assigned_to uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_created_at on public.leads (created_at desc);
create index if not exists idx_leads_status on public.leads (status);
create index if not exists idx_leads_assigned_to on public.leads (assigned_to);

create table if not exists public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  note text not null check (char_length(note) between 2 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists idx_lead_notes_lead_id on public.lead_notes (lead_id, created_at desc);

create table if not exists public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  type text not null check (type in ('created', 'status_changed', 'assigned', 'updated', 'note_added')),
  description text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_lead_activities_lead_id on public.lead_activities (lead_id, created_at desc);

create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  country text not null check (char_length(country) between 2 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null check (char_length(description) between 20 and 1500),
  image_url text not null check (char_length(image_url) between 1 and 600),
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0 check (sort_order between 0 and 999),
  created_at timestamptz not null default now()
);

create index if not exists idx_destinations_published on public.destinations (published, sort_order);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 100),
  description text not null check (char_length(description) between 20 and 1200),
  image_url text not null check (char_length(image_url) between 1 and 600),
  icon text not null default 'Globe2',
  published boolean not null default true,
  sort_order integer not null default 0 check (sort_order between 0 and 999),
  created_at timestamptz not null default now()
);

create index if not exists idx_services_published on public.services (published, sort_order);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) between 2 and 90),
  testimonial text not null check (char_length(testimonial) between 20 and 1200),
  rating integer not null default 5 check (rating between 1 and 5),
  image_url text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_testimonials_published on public.testimonials (published, created_at desc);

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 2. Funções auxiliares (SECURITY DEFINER para evitar recursão nas políticas)
-- ----------------------------------------------------------------------------

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid()
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
  );
$$;

revoke all on function public.is_staff() from public;
revoke all on function public.is_admin() from public;
grant execute on function public.is_staff() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 3. Triggers
-- ----------------------------------------------------------------------------

-- 3.1 Cria o perfil automaticamente quando nasce um utilizador em auth.users.
--     O perfil nasce SEMPRE como 'agent': nunca confiamos em metadata enviada
--     pelo cliente para atribuir privilégios de administrador.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role, created_at)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    coalesce(new.email, ''),
    'agent',
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3.2 Regista automaticamente a criação da lead no histórico.
--     (No modo local o registo é feito pela aplicação; no Supabase é o trigger
--      que garante o registo mesmo quando a inserção vem do formulário público.)
create or replace function public.log_lead_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.lead_activities (lead_id, user_id, type, description, created_at)
  values (
    new.id,
    null,
    'created',
    'Lead recebida através do formulário público do site.',
    new.created_at
  );
  return new;
end;
$$;

drop trigger if exists on_lead_created on public.leads;
create trigger on_lead_created
  after insert on public.leads
  for each row execute function public.log_lead_created();

-- 3.3 Mantém updated_at coerente em leads.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_lead_updated on public.leads;
create trigger on_lead_updated
  before update on public.leads
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Privilégios (GRANTs)
-- ----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated, service_role;

revoke all on table public.profiles from anon, authenticated;
revoke all on table public.leads from anon, authenticated;
revoke all on table public.lead_notes from anon, authenticated;
revoke all on table public.lead_activities from anon, authenticated;
revoke all on table public.destinations from anon, authenticated;
revoke all on table public.services from anon, authenticated;
revoke all on table public.testimonials from anon, authenticated;
revoke all on table public.site_settings from anon, authenticated;

-- Equipa autenticada
grant select, update on table public.profiles to authenticated;
grant select, update, delete on table public.leads to authenticated;
grant select, insert, delete on table public.lead_notes to authenticated;
grant select, insert on table public.lead_activities to authenticated;
grant select on table public.destinations to authenticated;
grant select on table public.services to authenticated;
grant select on table public.testimonials to authenticated;
grant select on table public.site_settings to authenticated;

-- Público (website): leitura de conteúdos e inserção de leads apenas nas
-- colunas do formulário. status, assigned_to e timestamps ficam com os defaults.
grant select on table public.destinations to anon;
grant select on table public.services to anon;
grant select on table public.testimonials to anon;
grant select on table public.site_settings to anon;

grant insert (
  id, full_name, phone, email, destination, origin_country,
  travel_date, passengers, service_type, budget, observations
) on table public.leads to anon, authenticated;

-- Escritas de conteúdo e utilizadores são feitas por administradores
-- autenticados (painel) e pela service_role no servidor.
grant insert, update, delete on table public.destinations to authenticated;
grant insert, update, delete on table public.services to authenticated;
grant insert, update, delete on table public.testimonials to authenticated;
grant insert, update, delete on table public.site_settings to authenticated;
grant insert, delete on table public.profiles to authenticated;
grant insert on table public.lead_activities to authenticated;

-- service_role (usado apenas no servidor: criar utilizadores, upload, etc.)
grant all on table public.profiles to service_role;
grant all on table public.leads to service_role;
grant all on table public.lead_notes to service_role;
grant all on table public.lead_activities to service_role;
grant all on table public.destinations to service_role;
grant all on table public.services to service_role;
grant all on table public.testimonials to service_role;
grant all on table public.site_settings to service_role;

-- ----------------------------------------------------------------------------
-- 5. Row Level Security
-- ----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.lead_notes enable row level security;
alter table public.lead_activities enable row level security;
alter table public.destinations enable row level security;
alter table public.services enable row level security;
alter table public.testimonials enable row level security;
alter table public.site_settings enable row level security;

-- 5.1 profiles ---------------------------------------------------------------
drop policy if exists "profiles_select_staff" on public.profiles;
create policy "profiles_select_staff" on public.profiles
  for select to authenticated
  using (public.is_staff());

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin" on public.profiles
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- 5.2 leads ------------------------------------------------------------------
drop policy if exists "leads_public_insert" on public.leads;
create policy "leads_public_insert" on public.leads
  for insert to anon, authenticated
  with check (status = 'nova' and assigned_to is null);

drop policy if exists "leads_select_staff" on public.leads;
create policy "leads_select_staff" on public.leads
  for select to authenticated
  using (public.is_staff());

drop policy if exists "leads_update_staff" on public.leads;
create policy "leads_update_staff" on public.leads
  for update to authenticated
  using (public.is_staff())
  with check (public.is_staff());

drop policy if exists "leads_delete_admin" on public.leads;
create policy "leads_delete_admin" on public.leads
  for delete to authenticated
  using (public.is_admin());

-- 5.3 lead_notes -------------------------------------------------------------
drop policy if exists "lead_notes_select_staff" on public.lead_notes;
create policy "lead_notes_select_staff" on public.lead_notes
  for select to authenticated
  using (public.is_staff());

drop policy if exists "lead_notes_insert_staff" on public.lead_notes;
create policy "lead_notes_insert_staff" on public.lead_notes
  for insert to authenticated
  with check (public.is_staff() and user_id = auth.uid());

drop policy if exists "lead_notes_delete_admin" on public.lead_notes;
create policy "lead_notes_delete_admin" on public.lead_notes
  for delete to authenticated
  using (public.is_admin());

-- 5.4 lead_activities --------------------------------------------------------
drop policy if exists "lead_activities_select_staff" on public.lead_activities;
create policy "lead_activities_select_staff" on public.lead_activities
  for select to authenticated
  using (public.is_staff());

drop policy if exists "lead_activities_insert_staff" on public.lead_activities;
create policy "lead_activities_insert_staff" on public.lead_activities
  for insert to authenticated
  with check (public.is_staff() and user_id = auth.uid());

-- 5.5 destinations -----------------------------------------------------------
drop policy if exists "destinations_select_public_or_staff" on public.destinations;
create policy "destinations_select_public_or_staff" on public.destinations
  for select to anon, authenticated
  using (published = true or public.is_staff());

drop policy if exists "destinations_insert_admin" on public.destinations;
create policy "destinations_insert_admin" on public.destinations
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "destinations_update_admin" on public.destinations;
create policy "destinations_update_admin" on public.destinations
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "destinations_delete_admin" on public.destinations;
create policy "destinations_delete_admin" on public.destinations
  for delete to authenticated
  using (public.is_admin());

-- 5.6 services ---------------------------------------------------------------
drop policy if exists "services_select_public_or_staff" on public.services;
create policy "services_select_public_or_staff" on public.services
  for select to anon, authenticated
  using (published = true or public.is_staff());

drop policy if exists "services_insert_admin" on public.services;
create policy "services_insert_admin" on public.services
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "services_update_admin" on public.services;
create policy "services_update_admin" on public.services
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "services_delete_admin" on public.services;
create policy "services_delete_admin" on public.services
  for delete to authenticated
  using (public.is_admin());

-- 5.7 testimonials -----------------------------------------------------------
drop policy if exists "testimonials_select_public_or_staff" on public.testimonials;
create policy "testimonials_select_public_or_staff" on public.testimonials
  for select to anon, authenticated
  using (published = true or public.is_staff());

drop policy if exists "testimonials_insert_admin" on public.testimonials;
create policy "testimonials_insert_admin" on public.testimonials
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "testimonials_update_admin" on public.testimonials;
create policy "testimonials_update_admin" on public.testimonials
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "testimonials_delete_admin" on public.testimonials;
create policy "testimonials_delete_admin" on public.testimonials
  for delete to authenticated
  using (public.is_admin());

-- 5.8 site_settings ----------------------------------------------------------
drop policy if exists "site_settings_select_all" on public.site_settings;
create policy "site_settings_select_all" on public.site_settings
  for select to anon, authenticated
  using (true);

drop policy if exists "site_settings_insert_admin" on public.site_settings;
create policy "site_settings_insert_admin" on public.site_settings
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "site_settings_update_admin" on public.site_settings;
create policy "site_settings_update_admin" on public.site_settings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "site_settings_delete_admin" on public.site_settings;
create policy "site_settings_delete_admin" on public.site_settings
  for delete to authenticated
  using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Storage: bucket público "media" para imagens carregadas no painel
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  6291456,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Leitura pública das imagens do bucket "media"
drop policy if exists "media_public_read" on storage.objects;
create policy "media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'media');

-- Administradores autenticados podem gerir objetos do bucket "media"
drop policy if exists "media_admin_insert" on storage.objects;
create policy "media_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_update" on storage.objects;
create policy "media_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

drop policy if exists "media_admin_delete" on storage.objects;
create policy "media_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
