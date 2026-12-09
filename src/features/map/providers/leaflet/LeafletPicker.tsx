"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DEFAULT_CENTER, mapConfig, type CoordinatePickerProps } from "../../types";

// Punto simple (sin dependencias de imágenes de Leaflet, que fallan al empaquetar)
const dot = L.divIcon({
  className: "tm-pin-wrap",
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  html: '<span class="tm-pin tm-pin-selected" style="background:#a8432a;width:28px;height:28px"></span>',
});

export default function LeafletPicker({ lat, lng, onChange }: CoordinatePickerProps) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const cb = useRef(onChange);
  cb.current = onChange;

  const place = (m: L.Map, ll: L.LatLngExpression) => {
    if (marker.current) marker.current.setLatLng(ll);
    else {
      marker.current = L.marker(ll, { icon: dot, draggable: true, keyboard: false }).addTo(m);
      marker.current.on("dragend", () => {
        const p = marker.current!.getLatLng();
        cb.current(+p.lat.toFixed(6), +p.lng.toFixed(6));
      });
    }
  };

  useEffect(() => {
    if (!el.current || map.current) return;
    const has = lat != null && lng != null;
    const m = L.map(el.current, { center: has ? [lat, lng] : DEFAULT_CENTER, zoom: has ? 17 : 13 });
    L.tileLayer(mapConfig.tileUrl, { attribution: mapConfig.attribution, maxZoom: 19 }).addTo(m);
    if (has) place(m, [lat, lng]);
    m.on("click", (e: L.LeafletMouseEvent) => {
      place(m, e.latlng);
      cb.current(+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6));
    });
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Si se escriben las coordenadas a mano, mover el punto
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (lat != null && lng != null) {
      place(m, [lat, lng]);
      if (!m.getBounds().contains([lat, lng])) m.setView([lat, lng], Math.max(m.getZoom(), 16));
    } else if (marker.current) {
      marker.current.remove();
      marker.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);

  return <div ref={el} className="h-72 w-full rounded-xl border border-line" aria-label="Mapa para marcar la ubicación" />;
}
