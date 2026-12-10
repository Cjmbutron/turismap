import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import Explorer from "@/features/establishments/Explorer";
import { getCategories, getPlaces } from "@/features/establishments/queries";

type Props = { params: Promise<{ locale: string }> };

// El contenido público se regenera cada 60 s (y el panel podrá forzarlo al guardar).
export const revalidate = 60;

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Home");
  const tl = await getTranslations("Language");
  const [places, categories] = await Promise.all([getPlaces(locale), getCategories(locale)]);

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-none flex-col gap-1 px-4 pt-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-lg font-extrabold tracking-wider">
            <svg width="26" height="30" viewBox="0 0 28 32" aria-hidden="true">
              <path d="M14 0C6.3 0 0 6.1 0 13.7 0 23 14 32 14 32s14-9 14-18.3C28 6.1 21.7 0 14 0z" fill="#A8432A" />
              <path d="M5 18l6-9 3 4 3-3 6 8z" fill="#FBFAF8" />
            </svg>
            TURISMAP
          </span>
          <nav aria-label={tl("label")} className="flex overflow-hidden rounded-full border border-line">
            {routing.locales.map((l) => (
              <Link
                key={l}
                href="/"
                locale={l}
                aria-label={`${l.toUpperCase()}, ${tl(l)}`}
                lang={l}
                aria-current={l === locale ? "true" : undefined}
                className={`flex h-11 min-w-11 items-center justify-center px-3 text-sm font-bold no-underline ${
                  l === locale ? "bg-ink text-white" : "bg-white text-ink"
                }`}
              >
                {l.toUpperCase()}
              </Link>
            ))}
          </nav>
        </div>
        <h1 className="text-xl font-extrabold leading-tight">{t("title")}</h1>
        <p className="text-sm text-muted">{t("description")}</p>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <Explorer places={places} categories={categories} />
      </main>
    </div>
  );
}
