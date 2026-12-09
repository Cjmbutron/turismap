"use client";

import { useActionState, useState } from "react";
import CoordinatePicker from "@/features/map/CoordinatePicker";
import { savePlace } from "./actions";
import { DAYS, missingForPublish, type FormState, type Option, type PlaceFormData } from "./types";

const field = "h-12 w-full rounded-xl border border-line bg-white px-4 text-base";
const area = "min-h-28 w-full rounded-xl border border-line bg-white p-4 text-base";
const label = "flex flex-col gap-1 text-sm font-semibold";
const card = "flex flex-col gap-4 rounded-xl border border-line bg-white p-4";

export default function PlaceForm({ initial, categories, cities }: { initial: PlaceFormData; categories: Option[]; cities: Option[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(savePlace, {});
  const [categoryId, setCategoryId] = useState(initial.categoryId);
  const [lat, setLat] = useState<number | null>(initial.lat);
  const [lng, setLng] = useState<number | null>(initial.lng);
  const [descEs, setDescEs] = useState(initial.descEs);
  const [descEn, setDescEn] = useState(initial.descEn);
  const [verification, setVerification] = useState(initial.verification);
  const [status, setStatus] = useState(initial.status);

  const checks = missingForPublish({ categoryId, lat, lng, verification, descEs, descEn });
  const ready = checks.every((c) => c.ok);
  const coord = (v: string, set: (n: number | null) => void) => set(v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));

  return (
    <form action={action} className="flex flex-col gap-5">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <section className={card}>
        <h2 className="text-lg font-extrabold">Datos básicos</h2>
        <label className={label}>Nombre
          <input name="name" required defaultValue={initial.name} className={field} />
        </label>
        <label className={label}>Identificador de URL {initial.id ? "(no editable)" : "(opcional, se genera del nombre)"}
          <input name="slug" defaultValue={initial.slug} readOnly={!!initial.id} className={field} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Categoría
            <select name="categoryId" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={field}>
              <option value="">Sin categoría</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
          <label className={label}>Ciudad
            <select name="cityId" defaultValue={initial.cityId} className={field}>
              <option value="">Sin ciudad</option>
              {cities.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        </div>
        <label className={label}>Dirección o referencia
          <input name="address" defaultValue={initial.address} className={field} />
        </label>
      </section>

      <section className={card}>
        <h2 className="text-lg font-extrabold">Ubicación</h2>
        <p className="text-sm text-muted">Toca el mapa para colocar el punto; puedes arrastrarlo. También puedes escribir las coordenadas.</p>
        <CoordinatePicker lat={lat} lng={lng} onChange={(a, b) => { setLat(a); setLng(b); }} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>Latitud
            <input name="lat" inputMode="decimal" value={lat ?? ""} onChange={(e) => coord(e.target.value, setLat)} className={field} />
          </label>
          <label className={label}>Longitud
            <input name="lng" inputMode="decimal" value={lng ?? ""} onChange={(e) => coord(e.target.value, setLng)} className={field} />
          </label>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg font-extrabold">Descripción</h2>
        <label className={label}>Español
          <textarea name="descEs" value={descEs} onChange={(e) => setDescEs(e.target.value)} className={area} />
        </label>
        <label className={label}>English
          <textarea name="descEn" value={descEn} onChange={(e) => setDescEn(e.target.value)} className={area} />
        </label>
      </section>

      <section className={card}>
        <h2 className="text-lg font-extrabold">Horarios</h2>
        <p className="text-sm text-muted">Formato 24 h. Deja vacío el día cerrado. El segundo turno es opcional (por ejemplo, tras el almuerzo).</p>
        {DAYS.map(([d, name]) => (
          <fieldset key={d} className="grid grid-cols-[5.5rem_1fr] items-center gap-2">
            <legend className="sr-only">{name}</legend>
            <span className="text-sm font-semibold" aria-hidden="true">{name}</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[0, 1].map((i) => (
                ["o", "c"].map((k) => (
                  <input key={`${i}${k}`} type="time" name={`h_${d}_${i}_${k}`}
                    aria-label={`${name}, turno ${i + 1}, ${k === "o" ? "apertura" : "cierre"}`}
                    defaultValue={initial.hours[d]?.[i]?.[k === "o" ? 0 : 1] ?? ""} className="h-11 rounded-xl border border-line bg-white px-2" />
                ))
              ))}
            </div>
          </fieldset>
        ))}
      </section>

      <section className={card}>
        <h2 className="text-lg font-extrabold">Contacto y redes</h2>
        <label className={label}>WhatsApp (con código de país)
          <input name="whatsapp" inputMode="tel" defaultValue={initial.whatsapp} className={field} />
        </label>
        <label className={label}>Facebook (https://…)
          <input name="facebookUrl" type="url" defaultValue={initial.facebookUrl} className={field} />
        </label>
        <label className={label}>Instagram (https://…)
          <input name="instagramUrl" type="url" defaultValue={initial.instagramUrl} className={field} />
        </label>
        <label className={label}>Enlace de Google Maps (https://…)
          <input name="googleMapsUrl" type="url" defaultValue={initial.googleMapsUrl} className={field} />
        </label>
      </section>

      <section className={card}>
        <h2 className="text-lg font-extrabold">Verificación y publicación</h2>
        <label className={label}>Verificación de la ubicación
          <select name="verification" value={verification} onChange={(e) => setVerification(e.target.value as typeof verification)} className={field}>
            <option value="pending">Pendiente de verificar</option>
            <option value="verified">Verificada</option>
          </select>
        </label>
        <label className={label}>Nota interna de verificación (no se muestra al público)
          <textarea name="note" defaultValue={initial.note} className={area} />
        </label>
        <label className={label}>Estado
          <select name="status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={field}>
            <option value="draft">Borrador</option>
            <option value="published">Publicado</option>
            <option value="archived">Archivado</option>
          </select>
        </label>
        <div>
          <p className="mb-2 text-sm font-semibold">Requisitos para publicar</p>
          <ul className="flex flex-col gap-1 text-sm">
            {checks.map((c) => (
              <li key={c.label} className={c.ok ? "text-cat-experience" : "text-muted"}>
                <span aria-hidden="true">{c.ok ? "✓" : "○"}</span> {c.label}<span className="sr-only">{c.ok ? ": completo" : ": falta"}</span>
              </li>
            ))}
          </ul>
          {status === "published" && !ready && (
            <p className="mt-2 text-sm text-brand-dark">Faltan requisitos: se guardará como borrador.</p>
          )}
        </div>
      </section>

      {state.error && <p role="alert" className="rounded-xl border border-line bg-white p-3 text-sm text-brand-dark">{state.error}</p>}
      {state.ok && <p role="status" className="rounded-xl border border-line bg-white p-3 text-sm text-cat-experience">Cambios guardados.</p>}
      <div className="sticky bottom-0 -mx-4 border-t border-line bg-paper p-4">
        <button type="submit" disabled={pending} className="h-12 w-full rounded-xl bg-brand font-bold text-white disabled:opacity-60">
          {pending ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </form>
  );
}
