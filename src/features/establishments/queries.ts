import { createPublicClient, storageUrl } from "@/lib/supabase/public";
import { DEMO_CATEGORIES, demoPlaces } from "./demo";
import type { OpeningHours, PlaceCategory, PlaceDetail, PlaceImage, PlaceSummary } from "./types";

const demo = () => process.env.NEXT_PUBLIC_DEMO_DATA === "true";

type Translation = { locale: string; name?: string; description?: string };
const pick = <T extends Translation>(items: T[] | null | undefined, locale: string): T | undefined =>
  items?.find((t) => t.locale === locale) ?? items?.find((t) => t.locale === "es") ?? items?.[0];

type CategoryRow = { id: string; slug: string; icon: string; color: string; translations: Translation[] };
type ImageRow = { storage_path: string; is_primary: boolean; display_order: number; alt_es: string | null; alt_en: string | null; credit: string | null };

function toCategory(row: CategoryRow | null, locale: string): PlaceCategory | null {
  if (!row) return null;
  return { id: row.id, slug: row.slug, icon: row.icon, color: row.color, name: pick(row.translations, locale)?.name ?? row.slug };
}

function toImages(rows: ImageRow[] | null, locale: string): PlaceImage[] {
  return [...(rows ?? [])]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order)
    .map((i) => ({ url: storageUrl(i.storage_path), alt: (locale === "en" ? i.alt_en : i.alt_es) ?? i.alt_es ?? i.alt_en ?? "", credit: i.credit }));
}

const CATEGORY_SELECT = "category:categories(id,slug,icon,color,translations:category_translations(locale,name))";
const IMAGE_SELECT = "images:establishment_images(storage_path,is_primary,display_order,alt_es,alt_en,credit)";

/** Lugares publicados con coordenadas, para el mapa y la lista. */
export async function getPlaces(locale: string): Promise<PlaceSummary[]> {
  if (demo()) return demoPlaces(locale);
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("establishments")
    .select(`id,slug,name,address,latitude,longitude,city:cities(name),${CATEGORY_SELECT},${IMAGE_SELECT}`)
    .eq("publication_status", "published")
    .not("latitude", "is", null)
    .order("name");
  if (error || !data) {
    console.error("getPlaces:", error?.message);
    return [];
  }
  return (data as unknown as Array<Record<string, unknown>>).map((r) => {
    const photos = toImages(r.images as ImageRow[], locale);
    return {
      id: r.id as string,
      slug: r.slug as string,
      name: r.name as string,
      address: (r.address as string) ?? null,
      cityName: (r.city as { name: string } | null)?.name ?? null,
      lat: r.latitude as number,
      lng: r.longitude as number,
      category: toCategory(r.category as CategoryRow | null, locale),
      photo: photos[0] ?? null,
    };
  });
}

/** Categorías activas, en el orden definido por el administrador. */
export async function getCategories(locale: string): Promise<PlaceCategory[]> {
  if (demo()) return DEMO_CATEGORIES.map((d, i) => ({ id: `demo-cat-${i}`, slug: d.slug, icon: d.icon, color: d.color, name: locale === "en" ? d.en : d.es }));
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("categories")
    .select("id,slug,icon,color,translations:category_translations(locale,name)")
    .eq("is_active", true)
    .order("sort_order");
  if (error || !data) return [];
  return (data as unknown as CategoryRow[]).map((r) => toCategory(r, locale)!);
}

export async function getPlaceBySlug(locale: string, slug: string): Promise<PlaceDetail | null> {
  if (demo()) return demoPlaces(locale).find((p) => p.slug === slug) ?? null;
  const db = createPublicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("establishments")
    .select(`id,slug,name,address,latitude,longitude,opening_hours,whatsapp,facebook_url,instagram_url,google_maps_url,city:cities(name),${CATEGORY_SELECT},${IMAGE_SELECT},translations:establishment_translations(locale,description)`)
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (error || !data) return null;
  const r = data as unknown as Record<string, unknown>;
  const gallery = toImages(r.images as ImageRow[], locale);
  return {
    id: r.id as string,
    slug: r.slug as string,
    name: r.name as string,
    address: (r.address as string) ?? null,
    cityName: (r.city as { name: string } | null)?.name ?? null,
    lat: r.latitude as number,
    lng: r.longitude as number,
    category: toCategory(r.category as CategoryRow | null, locale),
    photo: gallery[0] ?? null,
    gallery,
    description: pick(r.translations as Translation[], locale)?.description ?? "",
    openingHours: (r.opening_hours as OpeningHours) ?? null,
    whatsapp: (r.whatsapp as string) ?? null,
    facebookUrl: (r.facebook_url as string) ?? null,
    instagramUrl: (r.instagram_url as string) ?? null,
    googleMapsUrl: (r.google_maps_url as string) ?? null,
  };
}
