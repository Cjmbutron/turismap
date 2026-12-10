import { notFound } from "next/navigation";
import PlaceForm from "@/features/admin/PlaceForm";
import { getOptions, getPlaceForm } from "@/features/admin/queries";
import PhotoManager from "@/features/admin/PhotoManager";
import { listPhotos } from "@/features/admin/photo-ops";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function EditPlace({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { id } = await params;
  const { saved } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [place, { categories, cities }] = await Promise.all([getPlaceForm(id), getOptions()]);
  if (!place) notFound();
  const photos = await listPhotos(await createClient(), id);
  return (
    <section>
      <h1 className="mb-4 text-xl font-extrabold">{place.name}</h1>
      {saved === "1" && <p role="status" className="mb-4 rounded-xl border border-line bg-white p-3 text-sm text-cat-experience">Establecimiento creado.</p>}
      {saved === "draft" && <p role="status" className="mb-4 rounded-xl border border-line bg-white p-3 text-sm text-brand-dark">Creado como borrador: aún faltan requisitos para publicarlo.</p>}
      <div className="flex flex-col gap-5">
        <PlaceForm key={place.id} initial={place} categories={categories} cities={cities} />
        <PhotoManager placeId={id} slug={place.slug} initial={photos} />
      </div>
    </section>
  );
}
