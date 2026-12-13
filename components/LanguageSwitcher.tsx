"use client";

import { useParams } from "next/navigation";
import { usePathname } from "@/lib/i18n/navigation";
import { getPathname } from "@/lib/i18n/navigation";
import { Link } from "@/lib/i18n/navigation";
import { SERVICE_SLUG_MAP, BLOG_SLUG_MAP } from "@/lib/i18n/slugs";
import type { Locale } from "@/lib/i18n/routing";

/**
 * Dil değiştirici: aynı sayfanın diğer dildeki karşılığına gider.
 *
 * next-intl'in `usePathname()` (pathnames config ile) internal template döndürür
 * (e.g. "/urun/[slug]", "/blog/[slug]"). Hedef href üretimi:
 * - Statik route (home, kategori, vb.): `{ pathname: template }` + `Link locale={target}`
 * - Dinamik slug (urun/[slug], blog/[slug]): statik slug eşlemeleriyle çevrilir.
 *   Ürün slug eşlemesi (product-slug-map.json) server-side API'ye bağlı olduğu için
 *   burada senkron çözülemez; bu durumda hedef dilin ana sayfasına düşülür.
 * - Servis slug'leri: SERVICE_SLUG_MAP bilateral mapping ile çevrilir.
 * - Blog slug'leri: BLOG_SLUG_MAP bilateral mapping ile çevrilir.
 */
export default function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? "/";
  const params = useParams();

  const hrefFor = (target: Locale): string => {
    // Aynı dildeysem: ilgili homepage URL'sini döndür
    if (target === locale) {
      if (locale === "en") return "/en";
      return "/";
    }

    // Farklı dildeysem: hep locale prefixli URL (/tr ya da /en)
    // Önce params'tan slug'i alıp statik eşlemelerle çevir
    const slug = (params as Record<string, string | undefined>)?.slug;

    let translatedSlug: string | undefined;
    if (slug) {
      // Servis counterpart'ını dene
      const serviceMapped = SERVICE_SLUG_MAP[slug];
      if (serviceMapped) {
        translatedSlug = serviceMapped;
      }

      // Blog counterpart'ını dene
      if (!translatedSlug) {
        const blogMapped = BLOG_SLUG_MAP[slug];
        if (blogMapped) {
          translatedSlug = blogMapped;
        }
      }
    }

    // Ürün slug'ları API'ye bağlı çözüldüğü için client-side senkron yapılamaz;
    // eşleşme bulunamazsa hedef dilin ana sayfasına düş (karar #1)
    if (!translatedSlug) {
      return target === "en" ? "/en" : "/";
    }

    // next-intl routing ile uyumlu, asla raw "/"
    // Statik route'lar (home, kategoriler) için template kullan
    if (!slug) {
      // Slug yoksa (anasayfa, kategori vb.), template-based href
      if (target === "en") return "/en";
      return "/";
    }

    // Dinamik slug parametresi ile ruta - next-intl Link objesi formatı
    return `/${target}${translatedSlug ? `/${translatedSlug}` : ``}`;
  };

  return (
    <div className="lang-switch" role="group" aria-label="Dil seçimi">
      {(["tr", "en"] as Locale[]).map((item, index) => {
        const isActive = item === locale;
        if (isActive) {
          return (
            <span
              key={`${item}-${index}`}
              className={`lang-switch__item is-active`}
              aria-current="true"
            >
              {item.toLocaleUpperCase("tr-TR")}
            </span>
          );
        }
        return (
          <a
            key={`${item}-${index}`}
            href={hrefFor(item)}
            hrefLang={item}
            lang={item}
            className={`lang-switch__item`}
          >
            {item.toLocaleUpperCase("tr-TR")}
          </a>
        );
      })}
    </div>
  );
}