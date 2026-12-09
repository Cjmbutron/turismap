-- TURISMAP · 0003 · Bucket de fotos (requiere el esquema "storage" de Supabase)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('establishment-images', 'establishment-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Lectura pública (las fotos solo se enlazan desde fichas publicadas)
create policy "fotos lectura publica" on storage.objects for select
  using (bucket_id = 'establishment-images');

create policy "fotos subir personal" on storage.objects for insert
  with check (bucket_id = 'establishment-images' and public.is_staff());
create policy "fotos reemplazar personal" on storage.objects for update
  using (bucket_id = 'establishment-images' and public.is_staff());
create policy "fotos borrar admin" on storage.objects for delete
  using (bucket_id = 'establishment-images' and public.is_admin());
