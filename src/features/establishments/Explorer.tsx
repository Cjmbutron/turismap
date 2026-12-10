"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import MapView from "@/features/map/MapView";
import { CategoryIcon } from "@/features/map/icons";
import type { LocationStatus, MapHandle } from "@/features/map/types";
import { directionsUrl, normalize } from "./links";
import type { PlaceCategory, PlaceSummary } from "./types";

type Props = { places: PlaceSummary[]; categories: PlaceCategory[] };

export default function Explorer({ places, categories }: Props) {
  const t = useTranslations("Explorer");
  const mapRef = useRef<MapHandle>(null);
  const [query, setQuery] = useState("");
  const [off, setOff] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"map" | "list">("map");
  const [loc, setLoc] = useState<LocationStatus | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const focusPreview = useRef(false);
  const onSelect = (id: string | null, opts?: { keyboard?: boolean }) => {
    focusPreview.current = !!opts?.keyboard && id !== null;
    setSelectedId(id);
  };

  // Los avisos de ubicación se cierran solos; "found" no muestra aviso (se ve el punto azul)
  useEffect(() => {
    if (loc === null || loc === "searching" || loc === "found") return;
    const id = setTimeout(() => setLoc(null), 9000);
    return () => clearTimeout(id);
  }, [loc]);
  // Escape cierra la vista previa; si se abrió con teclado, el foco pasa a ella
  useEffect(() => {
    if (!selectedId) return;
    if (focusPreview.current) { previewRef.current?.focus(); focusPreview.current = false; }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSelectedId(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedId]);
  const locMessage = loc === "denied" ? t("locationDenied") : loc === "unavailable" ? t("locationUnavailable") : loc === "far" ? t("locationFar") : null;

  const visible = useMemo(() => {
    const q = normalize(query);
    return places.filter((p) => {
      if (p.category && off.has(p.category.id)) return false;
      if (!q) return true;
      return normalize(`${p.name} ${p.address ?? ""} ${p.category?.name ?? ""}`).includes(q);
    });
  }, [places, query, off]);

  const markers = useMemo(
    () => visible.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: p.name, color: p.category?.color ?? "#5C5652", icon: p.category?.icon ?? "pin" })),
    [visible],
  );

  const selected = visible.find((p) => p.id === selectedId) ?? null;

  const toggle = (id: string) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const ctrl = "flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-ink shadow-sm active:bg-paper";

  const list = (
    <ul className="flex flex-col gap-3" aria-label={t("results", { count: visible.length })}>
      {visible.map((p) => (
        <li key={p.id}>
          <PlaceCard place={p} selected={p.id === selectedId} onSelect={() => setSelectedId(p.id)} />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col md:flex-row">
      <section className="flex flex-col gap-3 p-4 md:w-[380px] md:flex-none md:overflow-y-auto [&>*]:shrink-0" aria-label={t("filters")}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search")}
          aria-label={t("search")}
          className="h-[46px] w-full rounded-xl border border-line bg-white px-3.5 text-sm font-medium"
        />
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label={t("categories")}>
          {categories.map((c) => {
            const on = !off.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(c.id)}
                className="flex h-11 flex-none items-center gap-1.5 rounded-full border-[1.5px] px-3 text-xs font-semibold"
                style={{ borderColor: c.color, background: on ? c.color : "#fff", color: on ? "#fff" : c.color }}
              >
                <CategoryIcon name={c.icon} size={16} />
                {c.name}
              </button>
            );
          })}
        </div>
        <div className="hidden md:block">{visible.length > 0 && list}</div>
      </section>

      <section className="relative min-h-[420px] flex-1 bg-[#ece9e3]" aria-label={t("mapLabel")}>
        <div className={view === "list" ? "hidden h-full md:block" : "h-full"}>
          <MapView ref={mapRef} markers={markers} selectedId={selectedId} onSelect={onSelect} onLocationStatus={setLoc} />
        </div>

        <div className={`absolute right-3 top-3 z-[500] flex flex-col gap-2 ${view === "list" ? "hidden md:flex" : ""}`}>
          <button type="button" className={ctrl} aria-label={t("zoomIn")} onClick={() => mapRef.current?.zoomIn()}>+</button>
          <button type="button" className={ctrl} aria-label={t("zoomOut")} onClick={() => mapRef.current?.zoomOut()}>−</button>
          <button type="button" className={`${ctrl} ${loc === "searching" ? "animate-pulse" : ""}`} aria-label={loc === "searching" ? t("locating") : t("myLocation")} aria-busy={loc === "searching"} disabled={loc === "searching"} onClick={() => mapRef.current?.locate()}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="6" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>
          </button>
          <button type="button" className={ctrl} aria-label={t("resetView")} onClick={() => { setSelectedId(null); setLoc(null); mapRef.current?.reset(); }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 12a8 8 0 108-8H7M10 1L7 4l3 3" /></svg>
          </button>
        </div>

        {places.length === 0 && (
          <p className="absolute left-4 right-20 top-4 z-[500] rounded-xl border border-line bg-white p-4 text-sm text-muted" role="status">{t("nonePublished")}</p>
        )}
        {places.length > 0 && visible.length === 0 && (
          <div className="absolute left-4 right-20 top-4 z-[500] flex flex-col gap-2 rounded-xl border border-line bg-white p-4 text-sm" role="status">
            <span className="text-muted">{t("noResults")}</span>
            <button type="button" className="h-11 rounded-xl bg-ink font-bold text-white" onClick={() => { setQuery(""); setOff(new Set()); }}>{t("clearFilters")}</button>
          </div>
        )}
        {locMessage && (
          <div className={`absolute left-4 right-20 top-4 z-[500] flex items-start gap-2 rounded-xl border border-line bg-white p-4 text-sm text-muted ${view === "list" ? "hidden md:flex" : ""}`} role="status">
            <span className="flex-1">{locMessage}</span>
            <button type="button" className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink" aria-label={t("dismiss")} onClick={() => setLoc(null)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        )}
        <p className="sr-only" role="status">{loc === "searching" ? t("locating") : loc === "found" ? t("locationFound") : ""}</p>

        {view === "list" && (
          <div className="absolute inset-0 z-[400] overflow-y-auto bg-paper p-4 pb-24 md:hidden">{list}</div>
        )}

        {selected && view === "map" && (
          <div ref={previewRef} tabIndex={-1} role="region" aria-label={selected.name} className="absolute inset-x-0 bottom-0 z-[500] rounded-t-3xl bg-paper p-4 pb-6 shadow-[0_-8px_30px_rgba(28,26,25,0.16)] outline-none md:inset-x-4 md:bottom-4 md:rounded-3xl">
            <button type="button" className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-xl text-ink" aria-label={t("closePreview")} onClick={() => setSelectedId(null)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <PreviewCard place={selected} />
          </div>
        )}

        {!selected && (
          <button
            type="button"
            onClick={() => setView(view === "map" ? "list" : "map")}
            className="absolute bottom-9 left-1/2 z-[500] h-12 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-6 text-sm font-bold text-white md:hidden"
          >
            {view === "map" ? t("viewList") : t("viewMap")}
          </button>
        )}
      </section>
    </div>
  );
}

function PlaceCard({ place, selected, onSelect }: { place: PlaceSummary; selected: boolean; onSelect: () => void }) {
  const t = useTranslations("Explorer");
  const color = place.category?.color ?? "#5C5652";
  return (
    <div className={`flex gap-3 rounded-2xl border bg-white p-2.5 ${selected ? "border-2" : "border-line"}`} style={selected ? { borderColor: color } : undefined}>
      <Link href={`/lugar/${place.slug}`} className="flex min-w-0 flex-1 gap-3 text-ink no-underline">
        <Thumb place={place} />
        <span className="flex min-w-0 flex-col justify-center gap-1">
          <span className="text-xs font-bold" style={{ color }}>● {place.category?.name}</span>
          <strong className="text-base">{place.name}</strong>
          {place.address && <span className="truncate text-xs text-muted">{place.address}</span>}
        </span>
      </Link>
      <button type="button" onClick={onSelect} aria-label={t("showOnMap", { name: place.name })} className="h-11 w-11 flex-none self-center rounded-xl border border-line text-lg">⌖</button>
    </div>
  );
}

function Thumb({ place }: { place: PlaceSummary }) {
  const color = place.category?.color ?? "#5C5652";
  return place.photo ? (
    // next/image sirve una miniatura optimizada (la foto original es de hasta 1600 px)
    <Image src={place.photo.url} alt={place.photo.alt} width={176} height={176} sizes="88px" loading="lazy" className="h-[88px] w-[88px] flex-none rounded-xl object-cover" />
  ) : (
    <span className="flex h-[88px] w-[88px] flex-none items-center justify-center rounded-xl text-white" style={{ background: color }}>
      <CategoryIcon name={place.category?.icon ?? "pin"} size={30} />
    </span>
  );
}

function PreviewCard({ place }: { place: PlaceSummary }) {
  const t = useTranslations("Explorer");
  const color = place.category?.color ?? "#5C5652";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <Thumb place={place} />
        <div className="flex min-w-0 flex-col justify-center gap-1">
          {place.category && (
            <span className="self-start rounded-xl px-2.5 py-1 text-xs font-bold text-white" style={{ background: color }}>{place.category.name}</span>
          )}
          <h2 className="text-xl font-extrabold">{place.name}</h2>
          {place.address && <p className="text-sm text-muted">{place.address}</p>}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <Link href={`/lugar/${place.slug}`} className="flex h-[50px] items-center justify-center rounded-2xl border-[1.5px] border-ink text-sm font-bold text-ink no-underline">{t("viewPlace")}</Link>
        <a href={directionsUrl({ lat: place.lat, lng: place.lng })} target="_blank" rel="noopener noreferrer" className="flex h-[50px] items-center justify-center rounded-2xl bg-brand text-sm font-bold text-white no-underline">{t("directions")}</a>
      </div>
    </div>
  );
}