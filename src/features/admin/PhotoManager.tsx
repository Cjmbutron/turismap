"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { storageUrl } from "@/lib/supabase/public";
import { revalidatePlace } from "./photo-actions";
import { deletePhoto, listPhotos, movePhoto, saveMeta, setPrimary, uploadPhoto, type PhotoRow } from "./photo-ops";

const field = "h-11 w-full rounded-xl border border-line bg-white px-3 text-sm";
const btn = "inline-flex h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white px-3 text-sm font-semibold disabled:opacity-50";

export default function PhotoManager({ placeId, slug, initial }: { placeId: string; slug: string; initial: PhotoRow[] }) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [msg, setMsg] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const sb = useRef(createClient());

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label); setMsg("");
    try { await fn(); } catch (e) { setErrors((x) => [...x, e instanceof Error ? e.message : "Error inesperado."]); }
    setPhotos(await listPhotos(sb.current, placeId).catch(() => photos));
    await revalidatePlace(slug).catch(() => {});
    setBusy(null);
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setErrors([]);
    const list = Array.from(files);
    await run("subir", async () => {
      let current = photos;
      for (let i = 0; i < list.length; i++) {
        setMsg(`Subiendo ${i + 1} de ${list.length}…`);
        try {
          await uploadPhoto(sb.current, placeId, list[i], current);
          current = await listPhotos(sb.current, placeId);
        } catch (e) {
          setErrors((x) => [...x, `${list[i].name}: ${e instanceof Error ? e.message : "no se pudo subir."}`]);
        }
      }
      setMsg("Listo.");
    });
    if (input.current) input.current.value = "";
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4" aria-labelledby="fotos-h">
      <h2 id="fotos-h" className="text-lg font-extrabold">Fotos</h2>
      <p className="text-sm text-muted">
        La primera foto es la principal: aparece en la lista, en la vista previa y al compartir el enlace. Se reducen y comprimen solas antes de subirlas. Usa fotos propias o con permiso, y anota el crédito.
      </p>

      <div>
        <input ref={input} id="fotos-input" type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
          onChange={(e) => onFiles(e.target.files)} disabled={busy !== null} />
        <label htmlFor="fotos-input" className={`inline-flex h-12 cursor-pointer items-center rounded-xl bg-brand px-5 font-bold text-white ${busy ? "opacity-60" : ""}`}>
          {busy === "subir" ? "Subiendo…" : "Subir fotos"}
        </label>
        <span role="status" className="ml-3 text-sm text-muted">{msg}</span>
      </div>

      {errors.length > 0 && (
        <ul role="alert" className="flex flex-col gap-1 rounded-xl border border-line p-3 text-sm text-brand-dark">
          {errors.map((e, i) => <li key={i}>{e}</li>)}
        </ul>
      )}
      {photos.length === 0 && <p className="text-sm text-muted">Este lugar aún no tiene fotos.</p>}

      <ul className="grid gap-4 sm:grid-cols-2">
        {photos.map((p, i) => (
          <li key={p.id} className="flex flex-col gap-2 rounded-xl border border-line p-3">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={storageUrl(p.storage_path)} alt={p.alt_es ?? ""} loading="lazy" className="aspect-[4/3] w-full rounded-lg object-cover" />
              {p.is_primary && <span className="absolute left-2 top-2 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Principal</span>}
            </div>
            <MetaFields key={p.id + (p.alt_es ?? "") + (p.alt_en ?? "") + (p.credit ?? "")} photo={p} disabled={busy !== null}
              onSave={(m) => run("guardar", () => saveMeta(sb.current, p.id, m))} />
            <div className="flex flex-wrap gap-2">
              {!p.is_primary && <button type="button" className={btn} disabled={busy !== null} onClick={() => run("principal", () => setPrimary(sb.current, placeId, p.id))}>Hacer principal</button>}
              <button type="button" className={btn} disabled={busy !== null || i === 0} aria-label={`Subir foto ${i + 1} una posición`} onClick={() => run("orden", () => movePhoto(sb.current, photos, i, -1))}>↑</button>
              <button type="button" className={btn} disabled={busy !== null || i === photos.length - 1} aria-label={`Bajar foto ${i + 1} una posición`} onClick={() => run("orden", () => movePhoto(sb.current, photos, i, 1))}>↓</button>
              <button type="button" className={`${btn} ml-auto text-brand-dark`} disabled={busy !== null}
                onClick={() => { if (confirm("¿Eliminar esta foto? No se puede deshacer.")) run("borrar", () => deletePhoto(sb.current, placeId, p, photos)); }}>Eliminar</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MetaFields({ photo, disabled, onSave }: { photo: PhotoRow; disabled: boolean; onSave: (m: { alt_es: string; alt_en: string; credit: string }) => void }) {
  const [m, setM] = useState({ alt_es: photo.alt_es ?? "", alt_en: photo.alt_en ?? "", credit: photo.credit ?? "" });
  const dirty = m.alt_es !== (photo.alt_es ?? "") || m.alt_en !== (photo.alt_en ?? "") || m.credit !== (photo.credit ?? "");
  return (
    <div className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-xs font-semibold">Texto alternativo (español)
        <input className={field} value={m.alt_es} onChange={(e) => setM({ ...m, alt_es: e.target.value })} placeholder="Describe lo que se ve en la foto" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Alt text (English)
        <input className={field} value={m.alt_en} onChange={(e) => setM({ ...m, alt_en: e.target.value })} />
      </label>
      <label className="flex flex-col gap-1 text-xs font-semibold">Crédito (opcional)
        <input className={field} value={m.credit} onChange={(e) => setM({ ...m, credit: e.target.value })} placeholder="Nombre del fotógrafo o del local" />
      </label>
      {dirty && <button type="button" className={`${btn} self-start`} disabled={disabled} onClick={() => onSave(m)}>Guardar textos</button>}
    </div>
  );
}
