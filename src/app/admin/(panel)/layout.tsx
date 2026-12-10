import { requireStaff } from "@/lib/auth";
import { signOut } from "../login/actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();
  return (
    <div className="mx-auto min-h-dvh max-w-5xl px-4">
      <header className="flex items-center justify-between gap-3 border-b border-line py-3">
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1"><a href="/admin" className="font-extrabold text-ink no-underline">TURISMAP</a><a href="/admin/lugares" className="text-sm font-semibold text-ink">Establecimientos</a><a href="/admin/pendientes" className="text-sm font-semibold text-ink">Pendientes</a>{staff.role === "admin" && <a href="/admin/categorias" className="text-sm font-semibold text-ink">Categorías</a>}</nav>
        <form action={signOut} className="flex items-center gap-3 text-sm">
          <span className="hidden text-muted sm:inline">{staff.email} ({staff.role === "admin" ? "administrador" : "editor"})</span>
          <button type="submit" className="h-10 rounded-xl border border-line px-4 font-semibold">Salir</button>
        </form>
      </header>
      <main className="py-6">{children}</main>
    </div>
  );
}
