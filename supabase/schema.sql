-- CAM-IPEN / Supabase initial schema
-- Paste this entire file into Supabase Dashboard > SQL Editor > New query, then Run.
-- Safe to run more than once: tables, policies, triggers, and seed equipment are idempotent.

create extension if not exists btree_gist;

do $$ begin
  create type public.account_role as enum ('user', 'admin');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.equipment_status_type as enum
    ('Disponível', 'Em manutenção', 'Temporariamente indisponível', 'Em instalação');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.booking_status as enum
    ('Pendente', 'Confirmado', 'Concluído', 'Rejeitado', 'Cancelado');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.announcement_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) >= 2),
  email text not null,
  phone text,
  institution text not null,
  department text,
  academic_category text not null default 'Não informado',
  supervisor_name text,
  role public.account_role not null default 'user',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists profiles_email_lower_key on public.profiles (lower(email));

create table if not exists public.equipment (
  id text primary key,
  slug text not null unique,
  name text not null,
  technique_code text not null,
  technique_name text not null,
  manufacturer text not null,
  model text not null,
  responsible_name text not null,
  short_description text not null,
  scientific_description text,
  specifications jsonb not null default '[]'::jsonb check (jsonb_typeof(specifications) = 'array'),
  applications text[] not null default '{}',
  sample_preparation text,
  usage_rules text,
  location_room text,
  image_url text,
  schematic_type text check (schematic_type is null or schematic_type in ('drx_xe','ldir','mev','met','xps')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.equipment_status (
  equipment_id text primary key references public.equipment(id) on delete cascade,
  status public.equipment_status_type not null default 'Disponível',
  operational_notice text,
  updated_at timestamptz not null default now()
);

create table if not exists public.availability_blocks (
  id uuid primary key default gen_random_uuid(),
  equipment_id text references public.equipment(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  reason text not null,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);
comment on column public.availability_blocks.equipment_id is
  'NULL blocks the whole facility; a value blocks one equipment.';

create sequence if not exists public.booking_code_seq start 105;
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique default
    ('CAM-' || extract(year from current_date)::int || '-' || lpad(nextval('public.booking_code_seq')::text, 4, '0')),
  equipment_id text not null references public.equipment(id),
  user_id uuid not null references public.profiles(id),
  requester_name text not null,
  requester_institution text not null,
  date date not null,
  start_time time not null,
  end_time time not null,
  duration_minutes integer generated always as
    ((extract(epoch from (end_time - start_time)) / 60)::integer) stored,
  project_or_objective text not null,
  supervisor_name text,
  sample_info text not null,
  observations text,
  status public.booking_status not null default 'Pendente',
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time),
  check (start_time >= time '08:00' and end_time <= time '17:00')
);
create index if not exists bookings_user_id_idx on public.bookings(user_id);
create index if not exists bookings_equipment_date_idx on public.bookings(equipment_id, date);
-- Prevent two active reservations for the same instrument from overlapping.
-- Exclusion constraints create a backing relation, so checking pg_constraint is
-- more reliable than catching duplicate_object when this script is rerun.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'bookings_no_active_overlap'
      and conrelid = 'public.bookings'::regclass
  ) then
    alter table public.bookings add constraint bookings_no_active_overlap
      exclude using gist (
        equipment_id with =,
        daterange(date, date, '[]') with &&,
        tsrange(date + start_time, date + end_time, '[)') with &&
      ) where (status in ('Pendente', 'Confirmado'));
  end if;
end $$;

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  message text not null,
  publication_date date not null default current_date,
  status public.announcement_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role_title text not null,
  biography text not null default '',
  email text,
  image_url text,
  lattes_url text,
  linkedin_url text,
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
drop trigger if exists equipment_set_updated_at on public.equipment;
create trigger equipment_set_updated_at before update on public.equipment
for each row execute function public.set_updated_at();
drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at before update on public.bookings
for each row execute function public.set_updated_at();
drop trigger if exists announcements_set_updated_at on public.announcements;
create trigger announcements_set_updated_at before update on public.announcements
for each row execute function public.set_updated_at();
drop trigger if exists team_members_set_updated_at on public.team_members;
create trigger team_members_set_updated_at before update on public.team_members
for each row execute function public.set_updated_at();

-- Creates a profile from metadata supplied by supabase.auth.signUp().
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles
    (id, full_name, email, phone, institution, department, academic_category, supervisor_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'institution'), ''), 'Não informado'),
    nullif(trim(new.raw_user_meta_data ->> 'department'), ''),
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'academic_category'), ''), 'Não informado'),
    nullif(trim(new.raw_user_meta_data ->> 'supervisor_name'), '')
  );
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- Repairs accounts created before the trigger existed. It can only create/read
-- the profile that belongs to the currently authenticated user.
create or replace function public.ensure_my_profile()
returns setof public.profiles
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.profiles
    (id, full_name, email, phone, institution, department, academic_category, supervisor_name)
  select
    u.id,
    coalesce(nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''), split_part(u.email, '@', 1)),
    u.email,
    nullif(trim(u.raw_user_meta_data ->> 'phone'), ''),
    coalesce(nullif(trim(u.raw_user_meta_data ->> 'institution'), ''), 'Não informado'),
    nullif(trim(u.raw_user_meta_data ->> 'department'), ''),
    coalesce(nullif(trim(u.raw_user_meta_data ->> 'academic_category'), ''), 'Não informado'),
    nullif(trim(u.raw_user_meta_data ->> 'supervisor_name'), '')
  from auth.users u
  where u.id = auth.uid()
  on conflict (id) do nothing;

  return query select p.* from public.profiles p where p.id = auth.uid();
end; $$;
revoke all on function public.ensure_my_profile() from public;
grant execute on function public.ensure_my_profile() to authenticated;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated, anon;

-- Privacy-safe calendar feed. It exposes only occupied times, never requester,
-- project, sample, or contact data.
create or replace function public.get_booking_slots()
returns table (
  id uuid,
  equipment_id text,
  date date,
  start_time time,
  end_time time,
  status public.booking_status
)
language sql stable security definer set search_path = '' as $$
  select b.id, b.equipment_id, b.date, b.start_time, b.end_time, b.status
  from public.bookings b
  where b.status in ('Pendente', 'Confirmado');
$$;
revoke all on function public.get_booking_slots() from public;
grant execute on function public.get_booking_slots() to anon, authenticated;

-- RLS controls rows; these triggers also protect privileged columns inside those rows.
create or replace function public.protect_profile_privileges()
returns trigger language plpgsql set search_path = '' as $$
begin
  if auth.uid() = old.id and not public.is_admin() then
    new.id := old.id;
    new.email := old.email;
    new.role := old.role;
    new.is_active := old.is_active;
    new.created_at := old.created_at;
  end if;
  return new;
end; $$;
drop trigger if exists profiles_protect_privileges on public.profiles;
create trigger profiles_protect_privileges before update on public.profiles
for each row execute function public.protect_profile_privileges();

create or replace function public.protect_user_booking_update()
returns trigger language plpgsql set search_path = '' as $$
begin
  if not public.is_admin() then
    if new.status <> 'Cancelado' or old.status not in ('Pendente', 'Confirmado') then
      raise exception 'Usuários somente podem cancelar reservas ativas';
    end if;
    new.id := old.id;
    new.booking_code := old.booking_code;
    new.equipment_id := old.equipment_id;
    new.user_id := old.user_id;
    new.requester_name := old.requester_name;
    new.requester_institution := old.requester_institution;
    new.date := old.date;
    new.start_time := old.start_time;
    new.end_time := old.end_time;
    new.project_or_objective := old.project_or_objective;
    new.supervisor_name := old.supervisor_name;
    new.sample_info := old.sample_info;
    new.observations := old.observations;
    new.admin_notes := old.admin_notes;
    new.created_at := old.created_at;
  end if;
  return new;
end; $$;
drop trigger if exists bookings_protect_user_update on public.bookings;
create trigger bookings_protect_user_update before update on public.bookings
for each row execute function public.protect_user_booking_update();

alter table public.profiles enable row level security;
alter table public.equipment enable row level security;
alter table public.equipment_status enable row level security;
alter table public.availability_blocks enable row level security;
alter table public.bookings enable row level security;
alter table public.announcements enable row level security;
alter table public.team_members enable row level security;

-- PostgreSQL privileges are required in addition to RLS policies. Tables made
-- directly in the SQL Editor do not always inherit the Dashboard's API grants.
grant usage on schema public to anon, authenticated;

grant select on table public.equipment to anon, authenticated;
grant select on table public.equipment_status to anon, authenticated;
grant select on table public.availability_blocks to anon, authenticated;
grant select on table public.announcements to anon, authenticated;
grant select on table public.team_members to anon, authenticated;

grant select, update on table public.profiles to authenticated;
grant insert, update, delete on table public.equipment to authenticated;
grant insert, update, delete on table public.equipment_status to authenticated;
grant insert, update, delete on table public.availability_blocks to authenticated;
grant select, insert, update, delete on table public.bookings to authenticated;
grant insert, update, delete on table public.announcements to authenticated;
grant insert, update, delete on table public.team_members to authenticated;
grant usage, select on sequence public.booking_code_seq to authenticated;

-- Recreate policies so this script remains repeatable.
do $$ declare p record; begin
  for p in select schemaname, tablename, policyname from pg_policies
    where schemaname = 'public' and tablename in
      ('profiles','equipment','equipment_status','availability_blocks','bookings','announcements','team_members')
  loop execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename); end loop;
end $$;

create policy profiles_select_self_or_admin on public.profiles for select to authenticated
using (id = auth.uid() or public.is_admin());
create policy profiles_update_self_or_admin on public.profiles for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

create policy equipment_public_read on public.equipment for select to anon, authenticated using (true);
create policy equipment_admin_all on public.equipment for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy equipment_status_public_read on public.equipment_status for select to anon, authenticated using (true);
create policy equipment_status_admin_all on public.equipment_status for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Public calendar can see occupied times. Personal/project data remains in bookings and is private.
create policy blocks_public_read on public.availability_blocks for select to anon, authenticated using (true);
create policy blocks_admin_all on public.availability_blocks for all to authenticated
using (public.is_admin()) with check (public.is_admin());

create policy bookings_select_own_or_admin on public.bookings for select to authenticated
using (user_id = auth.uid() or public.is_admin());
create policy bookings_insert_own on public.bookings for insert to authenticated
with check (user_id = auth.uid() and status = 'Pendente');
create policy bookings_insert_admin on public.bookings for insert to authenticated
with check (public.is_admin());
create policy bookings_update_own_or_admin on public.bookings for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());
create policy bookings_delete_admin on public.bookings for delete to authenticated using (public.is_admin());

create policy announcements_public_read on public.announcements for select to anon, authenticated
using (status = 'published' or public.is_admin());
create policy announcements_admin_all on public.announcements for all to authenticated
using (public.is_admin()) with check (public.is_admin());
create policy team_members_public_read on public.team_members for select to anon, authenticated
using (is_published or public.is_admin());
create policy team_members_admin_all on public.team_members for all to authenticated
using (public.is_admin()) with check (public.is_admin());

-- Stable catalog records used by the current application.
insert into public.equipment
  (id, slug, name, technique_code, technique_name, manufacturer, model, responsible_name, short_description, schematic_type)
values
  ('eq-mev-jeol','mev-jeol-jsm-it700hr','MEV — JEOL','MEV','Microscopia Eletrônica de Varredura','JEOL','JSM-IT700HR','A confirmar','Microscópio eletrônico de varredura com fonte Schottky FEG, resolução de 1 nm e detectores SE, BSE, STEM e EDS.','mev'),
  ('eq-mev-thermo','mev-thermo-fisher-phenom-pharos-g2','MEV — Thermo Fisher','MEV','Microscopia Eletrônica de Varredura','Thermo Fisher Scientific','Phenom Pharos G2','A confirmar','Microscópio eletrônico de varredura FEG com ampliação de até 2.000.000×, estágio motorizado XY e detecção elementar.','mev'),
  ('eq-drx-smartlab','drx-rigaku-smartlab-se','DRX — SmartLab SE','DRX','Difração de Raios X','Rigaku','SmartLab SE','Dr. Wellington Alves','Difratômetro de raios X em geometria Bragg-Brentano, radiação Cu Kα e detector D/teX Ultra 250.','drx_xe'),
  ('eq-drx-xe','drx-xe','DRX — XE','DRX','Difração de Raios X','A confirmar','A confirmar','A confirmar','Sistema de Difração de Raios X (DRX XE). Especificações técnicas a confirmar.','drx_xe'),
  ('eq-met','met-microscopia-eletronica-transmissao','MET','MET','Microscopia Eletrônica de Transmissão','A confirmar','A confirmar','A confirmar','Sistema de Microscopia Eletrônica de Transmissão (MET). Especificações técnicas a confirmar.','met'),
  ('eq-xps','xps-espectroscopia-fotoeletrons','XPS','XPS','Espectroscopia de Fotoelétrons Excitados por Raios X','A confirmar','A confirmar','A confirmar','Sistema de Espectroscopia de Fotoelétrons Excitados por Raios X (XPS). Especificações técnicas a confirmar.','xps'),
  ('eq-ldir','ldir-imagem-quimica-infravermelho','LDIR','LDIR','Imagem Química por Infravermelho','A confirmar','A confirmar','A confirmar','Sistema de Imagem Química por Infravermelho (LDIR). Especificações técnicas a confirmar.','ldir')
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, technique_code = excluded.technique_code,
  technique_name = excluded.technique_name, manufacturer = excluded.manufacturer,
  model = excluded.model, responsible_name = excluded.responsible_name,
  short_description = excluded.short_description, schematic_type = excluded.schematic_type;

insert into public.equipment_status (equipment_id, status, operational_notice)
values
  ('eq-mev-jeol','Disponível',null), ('eq-mev-thermo','Disponível',null),
  ('eq-drx-smartlab','Disponível',null),
  ('eq-drx-xe','Em instalação','Especificações técnicas e agenda em confirmação.'),
  ('eq-met','Em manutenção','Manutenção técnica em andamento.'),
  ('eq-xps','Em instalação','Instrumento em etapa de instalação.'),
  ('eq-ldir','Temporariamente indisponível','Disponibilidade temporariamente suspensa.')
on conflict (equipment_id) do nothing;

-- Full catalog content previously bundled in the browser demo. Keeping it here
-- makes Supabase the single source of truth for public and administrative pages.
update public.equipment set
  scientific_description = 'Sistema de microscopia eletrônica de varredura de alta resolução equipado com canhão de emissão de campo Schottky (FEG), operando de 0,5 a 30 kV com corrente máxima de 300 nA. Possui detectores SE, BSE, STEM e EDS integrados ao software SMILE VIEW Lab.',
  specifications = '[{"label":"Fabricante","value":"JEOL"},{"label":"Modelo","value":"JSM-IT700HR"},{"label":"Fonte de elétrons","value":"Schottky FEG"},{"label":"Tensão de aceleração","value":"0,5–30 kV"},{"label":"Resolução","value":"1 nm"},{"label":"Detectores","value":"SE, BSE, STEM e EDS"},{"label":"Corrente máxima","value":"300 nA"},{"label":"Software","value":"SMILE VIEW Lab"},{"label":"Duração padrão da sessão","value":"2 horas"}]'::jsonb,
  applications = array['Caracterização morfológica de nanomateriais e superfícies','Microanálise elementar pontual e mapeamento por EDS','Imageamento de materiais sensíveis em baixa tensão de aceleração'],
  sample_preparation = 'Amostras devem estar secas, livres de solventes voláteis e compatíveis com alto vácuo. Amostras não condutoras podem exigir recobrimento condutor prévio.',
  usage_rules = 'Sessões padrão de 2 horas. Limite semanal de 4 sessões por usuário e limite mensal de 8 sessões por orientador responsável.',
  location_room = 'Laboratório de Microscopia — CAM/IPEN',
  image_url = 'https://www.jeol.com/products/assets/images/JSM-IT700HR_en.png'
where id = 'eq-mev-jeol';

update public.equipment set
  scientific_description = 'Equipamento de microscopia eletrônica de varredura com fonte FEG, tensão de aceleração de 1 a 20 kV e ampliação de até 2.000.000×. Inclui detectores SE, BSE e EDS (B a Cf), estágio motorizado XY e software Elemental Mapping.',
  specifications = '[{"label":"Fabricante","value":"Thermo Fisher Scientific"},{"label":"Modelo","value":"Phenom Pharos G2"},{"label":"Fonte de elétrons","value":"FEG"},{"label":"Tensão de aceleração","value":"1–20 kV"},{"label":"Ampliação","value":"até 2.000.000×"},{"label":"Detectores","value":"SE, BSE e EDS"},{"label":"Detecção elementar","value":"B a Cf"},{"label":"Estágio","value":"Estágio motorizado XY"},{"label":"Software","value":"Elemental Mapping"},{"label":"Duração padrão da sessão","value":"2 horas"}]'::jsonb,
  applications = array['Inspeção rápida de microestruturas, pós e partículas','Mapeamento elementar em amostras metalúrgicas e cerâmicas'],
  sample_preparation = 'Amostras fixadas em porta-amostras padrão com fita de carbono condutora, secas e desengorduradas.',
  usage_rules = 'Sessões padrão de 2 horas. Limite semanal de 4 sessões por usuário e limite mensal de 8 sessões por orientador responsável.',
  location_room = 'Laboratório de Microscopia — CAM/IPEN',
  image_url = 'https://www.thermofisher.com/content/dam/tfsite/images/storefront/electron-microscopy/products/phenom-pharos/Phenom-Pharos-Product-Image-1024x576.png'
where id = 'eq-mev-thermo';

update public.equipment set
  scientific_description = 'Difratômetro de raios X Rigaku SmartLab SE configurado em geometria Bragg-Brentano, com intervalo angular de 2–140° (2θ), radiação Cu Kα (1,5418 Å) e detector D/teX Ultra 250. Operado via SmartLab Studio II, com suporte à análise quantitativa pelo método de Rietveld.',
  specifications = '[{"label":"Fabricante","value":"Rigaku"},{"label":"Modelo","value":"SmartLab SE"},{"label":"Geometria","value":"Bragg-Brentano"},{"label":"Intervalo angular","value":"2–140° (2θ)"},{"label":"Radiação","value":"Cu Kα, 1,5418 Å"},{"label":"Detector","value":"D/teX Ultra 250"},{"label":"Software","value":"SmartLab Studio II"},{"label":"Análise quantitativa","value":"Método de Rietveld"},{"label":"Duração padrão da sessão","value":"4 horas"}]'::jsonb,
  applications = array['Identificação qualitativa e quantitativa de fases cristalinas','Refinamento estrutural pelo método de Rietveld'],
  sample_preparation = 'Amostras em pó devem estar finamente maceradas; amostras sólidas devem apresentar superfície plana compatível com o porta-amostras.',
  usage_rules = 'Sessões padrão de 4 horas. Limite semanal de 2 sessões por usuário e limite mensal de 2 sessões por orientador responsável.',
  location_room = 'Laboratório de Difração de Raios X — CAM/IPEN',
  image_url = 'https://rigaku.com/hs-fs/hubfs/2024%20Rigaku%20Global%20Site/Products/X-ray%20diffraction%20and%20Scattering/XRD/SmartLab%20SE/SmartLab%20SE%20highly%20versatile%20multipurpose%20X-ray%20diffractometer%20%28doors%20closed%29.jpg'
where id = 'eq-drx-smartlab';

update public.equipment set image_url = '/src/assets/images/equip_met_tem_1796323199524.jpg' where id = 'eq-met';
update public.equipment set image_url = '/src/assets/images/equip_xps_vacuum_1796323200097.jpg' where id = 'eq-xps';

insert into public.announcements (title, message, publication_date, status)
select
  'Limites de agendamento para MEV e DRX',
  'Consulte as normas de utilização antes de submeter novas solicitações: sessões de 2 horas para MEV e 4 horas para DRX, sujeitas à avaliação técnica.',
  current_date,
  'published'
where not exists (
  select 1 from public.announcements where title = 'Limites de agendamento para MEV e DRX'
);

insert into public.team_members
  (full_name, role_title, biography, email, image_url, lattes_url, linkedin_url, display_order)
select * from (values
  ('Dr. Wellington Alves', 'Gerente da Central de Análises', 'Graduado em Química pela UNESP e Doutor em Nanociências e Materiais Avançados pela UFABC. Especialista na síntese e caracterização de nanomateriais e em técnicas de microscopia, espectroscopia e difração de raios X.', 'wellington.santos@ipen.br', null, 'http://lattes.cnpq.br/2969812983042698', 'https://www.linkedin.com/in/wellington-alves-739a0855/', 1),
  ('Joel de Moura Cipriano', 'Técnico da Central de Análises', 'Técnico e Tecnólogo em Mecânica de Precisão pelo SENAI Suíço-Brasileiro. Opera o Microscópio Eletrônico de Varredura JEOL e o Difratômetro de Raios X Rigaku.', null, null, 'http://lattes.cnpq.br/1944479573728642', 'https://www.linkedin.com/in/joel-cipriano-44bab8156/', 2),
  ('Francisco Pereira Arruda Junior', 'Técnico da Central de Análises', 'Graduado em Tecnologia em Mecânica de Precisão pela Faculdade SENAI Suíço-Brasileira. Opera os microscópios eletrônicos de varredura Thermo Scientific e JEOL e o difratômetro Rigaku.', null, null, 'http://lattes.cnpq.br/5042328737433733', 'http://www.linkedin.com/in/francisco-pereira-arruda-junior-09a327264', 3),
  ('Marcos Nogueira dos Santos', 'Técnico da Central de Análises', 'Técnico em Mecânica de Precisão pela Escola SENAI Suíço-Brasileira. Opera equipamentos de microscopia eletrônica de varredura e difração de raios X Rigaku.', null, null, 'http://lattes.cnpq.br/3689007893202261', null, 4)
) as seed(full_name, role_title, biography, email, image_url, lattes_url, linkedin_url, display_order)
where not exists (select 1 from public.team_members);

-- After your own account is created and email-confirmed, promote it once with:
-- update public.profiles set role = 'admin' where email = 'SEU_EMAIL@EXEMPLO.COM';
