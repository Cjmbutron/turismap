import type { SupabaseClient } from "@supabase/supabase-js";
import { optimizeImage } from "./image";

export const BUCKET = "establishment-images";
export type PhotoRow = {
  id: string; storage_path: string; display_order: number; is_primary: boolean;
  alt_es: string | null; alt_en: string | null; credit: string | null;
};
const COLS = "id, storage_path, display_order, is_primary, alt_es, alt_en, credit";

export async function listPhotos(sb: SupabaseClient, placeId: string): Promise<PhotoRow[]> {
  const { data, error } = await sb.from("establishment_images").select(COLS)
    .eq("establishment_id", placeId).order("display_order").order("id");
  if (error) throw new Error(error.message);
  return (data ?? []) as PhotoRow[];
}

export async function uploadPhoto(sb: SupabaseClient, placeId: string, file: File, existing: PhotoRow[]) {
  const img = await optimizeImage(file);
  const path = `${placeId}/${crypto.randomUUID()}.${img.ext}`;
  const { error: upErr } = await sb.storage.from(BUCKET).upload(path, img.blob, {
    contentType: img.blob.type, cacheControl: "31536000", upsert: false,
  });
  if (upErr) throw new Error(`No se pudo subir: ${upErr.message}`);
  const next = existing.reduce((m, p) => Math.max(m, p.display_order), -1) + 1;
  const { error } = await sb.from("establishment_images").insert({
    establishment_id: placeId, storage_path: path, display_order: next, is_primary: existing.length === 0,
  });
  if (error) {
    await sb.storage.from(BUCKET).remove([path]); // no dejar archivos huérfanos
    throw new Error(error.message);
  }
}

export async function setPrimary(sb: SupabaseClient, placeId: string, id: string) {
  // Hay un índice único: solo puede haber una principal, así que primero se quita la anterior
  const a = await sb.from("establishment_images").update({ is_primary: false }).eq("establishment_id", placeId);
  if (a.error) throw new Error(a.error.message);
  const b = await sb.from("establishment_images").update({ is_primary: true }).eq("id", id);
  if (b.error) throw new Error(b.error.message);
}

export async function movePhoto(sb: SupabaseClient, photos: PhotoRow[], index: number, dir: -1 | 1) {
  const j = index + dir;
  if (j < 0 || j >= photos.length) return;
  // Reescribe el orden completo (0..n-1): evita empates si había valores repetidos
  const order = photos.map((p) => p.id);
  [order[index], order[j]] = [order[j], order[index]];
  for (let i = 0; i < order.length; i++) {
    const { error } = await sb.from("establishment_images").update({ display_order: i }).eq("id", order[i]);
    if (error) throw new Error(error.message);
  }
}

export async function saveMeta(sb: SupabaseClient, id: string, meta: { alt_es: string; alt_en: string; credit: string }) {
  const clean = (s: string) => (s.trim() === "" ? null : s.trim());
  const { error } = await sb.from("establishment_images")
    .update({ alt_es: clean(meta.alt_es), alt_en: clean(meta.alt_en), credit: clean(meta.credit) }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function deletePhoto(sb: SupabaseClient, placeId: string, photo: PhotoRow, all: PhotoRow[]) {
  const { error } = await sb.from("establishment_images").delete().eq("id", photo.id);
  if (error) throw new Error(error.message);
  await sb.storage.from(BUCKET).remove([photo.storage_path]);
  // Si se borró la principal, la primera que quede pasa a serlo
  if (photo.is_primary) {
    const rest = all.filter((p) => p.id !== photo.id);
    if (rest[0]) await setPrimary(sb, placeId, rest[0].id);
  }
}
