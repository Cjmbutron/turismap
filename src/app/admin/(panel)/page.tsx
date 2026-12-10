import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const supabase = await createClient();
  const count = async (q: { status?: string; verification?: string }) => {
    let query = supabase.from("establishments").select("id", { count: "exact", head: true });
    if (q.status) query = query.eq("publication_status", q.status);
    if (q.verification) query = query.eq("verification_status", q.verification);
    return (await query).count ?? 0;
  };
  const [published, draft, pending] = await Promise.all([
    count({ status: "published" }),
    count({ status: "draft" }),
    count({ verification: "pending" }),
  ]);
  const cards = [
    ["Publicados", published],
    ["Borradores", draft],
    ["Por verificar", pending],
  ] as const;
  return (
    <section>
      <h1 className="mb-4 text-xl font-extrabold">Resumen</h1>
      <ul className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, n]) => (
          <li key={label}>
            <a href={label === "Publicados" ? "/admin/lugares" : "/admin/pendientes"} className="block rounded-xl border border-line bg-white p-4 text-ink no-underline">
              <div className="text-3xl font-extrabold">{n}</div>
              <div className="text-sm text-muted">{label}</div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
