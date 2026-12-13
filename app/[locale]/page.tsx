import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import Hero from "@/components/Hero";
import CorporateIntro from "@/components/CorporateIntro";
import Solutions from "@/components/Solutions";
import CatalogBand from "@/components/CatalogBand";
import InstagramFeed from "@/components/InstagramFeed";
import BrandsSection from "@/components/BrandsSection";
import QuoteStrip from "@/components/QuoteStrip";
import Accordion from "@/components/Accordion";
import { apiGet } from "@/lib/api/server";
import { getSiteContent, HERO_AUTOPLAY_MS } from "@/lib/site-content";
import {
  getBrands,
  getCategories,
  getCategory,
} from "@/lib/catalog";
import type { Category } from "@/lib/catalog";
import { HOME_CATEGORY_ORDER } from "@/lib/catalog";
import { resolveLocale } from "@/lib/i18n/resolve-locale";
import type { Locale } from "@/lib/i18n/routing";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  const activeLocale = resolveLocale(locale);
  const t = await getTranslations({ locale: activeLocale, namespace: "meta" });
  const tCommon = await getTranslations({ locale: activeLocale, namespace: "common" });
  return buildMetadata({
    locale: activeLocale,
    href: "/",
    title: t("title"),
    description: t("description"),
  });
}

/**
 * Ana sayfa: bölüm sırası: Hero → CorporateIntro → Solutions → CatalogBand → FAQ → QuoteStrip → InstagramFeed → Brands.
 * Tüm içerik server component olarak hazırlanır; yalnızca etkileşimli
 * bileşenler (Hero, CorporateIntro, InstagramFeed) client'tır.
 */
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  // Geçersiz [locale] segmenti (ör. /xyz) düzen ile eşzamanlı render'da sayfaya
  // ulaşabilir; burada doğrulanmazsa getSiteContent undefined döner ve sayfa çöker.
  const activeLocale = resolveLocale(locale);
  setRequestLocale(activeLocale);
  const t = await getTranslations({ locale: activeLocale, namespace: "home" });
  const tCommon = await getTranslations({ locale: activeLocale, namespace: "common" });
  const content = await getSiteContent(activeLocale);
  const faqs = await apiGet<{ data: { question: string; answer: string }[] }>("/faqs", {
    query: { locale: activeLocale },
  }).then((r) => r.data ?? []).catch(() => []);

  const allCategories = await getCategories();
  const solutionCategories = (
    await Promise.all(
      HOME_CATEGORY_ORDER.map((slug) => getCategory(slug)),
    )
  )
    .filter((category): category is Category => category !== undefined)
    .map((category) => ({
      slug: category.slug,
      parent: category.parent,
      name: category.names[locale],
      description: category.descriptions[locale],
      image: category.image ?? "/assets/img/products/placeholder-category.png",
    }));

  return (
    <main id="top">
      <Hero
        slides={content.heroSlides}
        autoplayMs={HERO_AUTOPLAY_MS}
        ctaLabel={t("heroCta")}
        scrollLabel={t("heroScroll")}
      />
      <CorporateIntro
        eyebrow={t("corporateEyebrow")}
        title={t("corporateTitle")}
        text={t("corporateText")}
        facts={content.corporate.facts}
        accordion={content.corporate.accordion}
        imageAlt={t("corporateTitle")}
      />
      <Solutions
        eyebrow={t("solutionsEyebrow")}
        title={t("solutionsTitle")}
        text={t("solutionsText")}
        categories={solutionCategories}
      />
      <CatalogBand locale={activeLocale} />
      <section className="section" aria-labelledby="home-faq-title">
        <div className="container narrow">
          <div className="section-heading">
            <div className="section-heading-left">
              <p className="eyebrow">{t("faqEyebrow")}</p>
              <h2 id="home-faq-title">{t("faqTitle")}</h2>
            </div>
          </div>
          <Accordion
            items={faqs.map((f) => ({ title: f.question, body: f.answer }))}
            idPrefix="home-faq"
          />
        </div>
      </section>
      <QuoteStrip
        title={t("ctaTitle")}
        text={t("ctaText")}
        buttonLabel={tCommon("requestQuote")}
      />
      <InstagramFeed />
      <BrandsSection
        eyebrow={t("brandsEyebrow")}
        title={t("brandsTitle")}
        brands={(await getBrands()).map((brand) => ({
          slug: brand.slug,
          name: brand.names[locale],
          logo: brand.logo,
        }))}
      />
    </main>
  );
}