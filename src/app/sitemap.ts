import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getPlaces } from "@/features/establishments/queries";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const places = await getPlaces(routing.defaultLocale);
  const entry = (path: string): MetadataRoute.Sitemap[number] => ({
    url: `${base}/${routing.defaultLocale}${path}`,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${base}/${l}${path}`])) },
  });
  return [entry(""), ...places.map((p) => entry(`/lugar/${p.slug}`))];
}
