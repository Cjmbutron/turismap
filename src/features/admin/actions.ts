"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { DAYS, type FormState } from "./types";
import type { OpeningHours } from "@/features/establishments/types";

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const txt = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const orNull = (s: string) => (s === "" ? null : s);
const num = (s: string) => (s === "" || Number.isNaN(Number(s)) ? null : Number(s));

function parseHours(f: FormData): OpeningHours | null {
  const out: OpeningHours = {};
  let any = false;
  for (const [d] of DAYS) {
    const shifts: [string, string][] = [];
    for (const i of [0, 1]) {
      const o = txt(f, `h_${d}_${i}_o`), c = txt(f, `h_${d}_${i}_c`);
      if (o && c) shifts.push([o, c]);
    }
    if (shifts.length) { out[d] = shifts; any = true; }
  }
  return any ? out : null;
}

export async function savePlace(_prev: FormState, f: FormData): Promise<FormState> {
  await requireStaff();
  const supabase = await createClient();
  const id = txt(f, "id");
  const name = txt(f, "name");
  if (!name) return { error: "El nombre es obligatorio." };
  const slug = slugify(txt(f, "slug") || name);
  if (!slug) return { error: "No se pudo generar el identificador de la URL." };

  const lat = num(txt(f, "lat")), lng = num(txt(f, "lng"));
  if ((lat == null) !== (lng == null)) return { error: "Indica latitud y longitud, o deja ambas vacías." };

  const row = {
    slug, name,
    category_id: orNull(txt(f, "categoryId")),
    city_id: orNull(txt(f, "cityId")),
    address: orNull(txt(f, "address")),
    latitude: lat, longitude: lng,
    opening_hours: parseHours(f),
    whatsapp: orNull(txt(f, "whatsapp")),
    facebook_url: orNull(txt(f, "facebookUrl")),
    instagram_url: orNull(txt(f, "instagramUrl")),
    google_maps_url: orNull(txt(f, "googleMapsUrl")),
    verification_status: txt(f, "verification") === "verified" ? "verified" : "pending",
  };
  const wanted = (["draft", "published", "archived"] as const).find((s) => s === txt(f, "status")) ?? "draft";

  // 1) Datos del lugar sin publicar (el disparador revisa las traducciones, que aún no existen en un alta)
  let placeId = id;
  if (id) {
    const { error } = await supabase.from("establishments").update({ ...row, publication_status: wanted === "published" ? "draft" : wanted }).eq("id", id);
    if (error) return { error: friendly(error.message) };
  } else {
    const { data, error } = await supabase.from("establishments").insert({ ...row, publication_status: "draft" }).select("id").single();
    if (error) return { error: friendly(error.message) };
    placeId = data.id;
  }

  // 2) Traducciones y nota interna
  const { error: tErr } = await supabase.from("establishment_translations").upsert([
    { establishment_id: placeId, locale: "es", description: txt(f, "descEs") },
    { establishment_id: placeId, locale: "en", description: txt(f, "descEn") },
  ]);
  if (tErr) return { error: friendly(tErr.message) };
  const note = txt(f, "note");
  if (note) await supabase.from("verification_notes").upsert({ establishment_id: placeId, note });
  else await supabase.from("verification_notes").delete().eq("establishment_id", placeId);

  // 3) Publicar al final: si falta algo, la base lo rechaza y lo mostramos
  if (wanted === "published") {
    const { error } = await supabase.from("establishments").update({ publication_status: "published" }).eq("id", placeId);
    if (error) {
      if (!id) redirect(`/admin/lugares/${placeId}?saved=draft`);
      return { error: `Guardado como borrador. ${friendly(error.message)}` };
    }
  }

  revalidatePath("/es"); revalidatePath("/en"); revalidatePath("/admin/lugares");
  if (!id) redirect(`/admin/lugares/${placeId}?saved=1`);
  return { ok: true };
}

function friendly(m: string) {
  if (m.includes("establishments_slug_key")) return "Ya existe un lugar con ese identificador de URL. Cámbialo.";
  if (m.includes("whatsapp")) return "El WhatsApp debe tener entre 7 y 20 dígitos (puede iniciar con +).";
  if (m.includes("_url_check")) return "Los enlaces deben comenzar con https://";
  return m;
}
