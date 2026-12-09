import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("NotFound");
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-3 p-6">
      <h1 className="text-2xl font-extrabold">{t("title")}</h1>
      <p className="text-muted">{t("text")}</p>
      <Link href="/" className="flex h-12 items-center justify-center rounded-xl bg-ink font-bold text-white no-underline">{t("back")}</Link>
    </main>
  );
}
