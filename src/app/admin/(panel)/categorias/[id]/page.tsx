import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import CategoryForm from "@/features/admin/CategoryForm";

export const dynamic = "force-dynamic";

export default async function EditCategory({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: c } = await supabase.from("categories")
    .select("id, slug, icon, color, sort_order, is_active, category_translations(locale, name)").eq("id", id).maybeSingle();
  if (!c) notFound();
  const name = (l: string) => c.category_translations.find((t: { locale: string }) => t.locale === l)?.name ?? "";
  return (
    <section>
      <h1 className="mb-1 text-xl font-extrabold">{name("es")}</h1>
      <p className="mb-4 text-sm text-muted">Si la desactivas, deja de mostrarse en el selector y los lugares de esta categoría se verán sin categoría hasta que la reactives o los cambies.</p>
      <CategoryForm key={c.id} initial={{ id: c.id, slug: c.slug, nameEs: name("es"), nameEn: name("en"), icon: c.icon, color: c.color, sortOrder: c.sort_order, isActive: c.is_active }} />
    </section>
  );
}
