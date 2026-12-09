import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const statusLabel = { draft: "Borrador", published: "Publicado", archived: "Archivado" } as const;

export default async function PlacesList() {
  const supabase = await createClient();
  const { data } = await supabase.from("establishments")
    .select("id, name, publication_status, verification_status, latitude").order("name");
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold">Establecimientos</h1>
        <Link href="/admin/lugares/nuevo" className="inline-flex h-11 items-center rounded-xl bg-brand px-4 font-bold text-white no-underline">Nuevo</Link>
      </div>
      {(data ?? []).length === 0 && <p className="text-muted">Aún no hay establecimientos. Crea el primero.</p>}
      <ul className="flex flex-col gap-2">
        {(data ?? []).map((p) => (
          <li key={p.id}>
            <Link href={`/admin/lugares/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-white p-4 text-ink no-underline">
              <strong>{p.name}</strong>
              <span className="text-sm text-muted">
                {statusLabel[p.publication_status as keyof typeof statusLabel]} · {p.verification_status === "verified" ? "Verificado" : "Por verificar"}{p.latitude == null ? " · Sin coordenadas" : ""}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
