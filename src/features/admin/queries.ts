import { createClient } from "@/lib/supabase/server";
import type { OpeningHours } from "@/features/establishments/types";
import type { Option, PlaceFormData } from "./types";

export async function getOptions(): Promise<{ categories: Option[]; cities: Option[] }> {
  const supabase = await createClient();
  const [{ data: cats }, { data: cities }] = await Promise.all([
    supabase.from("categories").select("id, sort_order, category_translations(locale, name)").order("sort_order"),
    supabase.from("cities").select("id, name").order("name"),
  ]);
  return {
    categories: (cats ?? []).map((c) => ({
      id: c.id,
      label: c.category_translations.find((t: { locale: string }) => t.locale === "es")?.name ?? "—",
    })),
    cities: (cities ?? []).map((c) => ({ id: c.id, label: c.name })),
  };
}

export async function getPlaceForm(id: string): Promise<PlaceFormData | null> {
  const supabase = await createClient();
  const { data: e } = await supabase.from("establishments")
    .select("*, establishment_translations(locale, description), verification_notes(note)").eq("id", id).maybeSingle();
  if (!e) return null;
  const desc = (l: string) => e.establishment_translations.find((t: { locale: string }) => t.locale === l)?.description ?? "";
  const note = Array.isArray(e.verification_notes) ? e.verification_notes[0]?.note : e.verification_notes?.note;
  return {
    id: e.id, name: e.name, slug: e.slug, categoryId: e.category_id ?? "", cityId: e.city_id ?? "",
    address: e.address ?? "", lat: e.latitude, lng: e.longitude, descEs: desc("es"), descEn: desc("en"),
    whatsapp: e.whatsapp ?? "", facebookUrl: e.facebook_url ?? "", instagramUrl: e.instagram_url ?? "",
    googleMapsUrl: e.google_maps_url ?? "", hours: (e.opening_hours ?? {}) as OpeningHours,
    status: e.publication_status, verification: e.verification_status, note: note ?? "",
  };
}
