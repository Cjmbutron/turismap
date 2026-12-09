import { signIn } from "./actions";

const messages: Record<string, string> = {
  invalid: "Correo o contraseña incorrectos.",
  forbidden: "Tu cuenta no tiene permisos de administración.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const input = "h-12 w-full rounded-xl border border-line bg-white px-4 text-base";
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4">
      <div>
        <h1 className="text-2xl font-extrabold">TURISMAP</h1>
        <p className="text-muted">Panel de administración</p>
      </div>
      <form action={signIn} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Correo
          <input name="email" type="email" required autoComplete="username" className={input} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          Contraseña
          <input name="password" type="password" required autoComplete="current-password" className={input} />
        </label>
        {error && messages[error] && (
          <p role="alert" className="rounded-xl border border-line bg-white p-3 text-sm text-brand-dark">{messages[error]}</p>
        )}
        <button type="submit" className="h-12 rounded-xl bg-brand font-bold text-white">Entrar</button>
      </form>
    </main>
  );
}
