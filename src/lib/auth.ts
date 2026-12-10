import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Staff = { userId: string; email: string; role: "admin" | "editor" };

// Devuelve al usuario solo si figura en "administrators" (RLS: admins_self_read).
export async function getStaff(): Promise<Staff | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase.from("administrators").select("role").eq("user_id", auth.user.id).maybeSingle();
  if (!data) return null;
  return { userId: auth.user.id, email: auth.user.email ?? "", role: data.role };
}

export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login?error=forbidden");
  return staff;
}

// Solo administradores (los editores no gestionan categorías ni usuarios)
export async function requireAdmin(): Promise<Staff> {
  const staff = await requireStaff();
  if (staff.role !== "admin") redirect("/admin");
  return staff;
}
