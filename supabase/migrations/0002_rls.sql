-- TURISMAP · 0002 · Seguridad a nivel de fila (RLS)

-- Funciones auxiliares. SECURITY DEFINER para poder leer "administrators"
-- sin exponerla; search_path fijo por seguridad.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.administrators a where a.user_id = auth.uid());
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.administrators a where a.user_id = auth.uid() and a.role = 'admin');
$$;

revoke all on function public.is_staff(), public.is_admin() from public;
grant execute on function public.is_staff(), public.is_admin() to anon, authenticated;

alter table public.cities enable row level security;
alter table public.categories enable row level security;
alter table public.category_translations enable row level security;
alter table public.establishments enable row level security;
alter table public.establishment_translations enable row level security;
alter table public.establishment_images enable row level security;
alter table public.verification_notes enable row level security;
alter table public.administrators enable row level security;

-- Ciudades
create policy cities_read on public.cities for select using (is_active or public.is_staff());
create policy cities_admin on public.cities for all using (public.is_admin()) with check (public.is_admin());

-- Categorías y traducciones
create policy categories_read on public.categories for select using (is_active or public.is_staff());
create policy categories_admin on public.categories for all using (public.is_admin()) with check (public.is_admin());

create policy cat_tr_read on public.category_translations for select using (
  public.is_staff() or exists (select 1 from public.categories c where c.id = category_id and c.is_active));
create policy cat_tr_admin on public.category_translations for all using (public.is_admin()) with check (public.is_admin());

-- Establecimientos: el público solo ve los publicados
create policy est_read on public.establishments for select using (publication_status = 'published' or public.is_staff());
create policy est_insert on public.establishments for insert with check (public.is_staff());
create policy est_update on public.establishments for update using (public.is_staff()) with check (public.is_staff());
create policy est_delete on public.establishments for delete using (public.is_admin());

create policy est_tr_read on public.establishment_translations for select using (
  public.is_staff() or exists (select 1 from public.establishments e
                               where e.id = establishment_id and e.publication_status = 'published'));
create policy est_tr_write on public.establishment_translations for all
  using (public.is_staff()) with check (public.is_staff());

create policy est_img_read on public.establishment_images for select using (
  public.is_staff() or exists (select 1 from public.establishments e
                               where e.id = establishment_id and e.publication_status = 'published'));
create policy est_img_write on public.establishment_images for all
  using (public.is_staff()) with check (public.is_staff());

-- Notas internas: solo personal
create policy notes_staff on public.verification_notes for all
  using (public.is_staff()) with check (public.is_staff());

-- Administradores: cada quien ve su fila; solo un admin gestiona
create policy admins_self_read on public.administrators for select
  using (user_id = auth.uid() or public.is_admin());
create policy admins_manage on public.administrators for all
  using (public.is_admin()) with check (public.is_admin());

-- Permisos de tabla: el visitante solo lee; el resto lo gobierna RLS
revoke all on all tables in schema public from anon, authenticated;
grant select on public.cities, public.categories, public.category_translations,
  public.establishments, public.establishment_translations, public.establishment_images to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
