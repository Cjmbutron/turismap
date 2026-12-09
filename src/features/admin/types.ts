import type { OpeningHours } from "@/features/establishments/types";

export const DAYS = [
  ["mon", "Lunes"], ["tue", "Martes"], ["wed", "Miércoles"], ["thu", "Jueves"],
  ["fri", "Viernes"], ["sat", "Sábado"], ["sun", "Domingo"],
] as const;

export type PlaceFormData = {
  id?: string;
  name: string;
  slug: string;
  categoryId: string;
  cityId: string;
  address: string;
  lat: number | null;
  lng: number | null;
  descEs: string;
  descEn: string;
  whatsapp: string;
  facebookUrl: string;
  instagramUrl: string;
  googleMapsUrl: string;
  hours: OpeningHours;
  status: "draft" | "published" | "archived";
  verification: "pending" | "verified";
  note: string;
};

export type Option = { id: string; label: string };
export type FormState = { error?: string; ok?: boolean };

export const emptyPlace: PlaceFormData = {
  name: "", slug: "", categoryId: "", cityId: "", address: "", lat: null, lng: null,
  descEs: "", descEn: "", whatsapp: "", facebookUrl: "", instagramUrl: "", googleMapsUrl: "",
  hours: {}, status: "draft", verification: "pending", note: "",
};

/** Mismos requisitos que el disparador de la base de datos (regla D3). */
export function missingForPublish(d: Pick<PlaceFormData, "categoryId" | "lat" | "lng" | "verification" | "descEs" | "descEn">) {
  return [
    { ok: !!d.categoryId, label: "Categoría" },
    { ok: d.lat != null && d.lng != null, label: "Coordenadas en el mapa" },
    { ok: d.verification === "verified", label: "Ubicación verificada" },
    { ok: d.descEs.trim().length > 0, label: "Descripción en español" },
    { ok: d.descEn.trim().length > 0, label: "Description in English" },
  ];
}
