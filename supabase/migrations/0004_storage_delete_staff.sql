-- TURISMAP · 0004 · Los editores también pueden borrar fotos
-- Sin esto, un editor que elimina una foto dejaba el archivo huérfano en el almacenamiento.
drop policy if exists "fotos borrar admin" on storage.objects;
create policy "fotos borrar personal" on storage.objects for delete
  using (bucket_id = 'establishment-images' and public.is_staff());
