"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/slug";
import { ICON_PATHS } from "@/features/map/icons";
import type { FormState } from "./types";

const txt = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function saveCategory(_prev: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = await createClient();
  const id = txt(f, "id");
  const nameEs = txt(f, "nameEs"), nameEn = txt(f, "nameEn");
  if (!nameEs || !nameEn) return { error: "Escribe el nombre en español y en inglés." };
  const icon = txt(f, "icon");
  if (!(icon in ICON_PATHS)) return { error: "Elige un icono de la lista." };
  const color = txt(f, "color");
  if (!/^#[0-9a-fA-F]{6}$/.test(color)) return { error: "El color debe tener formato #RRGGBB." };
  const sortOrder = Number.parseInt(txt(f, "sortOrder") || "0", 10);
  if (Number.isNaN(sortOrder)) return { error: "El orden debe ser un número." };
  const row = { icon, color, sort_order: sortOrder, is_active: f.get("isActive") === "on" };

  let categoryId = id;
  if (id) {
    const { error } = await supabase.from("categories").update(row).eq("id", id);
    if (error) return { error: error.message };
  } else {
    const slug = slugify(txt(f, "slug") || nameEs);
    if (!slug) return { error: "No se pudo generar el identificador." };
    const { data, error } = await supabase.from("categories").insert({ ...row, slug }).select("id").single();
    if (error) return { error: error.message.includes("categories_slug_key") ? "Ya existe una categoría con ese identificador." : error.message };
    categoryId = data.id;
  }
  const { error: tErr } = await supabase.from("category_translations").upsert([
    { category_id: categoryId, locale: "es", name: nameEs },
    { category_id: categoryId, locale: "en", name: nameEn },
  ]);
  if (tErr) return { error: tErr.message };

  revalidatePath("/es"); revalidatePath("/en"); revalidatePath("/admin/categorias");
  if (!id) redirect("/admin/categorias");
  return { ok: true };
}
