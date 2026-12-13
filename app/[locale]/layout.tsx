import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing, locales, type Locale } from "@/lib/i18n/routing";
import { resolveLocale } from "@/lib/i18n/resolve-locale";
import { Link, categoryHref, getPathname, type RouteHref } from "@/lib/i18n/navigation";
import SiteShell from "@/components/SiteShell";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Preloader from "@/components/Preloader";
import CookieConsent from "@/components/CookieConsent";
import { getCategories, getRootCategories, getChildCategories } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-content";
import { localizedNavLinks } from "@/lib/nav";
import { siteUrl } from "@/lib/seo";
import "../globals.css";

// TR/EN uyumlu title-case: toLocaleLowerCase locale'i İ/I sorununu çözer
function toTitleCase(value: string, locale: string): string {
  return value
    .toLocaleLowerCase(locale)
    .split(" ")
    .map((word) => (word ? word[0].toLocaleUpperCase(locale) + word.slice(1) : word))
    .join(" ");
}

// tr/en dışındaki [locale] segmentleri render başlamadan 404 alır:
// bilinmeyen tek segmentli yollar (ör. /xyz.png) SSR'da çökmez.
export const dynamicParams = true;

// Rubik (değişken font, latin + latin-ext alt kümeleri birleştirilmiş) repoda yerelleştirildi:
// build sırasında dış font servisi çağrısı yapılmaz (ağ bağımsız, tekrarlanabilir build).
// latin-ext Türkçe karakterleri (ğ Ğ İ ı ş Ş) de kapsar; tek dosyada tam kapsam.
const rubik = localFont({
  src: "../../assets/fonts/rubik.woff2",
  weight: "300 800",
  style: "normal",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const viewport: Viewport = {
  themeColor: "#142844",
};

/** Statik üretim: her locale için önceden render edilir */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: {
      default: t("title"),
      template: `%s | ${t("shortName")}`,
    },
    description: t("description"),
    metadataBase: new URL(siteUrl),
    icons: {
      icon: [
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-192x192.png", sizes: "192x192", type: "image/png" },
        { url: "/favicon-270x270.png", sizes: "270x270", type: "image/png" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: "/apple-touch-icon.png",
    },
    openGraph: {
      type: "website",
      siteName: t("siteName"),
      locale: locale === "tr" ? "tr_TR" : "en_US",
      images: [{ url: "/og-image.png" }],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // Middleware geçerli locale'i garanti eder; savunma amaçlı 404
  const activeLocale = resolveLocale(locale);
  setRequestLocale(activeLocale);

  const messages = await getMessages();
  const t = await getTranslations({ locale: activeLocale });
  const content = await getSiteContent(activeLocale);

  // Header menüsü: kategori ağacı (üst + alt)
  const [rootCategories, allCategories] = await Promise.all([
    getRootCategories(),
    getCategories(),
  ]);
  const navCategories = rootCategories.map((category) => ({
    slug: category.slug,
    name: category.names[activeLocale],
    children: allCategories
      .filter((child) => child.parent === category.slug)
      .map((child) => ({
        slug: child.slug,
        name: child.names[activeLocale],
      })),
  }));

  const navLinks = localizedNavLinks(activeLocale, toTitleCase);

  const footerProductLinks: { label: string; href: string }[] = rootCategories.map((category) => ({
    label: toTitleCase(category.names[activeLocale], activeLocale),
    href: getPathname({ locale: activeLocale, href: categoryHref(category.slug) as never }),
  }));

  // Canlı sitedeki gibi HİZMETLER sütunu
  const footerServiceLinks: { label: string; href: string }[] = [
    { label: "Ürün Satışı", href: "/hizmetler/urun-satisi" },
    { label: "Teknik Destek", href: "/hizmetler/teknik-destek" },
  ];

    return (
    <html lang={activeLocale} suppressHydrationWarning>
      <head>
        {/* YouTube iframe_api gecikmesinin DNS+TLS önden açılması */}
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="preconnect" href="https://www.youtube-nocookie.com" />
      </head>
      <body className={rubik.className}>
        <NextIntlClientProvider messages={messages}>
          <a className="skip-link" href="#top">
            {t("nav.skipToContent")}
          </a>
          <Preloader />
          <CookieConsent />
          <SiteShell
            header={
              <SiteHeader
                locale={activeLocale}
                categories={navCategories}
                navLinks={navLinks}
              />
            }
            footer={
              <SiteFooter
                locale={activeLocale}
                labels={{
                  corporate: t("footer.corporate"),
                  products: t("footer.products"),
                  services: t("footer.services"),
                  addresses: t("footer.addresses"),
                  contact: t("footer.contact"),
                  menu: t("footer.menu"),
                  rights: t("footer.rights"),
                  kvkk: t("footer.kvkk"),
                  privacy: t("footer.privacy"),
                  terms: t("footer.terms"),
                  cookies: t("footer.cookies"),
                }}
                menuLinks={navLinks}
                offices={content.offices.map((office) => ({
                  city: office.city,
                  address: office.address,
                  phone: office.phone,
                  fax: office.fax,
                }))}
                productLinks={footerProductLinks}
                serviceLinks={footerServiceLinks}
                email={content.contactEmail}
                copyright={`© ${new Date().getFullYear()} Mira ${t("footer.rights")}`}
              />
            }
          >
            {children}
          </SiteShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
