// Enlaces de salida. Sin APIs de pago: "Cómo llegar" abre Google Maps.
export function directionsUrl(p: { lat: number; lng: number; googleMapsUrl?: string | null }): string {
  return p.googleMapsUrl ?? `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
}

export function whatsappUrl(number: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}

/** Para buscar sin importar tildes ni mayúsculas. */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
