"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Publica un lugar que ya cumple los requisitos. Si falta algo, la base lo rechaza.
export async function publishPlace(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const supabase = await createClient();
  await supabase.from("establishments").update({ publication_status: "published" }).eq("id", id);
  revalidatePath("/es"); revalidatePath("/en"); revalidatePath("/admin/pendientes"); revalidatePath("/admin");
}
