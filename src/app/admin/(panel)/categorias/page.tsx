import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CategoryIcon } from "@/features/map/icons";

export const dynamic = "force-dynamic";

type Row = { id: string; slug: string; icon: string; color: string; sort_order: number; is_active: boolean;
  category_translations: { locale: string; name: string }[]; establishments: { count: number }[] };

export default async function Categories() {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase.from("categories")
    .select("id, slug, icon, color, sort_order, is_active, category_translations(locale, name), establishments(count)")
    .order("sort_order");
  const rows = (data ?? []) as Row[];
  return (
    <section>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold">Categorías</h1>
        <Link href="/admin/categorias/nueva" className="inline-flex h-11 items-center rounded-xl bg-brand px-4 font-bold text-white no-underline">Nueva</Link>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map((c) => {
          const es = c.category_translations.find((t) => t.locale === "es")?.name ?? c.slug;
          const en = c.category_translations.find((t) => t.locale === "en")?.name ?? "";
          const n = c.establishments?.[0]?.count ?? 0;
          return (
            <li key={c.id}>
              <Link href={`/admin/categorias/${c.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-white p-4 text-ink no-underline">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white" style={{ background: c.color }} aria-hidden="true"><CategoryIcon name={c.icon} /></span>
                <span className="flex-1">
                  <strong>{es}</strong> <span className="text-muted">· {en}</span>
                  <span className="block text-sm text-muted">{n} {n === 1 ? "lugar" : "lugares"}{c.is_active ? "" : " · Inactiva"}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
