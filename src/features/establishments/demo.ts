// SOLO DESARROLLO. Lugares FICTICIOS para probar el mapa antes de tener datos reales.
// Se activa con NEXT_PUBLIC_DEMO_DATA=true y nunca debe usarse en producción.
// Las coordenadas son puntos de ejemplo en La Paz; no corresponden a negocios reales.
import type { PlaceCategory, PlaceDetail } from "./types";

const cat = (slug: string, icon: string, color: string, es: string, en: string) => ({ slug, icon, color, es, en });

export const DEMO_CATEGORIES = [
  cat("restaurantes-pizzerias", "utensils", "#9E1F3C", "Restaurantes y pizzerías", "Restaurants & pizzerias"),
  cat("cafeterias-pastelerias", "coffee", "#7A5217", "Cafeterías y pastelerías", "Cafés & pastry shops"),
  cat("bares-cocteleria", "wine", "#6B2D6B", "Bares y coctelería", "Bars & cocktails"),
  cat("experiencias-bolivianas", "andean-diamond", "#1F6B52", "Experiencias bolivianas", "Bolivian experiences"),
];

const c = (i: number, locale: string): PlaceCategory => ({
  id: `demo-cat-${i}`,
  slug: DEMO_CATEGORIES[i].slug,
  icon: DEMO_CATEGORIES[i].icon,
  color: DEMO_CATEGORIES[i].color,
  name: locale === "en" ? DEMO_CATEGORIES[i].en : DEMO_CATEGORIES[i].es,
});

export function demoPlaces(locale: string): PlaceDetail[] {
  const base = { photo: null, gallery: [], whatsapp: null, facebookUrl: null, instagramUrl: null, googleMapsUrl: null, address: null };
  const text = (es: string, en: string) => (locale === "en" ? en : es);
  return [
    { ...base, id: "demo-1", slug: "demo-restaurante", name: "DEMO Restaurante ficticio", cityName: "La Paz", lat: -16.4958, lng: -68.1336, category: c(0, locale),
      description: text("Lugar ficticio de demostración.", "Fictional demo place."), openingHours: { mon: [["09:00", "13:00"], ["15:00", "20:00"]], tue: [["09:00", "20:00"]], sun: [] } },
    { ...base, id: "demo-2", slug: "demo-cafe", name: "DEMO Café ficticio", cityName: "La Paz", lat: -16.4962, lng: -68.1329, category: c(1, locale),
      description: text("Lugar ficticio de demostración.", "Fictional demo place."), openingHours: null },
    { ...base, id: "demo-3", slug: "demo-pasteleria", name: "DEMO Pastelería ficticia", cityName: "La Paz", lat: -16.4953, lng: -68.1341, category: c(1, locale),
      description: text("Lugar ficticio de demostración.", "Fictional demo place."), openingHours: null },
    { ...base, id: "demo-4", slug: "demo-bar", name: "DEMO Bar ficticio", cityName: "La Paz", lat: -16.5106, lng: -68.1286, category: c(2, locale),
      description: text("Lugar ficticio de demostración.", "Fictional demo place."), openingHours: null },
    { ...base, id: "demo-5", slug: "demo-experiencia", name: "DEMO Experiencia ficticia", cityName: "El Alto", lat: -16.5047, lng: -68.1630, category: c(3, locale),
      description: text("Lugar ficticio de demostración.", "Fictional demo place."), openingHours: null },
  ];
}
