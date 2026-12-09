import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { CategoryIcon } from "@/features/map/icons";
import { getPlaceBySlug } from "@/features/establishments/queries";
import { directionsUrl, whatsappUrl } from "@/features/establishments/links";
import type { OpeningHours } from "@/features/establishments/types";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const revalidate = 60;

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const place = await getPlaceBySlug(locale, slug);
  if (!place) return {};
  const description = place.description || place.address || undefined;
  return {
    title: `${place.name} · TURISMAP`,
    description,
    alternates: { canonical: `/${locale}/lugar/${slug}`, languages: { es: `/es/lugar/${slug}`, en: `/en/lugar/${slug}` } },
    openGraph: { title: place.name, description, images: place.photo ? [place.photo.url] : undefined },
  };
}

export default async function PlacePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const place = await getPlaceBySlug(locale, slug);
  if (!place) notFound();
  const t = await getTranslations("Place");
  const color = place.category?.color ?? "#5C5652";
  const hours = place.openingHours as OpeningHours | null;
  const hasContact = place.whatsapp || place.instagramUrl || place.facebookUrl;
  const linkBtn = "flex h-12 items-center justify-center rounded-xl border border-line text-sm font-bold text-ink no-underline";

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col bg-paper">
      <div className="relative">
        {place.photo ? (
          <Image src={place.photo.url} alt={place.photo.alt} width={800} height={560} priority className="h-[280px] w-full object-cover" />
        ) : (
          <div className="flex h-[200px] items-center justify-center text-white" style={{ background: color }}>
            <CategoryIcon name={place.category?.icon ?? "pin"} size={56} />
          </div>
        )}
        <Link href="/" aria-label={t("back")} className="absolute left-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl text-ink no-underline">←</Link>
      </div>

      {place.gallery.length > 1 && (
        <ul className="grid grid-cols-3 gap-2 px-4 pt-2">
          {place.gallery.slice(1, 4).map((g) => (
            <li key={g.url}>
              <Image src={g.url} alt={g.alt} width={240} height={160} className="h-[72px] w-full rounded-lg object-cover" />
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-1 flex-col gap-5 p-4">
        <div className="flex flex-col gap-2">
          {place.category && (
            <span className="self-start rounded-xl px-2.5 py-1 text-xs font-bold text-white" style={{ background: color }}>{place.category.name}</span>
          )}
          <h1 className="text-3xl font-extrabold">{place.name}</h1>
          {place.description && <p className="text-[15px] leading-6 text-muted">{place.description}</p>}
        </div>

        {hours && (
          <section className="flex flex-col gap-2 border-t border-line pt-4">
            <h2 className="text-base font-bold">{t("hours")}</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-muted">
              {DAYS.map((d) => (
                <div key={d} className="contents">
                  <dt className="font-semibold text-ink">{t(`days.${d}`)}</dt>
                  <dd>{hours[d]?.length ? hours[d]!.map(([a, b]) => `${a} – ${b}`).join(" · ") : t("hoursClosed")}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {(place.address || place.cityName) && (
          <section className="flex flex-col gap-2 border-t border-line pt-4">
            <h2 className="text-base font-bold">{t("location")}</h2>
            <p className="text-sm text-muted">{[place.address, place.cityName].filter(Boolean).join(" · ")}</p>
          </section>
        )}

        {hasContact && (
          <section className="flex flex-col gap-2 border-t border-line pt-4">
            <h2 className="text-base font-bold">{t("contact")}</h2>
            <div className="grid grid-cols-3 gap-2">
              {place.whatsapp && <a className={linkBtn} href={whatsappUrl(place.whatsapp)} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
              {place.instagramUrl && <a className={linkBtn} href={place.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>}
              {place.facebookUrl && <a className={linkBtn} href={place.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook</a>}
            </div>
          </section>
        )}

        {place.photo?.credit && <p className="text-xs text-muted">{t("photoCredit", { credit: place.photo.credit })}</p>}
      </div>

      <div className="sticky bottom-0 border-t border-line bg-white p-4">
        <a
          href={directionsUrl(place)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[54px] items-center justify-center rounded-2xl bg-brand text-base font-extrabold text-white no-underline"
        >
          {t("directions")}
        </a>
      </div>
    </main>
  );
}
