-- TURISMAP · 0001 · Esquema base
-- Ejecutar en el SQL Editor de Supabase o con la CLI (supabase db push).

create type public.publication_status as enum ('draft', 'published', 'archived');
create type public.verification_status as enum ('pending', 'verified');
create type public.admin_role as enum ('admin', 'editor');

-- Mantiene updated_at al día
create function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------------------------------------------------------------- ciudades
create table public.cities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  center_lat double precision not null check (center_lat between -90 and 90),
  center_lng double precision not null check (center_lng between -180 and 180),
  default_zoom smallint not null default 12 check (default_zoom between 1 and 20),
  is_active boolean not null default true
);

-- -------------------------------------------------------------- categorías
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  icon text not null,
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.category_translations (
  category_id uuid not null references public.categories (id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2}$'),
  name text not null check (length(trim(name)) > 0),
  primary key (category_id, locale)
);

-- ---------------------------------------------------------- establecimientos
create table public.establishments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  -- Nulos permitidos: un borrador puede existir sin datos confirmados
  category_id uuid references public.categories (id) on delete restrict,
  city_id uuid references public.cities (id) on delete restrict,
  address text,
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  opening_hours jsonb,
  whatsapp text check (whatsapp is null or whatsapp ~ '^\+?[0-9 ]{7,20}$'),
  facebook_url text check (facebook_url is null or facebook_url ~* '^https://'),
  instagram_url text check (instagram_url is null or instagram_url ~* '^https://'),
  google_maps_url text check (google_maps_url is null or google_maps_url ~* '^https://'),
  publication_status public.publication_status not null default 'draft',
  verification_status public.verification_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coords_together check ((latitude is null) = (longitude is null))
);

create index establishments_status_idx on public.establishments (publication_status);
create index establishments_category_idx on public.establishments (category_id);
create index establishments_city_idx on public.establishments (city_id);

create trigger establishments_updated_at before update on public.establishments
  for each row execute function public.set_updated_at();

create table public.establishment_translations (
  establishment_id uuid not null references public.establishments (id) on delete cascade,
  locale text not null check (locale ~ '^[a-z]{2}$'),
  description text not null default '',
  primary key (establishment_id, locale)
);

create table public.establishment_images (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments (id) on delete cascade,
  storage_path text not null,
  display_order integer not null default 0,
  is_primary boolean not null default false,
  alt_es text,
  alt_en text,
  credit text
);

create index establishment_images_order_idx on public.establishment_images (establishment_id, display_order);
create unique index establishment_images_one_primary on public.establishment_images (establishment_id) where is_primary;

-- Notas internas de verificación: nunca visibles al público
create table public.verification_notes (
  establishment_id uuid primary key references public.establishments (id) on delete cascade,
  note text not null,
  updated_at timestamptz not null default now()
);

create trigger verification_notes_updated_at before update on public.verification_notes
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------- administradores
create table public.administrators (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  role public.admin_role not null default 'editor',
  created_at timestamptz not null default now()
);

-- ------------------------------------------- requisitos para publicar (regla D3)
create function public.enforce_publish_requirements() returns trigger
language plpgsql as $$
declare
  missing text[] := '{}';
begin
  if new.publication_status = 'published' then
    if new.category_id is null then missing := array_append(missing, 'categoría'::text); end if;
    if new.latitude is null or new.longitude is null then missing := array_append(missing, 'coordenadas'::text); end if;
    if new.verification_status <> 'verified' then missing := array_append(missing, 'verificación'::text); end if;
    if not exists (select 1 from public.establishment_translations t
                   where t.establishment_id = new.id and t.locale = 'es' and length(trim(t.description)) > 0) then
      missing := array_append(missing, 'descripción en español'::text);
    end if;
    if not exists (select 1 from public.establishment_translations t
                   where t.establishment_id = new.id and t.locale = 'en' and length(trim(t.description)) > 0) then
      missing := array_append(missing, 'description in English'::text);
    end if;
    if array_length(missing, 1) > 0 then
      raise exception 'No se puede publicar. Falta: %', array_to_string(missing, ', ')
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end $$;

create trigger establishments_publish_check before insert or update on public.establishments
  for each row execute function public.enforce_publish_requirements();
