import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { publishPlace } from "@/features/admin/pending-actions";

export const dynamic = "force-dynamic";

type Row = {
  id: string; name: string; category_id: string | null; latitude: number | null; longitude: number | null;
  verification_status: "pending" | "verified"; publication_status: "draft" | "archived";
  establishment_translations: { locale: string; description: string }[];
};

const FILTERS = [
  ["", "Todos"], ["coordenadas", "Sin coordenadas"], ["verificacion", "Sin verificar"],
  ["descripcion", "Sin descripción"], ["categoria", "Sin categoría"],
] as const;

function missing(r: Row) {
  const has = (l: string) => r.establishment_translations.some((t) => t.locale === l && t.description.trim() !== "");
  const out: { key: string; label: string }[] = [];
  if (!r.category_id) out.push({ key: "categoria", label: "Categoría" });
  if (r.latitude == null || r.longitude == null) out.push({ key: "coordenadas", label: "Coordenadas" });
  if (r.verification_status !== "verified") out.push({ key: "verificacion", label: "Verificación" });
  if (!has("es")) out.push({ key: "descripcion", label: "Descripción ES" });
  if (!has("en")) out.push({ key: "descripcion", label: "Description EN" });
  return out;
}

export default async function Pending({ searchParams }: { searchParams: Promise<{ falta?: string }> }) {
  const { falta = "" } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("establishments")
    .select("id, name, category_id, latitude, longitude, verification_status, publication_status, establishment_translations(locale, description)")
    .neq("publication_status", "published").order("name");
  const all = ((data ?? []) as Row[]).map((r) => ({ r, miss: missing(r) }));
  const ready = all.filter((x) => x.miss.length === 0 && x.r.publication_status === "draft");
  const rest = all.filter((x) => x.miss.length > 0 && (!falta || x.miss.some((m) => m.key === falta)))
    .sort((a, b) => a.miss.length - b.miss.length || a.r.name.localeCompare(b.r.name));

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-extrabold">Pendientes</h1>
        <p className="text-sm text-muted">Lugares que aún no están publicados y qué les falta. Un lugar solo se publica si tiene todo lo marcado.</p>
      </div>

      {ready.length > 0 && (
        <div>
          <h2 className="mb-2 text-lg font-extrabold">Listos para publicar ({ready.length})</h2>
          <ul className="flex flex-col gap-2">
            {ready.map(({ r }) => (
              <li key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white p-4">
                <Link href={`/admin/lugares/${r.id}`} className="font-bold text-ink">{r.name}</Link>
                <form action={publishPlace}>
                  <input type="hidden" name="id" value={r.id} />
                  <button type="submit" className="h-11 rounded-xl bg-brand px-4 font-bold text-white">Publicar</button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h2 className="mb-2 text-lg font-extrabold">Faltan datos ({rest.length})</h2>
        <nav aria-label="Filtrar por lo que falta" className="mb-3 flex flex-wrap gap-2">
          {FILTERS.map(([k, name]) => (
            <Link key={k} href={k ? `/admin/pendientes?falta=${k}` : "/admin/pendientes"} aria-current={falta === k ? "true" : undefined}
              className={`inline-flex h-11 items-center rounded-full border px-4 text-sm font-semibold no-underline ${falta === k ? "border-ink bg-ink text-white" : "border-line bg-white text-ink"}`}>{name}</Link>
          ))}
        </nav>
        {rest.length === 0 && <p className="text-muted">No hay lugares con ese pendiente.</p>}
        <ul className="flex flex-col gap-2">
          {rest.map(({ r, miss }) => (
            <li key={r.id}>
              <Link href={`/admin/lugares/${r.id}`} className="block rounded-xl border border-line bg-white p-4 text-ink no-underline">
                <strong>{r.name}</strong>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {miss.map((m) => <span key={m.label} className="rounded-full bg-[#f3ebe6] px-2.5 py-0.5 text-xs font-semibold text-brand-dark">Falta: {m.label}</span>)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
