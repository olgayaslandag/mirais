import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import { buildMetadata } from "@/lib/seo";
import { resolveLocale } from "@/lib/i18n/resolve-locale";
import type { Locale } from "@/lib/i18n/routing";
import { getTranslations } from "next-intl/server";
import { getService, getServices } from "@/lib/services-data";

export async function generateStaticParams() {
  return getServices("tr").map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const activeLocale = resolveLocale(locale);
  const service = getService(slug, activeLocale);
  return buildMetadata({
    locale: activeLocale,
    // ponytail: buildMetadata RouteHref birliği kabul ediyor; dinamik slug için
    // "/hizmetler" şablonu yeterli (canonical, sitemap'i etkilemez). Çok slug
    // çıkarsa RouteHref tipine "/hizmetler/[slug]" eklenir.
    href: "/hizmetler",
    title: service?.title ?? "",
    description: service?.metaDescription ?? "",
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ locale: Locale; slug: string }>;
}) {
  const { locale, slug } = await params;
  const activeLocale = resolveLocale(locale);
  setRequestLocale(activeLocale);
  const t = await getTranslations({ locale: activeLocale, namespace: "services" });
  const service = getService(slug, activeLocale);
  if (!service) notFound();

  return (
    <main id="top">
      <PageHero
        eyebrow={t("overviewEyebrow")}
        title={service.title}
        description={service.description}
      />
      <section className="section article">
        <div className="article__inner">
          <figure className="article__cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={service.image} alt={service.alt} loading="lazy" decoding="async" />
          </figure>
          <div className="rich-content">
            <p>{service.overviewText}</p>
            <p>{service.benefitsParagraph}</p>
            <h3>{t("benefitsTitle")}</h3>
            <ul>
              {service.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <h3>{t("processTitle")}</h3>
            <ol className="process-steps">
              {service.processSteps.map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </main>
  );
}
