import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import PageHero from "@/components/PageHero";
import Breadcrumb from "@/components/Breadcrumb";
import CategoryNav from "@/components/CategoryNav";
import ProductGrid from "@/components/ProductGrid";
import RichContent from "@/components/RichContent";
import QuoteStrip from "@/components/QuoteStrip";
import { categoryHref } from "@/lib/i18n/navigation";
import {
  getCategory,
  getCategoryImage,
  getCategoryPath,
  getChildCategories,
  getProductsByCategory,
  getRootCategories,
} from "@/lib/catalog";
import { buildMetadata } from "@/lib/seo";
import { locales, type Locale } from "@/lib/i18n/routing";
import { resolveLocale } from "@/lib/i18n/resolve-locale";

export async function generateStaticParams() {
  const roots = await getRootCategories();
  return locales.flatMap((locale) =>
    roots.map((root) => ({ locale, category: root.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale; category: string }>;
}) {
  const { locale, category } = await params;
  const entry = await getCategory(category);
  if (!entry) return {};
  const t = await getTranslations({ locale, namespace: "products" });
  return buildMetadata({
    locale,
    href: { pathname: "/urunler/[category]", params: { category } },
    title: `${entry.names[locale]} | ${t("title")}`,
    description: entry.descriptions[locale] || t("subtitle"),
    image: await getCategoryImage(entry, locale),
  });
}

/** Kategori sayfası: tanıtım içeriği, ürün ızgarası ve kenar çubuğu */
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: Locale; category: string }>;
}) {
  const { locale, category } = await params;
  const activeLocale = resolveLocale(locale);
  setRequestLocale(activeLocale);
  const entry = await getCategory(category);
  if (!entry) notFound();

  const t = await getTranslations({ locale: activeLocale, namespace: "products" });
  const tCategory = await getTranslations({ locale: activeLocale, namespace: "category" });
  const tCommon = await getTranslations({ locale: activeLocale, namespace: "common" });

  const [products, children, path] = await Promise.all([
    getProductsByCategory(entry.slug, activeLocale),
    getChildCategories(entry.slug),
    getCategoryPath(entry.slug),
  ]);
  const intro = entry.intro[locale];

  const roots = await getRootCategories();
  const rootChildren = await Promise.all(
    roots.map((root) => getChildCategories(root.slug)),
  );
  const navItems = roots.map((root, index) => ({
    slug: root.slug,
    name: root.names[locale],
    children: rootChildren[index].map((child) => ({
      slug: child.slug,
      name: child.names[locale],
    })),
  }));

  const coverImage = await getCategoryImage(entry, activeLocale);

  return (
    <main id="top">
      <PageHero
        eyebrow={entry.brand}
        title={entry.names[locale]}
        description={entry.descriptions[locale]}
      />

      <section className="section">
        <div className="container breadcrumb-wrap">
          <Breadcrumb
            items={[
              { name: tCommon("home"), href: "/" },
              { name: tCategory("breadcrumbProducts"), href: "/urunler" },
              ...path.map((item) => ({
                name: item.names[locale],
                href: categoryHref(item.slug),
              })),
            ]}
          />
        </div>
        <div className="container layout-sidebar">
          <aside className="layout-sidebar__aside">
            <CategoryNav
              items={navItems}
              activeSlug={entry.slug}
              locale={activeLocale}
              placeholderLabel={tCategory("selectPlaceholder")}
            />
          </aside>

          <div className="layout-sidebar__content">
            {intro?.html ? (
              <div className="category-intro">
                <RichContent html={intro.html} />
              </div>
            ) : null}

            {children.length > 0 ? (
              <div className="subcategory-list">
                {children.map((child, childIndex) => (
                  <span key={`${child.slug}-${childIndex}`} className="subcategory-tag">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                      <path d="M20 6L9 17l-5-5"/>
                    </svg>
                    {child.names[locale]}
                  </span>
                ))}
              </div>
            ) : null}

            {products.length > 0 ? (
              <div className="category-products">
                <h2>
                  {entry.names[locale]} ({t("productCount", { count: products.length })})
                </h2>
                <ProductGrid
                  products={products}
                  fallbackImage={coverImage}
                  eyebrow={entry.brand}
                />
              </div>
            ) : (
              <div className="empty-state">
                <h2>{t("noProducts")}</h2>
                <p className="section-desc">{t("noProductsText")}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <QuoteStrip
        title={t("quoteTitle")}
        text={t("quoteText")}
        buttonLabel={tCommon("requestQuote")}
      />
    </main>
  );
}