export type PlaceCategory = {
  id: string;
  slug: string;
  icon: string;
  color: string;
  name: string;
};

/** Horario por día: lista de turnos [apertura, cierre] en formato 24 h. Día ausente o [] = cerrado. */
export type OpeningHours = Partial<Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", [string, string][]>>;

export type PlaceImage = { url: string; alt: string; credit: string | null };

/** Datos mínimos para el mapa y la lista. */
export type PlaceSummary = {
  id: string;
  slug: string;
  name: string;
  address: string | null;
  cityName: string | null;
  lat: number;
  lng: number;
  category: PlaceCategory | null;
  photo: PlaceImage | null;
};

/** Datos completos de la ficha. */
export type PlaceDetail = PlaceSummary & {
  description: string;
  openingHours: OpeningHours | null;
  whatsapp: string | null;
  facebookUrl: string | null;
  instagramUrl: string | null;
  googleMapsUrl: string | null;
  gallery: PlaceImage[];
};
