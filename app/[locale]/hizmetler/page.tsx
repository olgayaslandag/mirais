import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { buildMetadata } from "@/lib/seo";
import { resolveLocale } from "@/lib/i18n/resolve-locale";
import type { Locale } from "@/lib/i18n/routing";
import { getTranslations } from "next-intl/server";
import Services from "@/components/Services";
import { getServices } from "@/lib/services-data";
import type { ServiceItem } from "@/lib/services-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const activeLocale = resolveLocale(locale);
  const t = await getTranslations({ locale: activeLocale, namespace: "services" });
  return buildMetadata({
    locale: activeLocale,
    href: "/hizmetler",
    title: t("title"),
    description: t("subtitle"),
  });
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const activeLocale = resolveLocale(locale);
  setRequestLocale(activeLocale);
  const t = await getTranslations({ locale: activeLocale, namespace: "services" });
  const services: ServiceItem[] = getServices(activeLocale);
  const cards = services.map((s) => ({
    title: s.title,
    description: s.description,
    image: s.image,
    alt: s.alt,
    href: `/hizmetler/${s.slug}`,
  }));

  return (
    <main id="top">
      <PageHero
        eyebrow={t("overviewEyebrow")}
        title={t("title")}
        description={t("subtitle")}
      />
      <Services
        eyebrow={t("overviewEyebrow")}
        title={t("overviewTitle")}
        text={t("subtitle")}
        services={cards}
      />
    </main>
  );
}
