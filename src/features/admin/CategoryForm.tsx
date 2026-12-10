"use client";

import { useActionState, useState } from "react";
import { CategoryIcon, ICON_PATHS } from "@/features/map/icons";
import { saveCategory } from "./category-actions";
import type { FormState } from "./types";

export type CategoryFormData = { id?: string; slug: string; nameEs: string; nameEn: string; icon: string; color: string; sortOrder: number; isActive: boolean };

const field = "h-12 w-full rounded-xl border border-line bg-white px-4 text-base";
const label = "flex flex-col gap-1 text-sm font-semibold";
const ICON_NAMES: Record<string, string> = {
  utensils: "Cubiertos", coffee: "Café", wine: "Copa", "andean-diamond": "Rombo andino", bed: "Cama", bike: "Bicicleta",
  dumbbell: "Pesas", walk: "Caminante", car: "Auto", bag: "Bolsa", pin: "Pin",
};

export default function CategoryForm({ initial }: { initial: CategoryFormData }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveCategory, {});
  const [icon, setIcon] = useState(initial.icon);
  const [color, setColor] = useState(initial.color);
  return (
    <form action={action} className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <label className={label}>Nombre en español
        <input name="nameEs" required defaultValue={initial.nameEs} className={field} />
      </label>
      <label className={label}>Name in English
        <input name="nameEn" required defaultValue={initial.nameEn} className={field} />
      </label>
      {!initial.id && (
        <label className={label}>Identificador (opcional, se genera del nombre)
          <input name="slug" className={field} />
        </label>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Icono
          <select name="icon" value={icon} onChange={(e) => setIcon(e.target.value)} className={field}>
            {Object.keys(ICON_PATHS).map((k) => <option key={k} value={k}>{ICON_NAMES[k] ?? k}</option>)}
          </select>
        </label>
        <label className={label}>Color
          <span className="flex gap-2">
            <input type="color" aria-label="Elegir color" value={color} onChange={(e) => setColor(e.target.value)} className="h-12 w-14 shrink-0 rounded-xl border border-line bg-white p-1" />
            <input name="color" value={color} onChange={(e) => setColor(e.target.value)} pattern="#[0-9a-fA-F]{6}" className={field} />
          </span>
        </label>
      </div>
      <div className="flex items-center gap-3">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full text-white" style={{ background: color }} aria-hidden="true">
          <CategoryIcon name={icon} size={26} />
        </span>
        <span className="text-sm text-muted">Así se verá el pin en el mapa. Usa colores oscuros para que el icono blanco se lea bien.</span>
      </div>
      <label className={label}>Orden en el selector (menor = primero)
        <input name="sortOrder" type="number" defaultValue={initial.sortOrder} className={field} />
      </label>
      <label className="flex items-center gap-3 text-sm font-semibold">
        <input name="isActive" type="checkbox" defaultChecked={initial.isActive} className="h-6 w-6" />
        Categoría activa (visible en el sitio)
      </label>
      {state.error && <p role="alert" className="rounded-xl border border-line p-3 text-sm text-brand-dark">{state.error}</p>}
      {state.ok && <p role="status" className="rounded-xl border border-line p-3 text-sm text-cat-experience">Cambios guardados.</p>}
      <button type="submit" disabled={pending} className="h-12 rounded-xl bg-brand font-bold text-white disabled:opacity-60">{pending ? "Guardando…" : "Guardar"}</button>
    </form>
  );
}
