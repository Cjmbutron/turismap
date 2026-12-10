"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";

// Las fotos se suben desde el navegador; esto solo refresca las páginas públicas.
export async function revalidatePlace(slug: string) {
  await requireStaff();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return;
  for (const l of ["es", "en"]) { revalidatePath(`/${l}`); revalidatePath(`/${l}/lugar/${slug}`); }
}
