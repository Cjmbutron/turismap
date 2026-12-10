import { requireAdmin } from "@/lib/auth";
import CategoryForm from "@/features/admin/CategoryForm";

export default async function NewCategory() {
  await requireAdmin();
  return (
    <section>
      <h1 className="mb-4 text-xl font-extrabold">Nueva categoría</h1>
      <CategoryForm initial={{ slug: "", nameEs: "", nameEn: "", icon: "pin", color: "#7A5217", sortOrder: 99, isActive: true }} />
    </section>
  );
}
