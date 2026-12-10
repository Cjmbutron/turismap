"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import L from "leaflet";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import { iconPath } from "../../icons";
import { DEFAULT_CENTER, DEFAULT_ZOOM, mapConfig, type MapMarker, type MapViewProps } from "../../types";

// Más lejos que esto del centro de La Paz, no tiene sentido centrar el mapa en el visitante
const FAR_METERS = 60_000;

const pinIcon = (m: MapMarker, selected: boolean) =>
  L.divIcon({
    className: "tm-pin-wrap",
    iconSize: selected ? [52, 52] : [44, 44],
    iconAnchor: selected ? [26, 26] : [22, 22],
    html: `<span class="tm-pin${selected ? " tm-pin-selected" : ""}" style="background:${m.color}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${iconPath(m.icon)}"/></svg></span>`,
  });

export default function LeafletMap({ markers, selectedId, onSelect, onLocationStatus, ref }: MapViewProps) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const cluster = useRef<L.MarkerClusterGroup | null>(null);
  const byId = useRef(new Map<string, { marker: L.Marker; data: MapMarker }>());
  const me = useRef<L.CircleMarker | null>(null);
  const latest = useRef({ markers, selectedId, onSelect, onLocationStatus });
  latest.current = { markers, selectedId, onSelect, onLocationStatus };
  const accuracy = useRef<L.Circle | null>(null);

  const fit = (animate: boolean) => {
    const m = map.current;
    const pts = latest.current.markers.map((p) => [p.lat, p.lng] as [number, number]);
    if (!m) return;
    if (pts.length === 0) m.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate });
    else if (pts.length === 1) m.setView(pts[0], 15, { animate });
    else m.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 16, animate });
  };

  useImperativeHandle(ref, () => ({
    zoomIn: () => map.current?.zoomIn(),
    zoomOut: () => map.current?.zoomOut(),
    reset: () => fit(true),
    locate: () => {
      latest.current.onLocationStatus?.("searching");
      map.current?.locate({ setView: false, enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
    },
  }));

  // Crear el mapa una sola vez
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: false, center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM });
    L.tileLayer(mapConfig.tileUrl, { attribution: mapConfig.attribution, maxZoom: 19 }).addTo(m);
    const group = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 50 });
    // El cast evita fallos de tipos si hay dos copias de @types/leaflet (npm sin lockfile)
    m.addLayer(group as unknown as L.Layer);
    m.on("click", () => latest.current.onSelect(null));
    m.on("locationfound", (e: L.LocationEvent) => {
      // Visitante lejos de La Paz y El Alto (p. ej. planificando desde otro país): no alejar el mapa
      if (e.latlng.distanceTo(L.latLng(DEFAULT_CENTER)) > FAR_METERS) {
        latest.current.onLocationStatus?.("far");
        fit(true);
        return;
      }
      me.current?.remove();
      accuracy.current?.remove();
      accuracy.current = L.circle(e.latlng, { radius: e.accuracy, weight: 1, color: "#2563eb", fillColor: "#2563eb", fillOpacity: 0.12, interactive: false }).addTo(m);
      me.current = L.circleMarker(e.latlng, { radius: 8, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1, interactive: false }).addTo(m);
      m.flyToBounds(accuracy.current.getBounds().pad(0.4), { maxZoom: 16, duration: 0.8 });
      latest.current.onLocationStatus?.("found");
    });
    m.on("locationerror", (e: L.ErrorEvent) => {
      // code 1 = permiso denegado; 2 = posición no disponible; 3 = tiempo agotado
      latest.current.onLocationStatus?.(e.code === 1 ? "denied" : "unavailable");
    });
    map.current = m;
    cluster.current = group;
    return () => {
      m.remove();
      map.current = null;
      cluster.current = null;
      byId.current.clear();
    };
  }, []);

  // Sincronizar marcadores (filtros, búsqueda)
  const key = markers.map((m) => m.id).join("|");
  useEffect(() => {
    const group = cluster.current;
    if (!group) return;
    const firstLoad = byId.current.size === 0;
    group.clearLayers();
    byId.current.clear();
    const layers = markers.map((data) => {
      const marker = L.marker([data.lat, data.lng], {
        icon: pinIcon(data, data.id === latest.current.selectedId),
        title: data.label,
        alt: data.label,
        keyboard: true,
      });
      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        latest.current.onSelect(data.id);
      });
      byId.current.set(data.id, { marker, data });
      return marker;
    });
    group.addLayers(layers);
    if (firstLoad) fit(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Resaltar el seleccionado
  useEffect(() => {
    byId.current.forEach(({ marker, data }, id) => marker.setIcon(pinIcon(data, id === selectedId)));
    const sel = selectedId ? byId.current.get(selectedId) : null;
    if (sel && map.current) map.current.panTo(sel.marker.getLatLng(), { animate: true });
  }, [selectedId]);

  return <div ref={el} className="h-full w-full" role="region" aria-label="Mapa" />;
}
