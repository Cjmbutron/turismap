import PlaceForm from "@/features/admin/PlaceForm";
import { getOptions } from "@/features/admin/queries";
import { emptyPlace } from "@/features/admin/types";

export const dynamic = "force-dynamic";

export default async function NewPlace() {
  const { categories, cities } = await getOptions();
  return (
    <section>
      <h1 className="mb-4 text-xl font-extrabold">Nuevo establecimiento</h1>
      <PlaceForm initial={emptyPlace} categories={categories} cities={cities} />
    </section>
  );
}
