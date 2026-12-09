import { createClient } from "@supabase/supabase-js";

/**
 * Cliente anónimo sin cookies, para leer contenido público.
 * Al no depender de la sesión, las páginas pueden cachearse (ISR).
 * Devuelve null si Supabase aún no está configurado.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function storageUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/establishment-images/${path}`;
}
